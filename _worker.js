const GAS_ENDPOINT = 'https://script.google.com/macros/s/AKfycbwpG3fGcP_B3oitGViW8cx1Qhf5c61kibqTZVzRL-XB-aDk3__jXrXSTnO9_Go7AF6iMA/exec';
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/api') {
      const cors = {'Access-Control-Allow-Origin':'*','Access-Control-Allow-Methods':'POST, OPTIONS','Access-Control-Allow-Headers':'Content-Type','Cache-Control':'no-store'};
      if (request.method === 'OPTIONS') return new Response(null,{status:204,headers:cors});
      if (request.method !== 'POST') return new Response('Method Not Allowed',{status:405,headers:cors});
      try {
        const body = await request.text();
        if (body.length > 65536) return new Response(JSON.stringify({ok:false,error:'حجم درخواست بیش از حد مجاز است.'}),{status:413,headers:{...cors,'Content-Type':'application/json; charset=utf-8'}});
        const upstream = await fetch(GAS_ENDPOINT,{method:'POST',headers:{'Content-Type':'application/json'},body,redirect:'follow'});
        const responseText = await upstream.text();
        return new Response(responseText,{status:upstream.ok?200:upstream.status,headers:{...cors,'Content-Type':'application/json; charset=utf-8'}});
      } catch (e) {
        return new Response(JSON.stringify({ok:false,error:'ارتباط با سرور برقرار نشد. دوباره تلاش کنید.'}),{status:502,headers:{...cors,'Content-Type':'application/json; charset=utf-8'}});
      }
    }
    return env.ASSETS.fetch(request);
  }
};