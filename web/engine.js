// A small brain of detailed human cells (human.js), wired in layers, areas and loops like a real one.
const REGIONS=[["frontal",.2],["parietal",.14],["temporal",.16],["occipital",.12],["cerebellum",.18],["hippocampus",.05],["striatum",.05],["amygdala",.02],["thalamus",.04],["hypothalamus",.01],["brainstem",.02],["pallidum",.01]];
// The architecture. Cortex: six layers in every area, layer sizes and who links to whom from Potjans & Diesmann 2014 (counted in animals; no full human count exists).
// Loops between areas: textbook anatomy; the shares of links are my estimates.
const LAYERS=["23E","23I","4E","4I","5E","5I","6E","6I"],LSIZE=[20683,5834,21915,5479,4850,1065,14395,2948],
LINK=[[.1009,.1689,.0437,.0818,.0323,0,.0076,0],[.1346,.1371,.0316,.0515,.0755,0,.0042,0],[.0077,.0059,.0497,.135,.0067,.0003,.0453,0],[.0691,.0029,.0794,.1597,.0033,0,.1057,0],[.1004,.0622,.0505,.0057,.0831,.3726,.0204,0],[.0548,.0269,.0257,.0022,.06,.3158,.0086,0],[.0156,.0066,.0211,.0166,.0572,.0197,.0396,.2252],[.0364,.001,.0034,.0005,.0277,.008,.0658,.1443]];   // to, from
const POPS=[],WIRE={},AREA=["frontal","parietal","temporal","occipital"],UP={occipital:["temporal","parietal"],parietal:["frontal"],temporal:["frontal"],frontal:[]},DOWN={frontal:["temporal","parietal"],parietal:["occipital"],temporal:["occipital"],occipital:[]};
for(const a of AREA){const r=REGIONS.findIndex(x=>x[0]===a),T=LSIZE.reduce((x,y)=>x+y);LAYERS.forEach((l,c)=>{POPS.push([a+l,r,REGIONS[r][1]*LSIZE[c]/T,+(l.endsWith("I"))]);const w={};let m=0;LAYERS.forEach((t,k)=>{const v=LINK[k][c]*LSIZE[k];m+=v;if(v)w[a+t]=v});for(const k in w)w[k]/=m;WIRE[a+l]=w});
  const out=(l,o)=>{const w=WIRE[a+l];let m=0;for(const k in o)m+=o[k];for(const k in w)w[k]*=1-m;for(const k in o)w[k]=(w[k]||0)+o[k]};
  const up={};for(const u of UP[a]){up[u+"4E"]=.14;up[u+"4I"]=.05}if(a==="temporal"){up.dentate=.05;up.amygdalaE=.04}if(a==="frontal"){up.amygdalaI=.03}out("23E",up);
  const dn={go:.05,stop:.05,striatumI:.01,granule:.08,thalamusE:.03};for(const d of DOWN[a]){dn[d+"23E"]=.05;dn[d+"5E"]=.04}if(a==="frontal")dn.subthalamic=.03;out("5E",dn);out("6E",{thalamusE:.15,reticular:.08})}
