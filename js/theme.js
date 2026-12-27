// Light or dark theme. Loaded in the head, so the page never flashes the wrong one.
// It follows the reader's device until they press the switch; then their pick is kept in this browser.
{
  const root = document.documentElement, device = matchMedia('(prefers-color-scheme: dark)');
  let pick = null;
  try { pick = localStorage.getItem('theme'); } catch {}   // storage can be blocked
  const show = () => {
    const dark = pick ? pick === 'dark' : device.matches;
    root.dataset.theme = dark ? 'dark' : 'light';
    document.getElementById('theme')?.setAttribute('aria-pressed', dark);
  };
  show();
  device.addEventListener('change', show);
  addEventListener('DOMContentLoaded', () => {
    const button = document.getElementById('theme');
    button.hidden = false;
    button.addEventListener('click', () => {
      pick = root.dataset.theme === 'dark' ? 'light' : 'dark';
      try { localStorage.setItem('theme', pick); } catch {}
      show();
    });
    show();
  });
}
