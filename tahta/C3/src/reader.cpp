#include <Arduino.h>
#include <Preferences.h>
#include "calibration.h"
static const int addressPins[4]={5,6,7,10},inputs[4]={0,1,3,4};
static uint16_t mv[64];
static char cells[65];
static Preferences prefs;
static bool storage=false,stream=false;
static Calibration active;
static int sample=-1,code=0,ticks=0,lo=0,hi=0,total=0;
static void handle(const char* line){
 if(!strcmp(line,"STREAM")){stream=true;return;}
 if(!strcmp(line,"STOP")){stream=false;return;}
 if(!strcmp(line,"SHOW")){
  for(int i=0;i<4;i++){Serial.printf("U%d",i+1);for(int j=0;j<13;j++)Serial.printf(" %d",active.center[i][j]);Serial.println();}
  return;
 }
 if(!strcmp(line,"DEFAULTS")){
  Calibration clean;clean.reset();sample=-1;
  if(storage&&prefs.putBytes("banks",&clean,sizeof clean)==sizeof clean){active=clean;Serial.println("OK DEFAULTS");}
  else Serial.println("ERR FLASH");
  return;
 }
 if(strlen(line)==8&&!strncmp(line,"CAL ",4)&&line[4]>='a'&&line[4]<='h'&&line[5]>='1'&&line[5]<='8'&&line[6]==' '){
  const char* p=strchr(CODES,line[7]);
  if(p||line[7]=='.'){
   sample=(8-(line[5]-'0'))*8+line[4]-'a';code=p?int(p-CODES):12;
   ticks=total=hi=0;lo=5000;Serial.println("MEASURING");return;
  }
 }
 Serial.println("CAL a8 P | CAL a8 . | SHOW | STREAM | STOP | DEFAULTS");
}
static void console(){
 if(!Serial)return;
 static char buf[32];static unsigned used=0;int budget=64;
 while(Serial.available()&&budget--){
  char c=Serial.read();
  if(c=='\r')continue;
  if(c=='\n'){buf[used]=0;if(used)handle(buf);used=0;}
  else if(used<sizeof(buf)-1)buf[used++]=c;
 }
 if(sample<0)return;
 int v=mv[sample];if(v<lo)lo=v;if(v>hi)hi=v;total+=v;
 if(++ticks<12)return;
 Calibration proposed=active;int avg=(total+6)/12;
 int bank=sample/16;sample=-1;
 int diff=avg-int(active.center[bank][code]);if(diff<0)diff=-diff;
 proposed.center[bank][code]=avg;
 if(hi-lo>46||diff>100||!proposed.valid()){Serial.printf("ERR RANGE %d..%d mV\n",lo,hi);return;}
 if(!storage||prefs.putBytes("banks",&proposed,sizeof proposed)!=sizeof proposed){Serial.println("ERR FLASH");return;}
 active=proposed;Serial.printf("OK U%d %c %d mV\n",bank+1,code==12?'.':CODES[code],avg);
}
void setup(){
 Serial.begin(115200);Serial1.begin(115200,SERIAL_8N1,20,21);
 storage=prefs.begin("gm2sense",false);
 active.reset();Calibration saved;
 if(storage&&prefs.getBytesLength("banks")==sizeof saved&&prefs.getBytes("banks",&saved,sizeof saved)==sizeof saved&&saved.valid())active=saved;
 for(int pin:addressPins){pinMode(pin,OUTPUT);digitalWrite(pin,LOW);}
 analogReadResolution(12);analogSetAttenuation(ADC_11db);
}
void loop(){
 const uint32_t t=millis();
 for(int channel=0;channel<16;channel++){
  for(int b=0;b<4;b++)digitalWrite(addressPins[b],(channel>>b)&1);
  delayMicroseconds(120);
  for(int bank=0;bank<4;bank++){
   const int k=bank*16+channel,pin=inputs[bank];
   (void)analogRead(pin);
   uint16_t v[5];for(auto& x:v)x=analogReadMilliVolts(pin);
   mv[k]=cleanSample(v);cells[k]=active.classify(bank,mv[k]);
  }
 }
 Serial1.printf("S:%s%02X\n",cells,(unsigned)miniCrc(cells));
 static uint32_t previous=0;
 console();
 if(stream&&Serial&&millis()-previous>=700){
  previous=millis();Serial.printf("S:%s%02X\n",cells,(unsigned)miniCrc(cells));
  for(int i=0;i<64;i++){Serial.printf("%c%d=%d%c ",'a'+i%8,8-i/8,mv[i],cells[i]);if(i%8==7)Serial.println();}
 }
 uint32_t spent=millis()-t;delay(spent<55?55-spent:1);
}

