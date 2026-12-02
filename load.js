function loadScript(name) {
  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = name;
    script.onload = resolve;
    script.onerror = reject;
    document.body.append(script);
  });
}

try {
  const response = await fetch('data.json');
  if (!response.ok) throw new Error(`Data request failed (${response.status})`);
  window.dashboardData = await response.json();
  for (const name of ['analysis.js', 'app.js', 'premium.js', 'audit.js']) {
    await loadScript(name);
  }
  document.getElementById('loadStatus').hidden = true;
} catch (error) {
  document.getElementById('loadStatus').textContent =
    'Cleaned data could not be loaded. Reload the page or check that data.json is deployed.';
  console.error(error);
}
