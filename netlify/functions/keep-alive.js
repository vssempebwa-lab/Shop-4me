// Read a product row to generate database activity for the shop.
export const config = { schedule: '0 6,12,18 * * *' };

export default async function keepAlive() {
  const url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
  const key = process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY ||
    process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !key) {
    console.error('Supabase configuration is missing.');
    return new Response('Missing Supabase configuration', { status: 500 });
  }

  try {
    const headers = { apikey: key, Accept: 'application/json' };
    if (!key.startsWith('sb_')) headers.Authorization = `Bearer ${key}`;
    const response = await fetch(`${url.replace(/\/$/, '')}/rest/v1/products?select=id&limit=1`, {
      headers,
      signal: AbortSignal.timeout(15000),
    });
    if (!response.ok) {
      console.error('Supabase read failed:', response.status);
      return new Response('Supabase read failed', { status: 502 });
    }
    console.log('Supabase product read succeeded.');
    return new Response('OK', { status: 200 });
  } catch {
    console.error('Supabase request failed.');
    return new Response('Supabase request failed', { status: 502 });
  }
}
