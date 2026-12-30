// The brain's long-term memory, handed to the page. The robot writes it to the branch "memory" on GitHub; here it is only passed on and kept for a while.
const FROM="https://raw.githubusercontent.com/quantumstudent190-netizen/human-cell-brain/memory/";
export default{async fetch(q){const m=new URL(q.url).pathname.match(/^\/memory\/(state|[0-9a-f]{3})\.json$/);if(!m)return new Response("not found",{status:404});if(q.method!=="GET")return new Response("only GET",{status:405});
  const keep=m[1]==="state"?600:21600,r=await fetch(FROM+(m[1]==="state"?"state":"m/"+m[1])+".json",{cf:{cacheEverything:true,cacheTtlByStatus:{"200-299":keep,"404":600,"500-599":0}}});
  return new Response(r.ok?r.body:"[]",{status:r.ok?200:r.status===404?404:503,headers:{"content-type":"application/json; charset=utf-8","x-content-type-options":"nosniff","cache-control":r.ok?`public, max-age=${keep}`:"no-store"}})}};
