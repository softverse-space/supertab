// Applies the last used theme before the app loads, so a light theme does not flash dark.
try {
  const theme = localStorage.getItem('theme');
  if (theme === 'light' || theme === 'dark') document.documentElement.dataset.theme = theme;
} catch {
  // Ignore: storage can be blocked.
}
