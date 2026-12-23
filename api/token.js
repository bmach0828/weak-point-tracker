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
  fetch('/api/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ code })
  })
  .then(r => r.json())
  .then(data => {
    if (data.access_token) {
      localStorage.setItem('hevy_token', data.access_token);
      loadWorkouts(data.access_token);
    } else {
      document.getElementById('results').innerHTML = 'Login failed. Try again.';
    }
  });
} else if (localStorage.getItem('hevy_token')) {
  loadWorkouts(localStorage.getItem('hevy_token'));
}

async function loadWorkouts(token) {
  const res = await fetch('https://api.hevyapp.com/v1/workouts?limit=30', {
    headers: { Authorization: `Bearer ${token}` }
  });
  const data = await res.json();
  analyze(data.workouts || []);
}

function analyze(workouts) {
  const volume = { chest: 0, back: 0, shoulders: 0, legs: 0, arms: 0 };
  const map = { bench:'chest', incline:'chest', fly:'chest', row:'back', pulldown:'back', 'pull-up':'back', extension:'back', squat:'legs', rdl:'legs', 'leg press':'legs', curl:'arms', pushdown:'arms' };
  workouts.forEach(w => {
    (w.exercises || []).forEach(ex => {
      const name = (ex.title || '').toLowerCase();
      for (const [key, group] of Object.entries(map)) {
        if (name.includes(key)) volume[group] += (ex.sets?.length || 0);
      }
    });
  });
  let html = '<h2>Recent volume</h2>';
  const total = Object.values(volume).reduce((a,b)=>a+b,0) || 1;
  for (const [g, s] of Object.entries(volume)) {
    const pct = Math.round(s/total*100);
    html += `<p>${g}: ${s} sets (${pct}%)</p>`;
  }
  if (volume.back < volume.chest * 0.8) html += '<p class="alert">Back volume is lagging relative to chest.</p>';
  document.getElementById('results').innerHTML = html;
  document.getElementById('login').style.display = 'none';
}
</script>
</body>
</html>
