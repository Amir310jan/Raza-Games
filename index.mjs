export default async function handler(req, res) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  if (req.method === 'GET') {
    return res.status(200).json({ success: true, app: 'RAZA GAMING API' });
  }
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'GET, POST');
    return res.status(405).json({ success: false, error: 'Method not allowed' });
  }
  const gasUrl = process.env.GAS_WEB_APP_URL;
  const apiKey = process.env.GAS_API_KEY;
  if (!gasUrl || !apiKey) {
    return res.status(500).json({ success: false, error: 'Vercel environment variables GAS_WEB_APP_URL and GAS_API_KEY are required.' });
  }
  try {
    const payload = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
    const upstream = await fetch(gasUrl, {
      method: 'POST',
      redirect: 'follow',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ ...payload, apiKey })
    });
    const raw = await upstream.text();
    let data;
    try { data = JSON.parse(raw); }
    catch { throw new Error('Google Apps Script returned a non-JSON response. Check Web App deployment and permissions.'); }
    return res.status(200).json(data);
  } catch (error) {
    return res.status(502).json({ success: false, error: error.message || 'Unable to connect to Google Apps Script.' });
  }
}
