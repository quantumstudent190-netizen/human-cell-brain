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
    for(let k=0;k<o.length;k++)o[k]=c[k]?o[k]/c[k]:0;
    // two views, so that nothing gets lost: how it changes in time, and which pitches it has on the whole
    const u=F32(PITCH*MOMENT+PITCH),B=PITCH*MOMENT;let all=0;for(let p=0;p<PITCH;p++){let a=0;for(let m=0;m<MOMENT;m++)a+=o[m*PITCH+p]/MOMENT;for(let m=0;m<MOMENT;m++)u[m*PITCH+p]=o[m*PITCH+p]-a;u[B+p]=a;all+=a/PITCH}for(let p=0;p<PITCH;p++)u[B+p]-=all;
    const size=(a,b)=>{let q=0;for(let k=a;k<b;k++)q+=u[k]*u[k];return Math.sqrt(q)||1},g=.8/size(0,B),h=.6/size(B,B+PITCH);return u.map((v,k)=>v*(k<B?g:h))}})();
// THE EYE FOR PHOTOS. 32 x 32 points in red, green, blue. It knows from the start the small pieces that photos are made of (filters.js), looks everywhere for each of them, and keeps in which quarter it saw how much of it, light on dark and dark on light apart
const LOOKS=PIECES*2*4,PIECEW=(()=>{const b=atob(PIECE),o=F32(b.length);for(let i=0;i<o.length;i++)o[i]=(b.charCodeAt(i)<<24>>24)*GRAIN;return o})();
const photo=rgb=>{const o=F32(LOOKS),x=F32(108),soft=.25;for(let r=0;r<27;r++)for(let q=0;q<27;q++){let m=0,k=0;for(let i=0;i<6;i++)for(let j=0;j<18;j++)m+=x[k++]=rgb[((r+i)*32+q)*3+j];m/=108;let v=0;for(k=0;k<108;k++){x[k]-=m;v+=x[k]*x[k]}v=1/Math.sqrt(v/108+10);const at=((r>13)*2+(q>13))*PIECES*2;
    for(let p=0;p<PIECES;p++){let e=0;const w=p*108;for(k=0;k<108;k++)e+=PIECEW[w+k]*x[k];e*=v;if(e>soft)o[at+p*2]+=e-soft;else if(e<-soft)o[at+p*2+1]-=e+soft}}
  // what every photo has says nothing: only the difference from the usual counts
  let s=0;for(let i=0;i<LOOKS;i++){o[i]=Math.sqrt(o[i]);s+=o[i]}s/=LOOKS;let q=0;for(let i=0;i<LOOKS;i++){o[i]-=s;q+=o[i]*o[i]}q=Math.sqrt(q)||1;for(let i=0;i<LOOKS;i++)o[i]/=q;return o};
// WHAT THINGS LOOK AND SOUND LIKE. Two more skills in the cells that talk: one names what it sees or hears, and the way back paints or plays what a word makes it think of (seeing and imagining share their areas, Kosslyn 1995).
// It knows only what it was shown. Every name keeps a link from the cells that fire at the word to the points of the picture
class Sense{
  constructor(talker,kind){this.t=talker;this.kind=kind;this.names=[];this.last=null;this.b=new Brain({cells:talker.b.cells,senses:kind==="photo"?LOOKS:PITCH*(MOMENT+1),actions:64,trace:0,width:.5,active:.1,ms:80,seed:1});this.size=kind==="photo"?3072:PITCH*(MOMENT+1);this.back=new Map}
  feel(x){return this.kind==="photo"?photo(x):ear(x)}
  points(x,f){return this.kind==="photo"?Float32Array.from(x,v=>v/255):f}
  // the cells that fire at a word
  thought(name){const p=this.t.b.think(this.t.sense(name),false);return[...p.i]}
  learn(x,name){name=clean(name).join(" ").slice(0,40);if(!name)return"";let a=this.names.findIndex(n=>n.name===name);if(a<0){if(this.names.length===64)return"full";a=this.names.push({name,seen:0})-1}const f=this.feel(x),n=this.names[a];this.b.show(f,a,.3);this.b.show(f,a,.3);n.seen++;
    // the picture grows in the links of this word: what it already thinks of moves towards what it sees
    const p=this.points(x,f),was=this.imagine(name,true)||F32(this.size),cells=this.thought(name),r=1/Math.min(n.seen,8)/cells.length;for(const j of cells){let w=this.back.get(j);if(!w)this.back.set(j,w=F32(this.size));for(let i=0;i<w.length;i++)w[i]+=r*(p[i]-was[i])}return name}
  name(x){if(!this.names.length)return null;const p=this.b.think(this.feel(x),false),v=this.names.map((_,a)=>Math.exp(6*this.b.dot(this.b.skill,a,p))),s=v.reduce((a,b)=>a+b),i=v.indexOf(Math.max(...v));return{name:this.names[i].name,sure:v[i]/s,strange:p.novel}}
  imagine(name,raw=false){name=clean(name).join(" ");if(!raw&&!this.names.some(n=>n.name===name))return null;const o=F32(this.size);let k=0;for(const j of this.thought(name)){const w=this.back.get(j);if(w){k++;for(let i=0;i<o.length;i++)o[i]+=w[i]}}return k?o:null}}
