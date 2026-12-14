#pragma once
#include <stdint.h>
#include <string.h>
// U1 C0 (a8) ile aynı bantlar. 10 kΩ çekme, yaklaşık 100 Ω yol direnci.
static const char kodlar[]="PNBRQKpnbrqk.";
static const int merkez[13]={327,527,722,943,1129,1347,1497,1658,1807,1985,2126,2272,2500};
inline int pencere(int ara,int tavan=63){ int p=(ara-14)/2; return p<tavan?p:tavan; }
struct Profil {
  uint16_t v[13];
  void sifirla(){for(int i=0;i<13;i++)v[i]=merkez[i];}
  bool gecerli() const {
    for(int i=0;i<13;i++){
      int hata=int(v[i])-merkez[i];
      if(hata< -100||hata>100||(i&&v[i]<v[i-1]+100))return false;
    }
    return true;
  }
  char oku(int mv) const {
    if(mv<100)return '!'; // SIG hattı düşük veya kısa devre
    if(mv>=int(v[12])-pencere(v[12]-v[11],110))return '.';
    for(int i=0;i<12;i++){
      int uzak=mv-int(v[i]);
      int ara=uzak<0?(i? v[i]-v[i-1]:200):v[i+1]-v[i];
      int pay=pencere(ara);
      if(uzak>=-pay && uzak<=pay)return kodlar[i];
    }
    return '?';
  }
  bool ayarla(char harf,int ort,int fark){
    if(!harf||fark<0||fark>46||ort<100||ort>3500)return false;
    const char* p=strchr(kodlar,harf);if(!p)return false;
    Profil yeni=*this;
    yeni.v[p-kodlar]=uint16_t(ort);
    if(!yeni.gecerli())return false;
    *this=yeni;return true;
  }
};
struct Karar{
  char once='?'; int tekrar=0;
  char ekle(char c){
    if(c!=once){once=c;tekrar=0;}
    if(tekrar<5)tekrar++;
    return tekrar<5?'~':c;
  }
};
