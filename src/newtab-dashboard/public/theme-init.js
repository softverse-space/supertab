// Applies the last theme and theme colors before the app loads, so nothing flashes.
try {
  const root = document.documentElement;
  const theme = localStorage.getItem('theme');
  if (theme === 'light' || theme === 'dark') root.dataset.theme = theme;
  const vars = JSON.parse(localStorage.getItem('themeVars') || '{}');
  for (const key of Object.keys(vars)) if (key.startsWith('--')) root.style.setProperty(key, String(vars[key]));
} catch {
  // Ignore: storage can be blocked.
}
