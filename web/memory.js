// LONG-TERM MEMORY. People keep little in mind at once and look the rest up in what they stored for good. The cells are the small quick memory; this is the big one: facts in small files, found by the words of their title.
// a fact: [title, text, where from, how much it is read by people: 0 to 60]. where from: a letter for the source, see SOURCES. a text that begins with = is another name: it leads to that title
const SOURCES={s:{name:"Simple English Wikipedia",page:"https://simple.wikipedia.org/wiki/",license:"CC BY-SA 4.0"},e:{name:"Wikipedia",page:"https://en.wikipedia.org/wiki/",license:"CC BY-SA 4.0"},v:{name:"a visitor",page:"",license:""}};
const SHARDS=4096,ASK=new Set("what who whom whose which where when why how tell about know explain mean means define describe please hey was were has have had can could would should be been there".split(" "));
const stem=w=>w.length>3&&w.endsWith("s")&&!w.endsWith("ss")?w.slice(0,-1):w;
const plain=t=>String(t).replace(/\s*\([^)]*\)/g," ");
const topic=t=>{const all=clean(t),w=all.filter(w=>!DULL.has(w)&&!ASK.has(w));return[...new Set((w.length?w:all).map(stem))]};      // the words that say what it is about
const shardOf=w=>{let h=7;for(const c of w)h=hash(h,c.codePointAt(0));return(h%SHARDS).toString(16).padStart(3,"0")};
const placesOf=title=>{const w=topic(plain(title));return[...new Set((w.length?w:topic(title)).map(shardOf))]};
// is this something to look up? questions about the world, or a bare word. not: questions about the brain itself, and what it was taught word for word
const curious=(text,known)=>{const w=clean(text),own=new Set("you your yours yourself i me my mine we us our".split(" "));return w.length>0&&w.length<=20&&!known.has(w.join(" "))&&!w.some(x=>own.has(x))&&topic(text).length>0&&(/\?/.test(text)||w.length<=3||/^(what|who|where|when|why|how|which|tell|explain|define|describe|is|are|was|were|do|does|did)$/.test(w[0]))};
// whole sentences only, never cut in the middle
const sentences=t=>(String(t).replace(/\s+/g," ").match(/.+?(?<!\b(?:Dr|Mr|Mrs|Ms|St|Jr|Sr|vs|Prof|Gen|Lt|Col|Mt|\p{Lu}))[.!?](?=\s+["'(]?[\p{Lu}\p{N}]|\s*$)/gu)||[]).map(s=>s.trim());
class Library{
  constructor(get){this.get=get;this.kept=new Map}
  async shard(k){if(!this.kept.has(k)){const p=this.get(k);this.kept.set(k,p);p.catch(()=>this.kept.delete(k));if(this.kept.size>64)this.kept.delete(this.kept.keys().next().value)}return(await this.kept.get(k))||[]}
  async find(text,again=true){const q=topic(text).slice(0,12),has=new Set(q);if(!q.length)return null;const got=await Promise.allSettled([...new Set(q.map(shardOf))].map(k=>this.shard(k))),lists=got.filter(g=>g.status==="fulfilled").map(g=>g.value),found=[];
    for(const f of lists.flat()){const t=topic(plain(f[0]));if(!t.length||!t.every(w=>has.has(w))||(f[2]==="v"&&t.length<q.length))continue;      // a visitor's lesson answers only its own question
      const named=topic(f[0]).filter(w=>!t.includes(w)),whole=named.length&&named.every(w=>has.has(w)),mine=whole?[...t,...named]:t,other=f[1][0]==="=",rest=q.filter(w=>!mine.includes(w)),body=new Set(topic(f[1])),hit=rest.filter(w=>body.has(w)).length;
      found.push({v:100*mine.length+(!other&&mine.includes(q.at(-1))?40:0)+20*hit-(named.length&&!whole?10:0)-(f[2]==="v"?5:0)+(f[2]==="s"?3:0)+(f[3]||0)/2-(other?4:0),title:f[0],text:f[1],from:f[2],rest})}
    found.sort((a,b)=>b.v-a.v);let best=null;for(const c of found.slice(0,8)){if(c.text[0]!=="="){best=c;break}if(!again)continue;const to=c.text.slice(1),f=await this.find(to+" "+c.rest.join(" "),false);if(f&&f.title===to)return f}      // another name whose page was forgotten leads nowhere: the next one
    if(!best){if(lists.length<got.length)throw Error("a part of the memory did not answer");return null}const all=sentences(best.text);best.say=all[0]||best.text;if(best.rest.length&&all.length>1){const n=all.map(s=>{const b=new Set(topic(s));return best.rest.filter(w=>b.has(w)).length}),m=Math.max(...n);if(m)best.say=all[n.indexOf(m)]}
    const s=SOURCES[best.from]||SOURCES.v;best.source=s.name;best.link=s.page?s.page+encodeURIComponent(best.title.replaceAll(" ","_")):"";return best}}
// facts into files: {shard: [facts]}. the same title from the same source is replaced, not doubled
const store=(shards,f)=>{for(const k of placesOf(f[0])){const l=shards[k]||(shards[k]=[]),i=l.findIndex(x=>x[0]===f[0]&&x[2]===f[2]);if(i<0)l.push(f);else l[i]=f}};
if(typeof module!=="undefined")Object.assign(module.exports,{SOURCES,SHARDS,Library,store,placesOf,shardOf,sentences,topic,curious,clean});
