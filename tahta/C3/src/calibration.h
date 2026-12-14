#pragma once
#include "protocol.h"
struct Calibration{
 uint16_t center[4][13];
 void reset(){
  for(auto& row:center){
   for(int i=0;i<12;i++)row[i]=MV_TABLE[i];
   row[12]=2500;
  }
 }
 bool valid()const{
  for(const auto& row:center){
   if(row[0]<100||row[12]>3600)return false;
   for(int i=1;i<=12;i++)if(int(row[i])-row[i-1]<100)return false;
  }
  return true;
 }
 char classify(int bank,int mv)const{
  const auto& row=center[bank];
  if(mv>=int(row[12])-minGap(row[12]-row[11],110))return '.';
  for(int i=0;i<12;i++){
   int limit=minGap(mv<row[i]?i?row[i]-row[i-1]:200:row[i+1]-row[i],63);
   if(mv>=row[i]-limit&&mv<=row[i]+limit)return CODES[i];
  }
  return '?';
 }
 static int minGap(int gap,int cap){int safe=(gap-14)/2;return safe<cap?safe:cap;}
};
inline uint16_t cleanSample(uint16_t* v){
 for(int i=1;i<5;i++){uint16_t t=v[i];int j=i;while(j&&v[j-1]>t){v[j]=v[j-1];j--;}v[j]=t;}
 return (v[1]+v[2]+v[3]+1)/3;
}

