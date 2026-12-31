/* Loads the page. It is the one file the two addresses share (stryg.in/claims and this folder's own index),
   so a new build reaches both without touching the other site. After the end date nothing is loaded. */
(function () {
  var END = Date.UTC(2027, 1, 1), V = '1f913117';
  var root = document.getElementById('root'), base = document.currentScript.src.replace(/[^\/]*$/, '');
  function note(text) { root.innerHTML = '<p class="gone">' + text + '</p>'; }
  if (Date.now() >= END) { note('This preview ended on 31 January 2027.'); return; }
  window.ONLINE_UNTIL = '31 Jan 2027';
  function script(name, then) {
    var s = document.createElement('script'); s.src = base + name + '?v=' + V;
    s.onload = then; s.onerror = function () { note('This preview is not available.'); };
    document.body.appendChild(s);
  }
  var css = document.createElement('link'); css.rel = 'stylesheet'; css.href = base + 'app.css?v=' + V;
  css.onload = css.onerror = function () { script('data.js', function () { script('app.js'); }); };
  document.head.appendChild(css);
})();
