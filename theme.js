(function () {
  var KEY = 'jualin-theme';
  var root = document.documentElement;
  function read() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function system() { return matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'; }
  function apply(t) { root.setAttribute('data-theme', t); root.style.colorScheme = t; }
  apply(read() || system());
  window.JualinTheme = {
    get: function () { return root.getAttribute('data-theme'); },
    set: function (t) { apply(t); try { localStorage.setItem(KEY, t); } catch (e) {} },
    toggle: function () { this.set(this.get() === 'dark' ? 'light' : 'dark'); }
  };
})();