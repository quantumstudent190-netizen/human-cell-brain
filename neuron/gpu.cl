/* The same human neuron on the graphics card: one work-item = one neuron. The tree lies in the card's fast local memory.
   The formulas are those of engine.S. */
#define T(i) t[(i)*WG+me]
#define X(k) x[k]
__kernel __attribute__((reqd_work_group_size(WG,1,1)))
void run(__global float *restrict V, __global float *restrict gate, __global float *restrict cas, __global const float *restrict g,
         __global const float *restrict amp, __global int *restrict spikes, __global float *restrict trace, __global int *restrict bad,
         __constant int *restrict parent, __constant float *restrict cdt, __constant float *restrict f, __constant float *restrict inv,
         __global const float *restrict tab, __global const float2 *restrict catab,
         int s0, int s1, int t0, int steps, int inj, int want_trace, __local float *restrict t
){
  const size_t id=get_global_id(0), count=get_global_size(0); const int me=get_local_id(0);
  float x[16], G[10], ca=cas[id], I=amp[id]; int sp=0, out=0;
  for(int k=0;k<16;k++) x[k]=gate[k*count+id];
  for(int k=0;k<10;k++) G[k]=g[k*count+id];
  for(int i=0;i<N;i++) T(i)=V[(size_t)i*count+id];
  float v0=T(0);
  for(int s=t0;s<t0+steps;s++){
    float m3=x[2]*x[2]*x[2], k2=x[7]*x[7];
    float na=G[2]*m3*x[3]+G[3]*x[14]*x[4];
    float k=G[0]*x[0]+G[4]*x[5]*x[5]*x[6]+G[5]*k2*k2*x[8]+G[6]*x[15]+G[7]*x[9];
    float h=G[1]*x[1], c=G[8]*x[10]*x[10]*x[11]+G[9]*x[12]*x[12]*x[13];
    float p=ca*CAINV; int q=(int)p; float eca=mix(catab[q].y,catab[q+1].y,p-q);
    float ica=c*(v0-eca), cur=na*ENA+k*EK+h*EH+c*eca, old=v0+EPAS;
    for(int i=0;i<N;i++) T(i)*=cdt[i];                         /* the charge takes the voltage's place */
    if(s>=s0&&s<s1) T(inj)+=I;
    for(int i=N-1;i>0;i--) T(parent[i])+=f[i]*T(i);
    v0=(T(0)+cur)/(D0+na+k+h+c); T(0)=v0;
    for(int i=1;i<N;i++) T(i)=inv[i]*T(i)+f[i]*T(parent[i]);
    float v=v0+EPAS; p=(v-VMIN)*DVINV;
    if(!(p>=0&&p<ROWMAX)){ out=1; v0=0; T(0)=0; p=0; }
    q=(int)p; float u=p-q, z=x[15]; __global const float *a=tab+q*32;
    for(int j=0;j<15;j++){ float inf=mix(a[j],a[j+32],u); x[j]=inf+(x[j]-inf)*mix(a[j+16],a[j+48],u); }
    float goal=CAMIN-CAGAIN*ica; ca=goal+(ca-goal)*CADECAY; p=ca*CAINV;
    if(!(p>=0&&p<CAMAX)){ out=1; ca=CAMIN; p=ca*CAINV; }
    q=(int)p; float zi=mix(catab[q].x,catab[q+1].x,p-q); x[15]=zi+(z-zi)*ZDECAY;
    sp+=(old<VSPIKE)&(v>=VSPIKE);
    if(want_trace&&id==0) trace[s]=v;
  }
  for(int i=0;i<N;i++) V[(size_t)i*count+id]=T(i);
  for(int k=0;k<16;k++) gate[k*count+id]=x[k];
  cas[id]=ca; spikes[id]+=sp; if(out) bad[0]=1;
}
