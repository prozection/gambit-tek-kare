#include <assert.h>
#include <stdio.h>
#include <stdint.h>
#include <string.h>
#include <stdlib.h>
#include <stdarg.h>
#define API(x) extern "C" __attribute__((export_name(#x)))
static uint32_t t=10;
uint32_t micros(){return t*1000;} uint32_t millis(){return t;}
void delay(int){}
void initDisplay(){}
uint8_t tp=0x5D;
bool touchPoint(int&,int&){return false;}
struct Preferences{
 unsigned char memory[2][4096]{};size_t size[2]{};
 int slot(const char* key){return key[0]=='r';}
 bool begin(const char*,bool){return true;}
 size_t getBytesLength(const char* key){return size[slot(key)];}
 size_t getBytes(const char* key,void* o,size_t n){int i=slot(key);assert(n==size[i]);memcpy(o,memory[i],n);return n;}
 size_t putBytes(const char* key,const void* in,size_t n){int i=slot(key);assert(n<4096);size[i]=n;memcpy(memory[i],in,n);return n;}
};
const int SERIAL_8N1=0;

static char out[16000],board[65];static int off=0,dirtyLCD=0;
struct Port{
 char data[100]{};int i=0;
 void begin(int,int=0,int=0,int=0){}
 int available(){return data[i]!=0;}
 char read(){return data[i++];}
 void printf(const char* fmt,...){va_list v;va_start(v,fmt);if(off<15000)off+=vsnprintf(out+off,sizeof(out)-off,fmt,v);va_end(v);}
 void println(const char* s){printf("%s\n",s);}
} Serial,Serial1;
#define IMPORT(n) __attribute__((import_module("ui"),import_name(n)))
extern "C" void native_text(int,int,const char*,int,int) IMPORT("text");
extern "C" void native_box(int,int,int,int,int,int) IMPORT("box");
extern "C" void native_cell(int,int,int) IMPORT("cell");
struct Screen{
 void setSwapBytes(bool){}
 void fillScreen(int){}
 void fillRoundRect(int x,int y,int w,int h,int r,int color){native_box(x,y,w,h,r,color);}
 void fillRect(int x,int y,int w,int h,int color){native_box(x,y,w,h,0,color);}
} lcd;
#include "src/protocol.h"
#include "src/chess.h"
#include "src/control.h"
API(boot) void boot(){setup();loop();}
API(scanptr) char* scanptr(){return Serial1.data;}
API(mem) unsigned char* mem(int slot){return flash.memory[slot];}
API(size) int size(int slot,int set){if(set>=0&&set<=4096)flash.size[slot]=set;return flash.size[slot];}
API(info) int info(int i){
 int data[]={physical,menu==REVIEW,menu==TEST,online,waiting,synced,int(goodFrames),job,state.n,completed,paused,int(badFrames),off,menu,over!=nullptr,alternative,focusPly};
 return data[i];
}
// Keep the millisecond clock monotonic even across uint32_t rollover.
static void advanceClock(uint32_t now){
 if(int32_t(now-t)>=0)t=now;
}
API(tap) void tap(int x,int y,uint32_t now){
 advanceClock(now);
 timerTick(); // Charge the mover before the tap can change turns or pause.
 touch(x,y);
}
API(ack) void ack(){off=0;}
API(pgnptr) char* pgnptr(){return out;}
API(tick) void tick(unsigned now,int receivedFrame){
 advanceClock(now);
 if(receivedFrame)Serial1.i=0;
 loop();
}
