// Apply the saved theme before first paint to avoid a flash.
// Kept as a file (not inline) so the Content-Security-Policy can forbid inline scripts.
(function () {
  try {
    const raw = localStorage.getItem('cadence');
    const theme = raw ? JSON.parse(raw).state.settings.theme : 'dark';
    const dark =
      theme === 'dark' ||
      (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
    document.documentElement.classList.toggle('dark', dark);
  } catch {
    document.documentElement.classList.add('dark');
  }
})();