// THE VOICE. An imagined sound made hearable: each pitch of the ear sings again, as loud as it is remembered, 0.64 seconds long
const voice=o=>{const n=RATE*.64|0,x=F32(n),B=PITCH*MOMENT,mel=f=>1127*Math.log(1+f/700),f=p=>700*(Math.exp((mel(80)+(mel(7600)-mel(80))*(p+1)/(PITCH+1))/1127)-1),level=F32(B);let top=-1e9;for(let m=0;m<MOMENT;m++)for(let p=0;p<PITCH;p++){const v=30*o[m*PITCH+p]+16*o[B+p];level[m*PITCH+p]=v;if(v>top)top=v}
  for(let p=0;p<PITCH;p++){const w=2*Math.PI*f(p)/RATE;for(let i=0;i<n;i++){const at=Math.max(0,Math.min(MOMENT-1.001,i/n*MOMENT-.5)),m=at|0,q=at-m,v=level[m*PITCH+p]*(1-q)+level[(m+1)*PITCH+p]*q;x[i]+=Math.exp((v-top)/2)*Math.sin(w*i+p*p)}}
  let max=0;for(const v of x)max=Math.max(max,Math.abs(v));for(let i=0;i<n;i++)x[i]*=.5/(max||1)*Math.min(1,i/200,(n-1-i)/200);return x};
// what somebody means who shows something: "this is my cat" names it, "what is this?" or no words asks
const naming=t=>{t=String(t||"").trim();if(!t||/\?\s*$/.test(t)||/^(what|who|which|do you|can you|is (this|that|it)|guess)\b/i.test(t))return"";return clean(t.replace(/^(look|see|listen)[,!.: ]+/i,"").replace(/^(this|that|here|it|these|those)( is|'s| are)?( called| a sound of| the sound of| a picture of| a photo of)? /i,"").replace(/^(a|an|the|my) /i,"")).join(" ").slice(0,40)};
// after "what is it?": "a dog", "it is my red ball" and "dog" are the answer. a greeting, a yes or "i do not know" are none
const namesIt=t=>{const w=clean(t);return w.length>0&&w.length<=6&&naming(t)!==""&&(/^(it|its|this|that|thats|a|an|the|my)$/.test(w[0])?w.length>1:w.length<=2&&!/^(i|you|we|he|she|they|hi|hello|hey|bye|goodbye|yes|yeah|no|nope|ok|okay|thanks|thank|please|sorry|good|bad|never|nothing|stop|sleep|draw|play|show|paint|tell|imagine|why|how|when|where|dunno|maybe|cool|nice|wow|lol)$/.test(w[0]))};
// "draw a cat", "what does a siren sound like?": the thing it shall think of
const wished=t=>{const s=clean(t).join(" "),p=s.match(/^(?:please |can you |could you )?(?:draw|paint|imagine|show me|make a picture of|what does (?=.* look like$))\s*(?:me )?(?:a |an |the |my )?(.+?)(?: look like)?(?: please)?$/),h=s.match(/^(?:please |can you |could you )?(?:play|make the sound of|what does (?=.* sound like$))\s*(?:me )?(?:a |an |the |my )?(.+?)(?: sound like)?(?: please)?$/);return h?{kind:"sound",name:h[1]}:p?{kind:"photo",name:p[1]}:null};
if(typeof module!=="undefined")Object.assign(module.exports,{voice,namesIt,naming,wished,ear,photo,Sense,RATE,PITCH,MOMENT});
