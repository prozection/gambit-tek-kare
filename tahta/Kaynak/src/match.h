#pragma once
#include "analysis.h"

using namespace mini;
static constexpr int leftEdge=22,topEdge=12,SW=52,SH=56;
static constexpr int LIMIT=400;
static const uint8_t minutes[]={0,3,5,10,15,30},bonus[]={0,2,5,10};
static const uint32_t magic=0x474D4934;
struct Options {
 uint8_t mode=3,bot=1,side=0,strength=2,increment=0;
 bool valid()const{return mode<6&&bot<=1&&side<=1&&strength>=1&&strength<=3&&increment<4;}
};
struct Entry{Move m;uint8_t secondsHi,secondsLo,byBot;};
struct Archive {
 uint32_t mark=magic,ms[2]{600000,600000},crc=0;
 uint16_t n=0;
 Options opt;
 uint8_t timeout=0;
 Entry log[LIMIT]{};
 size_t length()const{return (const uint8_t*)log-(const uint8_t*)this+n*sizeof(Entry);}
 uint32_t digest()const{
  uint32_t h=2166136261U;auto bytes=(const uint8_t*)this;
  for(size_t i=0;i<length();i++)if(i<8+4||i>=16)h=(h^bytes[i])*16777619UL;
  return h;
 }
};
static Preferences flash;
static bool flashReady=false,dirty=true,boardDirty=true,online=false;
static Archive state,copyGame;
static Position pos,view;
static Move legal[224],replyMoves[224],pending,hint;
static int count=0,selected=-1,page=0,promoFrom=-1,promoTo=-1;
static bool physical=false,synced=false,waiting=false,paused=false,hasHint=false;
static uint64_t keys[LIMIT+1];
static char historyText[LIMIT][12]{};
static char scan[65]={},notice[64]={};
static const char* over=nullptr;
static const char* result="*";
static uint32_t lastTick=0,planAt=0,noticeUntil=0,received=0;
enum Menu{CLOSED,NEWGAME,RESET,LOAD,PROMOTE,TEST,OPTIONS,UNDO,REVIEW,SAVE};
static Menu menu=CLOSED;
static Options nextOpt;
static bool autoSlot=false;
static Search engine;
enum Job{IDLE,BOTMOVE,HELP,ANALYSE};
static Job job=IDLE;
static uint32_t started=0;
static Analysis reports[LIMIT];
static int focusPly=0,workPly=0,completed=0;
static bool alternative=false,showAfter=false;
static bool practice=false;
static int tryFrom=-1,tryTo=-1,tryVerdict=0,tryCount=0;
static Move candidates[224];
static uint32_t maxSlice=0;
static void change(){dirty=boardDirty=true;}
static void tell(const char *msg){
 snprintf(notice,sizeof notice,"%s",msg);noticeUntil=millis()+2300;dirty=true;
}
static bool botTurn(){return state.opt.bot&&state.opt.side==uint8_t(pos.white);}
static bool flipped(){return !physical&&state.opt.side;}
static int rotateIndex(int i){return flipped()?63-i:i;}
static void stopEngine(){engine.running=false;job=IDLE;}
static void recalc(){
 count=generate(pos,legal);keys[state.n]=hashPos(pos,legal,count);
 over=nullptr;result="*";
 if(state.timeout||(!count&&check(pos,pos.white))){
  if(state.timeout){
   bool onlyKing=true;
   for(int i=0;i<64;i++)if(own(pos.board[i],!pos.white)&&toupper(pos.board[i])!='K')onlyKing=false;
   if(onlyKing){over="Süre / beraberlik";result="1/2-1/2";return;}
  }
  result=pos.white?"0-1":"1-0";over=state.timeout?(pos.white?"Süre / Siyah kazandı":"Süre / Beyaz kazandı"):(pos.white?"Mat / Siyah kazandı":"Mat / Beyaz kazandı");return;
 }
 int reps=0;for(int i=state.n;i>=0;i-=2)if(keys[i]==keys[state.n])reps++;
 if(!count)over="Pat";else if(insufficient(pos))over="Yetersiz taş";
 else if(reps>=3)over="Üç tekrar";else if(pos.half>=100)over="50 hamle";
 if(over)result="1/2-1/2";else if(state.n>=LIMIT)over="Kayıt dolu";
}
static void syncNow(){
 selected=-1;waiting=hasHint=false;synced=physical&&online&&!memcmp(scan,pos.board,64);
 planAt=millis()+360;lastTick=millis();stopEngine();change();
}
static uint32_t initialMs(){return minutes[state.opt.mode]*60000UL;}
static void renew(){
 state.n=0;state.ms[0]=state.ms[1]=initialMs();
 state.timeout=0;pos=Position();page=0;paused=false;menu=CLOSED;completed=0;
 for(auto& a:reports)a.depth=0;
 recalc();syncNow();
}
static bool saveSlot(bool automatic){
 state.crc=state.digest();const char* name=automatic?"resume2":"save2";
 return flashReady&&flash.putBytes(name,&state,state.length())==state.length();
}
static void checkpoint(){if(!saveSlot(true))tell("Oto kayıt hatası");}
static void play(Move m,bool replay=false){
 if(state.n>=LIMIT||over)return;
 Position next=apply(pos,m);
 int replies=generate(next,replyMoves);
 san(pos,m,legal,count,next,replies,historyText[state.n]);
 if(!replay){
  uint32_t& remain=state.ms[pos.white?0:1];
  if(state.opt.mode)remain+=bonus[state.opt.increment]*1000UL;
  uint32_t secs=(remain+999)/1000;
  state.log[state.n]=Entry{m,(uint8_t)(secs>>8),(uint8_t)secs,(uint8_t)botTurn()};
 }
 reports[state.n].depth=0;state.n++;pos=next;
 page=0;selected=-1;waiting=hasHint=false;menu=CLOSED;stopEngine();recalc();lastTick=millis();planAt=millis()+360;change();
 if(!replay&&(over||state.n==1||!(state.n%4)))checkpoint();
}
static Position atPly(int n){
 Position p;for(int i=0;i<n;i++)p=apply(p,state.log[i].m);return p;
}
static bool validate(const Archive& a,size_t size){
 if(a.mark!=magic||a.n>LIMIT||!a.opt.valid()||a.timeout>1||a.length()!=size||a.crc!=a.digest())return false;
 if(a.ms[0]>6000000||a.ms[1]>6000000)return false;
 Position p;
 for(int k=0;k<a.n;k++){
  int n=generate(p,replyMoves);bool ok=false;
  for(int j=0;j<n;j++)if(same(replyMoves[j],a.log[k].m)){ok=true;break;}
  if(!ok||a.log[k].byBot>1)return false;
  p=apply(p,a.log[k].m);
 }
 return true;
}
static void restore(const Archive& a){
 state.opt=a.opt;renew();
 for(int i=0;i<a.n;i++){state.log[i]=a.log[i];play(a.log[i].m,true);}
 state.ms[0]=a.ms[0];state.ms[1]=a.ms[1];state.timeout=a.timeout;recalc();paused=!over;syncNow();
}
static void loadGame(){
 const char* name=autoSlot?"resume2":"save2";size_t sz=flashReady?flash.getBytesLength(name):0;
 if(sz<20||sz>sizeof copyGame||flash.getBytes(name,&copyGame,sz)!=sz||!validate(copyGame,sz)){
  tell("Kayıt yok / hatalı");return;
 }
 restore(copyGame);tell("Kayıt açıldı");
}
static void takeBack(){
 if(!state.n)return;
 copyGame=state;copyGame.timeout=0;
 do{copyGame.n--;}while(copyGame.n&&state.opt.bot&&copyGame.log[copyGame.n].byBot);
 for(int i=0;i<2;i++){
  int k=copyGame.n-1;if(k>=0&&(k%2)!=i)k--;
  copyGame.ms[i]=initialMs();
  if(k>=0){auto& a=copyGame.log[k];copyGame.ms[i]=1000UL*(256*a.secondsHi+a.secondsLo);}
 }
 restore(copyGame);paused=false;checkpoint();tell("Geri alındı");
}
static void outputPGN(){
 bool hadBot[2]={},hadPlayer[2]={};
 for(int i=0;i<state.n;i++)(state.log[i].byBot?hadBot:hadPlayer)[i%2]=true;
 const char* names[2]={"White","Black"};
 for(int i=0;i<2;i++)if(hadBot[i])names[i]=hadPlayer[i]?"Player + Gambit Bot":"Gambit Bot";
 Serial.printf("[Event \"Gambit 15.6\"]\n[Site \"?\"]\n[Date \"????.??.??\"]\n[Round \"1\"]\n[White \"%s\"]\n[Black \"%s\"]\n[Result \"%s\"]\n",names[0],names[1],result);
 if(state.opt.mode)Serial.printf("[TimeControl \"%d+%d\"]\n",minutes[state.opt.mode]*60,bonus[state.opt.increment]);
 else Serial.println("[TimeControl \"-\"]");
 Serial.println("");
 for(int i=0;i<state.n;i++){
  if(!(i%2))Serial.printf("%d. ",i/2+1);
  Serial.printf("%s%s",historyText[i],i%8==7?"\n":" ");
 }
 Serial.println(result);tell("PGN hazır");
}
static void timerTick(){
 uint32_t now=millis(),dt=now-lastTick;lastTick=now;
 if(!state.n||!state.opt.mode||over||paused||waiting||(physical&&!synced)||(menu!=CLOSED&&menu!=PROMOTE))return;
 uint32_t& left=state.ms[pos.white?0:1];
 if(dt>=left){left=0;state.timeout=1;menu=CLOSED;selected=-1;stopEngine();recalc();checkpoint();change();}
 else left-=dt;
}
static void acceptScan(){
 if(!physical||!online||menu!=CLOSED||paused||over)return;
 bool home=!memcmp(scan,pos.board,64);
 if(!synced){
  synced=home;if(home){lastTick=millis();planAt=millis()+360;}
  change();return;
 }
 selected=-1;
 if(home){change();return;}
 if(!strchr(scan,'?')){
  if(waiting){
   if(!memcmp(apply(pos,pending).board,scan,64)){play(pending);return;}
  }else if(!botTurn()){
   int match=identify(pos,legal,count,scan);
   if(match>=0){play(legal[match]);return;}
  }
  if(!botTurn())for(int i=0;i<64;i++)
   if(scan[i]=='.'&&own(pos.board[i],pos.white))selected=i;
 }
 change();
}
static uint32_t goodFrames=0,badFrames=0;
static void serialScan(){
 static char input[76],candidate[65]={};static uint8_t used=0;static uint32_t since=0;static int stable=0;
 while(Serial1.available()){
  char ch=Serial1.read();
  if(ch=='\r')continue;
  if(ch!='\n'){if(used<75)input[used++]=ch;continue;}
  input[used]=0;used=0;
  if(!validMini(input)){badFrames++;continue;}
  goodFrames++;
  if(millis()-received>350||memcmp(input+2,candidate,64)){
   memcpy(candidate,input+2,64);since=millis();stable=0;
  }
  received=millis();if(stable<10)stable++;
  if(received-since<185||stable<4)continue;
  if(!online||memcmp(scan,candidate,64)){
   memcpy(scan,candidate,64);online=true;
   if(physical)acceptScan();
   if(menu==TEST)change();
  }
 }
 if(online&&millis()-received>1100){
  online=false;
  if(physical&&menu!=REVIEW)syncNow();
  if(menu==TEST)change();
 }
}
static void selectPly(int i){
 if(i<0||i>=state.n)return;
 focusPly=i;view=atPly(i);alternative=showAfter=practice=false;
 tryFrom=tryTo=-1;tryVerdict=0;
 if(job==ANALYSE&&!reports[i].depth&&i!=workPly)stopEngine();
 change();
}
static void reviewStart(int i){
 if(!state.n){tell("Önce hamle yap");return;}
 if(i>=state.n)i=state.n-1;
 stopEngine();menu=REVIEW;selectPly(i);if(!over)checkpoint();
}
static int worstPly(){
 int k=-1;for(int i=0;i<state.n;i++)if(reports[i].depth&&
  (!state.opt.bot||!state.log[i].byBot)&&(k<0||reports[i].loss()>reports[k].loss()))k=i;
 return k<0?focusPly:k;
}
static void think(Job type){
 stopEngine();started=millis();job=type;
 if(type==ANALYSE){
  int i=focusPly;if(reports[i].depth)for(i=0;i<state.n&&reports[i].depth;i++){}
  if(i>=state.n){stopEngine();return;}
  workPly=i;engine.start(atPly(i),2,&state.log[i].m);
 }else engine.start(pos,type==HELP?2:state.opt.strength);
}
static void processJob(){
 if(menu==REVIEW){
  if(job==IDLE&&completed<state.n)think(ANALYSE);
 }else{
  if(menu!=CLOSED||over||paused||waiting||(physical&&!synced))return;
  if(job==IDLE&&botTurn()&&int32_t(millis()-planAt)>=0)think(BOTMOVE);
 }
 if(job==IDLE)return;
 uint32_t begin=micros();
 int cap=job==ANALYSE?144:192;
 while(engine.running&&cap--&&uint32_t(micros()-begin)<3200)engine.step();
 uint32_t span=micros()-begin;if(span>maxSlice)maxSlice=span;
 bool outOfTime=job!=ANALYSE&&engine.answer.depth&&(millis()-started>1150||engine.nodes>10000);
 if(engine.running&&!outOfTime)return;
 Job done=job;stopEngine();auto a=engine.answer;
 if(done==ANALYSE){
  if(a.depth){reports[workPly]=a;completed++;}
  dirty=true;if(workPly==focusPly)boardDirty=true;
  return;
 }
 timerTick();if(over)return;
 if(done==HELP){hasHint=true;hint=a.best;change();return;}
 if(physical){pending=a.best;waiting=true;acceptScan();change();}
 else play(a.best);
}

