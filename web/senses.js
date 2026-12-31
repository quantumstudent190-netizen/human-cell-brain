// THE EAR. The snail of the inner ear sorts a sound by pitch (von Bekesy 1960): 24 pitches, close together where people hear finely, in 16 moments around the loudest part. Sound in, 16,000 points a second
const PITCH=24,MOMENT=16,RATE=16000;
const ear=(()=>{const N=512,cos=F32(N/2),sin=F32(N/2),win=F32(400);for(let i=0;i<N/2;i++){cos[i]=Math.cos(2*Math.PI*i/N);sin[i]=Math.sin(2*Math.PI*i/N)}for(let i=0;i<400;i++)win[i]=.5-.5*Math.cos(2*Math.PI*i/399);
  const mel=f=>1127*Math.log(1+f/700),edge=Array.from({length:PITCH+2},(_,i)=>{const m=mel(80)+(mel(7600)-mel(80))*i/(PITCH+1);return 700*(Math.exp(m/1127)-1)/RATE*N});
  const power=(x,at)=>{const re=F32(N),im=F32(N);for(let i=0;i<400;i++)re[i]=(x[at+i]||0)*win[i];for(let i=1,j=0;i<N;i++){let b=N>>1;for(;j&b;b>>=1)j^=b;j^=b;if(i<j){const t=re[i];re[i]=re[j];re[j]=t}}
    for(let s=2;s<=N;s<<=1){const h=s>>1,k=N/s;for(let i=0;i<N;i+=s)for(let j=0;j<h;j++){const c=cos[j*k],d=-sin[j*k],a=i+j,b=a+h,u=re[b]*c-im[b]*d,v=re[b]*d+im[b]*c;re[b]=re[a]-u;im[b]=im[a]-v;re[a]+=u;im[a]+=v}}
    const o=F32(PITCH);for(let p=0;p<PITCH;p++){let e=0;for(let f=Math.max(1,Math.ceil(edge[p]));f<edge[p+2];f++)e+=(re[f]**2+im[f]**2)*(f<edge[p+1]?(f-edge[p])/(edge[p+1]-edge[p]):(edge[p+2]-f)/(edge[p+2]-edge[p+1]));o[p]=Math.log(e+1e-6)}return o};
  return x=>{const hop=160,n=Math.max(1,Math.floor((x.length-400)/hop)+1),F=[];for(let i=0;i<n&&i<1000;i++)F.push(power(x,i*hop));
    // the loudest 0.64 seconds; each pitch is heard against its own usual loudness, so a hum or a quiet voice does not matter
    const loud=F.map(f=>{let s=0;for(const v of f)s+=v;return s}),low=Math.min(...loud),L=Math.min(F.length,64);let s=0,best=-1,from=0;for(let i=0;i<F.length;i++){s+=loud[i]-low;if(i>=L)s-=loud[i-L]-low;if(i>=L-1&&s>best){best=s;from=i-L+1}}
    const o=F32(PITCH*MOMENT),c=F32(PITCH*MOMENT);for(let i=0;i<L;i++){const m=Math.min(MOMENT-1,i*MOMENT/L|0);for(let p=0;p<PITCH;p++){o[m*PITCH+p]+=F[from+i][p];c[m*PITCH+p]++}}
    for(let k=0;k<o.length;k++)o[k]=c[k]?o[k]/c[k]:0;for(let p=0;p<PITCH;p++){let a=0;for(let m=0;m<MOMENT;m++)a+=o[m*PITCH+p]/MOMENT;for(let m=0;m<MOMENT;m++)o[m*PITCH+p]-=a}let q=0;for(const v of o)q+=v*v;q=Math.sqrt(q)||1;return o.map(v=>v/q)}})();
// THE EYE FOR PHOTOS. 32 x 32 points in red, green, blue: lines as in eye.js, and colours in pairs that calm each other down, red against green and blue against yellow (Hering 1892)
const photo=rgb=>{const g=F32(784),c=F32(4*4*3);for(let r=0;r<32;r++)for(let q=0;q<32;q++){const i=(r*32+q)*3,R=rgb[i],G=rgb[i+1],B=rgb[i+2],k=((r>>3)*4+(q>>3))*3;c[k]+=(R-G)/255/64;c[k+1]+=((R+G)/2-B)/255/64;c[k+2]+=((R+G+B)/3-128)/255/64}
  for(let r=0;r<28;r++)for(let q=0;q<28;q++){const i=(Math.round(r*31/27)*32+Math.round(q*31/27))*3;g[r*28+q]=.3*rgb[i]+.59*rgb[i+1]+.11*rgb[i+2]}const e=edges(g),o=F32(e.length+48);let s=0;for(const v of c)s+=v*v;s=Math.sqrt(s)||1;for(let i=0;i<e.length;i++)o[i]=.85*e[i];for(let i=0;i<48;i++)o[e.length+i]=.5*c[i]/s;return o};
if(typeof module!=="undefined")Object.assign(module.exports,{ear,photo,RATE,PITCH,MOMENT});
