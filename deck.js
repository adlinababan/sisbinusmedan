// Deck: Kenalan dengan Sistem Informasi BINUS @Medan (sebelum bermain SIstem City)
// Kontrol: ← → / PageUp PageDown / Spasi (clicker), Home/End, F layar penuh, N catatan, H sembunyikan bilah, G buka SIstem City
(function () {
  var ICONS = {
    db: '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5"/><path d="M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>',
    shield: '<path d="M12 3 4 6v6c0 5 3.4 8.3 8 9 4.6-.7 8-4 8-9V6z"/><path d="m9 12 2 2 4-4"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
    chart: '<path d="M3 3v18h18"/><path d="m7 15 4-4 3 3 5-6"/>',
    pen: '<path d="M4 20h4L20 8l-4-4L4 16z"/><path d="m14 6 4 4"/>',
    flow: '<rect x="3" y="3" width="7" height="5" rx="1"/><rect x="14" y="16" width="7" height="5" rx="1"/><path d="M6.5 8v4.5h11V16"/>',
    route: '<circle cx="6" cy="19" r="2"/><circle cx="18" cy="5" r="2"/><path d="M8 19h8a3.5 3.5 0 0 0 0-7H8a3.5 3.5 0 0 1 0-7h8"/>',
    clipboard: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V2.5h6V4M8.5 10h7M8.5 14h7M8.5 18h4"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    bot: '<rect x="4" y="8" width="16" height="12" rx="3"/><path d="M12 4v4M9 14h.01M15 14h.01M2 13v3M22 13v3"/>',
    cart: '<circle cx="9" cy="20" r="1.6"/><circle cx="18" cy="20" r="1.6"/><path d="M2 3h3l2.6 12.5h11L21 7H6.2"/>',
    card: '<rect x="2" y="5" width="20" height="14" rx="2.5"/><path d="M2 10h20M6 15h4"/>',
    shelf: '<path d="M3 3v18M21 3v18M3 10h18M3 17h18"/><rect x="6" y="6" width="4" height="4"/><rect x="13" y="13" width="4" height="4"/>',
    box: '<path d="M3 7.5 12 3l9 4.5v9L12 21l-9-4.5z"/><path d="m3 7.5 9 4.5 9-4.5M12 12v9"/>',
    scooter: '<circle cx="6" cy="17.5" r="2.5"/><circle cx="18" cy="17.5" r="2.5"/><path d="M8.5 17.5h7l2-7.5h3M13 6h4l1.5 4M4 11h7v6.5"/>',
    headset: '<path d="M4 15v-3a8 8 0 0 1 16 0v3"/><rect x="2" y="14" width="5" height="6" rx="2"/><rect x="17" y="14" width="5" height="6" rx="2"/>',
    server: '<rect x="3" y="3" width="18" height="7" rx="2"/><rect x="3" y="14" width="18" height="7" rx="2"/><path d="M7 6.5h.01M7 17.5h.01"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2 20c1-4 4-6 7-6s6 2 7 6"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14.5c2 1 3.4 3 4 5.5"/>',
  };
  document.querySelectorAll('i[data-ic]').forEach(function (el) {
    el.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + (ICONS[el.dataset.ic] || '') + '</svg>';
  });

  var stage = document.getElementById('stage');
  var slides = [].slice.call(document.querySelectorAll('.slide'));
  var cur = -1;
  function fit() {
    var s = Math.min(innerWidth / 1920, innerHeight / 1080);
    stage.style.transform = 'translate(-50%,-50%) scale(' + s + ')';
  }
  addEventListener('resize', fit); fit();

  function go(i) {
    i = Math.max(0, Math.min(slides.length - 1, i));
    if (i === cur) return;
    if (slides[cur]) slides[cur].classList.remove('on');
    cur = i; slides[cur].classList.add('on');
    document.getElementById('count').textContent = (cur + 1) + ' / ' + slides.length;
    document.getElementById('prog').style.width = ((cur + 1) / slides.length * 100) + '%';
    document.getElementById('hudLabel').textContent = slides[cur].dataset.label || '';
    var n = slides[cur].querySelector('.notes');
    document.getElementById('notesbox').textContent = n ? n.textContent : '';
    if (history.replaceState) history.replaceState(null, '', '#' + (cur + 1));
    sendScene();
  }
  // ---- kota 3D BINUS @Medan di belakang slide ----
  var CITY = new URLSearchParams(location.search).get('city') || 'https://binusmedan.vercel.app/';
  var frame = null, params = new URLSearchParams(location.search);
  var want3d = !params.has('no3d') && innerWidth >= 900;
  try { if (localStorage.getItem('sis_3d') === '0') want3d = false; } catch (e) {}
  function sceneNow() { return (slides[cur] && slides[cur].dataset.scene) || 'kota'; }
  function sendScene() { if (frame && frame.contentWindow) try { frame.contentWindow.postMessage({ scene: sceneNow() }, '*'); } catch (e) {} }
  function set3d(on) {
    var bg = document.getElementById('bg3d');
    if (on && !frame) {
      frame = document.createElement('iframe');
      frame.title = 'Kota 3D BINUS @Medan'; frame.setAttribute('loading', 'eager'); frame.tabIndex = -1;
      frame.src = CITY + '?embed&noremote&panel=0.62&shift=0.24&scene=' + sceneNow() + (params.get('q') ? '&q=' + params.get('q') : '');
      // dunia 3D butuh beberapa detik untuk siap: kirim adegan beberapa kali
      frame.onload = function () { [1500, 4000, 8000, 14000].forEach(function (t) { setTimeout(sendScene, t); }); };
      bg.appendChild(frame);
    } else if (!on && frame) { frame.remove(); frame = null; }
    var b = document.getElementById('t3d'); if (b) b.classList.toggle('off', !on);
    try { localStorage.setItem('sis_3d', on ? '1' : '0'); } catch (e) {}
  }
  document.getElementById('t3d').onclick = function () { set3d(!frame); this.blur(); };
  function next() { go(cur + 1); } function prev() { go(cur - 1); }

  addEventListener('keydown', function (e) {
    var k = e.key;
    if (k === 'ArrowRight' || k === 'PageDown' || k === ' ' || k === 'Enter' || k === 'ArrowDown') { e.preventDefault(); next(); }
    else if (k === 'ArrowLeft' || k === 'PageUp' || k === 'ArrowUp' || k === 'Backspace') { e.preventDefault(); prev(); }
    else if (k === 'Home') go(0);
    else if (k === 'End') go(slides.length - 1);
    else if (k === 'f' || k === 'F') { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen && document.documentElement.requestFullscreen(); }
    else if (k === 'n' || k === 'N') { var b = document.getElementById('notesbox'); b.hidden = !b.hidden; }
    else if (k === 'h' || k === 'H') document.body.classList.toggle('clean');
    else if (k === 'k' || k === 'K') set3d(!frame);
    else if (k === 'g' || k === 'G') location.href = document.getElementById('playBtn').href;
    else if (/^[1-9]$/.test(k)) go(+k - 1);
  });
  document.getElementById('nextBtn').onclick = next;
  document.getElementById('prevBtn').onclick = prev;
  // geser di layar sentuh
  var sx = null;
  addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
  addEventListener('touchend', function (e) { if (sx === null) return; var dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 50) (dx < 0 ? next : prev)(); sx = null; });

  var start = parseInt((location.hash || '').slice(1), 10);
  go(isNaN(start) ? 0 : start - 1);
  set3d(want3d);
})();
