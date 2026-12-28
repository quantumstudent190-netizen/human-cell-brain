/* THE human cell, many times: ten kinds of gates at the body, calcium, and the whole branch tree pressed into M numbers.
   Compiled to WebAssembly (4 numbers at once). engine.js lays out the memory. Voltage u is counted from each cell's own resting battery.
   A cell steps finely while something happens and coarsely while it is quiet. */
#include <wasm_simd128.h>
#define FAST .1f
#define SLOW 1.f
#define FINE 10
#define COARSE 1
typedef unsigned U; typedef unsigned char B; typedef v128_t V;
#define M 12
/* one kind (32 floats of numbers + modes for two step sizes) */
typedef struct { float c[2], g0, vofs, ena, ek, eh, camin, cadec[2], cagain, zdec[2], tree[2], rheo, pad[3]; float g[12]; float p0[M], r[2][M], in1[M], in2[M]; } Kind;
typedef struct { float u, ca, y0, y1; float x[16]; float m[M]; } Cell;               /* 128 bytes */
typedef struct { Cell *cell; const Kind *kind; const float *tab[2], *eca, *sk; const B *which, *calm, *pop; B *glow; unsigned short *count; int *fired; const int *start;
  float *near, *far, *stop, *I; const float *W; signed char *hold; const B *wire; } A;
static inline U hash(U a,U c){U h=((a^0x9E3779B9u)*0x85EBCA6Bu)^((c+0x7F4A7C15u)*0xC2B2AE35u);h^=h>>15;h*=0x2C1B3C6Du;h^=h>>12;h*=0x297A2D39u;return h^h>>15;}
#define L wasm_v128_load
#define S wasm_v128_store
#define MUL wasm_f32x4_mul
#define ADD wasm_f32x4_add
#define SUB wasm_f32x4_sub
#define ALL wasm_f32x4_splat
static inline float sum(V a){a=ADD(a,wasm_i32x4_shuffle(a,a,2,3,0,1));a=ADD(a,wasm_i32x4_shuffle(a,a,1,0,3,2));return wasm_f32x4_extract_lane(a,0);}
/* one step; s = 0 fine, 1 coarse. I at the body, d1 d2 on the branches, all nA */
static inline float step(const A*a,Cell*c,const Kind*k,int s,float I,float d1,float d2){
  const float*x=c->x,*g=k->g; float u=c->u,m3=x[2]*x[2]*x[2],k2=x[7]*x[7];
  float na=g[2]*m3*x[3]+g[3]*x[14]*x[4],kk=g[0]*x[0]+g[4]*x[5]*x[5]*x[6]+g[5]*k2*k2*x[8]+g[6]*x[15]+g[7]*x[9],h=g[1]*x[1],q=g[8]*x[10]*x[10]*x[11]+g[9]*x[12]*x[12]*x[13];
  float cp=c->ca*1e6f; cp=cp<8190?cp:8190; int ci=(int)cp; float eca=a->eca[ci]+(cp-ci)*(a->eca[ci+1]-a->eca[ci])-k->vofs, ica=q*(u-eca);
  float num=k->c[s]*u+na*k->ena+kk*k->ek+h*k->eh+q*eca+I, den=k->g0+na+kk+h+q;    
  V t=ALL(0),D1=ALL(d1*(s?SLOW:FAST)),D2=ALL(d2*(s?SLOW:FAST)),y[M/4];
  for(int i=0;i<M/4;i++){ y[i]=MUL(ADD(L(c->m+4*i),ADD(MUL(L(k->in1+4*i),D1),MUL(L(k->in2+4*i),D2))),L(k->r[s]+4*i)); t=ADD(t,MUL(y[i],L(k->p0+4*i))); }
  num+=sum(t); den+=k->tree[s]+k->c[s]; float v=num/den; V vv=ALL(v);
  for(int i=0;i<M/4;i++) S(c->m+4*i,ADD(y[i],MUL(vv,MUL(L(k->p0+4*i),MUL(L(k->r[s]+4*i),ALL(s?SLOW:FAST))))));
  float p=(v+k->vofs+150.f)*10.f; p=p>0?p:0; p=p<2499?p:2499; int r=(int)p; const float*T=a->tab[s]+r*32; V f=ALL(p-r); float z=c->x[15];
  for(int j=0;j<16;j+=4){ V i0=L(T+j),d0=L(T+16+j),in=ADD(i0,MUL(f,SUB(L(T+32+j),i0))),de=ADD(d0,MUL(f,SUB(L(T+48+j),d0))); S(c->x+j,ADD(in,MUL(SUB(L(c->x+j),in),de))); }
  float goal=k->camin-k->cagain*ica; cp=goal+(c->ca-goal)*k->cadec[s]; c->ca=cp=cp>1e-6f?cp:1e-6f; cp*=1e6f; cp=cp<8190?cp:8190; ci=(int)cp; float zi=a->sk[ci]+(cp-ci)*(a->sk[ci+1]-a->sk[ci]); c->x[15]=zi+(z-zi)*k->zdec[s];
  c->u=v; return v; }
/* ms living milliseconds; links act once a millisecond, as real ones need at least that long. returns firings */
__attribute__((export_name("run"))) int run(const A*a,int n,int fan,int ms,U seed,float wE,float wI,float dn,float ds,int noise){ int total=0;
  for(int t=0;t<ms;t++){ int k=0;
    for(int i=0;i<n;i++){ Cell*c=a->cell+i; const Kind*q=a->kind+a->which[i]; float v0=c->u+q->vofs, pull=v0<0?-v0*q->rheo*(1/80.f):0, e1=a->near[i], e2=a->far[i], e3=a->stop[i]; e1=e1<3?e1:3; e2=e2<3?e2:3; e3=e3<6?e3:6;   /* receivers fill up; the push fades towards 0 mV, calming towards -80 mV */
      float d1=e1*pull,d2=e2*pull,I=(a->I[i]-e3*(v0+80.f)*.05f)*q->rheo,o=c->u,u; int f=0;
      if(a->hold[i]>0||o+q->vofs>-60){ for(int s=0;s<FINE;s++){ float w=c->u; u=step(a,c,q,0,I,d1,d2); f|=(w+q->vofs<-20)&(u+q->vofs>=-20); } }
      else for(int s=0;s<COARSE;s++) u=step(a,c,q,1,I,d1,d2);
      float dv=u-o; a->hold[i]=u+q->vofs>-60||dv>.3f||dv<-.3f?2:a->hold[i]-(a->hold[i]>0);
      a->near[i]=e1*dn+1e-12f; a->far[i]=e2*dn+1e-12f; a->stop[i]=e3*ds+1e-12f; if(f) a->fired[k++]=i; }
    for(int q=0;q<k;q++){ int i=a->fired[q],g=a->pop[i]; a->count[i]++; a->glow[i]=255;
      for(int l=0;l<fan;l++){ U h=hash(i,l),h2=hash(i,l+100000); int to=a->wire[g*256+(h&255)],j=a->start[to]+(h>>8)%(a->start[to+1]-a->start[to]); float w=a->W[h2>>22]; if(a->calm[i]) a->stop[j]+=wI*w; else if(l&1) a->near[j]+=wE*w; else a->far[j]+=wE*w; } }
    for(int q=0;q<noise;q++){ seed+=0x6D2B79F5u; a->near[hash(seed,77)%n]+=.25f; }
    total+=k; }
  return total; }
