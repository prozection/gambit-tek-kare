#pragma once
#include "match.h"
static const uint16_t BG=0x08E3,CARD=0x1125,BUTTON=0x21E7,INK=0x0924,WHITE=0xFFDE,
 DIM=0xAE58,ACC=0xB757,MINT=0x8795,AMBER=0xFE0A,RED=0xFBAC,LIGHT=0xF79B,DARK=0x7D12;
static void label(int x,int y,const char* s,uint16_t fg=WHITE,uint16_t bg=CARD){native_text(x,y,s,fg,bg);}
static void key(int x,int y,int w,int h,const char* s,bool active=false){
 uint16_t fill=active?ACC:BUTTON;
 lcd.fillRoundRect(x,y,w,h,7,fill);label(x+w/2,y+h/2,s,active?INK:WHITE,fill);
}



static Move reviewMove(){
 return alternative&&reports[focusPly].depth?reports[focusPly].best:state.log[focusPly].m;
}
static void drawBoard(){
 bool test=menu==TEST,review=menu==REVIEW;
 Position shown=review?view:pos;Move hi{};bool highlight=false;uint16_t dest=AMBER;
 if(review){hi=reviewMove();if(showAfter)shown=apply(shown,hi);highlight=true;dest=alternative?MINT:AMBER;}
 else if(waiting||hasHint){hi=waiting?pending:hint;highlight=true;dest=MINT;}
 else if(state.n){hi=state.log[state.n-1].m;highlight=true;dest=state.log[state.n-1].byBot?MINT:AMBER;}
 bool inCheck=check(shown,shown.white);
 if(review&&practice)highlight=false;
 uint64_t targets=0;
 if(review&&practice&&tryFrom>=0)for(int k=0;k<tryCount;k++)
   if(candidates[k].from==tryFrom)targets|=1ULL<<candidates[k].to;
 if(selected>=0&&!test&&!review)for(int k=0;k<count;k++)if(legal[k].from==selected)targets|=1ULL<<legal[k].to;
 static uint32_t previous[64]{};
 for(int q=0;q<64;q++){
  int i=rotateIndex(q),x=leftEdge+file(q)*SW,y=topEdge+rank(q)*SH;
  uint16_t color=(rank(i)+file(i))%2?DARK:LIGHT;
  if(highlight){if(i==hi.from)color=0xFEF1;if(i==hi.to)color=dest;}
  if(i==selected&&!review)color=AMBER;
  if(review&&practice&&i==tryFrom)color=AMBER;
  if(inCheck&&shown.board[i]==(shown.white?'K':'k'))color=RED;
  char c=test?(online?scan[i]:'.'):shown.board[i];
  bool diff=!review&&!test&&physical&&online&&scan[i]!=c;
  if(test)color=!online?DARK:c=='?'?RED:c=='.'?LIGHT:MINT;
  bool show=c!='.'&&c!='?'&&(test||review||!physical||!online||diff);
  bool warn=diff&&i!=selected&&!waiting;
  bool target=(targets>>i)&1;
  bool source=highlight&&i==hi.from&&(!show||review);
  uint32_t id=uint32_t(color)<<16|uint8_t(c)|(show?256:0)|(warn?512:0)|(target?1024:0)|(source?2048:0);
  previous[q]=id;native_cell(q,id,flipped());
 }
 boardDirty=false;
}
static void clockText(int index){
 char txt[24];int secs=(state.ms[index]+999)/1000;
 if(state.opt.mode)snprintf(txt,sizeof txt,"%s %02d:%02d",index?"Siyah":"Beyaz",secs/60,secs%60);
 else snprintf(txt,sizeof txt,"%s  --:--",index?"Siyah":"Beyaz");
 bool active=!over&&int(!pos.white)==index;
 uint16_t fill=active?WHITE:BUTTON;
 int x=index?661:458;
 lcd.fillRoundRect(x,131,126,40,7,fill);label(x+63,151,txt,active?INK:WHITE,fill);
}
static void describe(Move m,char* buf,int size,const char* tag){
 char a[3],b[3];notation(m.from,a);notation(m.to,b);
 snprintf(buf,size,"%s %s > %s %c",tag,a,b,m.promotion?m.promotion:' ');
}
static void statusText(){
 char buf[64];const char* msg=buf;uint16_t ink=MINT;
 if(notice[0])msg=notice;
 else if(!tp)msg="GT911 yok";
 else if(over)msg=over;
 else if(paused)msg="Duraklatıldı";
 else if(physical&&!online){msg="Sensör bekleniyor";ink=AMBER;}
 else if(waiting)describe(pending,buf,sizeof buf,"Bot");
 else if(physical&&(!synced||(!botTurn()&&memcmp(scan,pos.board,64)&&selected<0))){
  int wrong=0,unknown=0;
  for(int i=0;i<64;i++){wrong+=pos.board[i]!=scan[i];unknown+=scan[i]=='?';}
  snprintf(buf,sizeof buf,unknown?"%d temas belirsiz":"%d kareyi düzelt",unknown?unknown:wrong);ink=AMBER;
 }else if(job==HELP)msg="İpucu aranıyor";
 else if(hasHint)describe(hint,buf,sizeof buf,"İpucu");
 else if(botTurn())msg="Bot düşünüyor";
 else snprintf(buf,sizeof buf,"%s%s",check(pos,pos.white)?"Şah! ":"",pos.white?"Beyaz oynar":"Siyah oynar");
 label(675,22,msg,ink);
}
static int firstRow(){int n=(state.n+1)/2-5-page*5;return n>0?n:0;}
static void drawMain(){
 lcd.fillRect(448,4,349,473,BG);
 lcd.fillRoundRect(448,4,349,222,11,CARD);
 statusText();
 key(458,41,161,39,"Dokunmatik",!physical);key(626,41,161,39,"Fiziksel",physical);
 char s[30];snprintf(s,sizeof s,"Bot  ·  %d",state.opt.strength);
 key(458,86,161,39,s,state.opt.bot);key(626,86,161,39,"2 Kişi",!state.opt.bot);
 clockText(0);key(590,131,65,40,paused?"Oyna":"Dur",paused);clockText(1);
 key(458,177,106,39,"Yeni oyun",true);key(570,177,106,39,"Geri al");key(682,177,105,39,"Menü");
 lcd.fillRoundRect(448,233,349,244,11,CARD);
 label(508,257,"Hamleler");key(572,241,81,35,"PGN");key(659,241,128,35,"İncele",state.n>0);
 int first=firstRow();
 for(int j=0;j<5&&2*(first+j)<state.n;j++){
  int ply=(first+j)*2,y=295+j*28;snprintf(s,sizeof s,"%d.",first+j+1);label(483,y,s,DIM);
  for(int k=0;k<2&&ply+k<state.n;k++){
   int cx=570+137*k;bool last=ply+k==state.n-1;
   if(last)lcd.fillRoundRect(cx-62,y-13,124,26,6,0x42A5);
   label(cx,y,historyText[ply+k],last?AMBER:WHITE,last?0x42A5:CARD);
  }
 }
 if(!state.n){label(622,337,"İlk hamleni yap",ACC);label(622,371,"Taşı ve hedefi seç",DIM);}
 key(458,431,98,38,"Geri");key(562,431,121,38,"Son");key(689,431,98,38,"İleri");
}
static uint16_t rateColor(int k){return k==0?MINT:k==1?ACC:k==2?AMBER:RED;}
static void drawReview(){
 char s[56],txt[22],best[18];const Analysis& a=reports[focusPly];
 auto turn=state.log[focusPly].m;
 if(practice){
  label(622,40,"Tekrar dene",AMBER);
  snprintf(s,sizeof s,"%d. hamle  /  %s",focusPly/2+1,view.white?"Beyaz":"Siyah");label(622,85,s,ACC);
  if(tryTo>=0){
   label(622,130,"Terfi taşı seç");
   const char* names[]={"Vezir","Kale","Fil","At"};
   for(int i=0;i<4;i++)key(463+161*(i%2),165+65*(i/2),155,55,names[i]);
  }else{
   label(622,150,"Botun önerisini bul.");
   label(622,189,"Taşı ve hedefi seç.",DIM);
   if(tryVerdict)label(622,252,"Farklı bir hamle. Tekrar dene.",AMBER);
   label(622,320,"Oyun kaydın değişmez.",DIM);
  }
  key(459,410,159,47,"Vazgeç");key(625,410,160,47,"Çözümü gör",true);
  return;
 }
 label(550,31,"Oyun incelemesi",AMBER);
 snprintf(s,sizeof s,"%d / %d",completed,state.n);label(726,31,s,DIM);
 lcd.fillRect(462,55,320,4,BUTTON);lcd.fillRect(462,55,320*completed/state.n,4,MINT);
 snprintf(s,sizeof s,"%d%s %s",focusPly/2+1,focusPly%2?"...":".",historyText[focusPly]);label(534,87,s);
 int level=category(a,turn);
 label(703,87,tryVerdict==2?"Buldun!":a.depth?grade(level):"İnceleniyor",tryVerdict==2?MINT:a.depth?rateColor(level):DIM);
 if(a.depth){
  int n=generate(view,replyMoves);Position next=apply(view,a.best);
  static Move temp[224];san(view,a.best,replyMoves,n,next,generate(next,temp),best);
  snprintf(s,sizeof s,"Öneri   %s",best);label(542,124,s,MINT);
  int loss=a.loss();
  if(loss>20000)strcpy(txt,a.actual< -20000?"Mat tehdidi":"Mat kaçtı");else snprintf(txt,sizeof txt,"Kayıp %d,%02d",loss/100,loss%100);
  label(705,124,txt,DIM);
 }else label(622,124,"Hamleler taranıyor",DIM);
 key(459,152,159,40,"Oynanan",!alternative);key(625,152,160,40,"Öneri",alternative);
 key(459,199,159,38,"Önce",!showAfter);key(625,199,160,38,"Sonra",showAfter);
 label(622,262,"Hata büyüklüğü / hamle sırası",DIM);
 lcd.fillRect(462,284,320,57,BG);
 int bad[2]{},ok[2]{};
 for(int i=0;i<state.n;i++){
  if(!reports[i].depth)continue;
  int k=category(reports[i],state.log[i].m);
  if(k>=3)bad[i%2]++;if(k<=1)ok[i%2]++;
  int x=462+i*320/state.n,w=320/state.n;if(w>1)w--;if(w<1)w=1;
  int h=6+11*k;lcd.fillRect(x,339-h,w,h,rateColor(k));
 }
 int at=462+(2*focusPly+1)*160/state.n;lcd.fillRect(at,282,2,60,WHITE);
 snprintf(s,sizeof s,"Hata   Beyaz %d    /    Siyah %d",bad[0],bad[1]);label(622,363,s,WHITE);
 key(459,386,74,37,"<");key(539,386,164,37,"Kritik hamle");key(709,386,76,37,">");
 key(459,431,159,36,"Tekrar dene",a.depth);key(625,431,160,36,"Oyuna dön",true);
}
static void drawMenu(){
 lcd.fillRect(448,4,349,473,BG);lcd.fillRoundRect(448,4,349,473,11,CARD);
 if(menu==REVIEW){drawReview();return;}
 const char* heading=menu==NEWGAME?"Yeni oyun":menu==RESET?"Tahta sıfırlansın mı?":menu==LOAD?"Oyun yükle":menu==SAVE?"Konumu kaydet":menu==PROMOTE?"Terfi taşı seç":menu==OPTIONS?"Oyun menüsü":menu==UNDO?"Hamle geri alınsın mı?":"Sensör testi";
 label(622,29,heading,AMBER);
 if(menu==NEWGAME){
  const char* sides[]={"Beyaz","Siyah","2 Kişi"},*levels[]={"Kolay","Orta","Zor"};
  label(622,65,"Senin rengin / rakip",DIM);
  for(int i=0;i<3;i++)key(459+111*i,85,104,39,sides[i],i==(nextOpt.bot?nextOpt.side:2));
  label(622,149,"Oyuncu başına süre",DIM);
  for(int i=0;i<6;i++){
   char m[16];if(i)snprintf(m,sizeof m,"%d dk",minutes[i]);else strcpy(m,"Süresiz");
   key(459+111*(i%3),169+43*(i/3),104,38,m,nextOpt.mode==i);
  }
  for(int i=0;i<4;i++){char m[15];snprintf(m,sizeof m,"+%d sn",bonus[i]);key(459+83*i,259,78,38,m,nextOpt.mode&&nextOpt.increment==i);}
  label(622,321,nextOpt.bot?"Bot seviyesi":"Aynı ekranda iki oyuncu",DIM);
  if(nextOpt.bot)for(int i=0;i<3;i++)key(459+111*i,341,104,40,levels[i],nextOpt.strength==i+1);
 }else if(menu==OPTIONS){
  key(462,64,154,50,"Kaydet");key(628,64,154,50,"Yükle");
  key(462,123,154,50,"İpucu",true);key(628,123,154,50,"Sıfırla");
  key(462,182,320,50,"Sensör testi");
  key(462,241,320,50,"Oyun incelemesi",state.n);
  label(622,329,"Oto kayıt her 4 yarım hamlede",DIM);
  label(622,360,"ve duraklatınca güncellenir.",DIM);
 }else if(menu==TEST){
  label(622,81,online?"C3 verisi alınıyor":"C3 verisi yok",online?MINT:RED);
  int n=0,unknown=0;for(int i=0;i<64&&online;i++){unknown+=scan[i]=='?';n+=scan[i]!='.'&&scan[i]!='?';}
  char s[40];snprintf(s,sizeof s,"Tanındı  %d   /   Belirsiz  %d",n,unknown);label(622,128,s);
  snprintf(s,sizeof s,"Paket  %d   /   Hata  %d",int(goodFrames),int(badFrames));label(622,163,s,DIM);
  label(622,221,"Yeşil / tanınan taş",MINT);
  label(622,256,"Kırmızı / belirsiz temas",RED);label(622,291,"Açık / boş kare",WHITE);
  label(622,350,"Çıkışta dizilim kontrol edilir.",DIM);
 }else if(menu==LOAD){
  key(462,120,320,54,"Elle kaydedilen",!autoSlot);key(462,185,320,54,"Otomatik kayıt",autoSlot);
  label(622,290,"Açık oyun değişecek.",DIM);
 }else if(menu==RESET||menu==UNDO||menu==SAVE){
  label(622,176,menu==SAVE?"Önceki kaydın üzerine yazılır.":menu==UNDO?"Saatler de geri alınır.":"Açık oyun değişecek.",DIM);
 }else if(menu==PROMOTE){
  const char* s[]={"Vezir","Kale","Fil","At"};
  for(int i=0;i<4;i++)key(469+157*(i%2),110+75*(i/2),148,60,s[i],i==0);
 }
 bool single=menu==TEST||menu==OPTIONS;
 key(463,402,single?319:151,54,single?"Kapat":"Vazgeç");
 if(!single&&menu!=PROMOTE)key(628,402,154,54,menu==NEWGAME?"Başla":"Onayla",true);
}
