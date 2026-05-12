(() => {
  const STORAGE_KEY = 'ciclodandi-theme';

  function getStoredTheme() {
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      return stored === 'dark' ? 'dark' : 'light';
    } catch (error) {
      return 'light';
    }
  }

  function updateThemeButtons(theme) {
    const nextLabel = theme === 'dark' ? 'Modo claro' : 'Modo escuro';
    const nextIcon = theme === 'dark' ? 'sun-medium' : 'moon-star';

    document.querySelectorAll('[data-theme-toggle]').forEach((button) => {
      button.setAttribute('aria-label', nextLabel);
      button.setAttribute('title', nextLabel);
      button.setAttribute('aria-pressed', String(theme === 'dark'));

      const text = button.querySelector('[data-theme-toggle-text]');
      if (text) text.textContent = nextLabel;

      const icon = button.querySelector('[data-theme-toggle-icon]');
      if (icon) {
        icon.innerHTML = `<i data-lucide="${nextIcon}" style="width:18px;height:18px;"></i>`;
      }
    });

    if (window.lucide && typeof window.lucide.createIcons === 'function') {
      window.lucide.createIcons();
    }
  }

  function refreshThemeSensitiveUi() {
    if (typeof window.refreshThemeSensitiveUI === 'function') {
      window.refreshThemeSensitiveUI();
    }
  }

  function applyTheme(theme) {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    document.body.classList.toggle('site-light-theme', theme === 'light');
    document.body.classList.toggle('site-dark-theme', theme === 'dark');
    document.documentElement.setAttribute('data-theme', theme);
    updateThemeButtons(theme);
    refreshThemeSensitiveUi();
  }

  window.toggleTheme = function toggleTheme() {
    const isDark = document.documentElement.classList.contains('dark') || document.body.classList.contains('site-dark-theme');
    const nextTheme = isDark ? 'light' : 'dark';
    try {
      window.localStorage.setItem(STORAGE_KEY, nextTheme);
    } catch (error) {
      // Ignore storage failures and still switch theme locally.
    }
    applyTheme(nextTheme);
  };

  document.addEventListener('DOMContentLoaded', () => {
    applyTheme(getStoredTheme());
  });
})();
