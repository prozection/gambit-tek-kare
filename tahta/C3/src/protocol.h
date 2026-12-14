#pragma once
#include <stdint.h>
#include <string.h>
// One byte per square in a8..h1 order, then CRC-8/ATM as two hex digits.
inline uint8_t miniCrc(const char* cells){
 uint8_t c=0;
 for(int k=0;k<64;k++){
  c^=uint8_t(cells[k]);for(int b=0;b<8;b++)c=(c&128)?(c<<1)^7:c<<1;
 }
 return c;
}
static const char CODES[]="PNBRQKpnbrqk";
// White then black, P N B R Q K. Replace with measured values if needed.
// 10k pull-up, ~100 ohm series resistance in the contact path, 3.3V.
static const int MV_TABLE[]={327,527,722,943,1129,1347,1497,1658,1807,1985,2126,2272};
inline char classifyMini(int mv){
 if(mv>=2390)return '.';
 for(int i=0;i<12;i++)if(mv>=MV_TABLE[i]-63&&mv<=MV_TABLE[i]+63)return CODES[i];
 return '?';
}
inline bool validMini(const char* s) {
 if(strlen(s)!=68||s[0]!='S'||s[1]!=':')return false;
 for(int i=2;i<66;i++)if(s[i]!='.'&&s[i]!='?'&&!strchr(CODES,s[i]))return false;
 static const char digits[]="0123456789ABCDEF";
 uint8_t crc=miniCrc(s+2);
 return s[66]==digits[crc>>4]&&s[67]==digits[crc&15];
}
