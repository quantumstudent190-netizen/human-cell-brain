// FINDING THE RULE. Nothing here knows numbers. It is given two abilities that children show: keeping the order of what it hears one after another, and doing something it can do again and again.
// By hearing somebody count it learns which sign follows which, and what happens at the end of the row (9, then 10). By seeing solved examples of a sign it never met ("2 + 3 = 5") it tries out which of the things it can already do explains all of them.
// What it found becomes a thing it can do, so the next sign can be built from it: counting -> plus -> times -> power.
class Rules{
  constructor(){this.next=new Map;this.first="";this.open="";this.seen=[];this.signs=new Map;this.shown=new Map;this.order=[]}
  // hear a row of numbers: "1 2 3 ... 9 10 11 12". It keeps for each last sign what came next, and what was put in front when the row began anew
  count(row){let n=0;for(let i=0;i+1<row.length;i++){const a=row[i],b=row[i+1],x=a.at(-1),y=b.at(-1);if(a.length===b.length&&a.slice(0,-1)===b.slice(0,-1)){if(this.next.get(x)!==y){this.next.set(x,y);n++}}else if(a.length===1&&b.length===2){this.last=a;this.first=y;this.open=b[0];n++}}return n}
  up(a){const i=a.length-1;if(i<0)return this.open||null;const x=a[i];if(x===this.last){const h=this.up(a.slice(0,-1));return h===null?null:h+this.first}const y=this.next.get(x);return y===undefined?null:a.slice(0,-1)+y}
  // the way back: what it must have been before
  down(a){if(!this.back){this.back=new Map([...this.next].map(([x,y])=>[y,x]))}const i=a.length-1,x=a[i];if(a===this.zero())return null;if(x===this.first&&a.length>1){const h=a.slice(0,-1),d=this.down(h);return d===null?null:(d===this.zero()?"":d)+this.last}const y=this.back.get(x);return y===undefined?null:a.slice(0,-1)+y}
  zero(){return this.first}
  // do f as often as b says, by counting along
  often(b,start,f,budget){let x=start,k=this.zero();while(k!==b){if(--budget.n<0)return null;x=f(x);k=this.up(k);if(x===null||k===null)return null}return x}
  // things it can try with two numbers: made from what it can do so far, simplest first
  ideas(){const out=[["the first one",(a,b)=>a],["the second one",(a,b)=>b],["count on",(a,b,u)=>this.often(b,a,x=>this.up(x),u)],["count back",(a,b,u)=>this.often(b,a,x=>this.down(x),u)]];for(const[s,r]of this.signs)if(r.how!=="the first one"&&r.how!=="the second one")for(const[n,z]of[["nothing",()=>this.zero()],["one",()=>this.up(this.zero())]]){out.push([`do ${s} again and again, from ${n}`,(a,b,u)=>this.often(b,z(),x=>r.f(x,a,u),u)]);out.push([`how often ${s} fits, from ${n}`,(a,b,u)=>{let x=z(),k=this.zero();for(;;){if(x===a)return k;if(--u.n<0||x===null||x.length>a.length)return null;x=r.f(x,b,u);k=this.up(k)}}])}return out}
  // a solved example. It keeps the simplest idea that explains every example of this sign so far
  learn(a,s,b,c){const l=this.shown.get(s)||[];if(!l.some(e=>e.join()===[a,b,c].join()))l.push([a,b,c]);this.shown.set(s,l.slice(-30));const had=this.signs.get(s);this.signs.delete(s);for(const[how,f]of this.ideas())if(l.every(([x,y,z])=>f(x,y,{n:4000})===z)){this.signs.set(s,{how,f,sure:l.length});return how}return had?"":""}
  solve(a,s,b){const r=this.signs.get(s);return r&&r.sure>=2?r.f(a,b,{n:200000}):null}
  // what a sentence holds: a row, an example or a task. The signs are whatever stands between two numbers
  hear(text){const t=String(text).trim(),row=t.match(/^[\s\S]*?(\d+(?:[\s,]+\d+){2,})\W*$/);if(row){this.back=null;const w=row[1].split(/[\s,]+/),n=this.count(w);return{kind:"row",n}}const m=t.match(/^(?:what is|whats|how much is)?\s*(\d+)\s*([^\d\s=?]+|[^\d=?]{1,24}?)\s*(\d+)\s*(?:=|is|makes|equals)?\s*(\d+)?\s*[?.!]?$/i);if(!m)return null;const s=m[2].trim().toLowerCase();if(m[4]!==undefined)return{kind:"example",sign:s,how:this.learn(m[1],s,m[3],m[4])};return{kind:"task",sign:s,say:this.solve(m[1],s,m[3]),counts:this.next.size>8,examples:(this.shown.get(s)||[]).length}}}
if(typeof module!=="undefined")module.exports.Rules=Rules;
