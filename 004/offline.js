'use strict';
// 只在点过「保存离线版」的浏览器启用。作用域和文件清单都限制在第 004 期。
const scope=self.registration.scope;
const prefix='night-004-static-'+new URL(scope).pathname+':';
const version=prefix+'1';
const files=['index.html','credits.txt','night.mp3','fusion-12.woff2','arcade.webmanifest','fox-192.png','fox-512.png','fox-touch.png'];
const local=file=>new URL(file,scope).href;
// 网关维护和中途断流都可能返回 200。只有带游戏画布和完整脚本尾部的网页能更新本机副本。
async function gamePage(response){
  if(response?.status!==200||response.redirected||!response.headers.get('content-type')?.includes('text/html'))return false;
  const html=await response.clone().text();
  return html.includes('<title>夜市行囊</title>')&&html.includes('<canvas id="grid"')&&
    html.includes('const NightMarket=')&&/<\/script>\s*<\/body>\s*<\/html>\s*$/.test(html);
}
self.addEventListener('install',event=>event.waitUntil((async()=>{
  const cache=await caches.open(version);
  // 单次 addAll 遇到失败时不会留下半份离线缓存。
  await cache.addAll(files.map(file=>new Request(local(file),{cache:'reload',redirect:'error'})));
  if(!await gamePage(await cache.match(local('index.html'))))throw Error('incomplete page');
  await self.skipWaiting();
})()));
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
        if(await gamePage(fresh)){
          try{await (await caches.open(version)).put(local(name),fresh.clone())}catch(_){}
        }
        if(fresh.status<500&&!stop.signal.aborted)return fresh;
        if(!stop.signal.aborted)failed=fresh;
      }catch(_){}finally{clearTimeout(timer)}
    }
    let copy;
    try{copy=await (await caches.open(version)).match(local(name))}catch(_){}
    if(!copy)return failed||fetch(req);
    if(name==='night.mp3'&&req.headers.has('range'))return sound(copy,req.headers.get('range'));
    return copy;
  })());
});
