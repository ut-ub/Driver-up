// Melayani video/audio per potongan: halaman mengunduh dan membuka enkripsi bagian yang diminta
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
  const url=new URL(e.request.url);
  if(url.origin!==location.origin||!url.pathname.endsWith('/stream'))return;
  e.respondWith((async()=>{
    const page=await self.clients.get(e.clientId);
    if(!page)return new Response('',{status:404});
    const m=/bytes=(\d+)-(\d*)/.exec(e.request.headers.get('range')||'');
    const r=await new Promise(done=>{
      const ch=new MessageChannel();ch.port1.onmessage=x=>done(x.data);
      page.postMessage({stream:url.searchParams.get('id'),start:m?+m[1]:0,end:m&&m[2]?+m[2]:null},[ch.port2]);
    });
    if(!r.buf)return new Response('',{status:500});
    return new Response(r.buf,{status:206,headers:{'Content-Type':r.type,'Accept-Ranges':'bytes','Cache-Control':'no-store',
      'Content-Length':r.buf.byteLength,'Content-Range':`bytes ${r.start}-${r.start+r.buf.byteLength-1}/${r.size}`}});
  })());
});
