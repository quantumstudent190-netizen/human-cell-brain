// Talking. Words become senses, learned answers become actions. Nothing here knows English: it hears patterns and learns what fits.
const LEX={sweet:"candy sweet sugar cake honey chocolate cookie",bitter:"bitter medicine",sour:"lemon sour",salt:"salt chips",rotten:"rotten vomit poop mold gross",pain:"hurt pain ouch hit punch",heat_burn:"fire burn hot",loud:"boom bang scream loud explosion thunder",falling:"fall falling drop",warm_touch:"hug cuddle kiss warm",cold:"cold ice snow freezing",mother_voice:"mom mommy mama mother",face:"face smile",baby_face:"baby puppy kitten",crying:"cry crying tears",round:"round ball circle bubble moon",snake:"snake",spider:"spider",height:"cliff height",angry_face:"angry mad hate stupid idiot ugly",stranger:"stranger",alone:"alone goodbye bye leave",dark:"dark night monster",praise:"good great love smart clever proud bravo nice beautiful",left_out:"nobody ignore",unfair:"unfair cheat",helping:"help share",music_beat:"music song dance drum",adult_partner_cues:"crush",new:"surprise new"};
const WORD={};for(const c in LEX)for(const w of LEX[c].split(" "))WORD[w]=c;
const DULL=new Set("the a an is are am was be to of and or it i you me my your do does did in on at so can will with this that".split(" "));
const LESSONS=`hello|hi!
hi|hello!
hey there|hi!
good morning|good morning! i feel {feel}
good night|night night
bye|bye bye. come back?
how are you|i feel {feel}
how do you feel|i feel {feel}
are you ok|i feel {feel}
what do you want|i want {need}
what do you need|{need}, please
are you hungry|i want {need}
who are you|i am a small brain
what are you|{n} cells, pretending to be a brain
what is your name|i have no name. give me one?
how old are you|i was born when you opened this page
are you human|no. my cells {made}. i am very small
are you alive|no, i am numbers. but i do learn
are you real|my cells {made}. i am small
are you smart|not yet. teach me!
can you think|a little. {n} cells is not much
can you learn|yes! press teach
what can you do|i learn, i get scared, i get hungry
do you love me|be nice to me and see
i love you|that feels warm
you are good|hehe!
you are smart|hehe! more!
you are stupid|that hurts
i hate you|that hurts
thank you|you are welcome
sorry|it is ok
do you like candy|candy! yes!
candy|yum! more?
do you want a hug|yes, hug!
a snake|no no no!
are you afraid|i feel {feel}
what do you like|round things. sweet things. hugs
what do you hate|loud noise. bitter things. being alone
why do you like round things|people do too. sharp things can hurt
do you sleep|yes. sleep makes my lessons firm
do you dream|when i sleep i play my day again
tell me a joke|i have {n} cells and still no joke
yes|yay!
no|oh
why|i do not know why
what|hm?
ok|ok!
what is one plus one|two!
what color is the sky|blue!
what does the cat say|meow!
what does the dog say|woof!
what does the cow say|moo!`.split("\n").map(l=>l.split("|"));
const clean=t=>String(t).toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g,"").replace(/['’]/g,"").replace(/\b(what|who|how|where|when|that)s\b/g,"$1 is").replace(/\b(you|they|we)re\b/g,"$1 are").replace(/\bim\b/g,"i am").replace(/\bur\b/g,"your").replace(/\bu\b/g,"you").replace(/[^\p{L}\p{N}\s]/gu," ").trim().split(/\s+/).filter(Boolean).slice(0,40);
//MEMORY
class Talker{
  constructor(o={}){const cues=INSTINCTS.map(i=>i[0]);this.cues=cues;this.max=400;const G=GENES[o.cell||"evolved"]||{};this.born=o.born||"toddler";this.b=new Brain({n:10000,fan:50,ms:o.cell==="human"?80:GENES[o.cell||"evolved"]?.ms,seed:o.seed||1+Math.random()*1e6|0,...o,senses:64+cues.length+6,actions:this.max,trace:0,grow:G.grow||5,width:G.width||1.2,active:G.active||.05,replay:150,forgets:1440});
    this.world=this.max-1;this.b.actions=0;this.body=new Body(this.born==="newborn"?0:25,o.traits);this.words=[];this.keep=0;this.log=[];this.known=new Set();this.memo=new Map();this.cueNow={};this.lastP=null;this.last=-1;this.lastSaid="";this.boost=new Float32Array(REGIONS.length);
    if(this.born==="toddler"){for(let r=0;r<2;r++)for(const[q,a]of LESSONS)this.teach(q,a,.6);this.keep=this.words.length;this.b.shown=[];this.b.firm.fill(400)}this.used={};this.tongue=null;this.asked=""}
  vec(w){let v=this.memo.get(w);if(v)return v;v=F32(64);const put=(s,g)=>{let h=7;for(const c of s)h=hash(h,c.codePointAt(0));for(let i=0;i<64;i++)v[i]+=g*((hash(h,i)&1)*2-1)/8};put(w,1);const p="^"+w+"$";if(w.length>3)for(let i=0;i+3<=p.length;i++)put(p.slice(i,i+3),.8/Math.sqrt(p.length));let m=0;for(const x of v)m+=x*x;m=Math.sqrt(m);v=v.map(x=>x/m);if(this.memo.size<5000)this.memo.set(w,v);return v}
  sense(text,cues={}){const x=F32(64+this.cues.length+6),ws=clean(text);let m=0;for(const w of ws){const v=this.vec(w),g=DULL.has(w)?.45:1;for(let i=0;i<64;i++)x[i]+=g*v[i]}for(let i=0;i<64;i++)m+=x[i]*x[i];m=Math.sqrt(m)||1;for(let i=0;i<64;i++)x[i]*=2/m;
    this.cues.forEach((c,i)=>{x[64+i]=.6*(cues[c]||0)});Object.values(this.body.needs).forEach((v,i)=>{x[64+this.cues.length+i]=.25*v});return x}
  phrase(t){t=String(t).trim().slice(0,400);let i=this.words.findIndex(w=>w.t===t);if(i<0){if(this.words.length<this.max-1){i=this.words.length;this.words.push({t,use:0});this.b.actions=this.words.length}
      else{i=this.keep;for(let k=this.keep;k<this.words.length;k++)if(this.words[k].use<this.words[i].use)i=k;for(const w of["go","nogo","fear","safe","skill"])this.b[w].fill(0,i*this.b.R,(i+1)*this.b.R);this.b.renew(i);this.b.shown=this.b.shown.filter(s=>s[1]!==i);this.words[i]={t,use:0}}}this.words[i].use=++this.clock||(this.clock=1);return i}      // full: the longest unused answer is forgotten
  teach(q,a,rate=.7){if(!clean(q).length||!String(a).trim())return false;this.known.add(clean(q).join(" "));const i=this.phrase(a);this.b.show(this.sense(q),i,rate);if(rate>.6)this.b.show(this.sense(q),i,rate);return true}
  // a fact from the long-term memory: the cells learn it now, then answer. if they do not get it at once it is read out and learned again
  remind(text,fact){if(this.body.asleep)return this.say(text);const q=clean(text).join(" "),knew=this.known.has(q),mind=this.lastSaid;this.teach(text,fact.say,.9);if(!knew)this.known.delete(q);this.lastSaid="";const w=this.words[this.phrase(fact.say)];w.about=[...(w.about||[]).slice(-4),topic(plain(fact.title)),topic(text)];const r=this.say(text),cells=r.text===fact.say;if(!cells){this.teach(text,fact.say,.9);if(!knew)this.known.delete(q);this.last=this.phrase(fact.say);this.lastSaid=r.text=fact.say}r.kind="read";r.cells=cells;r.title=fact.title;r.source=fact.source;r.link=fact.link;return r}
  fill(t){const n=this.body.needs,need=Object.entries({candy:n.hunger,water:n.thirst,sleep:n.tired,"a hug":Math.max(n.lonely,n.fear,.3)}).sort((a,b)=>b[1]-a[1])[0][0];return t.replaceAll("{made}",this.b.cell!=="human"?"are only simple buckets":"copy real human cells").replaceAll("{feel}",this.body.feeling).replaceAll("{need}",need).replaceAll("{n}",this.b.n.toLocaleString("en"))}
  // LISTENING. A second small brain, the language area, learns which word follows which, from nothing but hearing it (Saffran 1996). Then it can put words together itself
  ear(){if(!this.tongue){this.tongue=new Brain({n:3000,cell:"simple",ms:40,seed:this.b.seed+5,senses:128,actions:400,trace:0,grow:3,width:1,active:.05});this.tongue.actions=0;this.lex=[];this.lexId=new Map}return this.tongue}
  before(a,b){const x=F32(128);if(b)x.set(this.vec(b).map(v=>1.6*v));if(a)x.set(this.vec(a).map(v=>.8*v),64);return x}
  tokens(text){return String(text).split(/[.!?;:\n]+/).flatMap(s=>{const w=s.split(/\s+/).reduce((o,_,i,l)=>i%40?o:o.concat(clean(l.slice(i,i+40).join(" "))),[]);return w.length?[...w,"."]:[]})}
  listen(text){const all=this.tokens(text),ws=all.slice(0,2000);this.ear();this.left=all.length-ws.length;this.last2=["","."];return{ws,done:()=>({words:ws.length,known:this.lex.length,left:this.left})}}
  hear(ws){const t=this.tongue;let[a,b]=this.last2,left=0;for(const w of ws){let i=this.lexId.get(w);if(i===undefined){if(this.lex.length>=400){left++;a="";b=w;continue}i=this.lex.length;this.lex.push(w);this.lexId.set(w,i);t.actions=this.lex.length}t.link(t.think(this.before(a,b)),i,1,.35);a=b;b=w}this.last2=[a,b];this.left+=left}
  read(text){const l=this.listen(text);this.hear(l.ws);return l.done()}
  next(a,b){const t=this.ear(),m=t.drive(t.think(this.before(a,b),false));return this.lex.map((w,i)=>{let v=0;const q=t.team(i);for(const j of q)v+=m.get(j)||0;return Math.max(0,v/q.length)})}
  ramble(from=""){if(!this.tongue||this.lex.length<8)return"";const out=[];let a="",b=".";if(this.lexId.has(from)){out.push(from);a=".";b=from}for(let k=0;k<12;k++){const v=this.next(a,b),top=Math.max(...v);if(top<.1)break;let s=0;const c=v.map(x=>x>.35*top?(s+=x*x,x*x):0);let u=this.b.rnd()*s,i=0;while(i<c.length-1&&(u-=c[i])>0)i++;const w=this.lex[i];if(w===".")break;out.push(w);a=b;b=w}return out.length>1?out.join(" "):""}
  // in a longer sentence it listens to the part it knows: "hello my little friend" is a hello. a part that names something needs a quarter of the sentence, one of small words only ("how are you") half
  familiar(ws){if(this.known.has(ws.join(" ")))return"";for(let n=ws.length-1;n>=ws.length/4;n--)for(let i=0;i+n<=ws.length;i++){const part=ws.slice(i,i+n),s=part.join(" ");if(this.known.has(s)&&(n>=ws.length/2||part.some(w=>!DULL.has(w)&&!ASK.has(w))))return s}return""}
  noise(){const f=this.body.feeling,r=a=>a[this.b.rnd()*a.length|0];return r({scared:["waaah!","eek!","no no!"],hurting:["ow ow ow!","waaah!"],sleepy:["*yawn*","mmm... zzz"],hungry:["waah! *looks at your hands*","mmm? food?"],thirsty:["*smacks lips*"],lonely:["*reaches for you*","mama?"],happy:["hehe!","aaah!","ba ba ba!"],sad:["*sniff*","waah..."],loved:["mmmm.","hehe."],calm:["ba?","da da","ooh?","gu gu","hm?"]}[f])}
  // someone says something. listening quiets the cells around (attention); simple cells do better without that, each kind has its best setting
  say(text){const ws=clean(text),cues={};for(const w of ws){const c=WORD[w]||WORD[w.replace(/s$/,"")];if(c&&this.has(c))cues[c]=1}if(ws.includes("not")||ws.includes("no"))for(const c in cues)delete cues[c];
    const b=this.b,body=this.body;if(body.asleep)return{text:"zzz...",kind:"asleep"};body.steer(b);for(const c in cues)body.feel(c,.35);body.lonely=Math.max(0,body.lonely-.05);
    {const l=b.cell==="human"?.08:GENES[b.cell].listen;this.wake({temporal:.6*l,frontal:.4*l,hippocampus:.4})}const x=this.sense(this.familiar(ws)||text,cues),p=b.think(x);const val=b.dot(b.value,0,p),fear=Math.max(0,b.danger(p,this.world));body.mood=Math.max(-1,Math.min(1,body.mood+.6*val));body.adrenaline=Math.min(1,body.adrenaline+.8*fear);if(fear>.15)this.boost[7]=1;if(val>.15)this.boost[6]=1;
    // a fact it read is only an answer when the question names its topic
    let best=[],m=-9;const on=new Set(topic(text));for(let a=0;a<b.actions;a++){const l=this.words[a]?.about,v=l&&!l.some(t=>t.every(w=>on.has(w)))?-9:b.vote(p,a);if(v>m)m=v;best.push(v)}let a=-1,out,kind;
    this.told=null;const q=this.asked,asks=/\?/.test(text)||/^(what|who|how|where|when|why|are|do|does|can|is)$/.test(ws[0]||"");this.asked="";
    // ASKING. It wants to know a new word; the answer to its own question sticks better (curiosity, Gruber 2014)
    if(q&&ws.length&&!asks&&!this.known.has(ws.join(" "))){const said=String(text).trim();for(const s of["what is "+q,q]){this.teach(s,said,.9);b.found(b.think(this.sense(s),false),this.phrase(said),4)}this.told=[q,this.phrase(said)];this.lastSaid="";out="oh! "+q+": "+said.slice(0,100);kind="thanks"}
    else if(fear>.25&&m<3){out=this.noise();kind="feeling"}else if(m>.6){const c=best.map(v=>v>m-.5&&v>.5?Math.exp(5*(v-m)):0);let u=b.rnd()*c.reduce((s,v)=>s+v,0);a=0;while(a<c.length-1&&(u-=c[a])>0)a++;while(!c[a])a--;b.found(p,a);this.words[a].use=++this.clock;out=this.fill(this.words[a].t);kind="learned"}
    else{const w=ws.filter(w=>!DULL.has(w));
      if(this.born==="toddler"&&w.length&&b.rnd()<.45){const u=w[b.rnd()*w.length|0];this.asked=u;out="what is "+u+"?";kind="asks"}
      else if((out=this.ramble(w.find(u=>this.lexId&&this.lexId.has(u)))))kind="own";else{out=this.noise();kind="babble"}}
    if(this.lastSaid&&ws.length&&ws.length<9&&!/\?/.test(text)){b.show(this.sense(this.lastSaid),this.phrase(String(text).trim()),.12)}      // hears how people answer, and copies it a little
    this.lastP=p;this.last=a;this.lastOut=out;this.lastSaid=a<0?"":out;this.lastAt=body.t||0;return{text:out,kind,sure:Math.round(100*Math.max(0,Math.min(1,m/4))),novel:p.novel}}
  has(c){return INSTINCTS.some(i=>i[0]===c&&i[5]<=this.body.age)}
  // good or bad: reward and punishment for what it said last
  react(g){const b=this.b;if(!this.lastP)return false;if(this.told&&g<0){const[q,i]=this.told;for(const s of["what is "+q,q])b.link(b.think(this.sense(s),false),i,0,1.2/b.plastic,false);this.told=null;this.body.feel("angry_face",.3);return true}      // that was no answer: scolded, it forgets the meaning again
    this.body.steer(b);let a=this.last;if(a<0){if(g<0){this.body.feel("angry_face",.6);return true}a=this.phrase(this.lastOut);b.correct(this.lastP,a,.4)}
    const e={p:this.lastP,p2:this.lastP,a,raw:g*.8,r:g>0?.8:-.8*b.loss,done:true,fast:1};b.learn(e);b.seen.push(e);if(b.seen.length>5000)b.seen.shift();if(g<0){b.add(b.skill,a,this.lastP,-.35*b.dot(b.skill,a,this.lastP));b.link(this.lastP,a,0,.5,false)}      // every scolding halves the links to that answer, also when it was expected
    this.body.feel(g>0?"praise":"angry_face",.7);this.boost[6]=g>0?1:.2;if(g<0)this.boost[7]=.7;return true}
  // something happens to it; what was said just before gets tied to it (Pavlov)
  give(cue,v=1){const i=INSTINCTS.find(i=>i[0]===cue);if(!i||!this.has(cue))return null;if(cue==="water")return null;if(this.body.asleep&&["loud","pain","looming"].includes(cue))this.body.asleep=false;
    // GETTING USED TO IT. The same thing again and again moves it less; a rest or something else brings the feeling back (habituation, Thompson & Spencer 1966)
    for(const k in this.used)this.used[k]*=k===cue?Math.pow(.5,(this.b.now-this.usedAt)/30):.5;this.usedAt=this.b.now;const fresh=1-(this.used[cue]||0);this.used[cue]=1-fresh*.7;this.body.feel(cue,v*Math.max(.2,fresh));const b=this.b,p=this.lastP;
    if(p){const l=i[1]*v;b.add(b.value,0,p,.5*(l-b.dot(b.value,0,p)));b.scare(p,this.world,Math.max(0,-l),i[4])}this.boost[i[1]<0?7:6]=1;this.boost[8]=1;if(["face","round","symmetry","snake","spider","looming"].includes(cue))this.boost[3]=1;return{like:i[1],reflex:i[6],feeling:this.body.feeling}}
  // it sees the same thing happen to somebody else: no pain of its own, but the words said just before get their worth from it (Bandura 1965)
  witness(cue){const i=INSTINCTS.find(i=>i[0]===cue),b=this.b,p=this.lastP;if(!i||!this.has(cue)||!p||this.body.asleep)return null;const l=.7*i[1];b.add(b.value,0,p,.5*(l-b.dot(b.value,0,p)));b.scare(p,this.world,Math.max(0,-l),i[4]);this.boost[3]=1;return{like:i[1]}}
  drink(){this.body.water=Math.max(0,this.body.water-.6);this.body.mood=Math.min(1,this.body.mood+.1)}
  see(a,z){const s=look(a,z);const like=INSTINCTS.filter(i=>i[0] in s).reduce((t,i)=>t+i[1]*s[i[0]],0)-.25*(1-s.round)*(s.round+s.symmetry+s.face>0?1:0);this.boost[3]=1;for(const c in s)if(s[c]>.3)this.body.feel(c,s[c]*.6);return{...s,like}}
  sleep(on=true){this.body.asleep=on;if(on)this.b.sleep()}
  wake(o){const n=this.body.needs,c=this.b.cells,base={frontal:.12,parietal:.08,temporal:.1,occipital:.08,cerebellum:.1,hippocampus:.1,striatum:.08+.3*Math.abs(this.body.mood),amygdala:.05+.9*n.fear,thalamus:this.body.asleep?.03:.2,hypothalamus:.1+.6*Math.max(n.hunger,n.thirst,n.tired)};
    const slow=this.body.asleep?.5+.5*Math.sin(performance.now()/160):1;REGIONS.forEach(([r],i)=>{c.level(i,Math.min(1,((base[r]||.1)+(o[r]||0)+this.boost[i])*(this.body.asleep&&i<4?slow:1)));this.boost[i]*=.8})}      // asleep: slow waves
  live(ms){this.wake({});this.b.cells.run(ms)}
  state(){const b=this.body;return{feeling:b.feeling,needs:b.needs,heart:b.heart,breath:b.breath,temp:b.temp,cortisol:b.cortisol,adrenaline:b.adrenaline,oxytocin:b.oxytocin,mood:b.mood,asleep:b.asleep,clock:b.clock,words:this.words.length,used:this.b.used,room:this.b.R}}}
// where each cell sits, for the picture: x right, y up, z front
function places(c){const n=c.n,P=new Float32Array(n*4),r=rng(5),S=Math.sin,sph=()=>{const z=2*r()-1,a=6.28318*r(),q=Math.sqrt(1-z*z);return[q*Math.cos(a),z,q*S(a)]},area=(x,y,z)=>y<-.12&&Math.abs(x)>.35&&z>-.55&&z<.75?2:z>.2?0:z<-.62?3:1;
  for(let i=0;i<n;i++){const g=c.reg[i],s=r()<.5?-1:1;let p,l=1;if(g<4){let d;do d=sph();while(area(...d)!==g||d[1]<-.75);let[x,y,z]=d;x=Math.abs(x);const f=S(9*x+3*S(5*y+s)+2)*S(8*y+2.5*S(6*z))*S(9*z+3*S(4*x+s)),k=Math.pow(Math.abs(f),.3),q=(.9+.1*k)*(1-.1*r()*r());l=.35+.65*k;const u=g===2?1.05:1;p=[s*(.035+.66*x*q*u),(y<0?.52:.66)*y*q+.1-(g===2?.05:0),.92*z*q]}
    else if(g===4){const d=sph(),q=(1-.12*r())*(.94+.06*S(d[1]*38));l=.45+.55*Math.abs(S(d[1]*19));p=[d[0]*.47*q,-.47+d[1]*.22*q,-.56+d[2]*.3*q]}
    else{const d=sph(),b=(x,y,z,q)=>[s*x+d[0]*q,y+d[1]*q,z+d[2]*q];if(g===5){const t=r();p=b(.27+.06*S(t*3),-.2+.12*t*t,.02-.42*t,.045)}else if(g===6){const t=r()*4.2-.6;p=b(.2,.06+.17*S(t),.05+.2*Math.cos(t),.06*(1-.12*t))}else if(g===7)p=b(.28,-.22,.13,.065);else if(g===8)p=b(.1,0,-.08,.1);else if(g===10)p=b(.17,.02,.02,.045);else p=b(.02,-.17,.08,.05)}
    P[i*4]=p[0];P[i*4+1]=p[1];P[i*4+2]=p[2];P[i*4+3]=g+Math.min(.98,l*.98)}return P}
if(typeof module!=="undefined")module.exports.Talker=Talker,module.exports.places=places;
// the worker: owns the brain, answers the page
if(typeof importScripts==="function"&&typeof document==="undefined"){let T=null,cost=.01,timer=0,speed=1;const post=postMessage.bind(self);
  const bench=cell=>{const out=[];for(const n of[2000,20000]){const c=new Cells(n,50,1,cell);for(let i=0;i<11;i++)c.level(i,.2);c.run(10);let ms=4,d=0;for(;;){const a=performance.now();c.run(ms);d=performance.now()-a;if(d>25||ms>4000)break;ms*=2}out.push([n,d/ms*1e6/n]);if(d/ms>8)break}return out};
  let was=0;const tick=()=>{if(T){const now=performance.now(),dt=Math.min(1,(now-was)/1000);was=now;{const min=dt*speed*(T.body.asleep?20:1);T.body.pass(min);T.b.pass(min)}if(T.body.asleep&&T.body.tired<.06){T.body.asleep=false;post({t:"woke"})}
      const ms=Math.max(1,Math.min(40,Math.round(22/cost)));const a=performance.now();T.live(ms);const d=performance.now()-a;cost=cost*.8+.2*d/ms;const g=T.b.cells.glow,o=g.slice();for(let i=0;i<g.length;i++)g[i]=g[i]*.72|0;const f=T.b.cells.total;T.b.cells.total=0;
      post({t:"tick",glow:o,state:T.state(),cost,rate:f/T.b.n/ms*1000},[o.buffer])}timer=setTimeout(tick,28)};
  // the long-term memory lies on the server. no net, or it takes too long: the cells answer alone, as before
  const home=/^https?:/.test(self.location?.origin||"")?self.location.origin:"",bring=async f=>{const r=await fetch(`${home}/memory/${f}`,{signal:AbortSignal.timeout(8000)});if(!r.ok)throw Error("memory "+r.status);return r},library=new Library(async k=>new Uint8Array(await new Response((await bring(k+".gz")).body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer()),()=>given||(given=bring("lessons.json").then(r=>r.json()).catch(e=>{given=null;throw e})));let given=null;let line=Promise.resolve();
  // THE SHARED MIND. Only after the visitor said yes: lessons, praise for facts and topics it did not know go to everybody's brain. Never the talk itself
  let sharing=false,fact=null;const share=async m=>{if(!sharing||!home)return;let r=null;try{r=await(await fetch(home+"/share",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(m),signal:AbortSignal.timeout(8000)})).json()}catch{}post({t:"shared",kind:m.kind,ok:!!r?.ok,why:r?r.why||"":"no net"})};

  let rules=pupil(),about="",meaning=null;const learnWords=()=>meaning||(meaning=fetch(home+"/words.bin").then(r=>r.ok?r.arrayBuffer():Promise.reject()).then(b=>{library.mean=new Meaning(new Uint8Array(b))}).catch(()=>{meaning=null}));
  const answer=async said=>{const lost=puzzle;puzzle=null;if(lost&&namesIt(said))return notice({...lost,text:said});if(open){const q=open;open="";const w=clean(said),all=l=>w.length>0&&w.every(x=>l.includes(x));if(all(["yes","yeah","yep","sure","ok","okay","please","do","it","go","ahead","always","look","up","search","thanks"])){if(w.includes("always"))may=true;return search(q)}if(all(["no","nope","never","not","do","don","t","dont","don't","please","thanks","look","it","up"]))return post({t:"said",text:"ok, i do not look",kind:"sense"})}if(/\?\s*$|^\W*(who|what|when|where|why|how|which)\b/i.test(said))T.asked="";recall(T,said);      // a question is never the answer to its own question
    const me=T,q=me.asked,wish=q||me.body.asleep?null:wished(said);if(wish&&(wish.kind==="sound"||minds.photo?.names.some(n=>n.name===wish.name)||!/^show me/i.test(said.trim()))){fact=null;return dream(wish.kind,wish.name)}const sum=me.asked||me.body.asleep?null:reckon(rules,said);if(sum!==null){fact=null;return post({t:"said",text:sum,kind:"sum"})}
    // "how big is it?" goes on with what was talked about before
    const text=about&&/\b(it|its|he|she|they|his|her|him|them|their)\b/i.test(said)?said.replace(/\b(its|his|their)\b/gi,about+"'s").replace(/\b(it|he|she|they|her|him|them)\b/gi,about):said;if(home&&curious(text,me.known))learnWords();
    let f=null,looked=false,tried=false;if(home&&!me.asked&&!me.body.asleep&&curious(text,me.known)){tried=true;const r=await Promise.race([library.find(text),new Promise(r=>setTimeout(r,9000,0))]).catch(()=>0);f=r||null;looked=r===null}if(T!==me)return;const o=f?me.remind(text,f):me.say(said);if(f&&f.from!=="v")about=f.title.replace(/\s*\([^)]*\)/g,"");fact=f&&f.from!=="v"?f:null;if(tried&&!f&&!(o.kind==="learned"&&me.last>=(me.keep||0))&&/\?|^\W*(who|what|when|where|why|how|which)\b/i.test(said)){if(may)return search(text);open=text;me.asked=null;return post({t:"said",text:"i do not know that. shall i look it up on wikipedia? your question goes there then",kind:"ask",offer:true})}post({t:"said",...o});if(o.kind==="thanks")put("what is "+q,said.trim());if(o.kind==="thanks")share({kind:"lesson",q:"what is "+q,a:said.trim()});else if(looked&&o.kind!=="learned")share({kind:"wonder",topic:topic(text).slice(0,5).join(" ")})};
  // it asks before it looks something up outside. "always" holds for this talk, "no" ends it
  let may=false,open="";const search=async q=>{let f=null;try{const p=await wikipedia(q);if(p.length)[f]=await new Desk(p,library.mean).read(q)}catch{return post({t:"said",text:"wikipedia does not answer now",kind:"sense"})}if(!f)return post({t:"said",text:"i found nothing about that",kind:"sense"});
    const name=f.title.replace(/ \(\d+\)$/,""),fact2={...f,title:name,source:"Wikipedia",link:"https://en.wikipedia.org/wiki/"+encodeURIComponent(name.replaceAll(" ","_"))};about=name.replace(/\s*\([^)]*\)/g,"");post({t:"said",...T.remind(q,fact2),looked:true})};
  // THE DIARY. What the visitor taught and showed it is kept in this browser, on this device only, and comes back at the next visit, whatever size the brain has then. The cells hold a few hundred answers; what they had to forget is learned again the moment it is asked for
  const diary=new Map,put=(q,a)=>{const k=clean(q).join(" ");if(!k)return;diary.delete(k);diary.set(k,[q,a]);if(diary.size>20000)diary.delete(diary.keys().next().value);keep()};
  const store=async f=>{const db=await new Promise((ok,no)=>{const r=indexedDB.open("brain",1);r.onupgradeneeded=()=>r.result.createObjectStore("mind");r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});try{return await new Promise((ok,no)=>{const x=db.transaction("mind","readwrite"),r=f(x.objectStore("mind"));x.oncomplete=()=>ok(r.result);x.onerror=x.onabort=()=>no(x.error)})}finally{db.close()}};
  let saving=0;const keep=()=>{clearTimeout(saving);saving=setTimeout(()=>store(o=>o.put({lessons:[...diary.values()],shown},"it")).catch(()=>post({t:"unsaved"})),400)};
  let remembered=null;const remember=()=>remembered||(remembered=store(o=>o.get("it")).then(d=>{if(!d)return;const now=[...diary];diary.clear();for(const[q,a]of d.lessons)diary.set(clean(q).join(" "),[q,a]);for(const[k,v]of now){diary.delete(k);diary.set(k,v)}shown.unshift(...d.shown);post({t:"remembered",lessons:diary.size,shown:shown.length})}).catch(()=>post({t:"unsaved"})));
  // a new brain learns it all again in small pieces, so nobody has to wait: the newest 200 lessons, and everything it was shown
  const again=me=>{const l=[...diary.values()].slice(-200).map(([q,a])=>()=>me.teach(q,a)).concat(shown.map(([k,x,n])=>()=>sense(k).learn(x,n)));let i=0;return new Promise(ok=>{const step=()=>{const end=performance.now()+25;while(T===me&&i<l.length&&performance.now()<end)l[i++]();T===me&&i<l.length?setTimeout(step,5):ok()};step()})};
  const scold=g=>{const t=g<0&&T.told;if(t){diary.delete("what is "+clean(t[0]).join(" "));keep()}return T.react(g)};
  const recall=(me,said)=>{const d=diary.get(clean(said).join(" "));if(d&&!me.words.some(w=>w&&w.t===d[1]))me.teach(...d)};
  // eyes and ears: what it was shown is kept as examples, so another brain can learn it again
  let puzzle=null;const minds={},shown=[],sense=k=>minds[k]||(minds[k]=new Sense(T,k)),thing=n=>(/^[aeiou]/.test(n)?"an ":"a ")+n;
  const notice=m=>{const k=m.kind==="sound"?"sound":"photo",x=k==="sound"?Float32Array.from(m.x).slice(0,RATE*10):Uint8Array.from(m.x);if(k==="photo"?x.length!==3072:x.length<400)return post({t:"said",text:k==="photo"?"i can not see that":"that was too short to hear",kind:"sense"});wakeUp();const n=naming(m.text),w=k==="photo"?"see":"hear";
    if(n){const r=sense(k).learn(x,n);if(r&&r!=="full"){shown.push([k,x,n]);if(shown.length>500)shown.shift();keep()}return post({t:"said",kind:"sense",text:r==="full"?"i can not keep more names":`i ${w} it. so that is ${thing(n)}`})}
    const g=sense(k).name(x);if(!g||g.strange>.75||g.sure<.5)puzzle={kind:k,x};post({t:"said",kind:"sense",text:!g?`i never learned what i ${w}. tell me what it is`:g.strange>.75||g.sure<.5?`i am not sure. maybe ${thing(g.name)}. what is it?`:`i think it is ${thing(g.name)}`})};
  const dream=(kind,name)=>{const o=minds[kind]?.imagine(name);if(!o)return post({t:"said",kind:"sense",text:`i do not know what ${thing(name)} ${kind==="photo"?"looks":"sounds"} like. ${kind==="photo"?"show me a picture":"let me hear it"}`});post({t:"said",kind:"sense",text:`this is how i imagine ${thing(name)}`,[kind==="photo"?"picture":"sound"]:kind==="photo"?o:voice(o)})};
  const wakeUp=()=>{if(T.body.asleep){T.body.asleep=false;post({t:"woke"})}};      // a lesson wakes it
  onmessage=({data:m})=>{try{if(m.t==="bench")post({t:"bench",r:bench("human"),simple:bench("evolved"),inborn:INSTINCTS,regions:REGIONS});
    else if(m.t==="new"){T=null;const a=performance.now();const N=new Talker({n:m.n,fan:m.fan,born:m.born,traits:m.traits,cell:m.cell||"evolved"});const P=places(N.b.cells),start=N.b.cells.start.slice();T=N;rules=pupil();about="";open="";may=false;puzzle=null;delete minds.photo;delete minds.sound;line=line.then(remember).then(()=>again(N)).catch(()=>{});      // another brain learns again what it was shown
      was=performance.now();cost=.01;post({t:"ready",n:m.n,cell:N.b.cell,P,start,took:performance.now()-a},[P.buffer]);if(!timer)tick()}
    else if(m.t==="forget"){diary.clear();shown.length=0;delete minds.photo;delete minds.sound;clearTimeout(saving);store(o=>o.delete("it")).catch(()=>{}).then(()=>post({t:"forgot"}))}else if(!T)return;else if(m.t==="say")line=line.then(()=>answer(m.text)).catch(e=>post({t:"error",m:String(e&&e.message||e)}));else if(m.t==="notice")line=line.then(()=>notice(m)).catch(e=>post({t:"error",m:String(e&&e.message||e)}));else if(m.t==="react"){post({t:"did",what:"react",g:m.g,ok:scold(m.g)});if(fact)share({kind:"rate",title:fact.title,g:m.g>0?1:-1})}else if(m.t==="teach"){wakeUp();const ok=T.teach(m.q,m.a);if(ok)put(m.q,m.a);post({t:"taught",ok,q:m.q,a:m.a});if(ok)share({kind:"lesson",q:m.q,a:m.a})}else if(m.t==="sharing")sharing=m.on===true;else if(m.t==="witness")post({t:"witnessed",cue:m.cue,...T.witness(m.cue)})
    else if(m.t==="listen"){wakeUp();const me=T,l=T.listen(m.text);let i=0;const step=()=>{if(T!==me)return;const end=performance.now()+25;while(i<l.ws.length&&performance.now()<end)T.hear(l.ws.slice(i,i+=5));if(i<l.ws.length)setTimeout(step,5);else post({t:"heard",...l.done(),own:T.ramble()})};step()}      // in small bites, so it can talk and blink meanwhile
    else if(m.t==="give"){if(m.cue==="water"){T.drink();post({t:"given",cue:"water",like:.3,reflex:"",feeling:T.body.feeling})}else post({t:"given",cue:m.cue,...T.give(m.cue)})}
    else if(m.t==="sleep"){T.sleep(m.on);post({t:"sleep",on:m.on})}}catch(e){post({t:"error",m:String(e&&e.message||e)})}}}
