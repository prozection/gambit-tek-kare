#pragma once
#include "ui.h"
static bool hit(int x,int y,int a,int b,int w,int h){return x>=a&&x<a+w&&y>=b&&y<b+h;}
static void reopen(bool align=false){
 stopEngine();menu=CLOSED;lastTick=millis();change();
 if(align)syncNow();else if(physical)acceptScan();
}
static void openMenu(Menu m){stopEngine();selected=-1;hasHint=false;menu=m;change();}
static void answerMove(Move m){
 bool ok=same(m,reports[focusPly].best);tryVerdict=ok?2:1;
 tryFrom=tryTo=-1;if(ok){practice=false;alternative=showAfter=true;}change();
}
static void tryMove(int x,int y){
 if(hit(x,y,459,410,326,47)){practice=false;alternative=showAfter=x>=623;tryVerdict=0;change();return;}
 if(tryTo>=0){
  for(int j=0;j<4;j++)if(hit(x,y,463+161*(j%2),165+65*(j/2),155,55))
   answerMove(Move{uint8_t(tryFrom),uint8_t(tryTo),"QRBN"[j]});
  return;
 }
 if(!hit(x,y,leftEdge,topEdge,SW*8,SH*8))return;
 int i=rotateIndex((y-topEdge)/SH*8+(x-leftEdge)/SW);
 for(int j=0;j<tryCount;j++)if(candidates[j].from==tryFrom&&candidates[j].to==i){
  if(candidates[j].promotion){tryTo=i;change();}else answerMove(candidates[j]);
  return;
 }
 tryFrom=own(view.board[i],view.white)&&i!=tryFrom?i:-1;tryVerdict=0;change();
}
static void touch(int x,int y){
 notice[0]=0;dirty=true;
 if(menu==REVIEW){
  if(practice){tryMove(x,y);return;}
  if(hit(x,y,459,152,326,40)){alternative=x>=623&&reports[focusPly].depth;change();}
  else if(hit(x,y,459,199,326,38)){showAfter=x>=623;change();}
  else if(hit(x,y,462,278,320,69))selectPly((x-462)*state.n/320);
  else if(hit(x,y,459,386,326,37))selectPly(x<536?focusPly-1:x>=706?focusPly+1:worstPly());
  else if(hit(x,y,459,431,326,36)){
   if(x>=623)reopen(physical);
   else if(reports[focusPly].depth){
    alternative=showAfter=false;practice=true;tryFrom=tryTo=-1;
    tryVerdict=0;tryCount=generate(view,candidates);change();
   }
  }
  return;
 }
 if(menu!=CLOSED){
  if(hit(x,y,463,402,(menu==TEST||menu==OPTIONS)?319:151,54)){reopen(menu==TEST);return;}
  if(menu==PROMOTE){
   for(int i=0;i<4;i++)if(hit(x,y,469+157*(i%2),110+75*(i/2),148,60)){
    for(int j=0;j<count;j++)if(legal[j].from==promoFrom&&legal[j].to==promoTo&&legal[j].promotion=="QRBN"[i]){play(legal[j]);return;}
   }
   return;
  }
  if(menu==TEST)return;
  if(menu==OPTIONS){
   if(hit(x,y,462,64,154,50))openMenu(SAVE);
   else if(hit(x,y,628,64,154,50)){autoSlot=false;openMenu(LOAD);}
   else if(hit(x,y,462,123,154,50)){reopen();if(!over&&!botTurn()&&!paused&&(!physical||synced))think(HELP);else tell("Sıranı bekle");}
   else if(hit(x,y,628,123,154,50))openMenu(RESET);
   else if(hit(x,y,462,182,320,50))openMenu(TEST);
   else if(hit(x,y,462,241,320,50)){if(!state.n)reopen();reviewStart(state.n-1);}
   return;
  }
  if(menu==NEWGAME){
   for(int i=0;i<3;i++){
    if(hit(x,y,459+111*i,85,104,39)){nextOpt.side=i==1;nextOpt.bot=i!=2;}
    if(nextOpt.bot&&hit(x,y,459+111*i,341,104,40))nextOpt.strength=i+1;
   }
   for(int i=0;i<6;i++)if(hit(x,y,459+111*(i%3),169+43*(i/3),104,38)){nextOpt.mode=i;if(!i)nextOpt.increment=0;}
   for(int i=0;i<4;i++)if(nextOpt.mode&&hit(x,y,459+83*i,259,78,38))nextOpt.increment=i;
  }
  if(menu==LOAD&&hit(x,y,462,120,320,119))autoSlot=y>=180;
  if(hit(x,y,628,402,154,54)){
   Menu previous=menu;menu=CLOSED;
   if(previous==LOAD){loadGame();if(physical)syncNow();}
   if(previous==SAVE){tell(saveSlot(false)?"Kaydedildi":"Kayıt hatası");if(physical)acceptScan();}
   if(previous==UNDO)takeBack();
   if(previous==NEWGAME||previous==RESET){if(previous==NEWGAME)state.opt=nextOpt;renew();}
   lastTick=millis();change();
  }
  return;
 }
 if(hit(x,y,leftEdge,topEdge,SW*8,SH*8)){
  if(physical||over||paused||botTurn())return;
  int i=rotateIndex(((y-topEdge)/SH)*8+(x-leftEdge)/SW);
  if(selected>=0)for(int k=0;k<count;k++)if(legal[k].from==selected&&legal[k].to==i){
   if(legal[k].promotion){promoFrom=selected;promoTo=i;openMenu(PROMOTE);}else play(legal[k]);
   return;
  }
  hasHint=false;stopEngine();selected=own(pos.board[i],pos.white)&&selected!=i?i:-1;change();return;
 }
 if(hit(x,y,458,41,329,39)){
  if(physical!=(x>=623)){physical=x>=623;syncNow();}
 }else if(hit(x,y,458,86,329,39)){
  if(state.opt.bot!=(x<623)){state.opt.bot=x<623;syncNow();}
 }else if(hit(x,y,590,131,65,40)&&!over){
  paused=!paused;selected=-1;if(!paused)acceptScan();else checkpoint();lastTick=millis();change();
 }else if(hit(x,y,458,177,106,39)){nextOpt=state.opt;openMenu(NEWGAME);}
 else if(hit(x,y,570,177,106,39)){if(state.n)openMenu(UNDO);else tell("Hamle yok");}
 else if(hit(x,y,682,177,105,39))openMenu(OPTIONS);
 else if(hit(x,y,572,241,81,35))outputPGN();
 else if(hit(x,y,659,241,128,35))reviewStart(state.n-1);
 else if(hit(x,y,504,281,273,140))reviewStart(2*(firstRow()+(y-281)/28)+(x>=639));
 else if(hit(x,y,458,431,98,38)){if((page+1)*10<state.n)page++;}
 else if(hit(x,y,562,431,121,38))page=0;
 else if(hit(x,y,689,431,98,38)&&page)page--;
}
void setup(){
 Serial.begin(115200);
 initDisplay();lcd.setSwapBytes(true);lcd.fillScreen(BG);
 flashReady=flash.begin("gambitmini",false);
 renew();
 if(flashReady&&flash.getBytesLength("resume2"))tell("Kayıt / Menü > Yükle");
}
void loop(){
 timerTick();serialScan();
 int x,y;if(touchPoint(x,y))touch(x,y);
 if(Serial.available()){
  char cmd=Serial.read();
  if(cmd=='P')outputPGN();
  #ifdef ARDUINO
  if(cmd=='D')Serial.printf("GM2 GT911=%02X heap=%u minHeap=%u psramFree=%u stackMin=%u sliceMaxUs=%u frames=%u rejected=%u\n",unsigned(tp),unsigned(ESP.getFreeHeap()),unsigned(ESP.getMinFreeHeap()),unsigned(ESP.getFreePsram()),unsigned(uxTaskGetStackHighWaterMark(NULL)),unsigned(maxSlice),unsigned(goodFrames),unsigned(badFrames));
  #endif
 }
 if(notice[0]&&int32_t(millis()-noticeUntil)>=0){notice[0]=0;dirty=true;}
 processJob();
 if(boardDirty)drawBoard();
 static int32_t shown=-1;static uint32_t lastDraw=0,testDraw=0;
 int32_t now=(state.ms[pos.white?0:1]+999)/1000;
 if(menu==TEST&&millis()-testDraw>750){dirty=true;testDraw=millis();}
 if(dirty&&(menu!=REVIEW||job!=ANALYSE||millis()-lastDraw>110)){
  dirty=false;if(menu==CLOSED)drawMain();else drawMenu();
  shown=now;lastDraw=millis();
 }else if(menu==CLOSED&&shown!=now){clockText(pos.white?0:1);shown=now;}
 delay(job==IDLE?12:2);
}

