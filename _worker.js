const GAS_ENDPOINT = 'https://script.google.com/macros/s/AKfycbwpG3fGcP_B3oitGViW8cx1Qhf5c61kibqTZVzRL-XB-aDk3__jXrXSTnO9_Go7AF6iMA/exec';

const headers = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Cache-Control': 'no-store'
};

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...headers, 'Content-Type': 'application/json; charset=utf-8' }
  });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === '/api') {
      if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers });

      // Lightweight health check: confirms that this Worker API route is deployed.
      if (request.method === 'GET') {
        return json({ ok: true, service: 'chahgaz-api-proxy', route: 'active' });
      }

      if (request.method !== 'POST') {
        return json({ ok: false, error: 'روش درخواست پشتیبانی نمی‌شود.' }, 405);
      }

      try {
        const body = await request.text();
        if (body.length > 65536) {
          return json({ ok: false, error: 'حجم درخواست بیش از حد مجاز است.' }, 413);
        }

        const upstream = await fetch(GAS_ENDPOINT, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body,
          redirect: 'follow'
        });

        const responseText = await upstream.text();
        const contentType = upstream.headers.get('content-type') || '';

        // Apps Script should return JSON. Convert HTML/login/permission pages
        // into a readable diagnostic instead of letting the frontend report "offline".
        try {
          JSON.parse(responseText);
        } catch (_) {
          return json({
            ok: false,
            error: 'سرور گوگل به‌جای پاسخ JSON، صفحه غیرمنتظره برگرداند.',
            upstreamStatus: upstream.status,
            upstreamContentType: contentType
          }, 502);
        }

        return new Response(responseText, {
          status: upstream.ok ? 200 : upstream.status,
          headers: { ...headers, 'Content-Type': 'application/json; charset=utf-8' }
        });
      } catch (_) {
        return json({
          ok: false,
          error: 'واسط نتوانست به سرور Google Apps Script متصل شود.'
        }, 502);
      }
    }

    return env.ASSETS.fetch(request);
  }
};
