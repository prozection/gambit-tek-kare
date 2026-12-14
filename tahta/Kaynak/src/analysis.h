#pragma once
#include "chess.h"
// Iterative bounded negamax. One step visits one edge or unwinds one frame.
// No recursive search or dynamic storage on the Arduino loop stack.
namespace mini {
constexpr int WIN=30000, INF=32000;
struct Analysis {
 Move best{};
 int16_t score=0,actual=0;
 uint8_t depth=0;
 int loss()const{return score>actual?score-actual:0;}
};
struct Search {
 struct Frame {
  Position p;
  Move moves[224];
  int size=0,index=0,alpha=-INF,beta=INF,best=-INF;
 };
 Frame tree[5];
 Move actual{},choice{},scratch[224];
 int maxDepth=0,level=0,ply=0,actualScore=0;
 bool running=false,review=false;
 uint32_t nodes=0;
 Analysis answer{};
 int priority(const Position& p, Move m){
  return (m.promotion?value(m.promotion):0)+value(p.board[m.to])*10-value(p.board[m.from])/8;
 }
 void order(Frame &f){
  for(int i=1;i<f.size;i++){
   Move m=f.moves[i];int v=priority(f.p,m),j=i;
   while(j>0&&priority(f.p,f.moves[j-1])<v){f.moves[j]=f.moves[j-1];j--;}
   f.moves[j]=m;
  }
 }
 void root(){
  Frame& f=tree[0];f.index=0;f.alpha=-INF;f.beta=INF;f.best=-INF;
  if(answer.depth)for(int j=1;j<f.size;j++)if(same(f.moves[j],answer.best)){
    Move tmp=f.moves[0];f.moves[0]=f.moves[j];f.moves[j]=tmp;break;
  }
  choice=f.moves[0];actualScore=-INF;ply=0;
 }
 void start(const Position& p,int target,const Move *played=nullptr){
  review=played!=nullptr;if(review)actual=*played;
  maxDepth=target<1?1:target>3?3:target;
  level=review?maxDepth:1;nodes=0;answer=Analysis{};
  auto& r=tree[0];r.p=p;r.size=generate(p,r.moves);
  running=r.size>0;if(!running)return;
  order(r);root();answer.best=choice;
 }
 void back(int s){
  Frame& f=tree[--ply];Move move=f.moves[f.index-1];
  if(!ply&&review&&same(move,actual))actualScore=s;
  if(s>f.best){f.best=s;if(!ply)choice=move;}
  if(s>f.alpha)f.alpha=s;
 }
 void step(){
  Frame& f=tree[ply];
  if(f.index>=f.size||f.alpha>=f.beta){
   if(ply){back(-f.best);return;}
   answer.best=choice;answer.score=f.best;answer.depth=level;
   answer.actual=review?actualScore:f.best;
   if(level>=maxDepth||f.best>=WIN-1){running=false;return;}
   level++;root();return;
  }
  Move m=f.moves[f.index++];
  Frame& child=tree[++ply];child.p=apply(f.p,m);nodes++;
  bool leaf=ply>=level;
  // Selective extension only while reviewing. If the reply is check,
  // examine every escape and the opponent's next move (max four plies).
  if(review&&level==2&&(ply==3||(ply==2&&check(child.p,child.p.white))))leaf=false;
  child.size=generate(child.p,child.moves,leaf);
  if(!child.size){back(check(child.p,child.p.white)?WIN-ply:0);return;}
  if(child.p.half>=100||insufficient(child.p)){back(0);return;}
  if(leaf){back(-evaluate(child.p));return;}
  child.index=0;child.best=-INF;child.alpha=-f.beta;
  // Need an exact score for the move played, even below the current alpha.
  child.beta=(ply==1&&review&&same(actual,m))?INF:-f.alpha;
  order(child);
 }
};
inline int category(const Analysis& a,Move played){
 if(same(a.best,played)||!a.loss())return 0;
 int lost=a.loss();return lost<45?1:lost<100?2:lost<220?3:4;
}
inline const char* grade(int g){
 const char* labels[]={"İlk tercih","İyi","İsabetsiz","Hata","Büyük hata"};return labels[g];
}
}

