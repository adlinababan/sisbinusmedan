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
    var isIntro = slides[cur].classList.contains('intro');
    document.body.classList.toggle('intro', isIntro);
    clearInterval(tourT); tourI = 0;
    if (isIntro) tourT = setInterval(function () { tourI++; sendScene(); }, 9000);
    sendScene();
    sendState();
  }
  // tur kamera di slide pembuka: kota → tiap distrik → kota
  var tourT = null, tourI = 0;
  // ---- kota 3D BINUS @Medan di belakang slide ----
  var CITY = new URLSearchParams(location.search).get('city') || 'https://binusmedan.vercel.app/';
  var frame = null, params = new URLSearchParams(location.search);
  var want3d = !params.has('no3d') && innerWidth >= 900;
  try { if (localStorage.getItem('sis_3d') === '0') want3d = false; } catch (e) {}
  function sceneNow() {
    var s = slides[cur]; if (!s) return 'kota';
    if (s.dataset.tour) { var t = s.dataset.tour.split(','); return t[tourI % t.length]; }
    return s.dataset.scene || 'kota';
  }
  function shiftNow() { return slides[cur] && slides[cur].classList.contains('intro') ? 0 : 0.24; }
  function sendScene() { if (frame && frame.contentWindow) try { frame.contentWindow.postMessage({ scene: sceneNow(), shift: shiftNow(), panel: shiftNow() ? 0.62 : 0 }, '*'); } catch (e) {} }
  function set3d(on) {
    var bg = document.getElementById('bg3d');
    if (on && !frame) {
      frame = document.createElement('iframe');
      frame.title = 'Kota 3D BINUS @Medan'; frame.setAttribute('loading', 'eager'); frame.tabIndex = -1;
      frame.src = CITY + '?embed&noremote&prodi=si&panel=0.62&shift=' + shiftNow() + '&scene=' + sceneNow() + (params.get('q') ? '&q=' + params.get('q') : '');
      // dunia 3D butuh beberapa detik untuk siap: kirim adegan beberapa kali
      frame.onload = function () { [1500, 4000, 8000, 14000].forEach(function (t) { setTimeout(sendScene, t); }); };
      bg.appendChild(frame);
    } else if (!on && frame) { frame.remove(); frame = null; }
    var b = document.getElementById('t3d'); if (b) b.classList.toggle('off', !on);
    document.body.classList.toggle('no3d', !frame);
    try { localStorage.setItem('sis_3d', on ? '1' : '0'); } catch (e) {}
  }
  document.getElementById('t3d').onclick = function () { set3d(!frame); this.blur(); };
  function next() { go(cur + 1); } function prev() { go(cur - 1); }


  // ---- remote HP presenter ----
  var black = false, rt = null, linked = false, lastSeen = 0;
  var ROOM = (params.get('room') || '').toUpperCase();
  try { if (!ROOM) ROOM = localStorage.getItem('sis_room') || ''; } catch (e) {}
  if (!/^[A-Z0-9]{4}$/.test(ROOM)) { var AB = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; ROOM = ''; for (var k = 0; k < 4; k++) ROOM += AB[Math.floor(Math.random() * AB.length)]; }
  try { localStorage.setItem('sis_room', ROOM); } catch (e) {}
  var remoteURL = location.origin + '/remote?room=' + ROOM;
  var blackEl = document.createElement('div'); blackEl.className = 'blackout'; document.body.appendChild(blackEl);
  var laserEl = document.createElement('div'); laserEl.className = 'laser'; document.body.appendChild(laserEl);
  var rbox = document.createElement('div'); rbox.className = 'rbox'; rbox.hidden = true;
  rbox.innerHTML = '<div class="rcard"><div class="rqr">' + (window.qrSVG ? window.qrSVG(remoteURL) : '') + '</div><div><h3>Remote HP Presenter</h3><p>Scan QR dengan HP, atau buka tautan di bawah lalu masukkan kode ini.</p><div class="rcode">' + ROOM + '</div><div class="rurl">' + remoteURL + '</div><div class="rst" id="rst">Menyambung…</div><div class="rkeys">Klik di mana saja atau tekan R untuk menutup · B layar hitam</div></div></div>';
  document.body.appendChild(rbox);
  rbox.onclick = function () { showBox(false); };
  function showBox(v) { rbox.hidden = !v; }
  var rbtn = document.createElement('button'); rbtn.id = 'rbtn'; rbtn.title = 'Remote HP (R)'; rbtn.innerHTML = '<i></i>Remote HP';
  rbtn.onclick = function () { showBox(true); this.blur(); };
  document.getElementById('t3d').insertAdjacentElement('afterend', rbtn);
  function setBlack(v) { black = v; blackEl.classList.toggle('on', v); sendState(); }
  function sendState() { if (rt) rt.send('state', { i: cur, n: slides.length, black: black, full: isFull() }); }
  // ---- layar penuh (bisa dari HP) ----
  // Browser hanya mengizinkan layar penuh setelah ada klik/tombol di laptop. Bila perintah dari HP ditolak,
  // bilah atas/bawah tetap disembunyikan dan layar penuh aktif pada klik/tekan tombol berikutnya di laptop.
  var fsArmed = false, toastT = null;
  var toastEl = document.createElement('div'); toastEl.className = 'toast'; document.body.appendChild(toastEl);
  function toast(t, ms) { toastEl.textContent = t; toastEl.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(function () { toastEl.classList.remove('on'); }, ms || 4000); }
  function fsEl() { return document.fullscreenElement || document.webkitFullscreenElement; }
  function isFull() { return !!fsEl() || fsArmed; }
  function enterFS() {
    var e = document.documentElement, f = e.requestFullscreen || e.webkitRequestFullscreen;
    if (!f) return Promise.reject();
    try { return Promise.resolve(f.call(e)); } catch (x) { return Promise.reject(x); }
  }
  function toggleFull(remote) {
    if (fsEl() || fsArmed) {
      fsArmed = false; document.body.classList.remove('clean');
      if (fsEl()) (document.exitFullscreen || document.webkitExitFullscreen).call(document);
      sendState(); return;
    }
    document.body.classList.add('clean');
    enterFS().then(function () { fsArmed = false; sendState(); }).catch(function () {
      if (!remote) return;
      fsArmed = true; sendState();
      toast('Layar penuh dari HP: klik sekali di laptop atau tekan clicker', 7000);
    });
  }
  function useArm() { if (fsArmed && !fsEl()) enterFS().then(function () { fsArmed = false; sendState(); }).catch(function () {}); }
  addEventListener('pointerdown', useArm, true);
  addEventListener('keydown', useArm, true);
  document.addEventListener('fullscreenchange', function () { if (!fsEl()) document.body.classList.remove('clean'); sendState(); });
  function paintR() {
    var phone = Date.now() - lastSeen < 120000, ok = linked && phone;
    rbtn.classList.toggle('ok', ok);
    rbtn.innerHTML = '<i></i>' + (ok ? 'HP terhubung' : 'Remote HP') + ' · ' + ROOM;
    var st = document.getElementById('rst');
    st.textContent = !linked ? 'Menyambung ke server…' : phone ? 'HP terhubung ✓' : 'Siap, menunggu HP…';
    st.classList.toggle('ok', ok);
  }
  var lt = null;
  function laser(p) {
    if (p.off) { laserEl.classList.remove('on'); return; }
    var W = innerWidth, H = innerHeight, sc = Math.min(W / 1920, H / 1080), w = 1920 * sc, h = 1080 * sc;
    laserEl.style.left = ((W - w) / 2 + p.x * w) + 'px'; laserEl.style.top = ((H - h) / 2 + p.y * h) + 'px';
    laserEl.classList.add('on'); clearTimeout(lt); lt = setTimeout(function () { laserEl.classList.remove('on'); }, 2500);
  }
  if (window.RT && !params.has('noremote')) {
    rt = window.RT.connect('sis-remote-' + ROOM, function (ev, p) {
      if (ev !== 'cmd') return;
      lastSeen = Date.now(); paintR();
      if (p.a === 'next') next();
      else if (p.a === 'prev') prev();
      else if (p.a === 'go') go(+p.i);
      else if (p.a === 'black') setBlack(!black);
      else if (p.a === 'ptr') laser(p);
      else if (p.a === 'clean') document.body.classList.toggle('clean');
      else if (p.a === 'fs') toggleFull(true);
      else if (p.a === 'play') location.href = document.getElementById('playBtn').href;
      else if (p.a === 'hello') { showBox(false); sendState(); }
    }, function (ok) { linked = ok; paintR(); if (ok) sendState(); });
    setInterval(paintR, 15000); paintR();
  } else rbtn.hidden = true;

  addEventListener('keydown', function (e) {
    var k = e.key;
    if (k === 'ArrowRight' || k === 'PageDown' || k === ' ' || k === 'Enter' || k === 'ArrowDown') { e.preventDefault(); next(); }
    else if (k === 'ArrowLeft' || k === 'PageUp' || k === 'ArrowUp' || k === 'Backspace') { e.preventDefault(); prev(); }
    else if (k === 'Home') go(0);
    else if (k === 'End') go(slides.length - 1);
    else if (k === 'f' || k === 'F') { fsArmed = false; toggleFull(false); }
    else if (k === 'n' || k === 'N') { var b = document.getElementById('notesbox'); b.hidden = !b.hidden; }
    else if (k === 'h' || k === 'H') document.body.classList.toggle('clean');
    else if (k === 'k' || k === 'K') set3d(!frame);
    else if (k === 'g' || k === 'G') location.href = document.getElementById('playBtn').href;
    else if (k === 'b' || k === 'B' || k === '.') setBlack(!black);
    else if (k === 'r' || k === 'R' || (k === 'Escape' && !rbox.hidden)) showBox(rbox.hidden);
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
  if (rt && !params.has('noqr') && !params.has('embed')) showBox(true);
})();
