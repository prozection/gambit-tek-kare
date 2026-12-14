#pragma once
#include <stdint.h>
#include <string.h>
#include <stdio.h>
#include <ctype.h>
#include <stdlib.h>
namespace mini {
struct Move { uint8_t from,to; char promotion; };
struct Position {
 char board[65]="rnbqkbnrpppppppp................................PPPPPPPPRNBQKBNR";
 bool white=true;
 uint8_t rights=15;
 int8_t ep=-1;
 uint16_t half=0;
};
inline bool light(char c){return c>='A'&&c<='Z';}
inline bool own(char c,bool white){return c!='.'&&light(c)==white;}
inline int rank(int i){return i>>3;}
inline int file(int i){return i&7;}
inline bool inside(int f,int r){return (unsigned)f<8&&(unsigned)r<8;}
inline void notation(int i,char *s){s[0]='a'+file(i);s[1]='8'-rank(i);s[2]=0;}
inline int indexOf(const char *s){return s[0]-'a'+8*('8'-s[1]);}
inline char forSide(char c,bool white){return white?c:tolower(c);}
static const int8_t directions[16][2]={
 {1,0},{-1,0},{0,1},{0,-1},{1,1},{-1,1},{1,-1},{-1,-1},
 {2,1},{2,-1},{-2,1},{-2,-1},{1,2},{-1,2},{1,-2},{-1,-2}};
inline bool attacked(const Position& p,int s,bool byWhite){
 for(int i=0;i<16;i++){
  int x=file(s),y=rank(s);
  for(int n=1;n<8;n++){
   x+=directions[i][0];y+=directions[i][1];
   if(!inside(x,y))break;
   char piece=p.board[y*8+x];
   if(piece=='.'){if(i>=8)break;continue;}
   if(!own(piece,byWhite))break;
   char c=toupper(piece);
   if(i>=8){if(c=='N')return true;break;}
   if(c=='Q'||(n==1&&c=='K')||(i<4&&c=='R')||(i>=4&&c=='B'))return true;
   if(i>=4&&n==1&&c=='P'&&y==rank(s)+(byWhite?1:-1))return true;
   break;
  }
 }
 return false;
}
inline bool check(const Position& p,bool white){
 const char* k=strchr(p.board,white?'K':'k');
 return !k||attacked(p,int(k-p.board),!white);
}
inline Position apply(const Position& original,Move m){
 Position p=original;
 int a=m.from,b=m.to;
 const char v=p.board[a]; const char c=toupper(v);
 p.half=(c=='P'||p.board[b]!='.')?0:p.half+1;
 if(c=='P'&&b==p.ep&&file(a)!=file(b)&&p.board[b]=='.')p.board[b+(p.white?8:-8)]='.';
 p.ep=(c=='P'&&abs(a-b)==16)?(a+b)/2:-1;
 if(c=='K'){
  p.rights&=p.white?12:3;
  if(abs(a-b)==2){int r=b>a?a+3:a-4;p.board[(a+b)/2]=p.board[r];p.board[r]='.';}
 }
 const int corners[4]={63,56,7,0};
 for(int i=0;i<4;i++)if(a==corners[i]||b==corners[i])p.rights&=~(1<<i);
 p.board[a]='.';p.board[b]=m.promotion?forSide(m.promotion,p.white):v;
 p.white=!p.white;
 return p;
}
inline int generate(const Position& p,Move *out,bool one=false){
 int count=0;
 auto add=[&](int a,int b,char promotion){
  Move m{(uint8_t)a,(uint8_t)b,promotion};
  if(count<222&&!check(apply(p,m),p.white))out[count++]=m;
 };
 for(int a=0;a<64;a++){
  if(one&&count)return 1;
  if(!own(p.board[a],p.white))continue;
  char c=toupper(p.board[a]); int x=file(a),y=rank(a);
  if(c=='P'){
   int dy=p.white?-1:1,ny=y+dy;
   for(int dx=-1;dx<=1;dx++){
    if(!inside(x+dx,ny))continue;
    int b=8*ny+x+dx;
    if(dx==0?p.board[b]!='.':(!own(p.board[b],!p.white)&&b!=p.ep))continue;
    if(ny==0||ny==7){for(const char *t="QRBN";*t;t++)add(a,b,*t);}
    else add(a,b,0);
    if(!dx&&y==(p.white?6:1)&&p.board[b+dy*8]=='.')add(a,b+dy*8,0);
   }
   continue;
  }
  int first=c=='N'?8:c=='B'?4:0,last=c=='N'?16:c=='R'?4:8;
  for(int i=first;i<last;i++){
   for(int n=1;n<8;n++){
    int u=x+n*directions[i][0],v=y+n*directions[i][1];if(!inside(u,v))break;
    int b=v*8+u;
    if(own(p.board[b],p.white))break;
    add(a,b,0);
    if(c=='N'||c=='K'||p.board[b]!='.')break;
   }
  }
  if(c=='K'&&a==(p.white?60:4)&&!check(p,p.white)){
   for(int k=0;k<2;k++){
    int dir=k?-1:1,flag=1<<(k+(p.white?0:2));
    if((p.rights&flag)&&p.board[a+(k?-4:3)]==forSide('R',p.white)
       &&p.board[a+dir]=='.'&&p.board[a+2*dir]=='.'&&(!k||p.board[a-3]=='.')
       &&!attacked(p,a+dir,!p.white))add(a,a+2*dir,0);
   }
  }
 }
 return count;
}
inline bool same(Move a,Move b){return a.from==b.from&&a.to==b.to&&a.promotion==b.promotion;}
inline int value(char c){
 switch(toupper(c)){case 'P':return 100;case 'N':return 318;case 'B':return 330;case 'R':return 500;case 'Q':return 900;default:return 0;}
}
inline bool insufficient(const Position& p){
 int minors=0;bool knight=false;int colors=0;
 for(int i=0;i<64;i++){
  char c=toupper(p.board[i]);if(c=='K'||c=='.')continue;
  if(c!='B'&&c!='N')return false;
  minors++;knight|=c=='N';colors|=1<<((file(i)+rank(i))%2);
 }
 return minors<=1||(!knight&&colors!=3);
}
inline int evaluate(const Position& p){
 int s=0;
 for(int i=0;i<64;i++){
  char c=p.board[i];if(c=='.')continue;
  int score=value(c),center=14-abs(2*file(i)-7)-abs(2*rank(i)-7);
  switch(toupper(c)){
   case 'P':score+=center+4*(light(c)?6-rank(i):rank(i)-1);
    if(file(i)==3||file(i)==4)score+=6*(light(c)?6-rank(i):rank(i)-1);break;
   case 'B':case 'N':score+=center*3;break;
   case 'K':score-=center*2;if(i==62||i==58||i==2||i==6)score+=30;break;
  }
  s+=light(c)?score:-score;
 }
 return p.white?s:-s;
}
// Two-ply search with mate detection. Search arrays are static to protect the small MCU stack.
inline Move bestMove(const Position& p,const Move* legal,int count){
 static Move reply[224];
 int best=-32000;Move picked=legal[0];
 for(int i=0;i<count;i++){
  Position q=apply(p,legal[i]);
  int n=generate(q,reply);
  int worst=n?30000:check(q,q.white)?31000:0;
  if(insufficient(q))worst=0;
  for(int k=0;k<n&&worst>best;k++){
   Position after=apply(q,reply[k]);
   int v=evaluate(after);if(v<worst)worst=v;
  }
  if(worst>best){best=worst;picked=legal[i];}
 }
 return picked;
}
inline void san(const Position& p,Move m,const Move* legal,int count,const Position& q,int replies,char* s){
 int a=m.from,b=m.to;char c=toupper(p.board[a]);
 if(c=='K'&&abs(a-b)==2){strcpy(s,b>a?"O-O":"O-O-O");s+=strlen(s);}
 else{
  bool cap=p.board[b]!='.'||(c=='P'&&file(a)!=file(b));
  if(c!='P'){
   *s++=c;bool ambiguous=false,f=false,r=false;
   for(int i=0;i<count;i++){
    int j=legal[i].from;
    if(j==a||legal[i].to!=b||p.board[j]!=p.board[a])continue;
    ambiguous=true;f|=file(a)==file(j);r|=rank(a)==rank(j);
   }
   if(ambiguous&&(!f||r))*s++='a'+file(a);
   if(ambiguous&&f)*s++='8'-rank(a);
  }else if(cap)*s++='a'+file(a);
  if(cap)*s++='x';
  notation(b,s);s+=2;
  if(m.promotion){*s++='=';*s++=m.promotion;}
 }
 if(check(q,q.white))*s++=replies?'+':'#';
 *s=0;
}
inline uint64_t hashPos(const Position& p,const Move* ms,int n){
 uint64_t h=1469598103934665603ULL;
 for(int i=0;i<64;i++)h=(h^(unsigned char)p.board[i])*1099511628211ULL;
 h=(h^(p.rights*2+p.white))*1099511628211ULL;
 if(p.ep>=0)for(int j=0;j<n;j++)if(ms[j].to==p.ep&&toupper(p.board[ms[j].from])=='P'){h^=p.ep+1;break;}
 return h;
}
inline int identify(const Position& p,const Move* ms,int n,const char* scan){
 int id=-1;
 for(int j=0;j<n;j++)if(!memcmp(apply(p,ms[j]).board,scan,64)){
  if(id!=-1)return -1;
  id=j;
 }
 return id;
}
}
