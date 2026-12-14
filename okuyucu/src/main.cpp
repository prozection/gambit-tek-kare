// Gambit Tek Kare • ESP32-C3 Super Mini 4 MB, USB CDC On Boot = Enabled
#include <Arduino.h>
#include <Preferences.h>
#include "Okuma.h"
#if !defined(CONFIG_IDF_TARGET_ESP32C3)
#error "ESP32C3 Dev Module secin."
#endif
#if !ARDUINO_USB_CDC_ON_BOOT
#error "Tools > USB CDC On Boot > Enabled secin."
#endif
static const uint8_t adresler[]={5,6,7,10}; // S0, S1, S2, S3
static const int ADC_GIRIS=0;
static Profil aktif;
static Karar karar;
static Preferences hafiza;
static bool kayit=false;
static int adet=0,alt=5000,ust=0,toplam=0;
static char ayar=0;

static void listele(){
  Serial.print("# mV");
  for(int i=0;i<13;i++)Serial.printf(" %c=%u",kodlar[i],aktif.v[i]);
  Serial.println();
}
static bool sakla(const Profil& p){
  if(!kayit||hafiza.putBytes("v1",&p,sizeof p)!=sizeof p){Serial.println("# HATA KAYIT");return false;}
  aktif=p;karar=Karar{};return true;
}
static void komut(const char* s){
  if(!strcmp(s,"SHOW")){listele();return;}
  if(!strcmp(s,"DEFAULTS")){
    ayar=0;Profil p;p.sifirla();if(sakla(p))listele();return;
  }
  if(strlen(s)==5&&!strncmp(s,"CAL ",4)&&strchr(kodlar,s[4])){
    ayar=s[4];adet=0;alt=5000;ust=0;toplam=0;Serial.println("# OLCULUYOR");return;
  }
  Serial.println("# SHOW | CAL P | CAL . | DEFAULTS");
}
static void seriOku(){
  static char satir[28];static int n=0;static bool fazla=false;
  for(int i=0;i<64&&Serial.available();i++){
    int ch=Serial.read();
    if(ch=='\n'||ch=='\r'){
      if(n&&!fazla){satir[n]=0;komut(satir);}
      n=0;fazla=false;
    }else if(ch>=32&&ch<127){
      if(n<27)satir[n++]=(char)ch;else fazla=true;
    }
  }
}
static int olc(){
  int a[9];(void)analogRead(ADC_GIRIS);
  for(int i=0;i<9;i++){
    int v=(int)analogReadMilliVolts(ADC_GIRIS),j=i;
    while(j>0&&a[j-1]>v){a[j]=a[j-1];j--;}
    a[j]=v;delayMicroseconds(120);
  }
  return (a[2]+a[3]+a[4]+a[5]+a[6]+2)/5;
}
void setup(){
  Serial.begin(115200);
  for(auto p:adresler){pinMode(p,OUTPUT);digitalWrite(p,LOW);} // daima C0
  analogReadResolution(12);analogSetAttenuation(ADC_11db);
  aktif.sifirla();kayit=hafiza.begin("tek-kare",false);Profil p;
  if(kayit&&hafiza.getBytesLength("v1")==sizeof p&&hafiza.getBytes("v1",&p,sizeof p)==sizeof p&&p.gecerli())aktif=p;
}
void loop(){
  if(Serial)seriOku();
  static uint32_t zaman=0;
  uint32_t simdi=millis();if(simdi-zaman<50){delay(2);return;}zaman=simdi;
  int mv=olc();
  // Seri satır: TK1,geçen_ms,mV,kararlı_kod. Nokta boş, ~ bekle, ? belirsiz, ! düşük.
  char c=karar.ekle(aktif.oku(mv));
  if(Serial)Serial.printf("TK1,%lu,%d,%c\n",(unsigned long)simdi,mv,c);
  if(ayar){
    if(mv<alt)alt=mv;if(mv>ust)ust=mv;toplam+=mv;
    if(++adet==24){
      Profil p=aktif;int ort=(toplam+12)/24;
      if(!p.ayarla(ayar,ort,ust-alt))Serial.printf("# RED %c %d..%d mV\n",ayar,alt,ust);
      else if(sakla(p))Serial.printf("# OK %c %d mV\n",ayar,ort);
      ayar=0;
    }
  }
}
