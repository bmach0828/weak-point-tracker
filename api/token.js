export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  const { code } = req.body || {};
  if (!code) return res.status(400).json({ error: 'no code' });

  const response = await fetch('https://hevy.com/api/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      client_id: process.env.HEVY_CLIENT_ID,
      client_secret: process.env.HEVY_CLIENT_SECRET,
      code,
      grant_type: 'authorization_code',
      redirect_uri: 'https://weak-point-tracker.vercel.app'
    })
  });

  const data = await response.json();
  res.status(response.ok ? 200 : 400).json(data);
}
