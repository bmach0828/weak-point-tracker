<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Weak-Point Tracker</title>
<style>
body{font-family:system-ui;background:#111;color:#fff;margin:0;padding:20px}
.container{max-width:600px;margin:0 auto}
button{background:#0a84ff;color:#fff;border:none;padding:12px 24px;border-radius:8px;font-size:1rem}
#results p{margin:8px 0}
.alert{color:#ff9f0a;font-weight:bold}
</style>
</head>
<body>
<div class="container">
  <h1>Weak-Point Tracker</h1>
  <button id="login">Connect Hevy</button>
  <div id="results"></div>
</div>
<script>
const CLIENT_ID = '346d169c8db1532f9b37b4704d32274f';
const REDIRECT = 'https://weak-point-tracker.vercel.app';

document.getElementById('login').onclick = () => {
  window.location.href = `https://hevy.com/oauth/authorize?client_id=${CLIENT_ID}&redirect_uri=${encodeURIComponent(REDIRECT)}&response_type=code&scope=read-workout`;
};

const params = new URLSearchParams(window.location.search);
const code = params.get('code');
if (code) {
  document.getElementById('results').innerHTML = 'Connecting…';
  export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  const { code } = req.body || {};
  if (!code) return res.status(400).json({ error: 'no code' });

  const response = await fetch('https://api.hevyapp.com/oauth/token', {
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
