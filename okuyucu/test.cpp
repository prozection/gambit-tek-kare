#include <assert.h>
#include <stdio.h>
#include "src/Okuma.h"
int main(){
 Profil p;p.sifirla();assert(p.gecerli());
 for(int i=0;i<12;i++){
   for(int a=-63;a<=63;a++)assert(p.oku(merkez[i]+a)==kodlar[i]);
   assert(p.oku(merkez[i]+64)=='?');assert(p.oku(merkez[i]-64)=='?');
 }
 assert(p.oku(32)=='!'); assert(p.oku(2500)=='.'); assert(p.oku(2400)=='.');assert(p.oku(2360)=='?');
 assert(!p.ayarla('Q',1129,47));assert(!p.ayarla('K',1438,20));assert(!p.ayarla('p',1700,2));assert(!p.ayarla('-',500,5));
 assert(p.ayarla('P',360,18));assert(p.oku(419)=='P');assert(p.gecerli());
 Karar k;
 for(int i=0;i<4;i++){assert(k.ekle('.')=='~');assert(k.ekle('P')=='~');}
 for(int i=0;i<3;i++)assert(k.ekle('P')=='~');
 assert(k.ekle('P')=='P');assert(k.ekle('p')=='~');
 puts("OK: 12 codes, nominal boundaries, open, low, ambiguous, debounce, calibration");
}
