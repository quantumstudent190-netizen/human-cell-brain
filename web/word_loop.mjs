// node word_loop.mjs WORDS ROUNDS : words explained by words. Every word begins as its own random pattern; each round it takes on a part of the words in its meaning, so meanings of meanings flow in (the closed loop). Plain maths, before the cells
// Asked: SimLex (do words people call alike lie near?), and "which word is this the meaning of?" for words whose meaning was hidden. Compared with words.bin, learned from reading. Dictionary: Open English WordNet 2026 (CC BY 4.0), built on Princeton WordNet
import fs from"fs";import{execFileSync}from"child_process";import{M}from"./read.mjs";const[,,N=5000,ROUNDS=4]=process.argv.map(Number),{split,stem,DULL}=M,mean=new M.Meaning(new Uint8Array(fs.readFileSync("dist/words.bin")));
if(!fs.existsSync("bench/dict/dict.json"))execFileSync("python",["-I","-c",`import zipfile,json,sys
z=zipfile.ZipFile("bench/dict/d.zip");S={};E={}
for n in z.namelist():
    if not n.endswith(".json"): continue
    b=n.split("/")[-1];d=json.loads(z.read(n))
    if b.startswith("entries"):
        for w,p in d.items(): E.setdefault(w,[]).extend([k,s["synset"]] for k,v in p.items() for s in v.get("sense",[]))
    elif b.startswith(("noun","verb","adj","adv")): S.update(d)
out={w:[[k,S[s]["definition"][0]] for k,s in l if s in S] for w,l in E.items()}
print("words",len(out),"meanings",len(S),"senses without a meaning",sum(s not in S for l in E.values() for _,s in l),file=sys.stderr)
json.dump(out,open("bench/dict/dict.json","w",encoding="utf-8"))`],{stdio:"inherit"});
const dict=JSON.parse(fs.readFileSync("bench/dict/dict.json","utf8")),key=w=>stem(w),usual=[...mean.at.keys()].filter(w=>!DULL.has(w)&&dict[w]?.length),sim=JSON.parse(fs.readFileSync("bench/simlex.json","utf8")),need=new Set(sim.flatMap(s=>[s[0],s[1]]));
const words=[...new Set([...usual.slice(0,N),...usual.filter(w=>need.has(w))])],hidden=new Set(words.filter((w,i)=>i%10===3&&!need.has(w)).slice(0,500));
// the first three meanings; the first counts most. The word itself is not allowed in its own meaning
const say=w=>dict[w].slice(0,3).map((m,i)=>[1/(i+1),[...new Set(split(m[1]).filter(x=>!DULL.has(x)).map(key))].filter(x=>x!==key(w))]).filter(m=>m[1].length);
const D=512,rnd=(()=>{let s=1;return()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}})(),unit=v=>{let s=0;for(const x of v)s+=x*x;s=Math.sqrt(s)||1;for(let i=0;i<v.length;i++)v[i]/=s;return v},dot=(a,b)=>{let s=0;for(let i=0;i<a.length;i++)s+=a[i]*b[i];return s};
const own=new Map,birth=k=>{let v=own.get(k);if(!v)own.set(k,v=unit(Float32Array.from({length:D},()=>rnd()-.5)));return v},from=new Map;for(const w of words)if(!hidden.has(w)&&!from.has(key(w)))from.set(key(w),say(w));
const seen=new Map;for(const m of from.values())for(const[,l]of m)for(const x of l)seen.set(x,(seen.get(x)||0)+1);const rare=x=>Math.log(1+from.size/(1+(seen.get(x)||0)));
const blend=(ms,V)=>{const v=new Float32Array(D);for(const[g,l]of ms)for(const x of l){const u=V.get(x)||birth(x),h=g*rare(x)/Math.sqrt(l.length);for(let i=0;i<D;i++)v[i]+=h*u[i]}return unit(v)};
const rank=l=>{const o=l.map((v,i)=>[v,i]).sort((a,b)=>a[0]-b[0]),r=[];for(let i=0;i<o.length;){let j=i;while(j<o.length&&o[j][0]===o[i][0])j++;for(let k=i;k<j;k++)r[o[k][1]]=(i+j-1)/2;i=j}return r},spear=(a,b)=>{const x=rank(a),y=rank(b),m=(x.length-1)/2;let p=0,q=0,s=0;for(let i=0;i<x.length;i++){p+=(x[i]-m)*(y[i]-m);q+=(x[i]-m)**2;s+=(y[i]-m)**2}return+(p/Math.sqrt(q*s)).toFixed(3)};
const pairs=sim.filter(s=>words.includes(s[0])&&words.includes(s[1])),alike=f=>{const g=pairs.map(p=>[f(p[0]),f(p[1])]);return spear(g.map(([a,b])=>dot(a,b)),pairs.map(p=>p[2]))},read=w=>unit(Float32Array.from(mean.place([w])));
// which word is it? The meaning of a hidden word is given; the brain names the nearest of all words. For words.bin the hidden word is known from reading, so it has it easier. The loop knows the hidden word only from other words' meanings, so it is found through words that use it
const guess=(says,place)=>{let one=0,ten=0;const all=[...new Set(words.map(key))],P=all.map(k=>place(k)),h=[...hidden];for(const w of h){const x=says(w),me=all.indexOf(key(w)),v=dot(x,P[me]);let above=0;for(const p of P)if(dot(x,p)>v)above++;one+=above<1;ten+=above<10}return{first:+(100*one/h.length).toFixed(1),amongTen:+(100*ten/h.length).toFixed(1)}};
console.log(JSON.stringify({words:words.length,hidden:hidden.size,simlexPairs:pairs.length,chanceAmongTen:+(1000/words.length).toFixed(2)}));
const byKey=new Map;for(const w of words)if(!byKey.has(key(w)))byKey.set(key(w),w);const avg=w=>unit(Float32Array.from(mean.place(dict[w].slice(0,1).flatMap(m=>split(m[1]).filter(x=>!DULL.has(x)&&key(x)!==key(w))))));
console.log(JSON.stringify({way:"words.bin (reading)",simlex:alike(read),whichWord:guess(avg,k=>read(byKey.get(k)))}));console.log(JSON.stringify({way:"words.bin, meaning averaged",simlex:alike(avg)}));
for(const keep of[.3,.6]){let V=new Map([...from.keys()].map(k=>[k,birth(k)]));for(let r=1;r<=ROUNDS;r++){const next=new Map;for(const[k,ms]of from){const b=blend(ms,V),o=birth(k);for(let i=0;i<D;i++)b[i]=(1-keep)*b[i]+keep*o[i];next.set(k,unit(b))}V=next;const f=w=>V.get(key(w))||birth(key(w));
  // the hidden word is known only by the company it keeps: the words whose meanings use it
  const used=new Map;for(const[k,ms]of from)for(const[g,l]of ms)for(const x of l){if(!used.has(x))used.set(x,new Float32Array(D));const u=used.get(x),v=V.get(k);for(let i=0;i<D;i++)u[i]+=g*v[i]/Math.sqrt(l.length)}
  const say2=w=>blend(say(w),V),place=k=>{const v=Float32Array.from(V.get(k)||birth(k)),u=used.get(k);if(u){const n=unit(Float32Array.from(u));for(let i=0;i<D;i++)v[i]+=n[i]}return unit(v)};
  const both=w=>{const a=f(w),b=read(w),o=new Float32Array(D+b.length);o.set(a);o.set(b,D);return unit(o)};if(process.env.SAVE&&keep===.3&&r===1)fs.writeFileSync("bench/loop.json",JSON.stringify({D,V:[...V].map(([k,v])=>[k,Array.from(v,x=>+x.toFixed(4))])}));if(r===1||r===ROUNDS)console.log(JSON.stringify({way:"loop",ownShare:keep,round:r,simlex:alike(f),withReading:alike(both),whichWord:guess(say2,place)}))}}
