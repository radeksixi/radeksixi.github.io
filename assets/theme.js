/**
 * Theme selector for radeksixi.github.io matching sixi.ai (Auto / Light / Dark).
 * Loaded in <head> right after style.css so `data-theme` is applied before first paint.
 * Also syncs <picture><source media="(prefers-color-scheme: dark)"> benchmark charts.
 */
(function () {
  var STORAGE_KEY = 'sixi-theme';
  var VALID = { auto: true, light: true, dark: true };

  function readSaved() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      return raw && VALID[raw] ? raw : 'auto';
    } catch (_e) {
      return 'auto';
    }
  }

  function applyRoot(theme) {
    var root = document.documentElement;
    if (theme === 'light' || theme === 'dark') {
      root.setAttribute('data-theme', theme);
    } else {
      root.removeAttribute('data-theme');
    }
  }

  function syncPictures(theme) {
    var sources = document.querySelectorAll('picture source[data-dark-source], picture source[media*="prefers-color-scheme"]');
    for (var i = 0; i < sources.length; i++) {
      var s = sources[i];
      s.setAttribute('data-dark-source', '1');
      if (theme === 'dark') {
        s.setAttribute('media', 'all');
      } else if (theme === 'light') {
        s.setAttribute('media', 'not all');
      } else {
        s.setAttribute('media', '(prefers-color-scheme: dark)');
      }
    }
  }

  var initial = readSaved();
  applyRoot(initial);

  document.addEventListener('DOMContentLoaded', function () {
    syncPictures(initial);

    var nav = document.querySelector('header.site nav');
    if (!nav || nav.querySelector('[data-theme-select]')) return;

    var wrap = document.createElement('label');
    wrap.className = 'theme-picker';

    var select = document.createElement('select');
    select.className = 'theme-select';
    select.setAttribute('aria-label', 'Color theme');
    select.setAttribute('data-theme-select', '');

    var options = [
      ['auto', 'Theme: Auto'],
      ['light', 'Light'],
      ['dark', 'Dark'],
    ];
    for (var i = 0; i < options.length; i++) {
      var opt = document.createElement('option');
      opt.value = options[i][0];
      opt.textContent = options[i][1];
      if (options[i][0] === initial) opt.selected = true;
      select.appendChild(opt);
    }

    select.addEventListener('change', function () {
      var next = VALID[select.value] ? select.value : 'auto';
      try {
        if (next === 'auto') {
          localStorage.removeItem(STORAGE_KEY);
        } else {
          localStorage.setItem(STORAGE_KEY, next);
        }
      } catch (_e) {}
      applyRoot(next);
      syncPictures(next);
    });

    wrap.appendChild(select);
    nav.appendChild(wrap);
  });
})();
