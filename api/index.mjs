export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ success: false, error: 'Method not allowed' });
  }

  const endpoint = process.env.GAS_WEB_APP_URL;
  const apiKey = process.env.GAS_API_KEY;
  if (!endpoint || !apiKey) {
    return res.status(500).json({ success: false, error: 'Server is not configured' });
  }

  try {
    const payload = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
    const upstream = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ ...payload, apiKey })
    });
    const raw = await upstream.text();
    let data;
    try { data = JSON.parse(raw); }
    catch { throw new Error('Google Apps Script returned an unreadable response'); }
    return res.status(200).json(data);
  } catch (error) {
    return res.status(502).json({ success: false, error: error?.message || 'Backend connection failed' });
  }
}