const sub=(name,region,share,calm,to)=>{const r=REGIONS.findIndex(x=>x[0]===region);POPS.push([name,r,REGIONS[r][1]*share,calm]);WIRE[name]=to};
const each=(l,w)=>Object.fromEntries(AREA.map(a=>[a+l,w]));
sub("thalamusE","thalamus",.75,0,{...each("4E",.13),...each("4I",.04),...each("6E",.04),reticular:.12,go:.04});sub("reticular","thalamus",.25,1,{thalamusE:.8,reticular:.2});
sub("go","striatum",.46,1,{inner:.8,go:.1,stop:.1});sub("stop","striatum",.46,1,{outer:.8,stop:.1,go:.1});sub("striatumI","striatum",.08,1,{go:.5,stop:.5});
sub("outer","pallidum",.4,1,{subthalamic:.45,inner:.35,outer:.2});sub("subthalamic","pallidum",.25,0,{inner:.6,outer:.4});sub("inner","pallidum",.35,1,{thalamusE:.9,brainstemE:.1});
sub("dentate","hippocampus",.4,0,{ca3:.8,hippocampusI:.2});sub("ca3","hippocampus",.2,0,{ca3:.35,ca1:.45,hippocampusI:.2});sub("ca1","hippocampus",.25,0,{"temporal5E":.35,"temporal23E":.2,frontal23E:.15,hippocampusI:.2,hypothalamusE:.1});sub("hippocampusI","hippocampus",.15,1,{dentate:.35,ca3:.35,ca1:.3});
sub("amygdalaE","amygdala",.7,0,{amygdalaI:.3,frontal23E:.2,temporal23E:.2,go:.1,ca1:.1,hypothalamusE:.1});sub("amygdalaI","amygdala",.3,1,{amygdalaE:.5,brainstemE:.3,hypothalamusE:.2});
sub("hypothalamusE","hypothalamus",1,0,{brainstemE:.6,amygdalaE:.2,thalamusE:.2});
sub("granule","cerebellum",.86,0,{purkinje:.6,golgi:.4});sub("golgi","cerebellum",.05,1,{granule:1});sub("purkinje","cerebellum",.06,1,{deepnuclei:.9,purkinje:.1});sub("deepnuclei","cerebellum",.03,0,{thalamusE:.8,brainstemE:.2});
sub("brainstemE","brainstem",1,0,{...each("23E",.08),...each("5E",.05),go:.12,stop:.08,thalamusE:.13,amygdalaE:.05,purkinje:.1});
const hash=(a,b)=>{let h=Math.imul(a^0x9E3779B9,0x85EBCA6B)^Math.imul(b+0x7F4A7C15|0,0xC2B2AE35);h^=h>>>15;h=Math.imul(h,0x2C1B3C6D);h^=h>>>12;h=Math.imul(h,0x297A2D39);return(h^h>>>15)>>>0};
function rng(s){let a=s>>>0||1;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const WASM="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";   // cells.c, put here by build.py
const WE=100,WI=100;   // strength of all links together, in units of what makes a cell fire
const F32=n=>new Float32Array(n);
const bytes=t=>new Float32Array(Uint8Array.from(atob(t),c=>c.charCodeAt(0)).buffer);
class Cells{
  constructor(n,fan=50,seed=1){this.n=n;this.fan=fan;this.rnd=rng(seed);this.salt=0;this.total=0;this.start=[0];let c=0,all=0;const Z=POPS.length;for(const p of POPS)all+=p[2];
    for(let k=0;k<Z;k++){c+=POPS[k][2]/all;this.start.push(Math.max(this.start[k]+1,Math.round(c*n)))}this.start[Z]=n;
    const KW=91,CW=32,KN=HUMAN.n,T=2501*32,mem=new WebAssembly.Memory({initial:Math.ceil((66000+n*(CW*4+7+2+4*5)+KN*KW*4+T*8+8192*8+4096+Z*260+1024)/65536),maximum:65536}),m=mem.buffer,ptr=[];
    let at=65536+128;const put=(A,k)=>{at=at+15&~15;ptr.push(at);const a=new A(m,at,k);at+=a.byteLength;return a},f=Float32Array,b=Uint8Array;
    this.cell=put(f,n*CW);const K=put(f,KN*KW),fine=put(f,T),coarse=put(f,T),eca=put(f,8192),sk=put(f,8192);this.which=put(b,n);this.kind=put(b,n);this.pop=put(b,n);this.glow=put(b,n);this.count=put(Uint16Array,n);this.fired=put(Int32Array,n);put(Int32Array,Z+1).set(this.start);
    this.near=put(f,n);this.far=put(f,n);this.stop=put(f,n);this.I=put(f,n);this.W=put(f,1024);this.hold=put(Int8Array,n);const wire=put(b,Z*256);new Uint32Array(m,65536,ptr.length).set(ptr);this.reg=new Uint8Array(n);
    const G=bytes(HUMAN.gates),H=bytes(HUMAN.cells),step=[.1,1];[fine,coarse].forEach((t,s)=>{for(let r=0;r<2501;r++)for(let k=0;k<16;k++){t[r*32+k]=G[r*32+k];const u=G[r*32+16+k];t[r*32+16+k]=u>0?Math.exp(-step[s]/u):0}});
    for(let i=0;i<8192;i++){const a=Math.max(i,1)*1e-6;eca[i]=HUMAN.calcium*Math.log(2/a);sk[i]=1/(1+Math.pow(.00043/a,4.8))}
    this.rest=[];for(let k=0;k<KN;k++){const h=H.subarray(k*64,k*64+64),q=K.subarray(k*KW,k*KW+KW),lam=h.subarray(16,28),P=h.subarray(28,64),e=h[2];q.set([h[0]/.1,h[0],h[1],e,53-e,-107-e,-45-e,1e-4,Math.exp(-.1/h[3]),Math.exp(-1/h[3]),h[4],Math.exp(-.1),Math.exp(-1),0,0,h[5]]);q.set(h.subarray(6,16),19);q.set(P.subarray(0,12),31);
      for(let s=0;s<2;s++)for(let i=0;i<12;i++){const r=1/(1+step[s]*lam[i]);q[43+s*12+i]=r;q[13+s]-=step[s]*P[i]*P[i]*r}q.set(P.subarray(12,36),67);const p=(e+150)*10,r=p|0,c0=new Float32Array(CW);c0[1]=1e-4;for(let g=0;g<15;g++)c0[4+g]=G[r*32+g]+(p-r)*(G[r*32+32+g]-G[r*32+g]);this.rest.push(c0)}
    for(let k=0;k<Z;k++){const[,r,,calm]=POPS[k];for(let i=this.start[k];i<this.start[k+1];i++){this.pop[i]=k;this.reg[i]=r;this.kind[i]=calm;this.which[i]=calm?KN-1:hash(i,seed)%(KN-1);this.I[i]=calm?.8:0}
      const to=Object.entries(WIRE[POPS[k][0]]);let sum=0,o=0;for(const[,w]of to)sum+=w;for(const[t,w]of to){const id=POPS.findIndex(p=>p[0]===t);if(id<0)throw Error("no such group: "+t);o+=w/sum;for(let q=0;q<256;q++)if(q/256<o&&q/256>=o-w/sum-1e-9)wire[k*256+q]=id}}
    let sum=0;for(let i=0;i<1024;i++){let u=0;for(let k=0;k<12;k++)u+=this.rnd();sum+=this.W[i]=Math.exp(u-6)}for(let i=0;i<1024;i++)this.W[i]*=1024/sum;       // few strong links, many weak ones
    this.ptr=65536;this.wasm=new WebAssembly.Instance(new WebAssembly.Module(Uint8Array.from(atob(WASM),c=>c.charCodeAt(0))),{env:{memory:mem}}).exports.run;this.reset()}
  reset(){for(let i=0;i<this.n;i++)this.cell.set(this.rest[this.which[i]],i*32);this.near.fill(0);this.far.fill(0);this.stop.fill(0);this.hold.fill(0)}
  // wake a share of a region, level 0..1
  level(r,L){const p=(.02+.25*L)*4294967296,I=1.1+1.6*L;this.salt=this.salt+1|0;for(let k=0;k<POPS.length;k++)if(POPS[k][1]===r&&(!POPS[k][3]||POPS[k][0]==="go"||POPS[k][0]==="stop"))for(let i=this.start[k];i<this.start[k+1];i++)this.I[i]=hash(i,this.salt)<p?I:0}
  run(ms){const t=this.wasm(this.ptr,this.n,this.fan,ms,this.rnd()*4294967296|0,WE/this.fan,WI/this.fan,Math.exp(-1/5),Math.exp(-1/10),Math.ceil(this.n/200));this.total+=t;return t}}
class Brain{
  constructor(o){Object.assign(this,{n:2000,fan:50,senses:4,actions:2,seed:1,ms:50,active:.1,width:.25*Math.sqrt(o.senses||4),grow:1,trace:.9,ahead:.95,rate:.15,boldness:5,care:2,loss:LOSS,plastic:1,replay:300,limit:4096},o);
    const c=this.cells=new Cells(this.n,this.fan,this.seed);this.rnd=rng(this.seed+7);const id=[];
    const wide=this.n<4000&&this.senses>20?POPS.map(p=>p[0]).filter(g=>/^(frontal|parietal|temporal|occipital).*E$/.test(g)):["temporal23E","frontal23E","temporal5E","frontal5E"];for(const g of wide){const k=POPS.findIndex(p=>p[0]===g);for(let i=c.start[k];i<c.start[k+1];i++)id.push(i)}      // thinking is read in the upper and output layers of two areas; a very small brain needs its whole cortex
    this.id=id.length>this.limit?Array.from({length:this.limit},(_,i)=>id[Math.floor(i*id.length/this.limit)]):id;const R=this.R=this.id.length,S=this.senses,A=this.actions;
    this.enc=F32(R*S);for(let i=0;i<R;i++){let m=0;for(let s=0;s<S;s++){const g=Math.sqrt(-2*Math.log(1-this.rnd()))*Math.cos(6.2832*this.rnd());this.enc[i*S+s]=g;m+=g*g}m=Math.sqrt(m);for(let s=0;s<S;s++)this.enc[i*S+s]/=m}
    this.centre=F32(R*S);this.used=0;this.d=F32(R);for(const k of["go","nogo","fear","safe","skill"])this[k]=F32(A*R);this.value=F32(R);if(this.trace){this.ea=F32(A*R);this.ev=F32(R)}
    this.seen=[];this.shown=[];this.dopamine=0;this.wait=null}
  // senses in, pattern of firing cells out: {i: which, f: how strongly}, length 1
  think(x,learn=true,ms=this.ms){const{R,senses:S,enc,centre,d,cells:c,id}=this;let nx=0,known=0;for(let s=0;s<S;s++)nx+=x[s]*x[s];nx=Math.sqrt(nx)+1;const q=1/(2*this.width**2);
    const like=i=>{let e=0;for(let s=0;s<S;s++){const u=centre[i*S+s]-x[s];e+=u*u}return Math.exp(-e*q)};
    for(let i=0;i<R;i++){if(i<this.used){d[i]=like(i);if(d[i]>known)known=d[i]}else{let e=0;for(let s=0;s<S;s++)e+=enc[i*S+s]*x[s];d[i]=e/nx}}
    if(learn&&known<.8)for(let g=0;g<this.grow&&this.used<R*.9;g++){const i=this.used++;for(let s=0;s<S;s++)centre[i*S+s]=x[s];d[i]=1}      // something new takes free cells
    for(let i=0;i<R;i++)d[i]+=i*2e-7;      // no two are equal, so some always win
    const k=Math.max(4,this.active*R|0),so=Float32Array.from(d).sort(),top=so[R-k-1],mx=so[R-1];
    for(let i=0;i<R;i++)c.I[id[i]]=d[i]>top?Math.min(3.5,1.1+2.4*(d[i]-top)/(mx-top+1e-6)):0;
    for(let i=0;i<R;i++)c.count[id[i]]=0;c.run(ms);const I=[],f=[];let m=0;for(let i=0;i<R;i++){const y=c.count[id[i]];if(y){I.push(i);f.push(y);m+=y*y}}m=Math.sqrt(m)||1;for(let i=0;i<f.length;i++)f[i]/=m;
    return{i:I,f,novel:1-known}}
  dot(w,a,p){let e=0;const o=a*this.R;for(let k=0;k<p.i.length;k++)e+=w[o+p.i[k]]*p.f[k];return e}
  add(w,a,p,g){const o=a*this.R;for(let k=0;k<p.i.length;k++)w[o+p.i[k]]+=g*p.f[k]}
  danger(p,a){return Math.max(0,this.dot(this.fear,a,p))-Math.max(0,this.dot(this.safe,a,p))}
  vote(p,a){return this.boldness*(this.dot(this.go,a,p)-this.dot(this.nogo,a,p))-this.care*Math.max(0,this.danger(p,a))+4*this.dot(this.skill,a,p)}
  chances(p){const v=[];for(let a=0;a<this.actions;a++)v.push(this.vote(p,a));const m=Math.max(...v);let s=0;for(let a=0;a<v.length;a++)s+=v[a]=Math.exp(Math.max(-50,v[a]-m));return v.map(u=>u/s)}
  act(x,learn=true,best=false){const p=this.think(x,learn);if(learn)this.finish(p);const c=this.chances(p);let a=0;if(best)a=c.indexOf(Math.max(...c));else{let u=this.rnd();while(a<c.length-1&&(u-=c[a])>0)a++}if(learn)this.last={p,a,c};return a}
  // what the last action brought; a minus number hurts. fast: how quickly this kind of danger is learned
  feel(raw,done=false,fast=1){if(!this.last)throw Error("feel() comes after act()");const l=this.last;this.last=null;this.wait={...l,raw,r:raw<0?raw*this.loss:raw,done,fast};if(done){this.finish(l.p);if(this.trace){this.ea.fill(0);this.ev.fill(0)}this.cells.reset()}}
  finish(p2){const e=this.wait;if(!e)return;this.wait=null;e.p2=p2;this.learn(e);this.seen.push(e);if(this.seen.length>5000)this.seen.shift()}
  learn(e){const{R,actions:A,ahead,trace,go,nogo,value}=this,r=this.rate*this.plastic,d=e.r+(e.done?0:ahead*this.dot(value,0,e.p2))-this.dot(value,0,e.p);this.dopamine=d;                 // surprise
    const gain=d>0?r*GAIN_RATE*d:-r*LOSS_RATE*d,w=d>0?go:nogo;
    if(trace){const{ea,ev}=this,g=ahead*trace;for(let i=0;i<R;i++)ev[i]=ev[i]*g+1e-12;for(let i=0;i<ea.length;i++)ea[i]=ea[i]*g+1e-12;this.add(ev,0,e.p,1);for(let a=0;a<A;a++)this.add(ea,a,e.p,(a===e.a)-e.c[a]);for(let i=0;i<R;i++)value[i]+=r*d*ev[i];for(let i=0;i<w.length;i++)w[i]+=gain*ea[i]}
    else{this.add(value,0,e.p,r*d);this.add(w,e.a,e.p,gain)}
    this.scare(e.p,e.a,Math.max(0,-e.raw),e.fast)}
  // one bad event is enough; safety lies over the fear and fades, so fear can come back
  scare(p,a,hurt,fast=1){const now=this.danger(p,a);if(hurt>now)this.add(this.fear,a,p,Math.min(1,fast)*(hurt-now));else if(now>.01)this.add(this.safe,a,p,.15*(now-hurt))}
  // teach by showing: the right action
  show(x,a,rate=.5){const p=this.think(x);this.correct(p,a,rate);this.shown.push([p,a]);if(this.shown.length>5000)this.shown.shift()}
  correct(p,a,rate=.5){for(let b=0;b<this.actions;b++){const e=(b===a)-this.dot(this.skill,b,p);if(Math.abs(e)>.02)this.add(this.skill,b,p,rate*this.plastic*e)}}
  sleep(){const pick=l=>l[this.rnd()*l.length|0];for(let k=0;k<this.replay;k++){if(this.seen.length){const e=pick(this.seen),d=e.r+(e.done?0:this.ahead*this.dot(this.value,0,e.p2))-this.dot(this.value,0,e.p);this.add(this.value,0,e.p,this.rate*d);if(d>0)this.add(this.go,e.a,e.p,.3*this.rate*d)}
      if(this.shown.length)this.correct(...pick(this.shown))}for(let i=0;i<this.safe.length;i++)this.safe[i]*=.5}}
// The body. Time in minutes. Numbers: textbook human values; how strongly they steer the brain is my estimate.
class Body{
  constructor(age=25,o={}){Object.assign(this,{age,clock:9*60,sugar:5,water:0,temp:37,tired:.15,pain:0,lonely:.2,adrenaline:0,cortisol:.3,oxytocin:.1,serotonin:.5,mood:0,asleep:false,openness:.5,order:.5,outgoing:.5,kind:.5,nervous:.5},o)}
  pass(m){const h=(a,t)=>a*Math.pow(.5,m/t),day=Math.sin((this.clock/60-12)/24*2*Math.PI);this.clock=(this.clock+m)%1440;
    this.sugar=Math.max(3,this.sugar-m*.0035*(this.asleep?.4:1));this.water=Math.min(1,this.water+m/900);this.lonely=Math.min(1,this.lonely+m/600);
    this.tired=this.asleep?this.tired*Math.exp(-m/60/4.2):1-(1-this.tired)*Math.exp(-m/60/18.2);                                   // sleep pressure: up with 18.2 h, down with 4.2 h (Borbely, Daan)
    this.adrenaline=h(this.adrenaline,2.5);this.oxytocin=.1+h(this.oxytocin-.1,4);const base=.3+.2*Math.cos((this.clock/60-8)/24*2*Math.PI);this.cortisol=base+h(this.cortisol-base,70);this.pain=h(this.pain,8);this.mood=h(this.mood,30);this.temp=36.8+.3*day+this.adrenaline*.2;this.day=day}
  feel(cue,v){const like=v*(INSTINCTS.find(i=>i[0]===cue)?.[1]??0),a=x=>Math.min(1,x);if(like<-.35){this.adrenaline=a(this.adrenaline-like*.8*(.6+.8*this.nervous));this.cortisol=a(this.cortisol-like*.25)}
    if(cue==="sweet"||cue==="umami")this.sugar=Math.min(8,this.sugar+.8*v);if(cue==="pain"||cue==="heat_burn")this.pain=a(this.pain+.7*v);if(["warm_touch","mother_voice","praise","face","eye_contact"].includes(cue)){this.oxytocin=a(this.oxytocin+.35*v);this.lonely=Math.max(0,this.lonely-.4*v);this.adrenaline*=.5;this.cortisol*=.8}
    if(cue==="left_out"||cue==="alone")this.lonely=a(this.lonely+.4*v);this.mood=Math.max(-1,Math.min(1,this.mood+.5*like))}
  get needs(){return{hunger:Math.max(0,Math.min(1,(5-this.sugar)/1.5)),thirst:this.water,tired:Math.max(0,Math.min(1,this.tired-.15*(this.day||0))),lonely:this.lonely*(.5+this.outgoing),pain:this.pain,fear:this.adrenaline}}
  get heart(){return Math.round((this.asleep?55:68)+95*this.adrenaline+8*this.pain)}
  get breath(){return Math.round((this.asleep?12:15)+14*this.adrenaline)}
  // how the body changes the brain
  steer(b){const arousal=.35+.6*this.adrenaline+.2*this.cortisol-.4*this.needs.tired;b.plastic=Math.max(.2,1.15-2*(arousal-.45)**2)*(1+.3*this.oxytocin);b.care=2*(.5+this.nervous)*(1+this.adrenaline);b.boldness=5*(.75+.5*this.order)}
  get feeling(){const n=this.needs;const l=[["scared",n.fear*1.3],["hurting",n.pain*1.2],["sleepy",n.tired*.9],["hungry",n.hunger*.95],["thirsty",n.thirst*.9],["lonely",n.lonely*.8],["happy",this.mood*1.5],["sad",-this.mood*1.3],["loved",(this.oxytocin-.1)*1.2]].sort((a,b)=>b[1]-a[1]);return l[0][1]>.3?l[0][0]:"calm"}}
// drawings into inborn cues. a: size x size, 0 paper .. 1 ink
function look(a,z){const blur=(m,k)=>{for(;k--;)for(const s of[1,z]){const o=m.slice();for(let i=0;i<m.length;i++)m[i]=((o[i-s]||0)+2*o[i]+(o[i+s]||0))/4}return m},at=(m,i)=>m[i]||0;
  const ink=a.map(v=>v>.4?1:0),out=new Uint8Array(z*z),st=[0];out[0]=1;while(st.length){const i=st.pop(),x=i%z;for(const j of[x?i-1:-1,x<z-1?i+1:-1,i-z,i+z])if(j>=0&&j<z*z&&!out[j]&&!ink[j]){out[j]=1;st.push(j)}}     // everything not reached from outside is the shape
  const m=F32(z*z);let n=0,x0=z,x1=0,y0=z,y1=0;for(let i=0;i<z*z;i++)if(!out[i]){m[i]=1;n++;const x=i%z,y=i/z|0;x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
  if(n<30)return{round:0,symmetry:0,face:0};const b=blur(m.slice(),4),xx=F32(z*z),yy=F32(z*z),xy=F32(z*z);for(let i=0;i<z*z;i++){const gx=at(b,i+1)-at(b,i-1),gy=at(b,i+z)-at(b,i-z);xx[i]=gx*gx;yy[i]=gy*gy;xy[i]=gx*gy}blur(xx,8);blur(yy,8);blur(xy,8);
  let mx=0;for(let i=0;i<z*z;i++)mx=Math.max(mx,xx[i]+yy[i]);const c=[];for(let i=0;i<z*z;i++){const t=xx[i]+yy[i];if(t>.3*mx)c.push(4*(xx[i]*yy[i]-xy[i]**2)/(t*t))}c.sort((p,q)=>p-q);const w=x1-x0+1,h=y1-y0+1;let diff=0;
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)diff+=Math.abs(m[y*z+x]-m[y*z+x0+x1-x]);const box=(u0,u1,v0,v1)=>{let s=0,k=0;for(let y=y0+v0*h|0;y<=y0+v1*h;y++)for(let x=x0+u0*w|0;x<=x0+u1*w;x++){s+=ink[y*z+x]||0;k++}return s/k};
  const eyes=Math.min(box(.18,.44,.2,.48),box(.56,.82,.2,.48)),mouth=box(.3,.7,.6,.85),gap=box(.47,.53,.22,.45);
  return{round:Math.max(0,Math.min(1,1-2.2*c[c.length*.9|0]))*Math.min(1,2*Math.min(w,h)/Math.max(w,h)-.2>0?1:.3),symmetry:Math.max(0,1-2*diff/n),face:eyes>.04&&mouth>.04&&gap<.6*eyes+.02?Math.min(1,6*Math.min(eyes,mouth)+.3):0}}
if(typeof module!=="undefined")module.exports={POPS,WIRE,Cells,Brain,Body,look,rng,hash,REGIONS};
