'use strict';
// 只在玩家主动保存后安装。构建时写入网页和本期七项静态资源的清单。
const scope=self.registration.scope;
const prefix='stars-arena-v1-'+new URL(scope).pathname+':';
const version=prefix+'fu5CaIOoNk5AgikIv3XITQvxGsMFtrnLwivwXjunu2M=';
const digests={
  "index.html": "iMaO08LtRdoXhdW0RstpLiISOJhkfos6kW8Fdvunzl0=",
  "arcade.webmanifest": "1fxA0Fe7B8R1xz8h+UeT7tZMl4JOuhMrQAQvSZpTQfc=",
  "../005/star-192.png": "SgqILlQfVsuo3Evg7XMAzePY+oQ38bMqiK8ogzbmIBs=",
  "../005/star-512.png": "h3MbkM2BlUcMEkWE24XUSEVAgDMizlOi5bU50EzjI7s=",
  "../005/star-touch.png": "Bvgc2R0lOP1mzOl6OBHdg4eKZMB0eYGsVqfYbztOV5I=",
  "../005/credits.txt": "sY++pAQZXVqfqMmYbRH1S+1lJ6gBr3KYD5DM/tn6nOA=",
  "../005/fusion-12.woff2": "DklSnMpFX7Giw9cJWj5PBHip1DpSWR19Q8kWWK465f0=",
  "../005/night.mp3": "IQy1FmB6cKO6bP8DneICwQy1/SM57Mt15KshNEFGOHc=",
  "cues.mp3": "rr+88fZ5XC7wA53DD2NDQ+lmMQpHRIszlFOtnwkCQ0I="
};
const files=Object.keys(digests);
const local=file=>new URL(file,scope).href;
const ok=r=>r?.status===200&&!r.redirected;
async function pageType(r){
  if(!ok(r)||!r.headers.get('content-type')?.includes('text/html'))return 'other';
  const html=await r.clone().text();
  if(!html.includes('<title>星匣对决</title>'))return 'other';
  return html.includes('<canvas id="packPaint"')&&html.includes('const StarAtlas=')&&
    /<\/script>\s*<\/body>\s*<\/html>\s*$/.test(html)?'game':'cut';
}
async function matches(file,r){
  if(!ok(r))return false;
  const bytes=await r.clone().arrayBuffer();
  const hash=await crypto.subtle.digest('SHA-256',bytes);
  return btoa(String.fromCharCode(...new Uint8Array(hash)))===digests[file];
}
async function ready(){
  const cache=await caches.open(version);
  const checked=await Promise.all(files.map(async file=>{
    const r=await cache.match(local(file));
    // 在线导航可能已取得更新的完整网页。图片、字体和音乐仍要逐项核对。
    return file==='index.html'?await pageType(r)==='game':matches(file,r);
  }));
  return checked.every(Boolean);
}
async function install(){
  // 先在内存里核对整组。即使服务器把半份网页或维护公告标成 200，也不碰旧副本。
  const checked=await Promise.all(files.map(async file=>{
    const r=await fetch(local(file),{cache:'reload',redirect:'error'});
    if(!await matches(file,r)||file==='index.html'&&await pageType(r)!=='game')throw Error('incomplete '+file);
    return [file,r];
  }));
  const fresh=!await caches.has(version);
  try{
    const cache=await caches.open(version);
    for(const [file,r] of checked)await cache.put(local(file),r);
    if(!await ready())throw Error('incomplete cache');
  }catch(e){
    if(fresh)await caches.delete(version);
    throw e;
  }
}
self.addEventListener('install',event=>event.waitUntil(install().then(()=>self.skipWaiting())));
let checking=null;
self.addEventListener('message',event=>{
  const port=event.ports[0];
  if(!port||event.data!=='verify-005-arena'||!event.source?.url?.startsWith(scope))return;
  // 系统可能只回收了缓存、保留了注册。仅显式再点保存时重新下载。
  checking??=ready().then(full=>full?true:install().then(()=>true))
    .catch(()=>false).finally(()=>{checking=null});
  event.waitUntil(checking.then(saved=>port.postMessage(saved)));
});
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  for(const id of await caches.keys())if(id.startsWith(prefix)&&id!==version)await caches.delete(id);
  await self.clients.claim();
})()));

async function sound(file,range){
  const hit=/^bytes=(\d*)-(\d*)$/.exec(range);
  if(!hit||!hit[1]&&!hit[2])return file;
  const data=await file.arrayBuffer(),size=data.byteLength;
  const start=hit[1]?Number(hit[1]):Math.max(0,size-Number(hit[2]));
  const last=hit[1]&&hit[2]?Math.min(Number(hit[2]),size-1):size-1;
  if(!Number.isSafeInteger(start)||!Number.isSafeInteger(last)||start>=size||last<start){
    return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+size}});
  }
  return new Response(data.slice(start,last+1),{status:206,headers:{
    'Content-Type':'audio/mpeg','Content-Length':String(last-start+1),'Accept-Ranges':'bytes',
    'Content-Range':'bytes '+start+'-'+last+'/'+size
  }});
}
self.addEventListener('fetch',event=>{
  const req=event.request;
  if(req.method!=='GET')return;
  const url=new URL(req.url);
  url.search='';url.hash='';
  const name=url.href===scope?'index.html':files.find(k=>local(k)===url.href);
  if(!name)return;
  event.respondWith((async()=>{
    let failed;
    if(name==='index.html'){
      // 正常时读新版本。遇到弱网或服务暂时不可用时，先让玩家进已保存的游戏。
      const stop=new AbortController();
      const timer=setTimeout(()=>stop.abort(),4000);
      try{
        const fresh=await fetch(req,{signal:stop.signal});
        const kind=await pageType(fresh);
        if(kind==='game'){
          try{await (await caches.open(version)).put(local(name),fresh.clone())}catch(_){}
        }
        // 完整维护公告和拒绝访问响应照常展示，残缺的游戏页则回退。
        if(kind!=='cut'&&fresh.status<500&&!stop.signal.aborted)return fresh;
        if(!stop.signal.aborted)failed=fresh;
      }catch(_){}finally{clearTimeout(timer)}
    }
    let copy;
    try{copy=await (await caches.open(version)).match(local(name))}catch(_){}
    if(!copy)return failed||fetch(req);
    if(name.endsWith('.mp3')&&req.headers.has('range'))return sound(copy,req.headers.get('range'));
    return copy;
  })());
});
