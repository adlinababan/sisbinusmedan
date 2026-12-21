// Data slide + koneksi realtime (Supabase Realtime broadcast, websocket Phoenix tanpa library).
window.DT = {
  SUPABASE_URL: 'https://evszlyyjonscowqvpbbd.supabase.co',
  SUPABASE_KEY: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImV2c3pseXlqb25zY293cXZwYmJkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTQ0Njc0MzQsImV4cCI6MjExMDA0MzQzNH0.R_APNS5accOI6FJ1AGD2GuebMNu8noXtHV-KRIu-P7Q',
  LABELS: [
    'Welcome to BINUS', 'Digital Transformation', 'Pertanyaan pembuka', 'Online Shop · Tiket · Barcode',
    'What is Digital Transformation?', 'A Simple Definition', 'Real Example', 'Why Businesses Need to Transform?',
    'Fast and Efficient', 'Closer to Customers', 'Data-driven', 'Technology That Changes Business',
    'Mini Case Study', 'Who designed the solution?', 'Information Systems @Medan', 'Information Systems: Streaming',
    'How do I start?', 'School of Information Systems', 'University Path (2+1)+1', 'Student Journey',
    'Career Opportunity', 'IS or CS?', 'IS vs CS', 'External Examiners', 'Top 10 Internship', 'Perusahaan',
    'Alumni 1', 'Alumni 2', 'Alumni 3', 'Alumni 4', 'Alumni 5', 'Alumni 6', 'Entrepreneur from IS', 'Contact Us', 'Thanks!'
  ],
  img: function (i) { return '/dt/slides/s-' + String(i + 1).padStart(2, '0') + '.jpg'; },
  thumb: function (i) { return '/dt/thumbs/s-' + String(i + 1).padStart(2, '0') + '.jpg'; },
};

// connect(topic, onEvent(ev, payload), onStatus(bool)) -> {send(ev, payload), close()}
window.DT.connect = function (topic, onEvent, onStatus) {
  var C = window.DT;
  onStatus = onStatus || function () {};
  if (/[?&]local=1/.test(location.search) && window.BroadcastChannel) { // uji coba antar-tab tanpa internet
    var bc = new BroadcastChannel(topic);
    bc.onmessage = function (e) { onEvent(e.data.ev, e.data.p || {}); };
    setTimeout(function () { onStatus(true); }, 50);
    return { send: function (ev, p) { bc.postMessage({ ev: ev, p: p || {} }); return true; }, isJoined: function () { return true; }, close: function () { bc.close(); } };
  }
  var url = C.SUPABASE_URL.replace(/^http/, 'ws') + '/realtime/v1/websocket?apikey=' + encodeURIComponent(C.SUPABASE_KEY) + '&vsn=1.0.0';
  var full = 'realtime:' + topic, ws = null, ref = 0, hb = null, joined = false, closed = false, retry = 1000;
  onStatus = onStatus || function () {};
  function raw(m) { if (ws && ws.readyState === 1) { m.ref = String(++ref); ws.send(JSON.stringify(m)); return true; } return false; }
  function setJ(v) { if (joined !== v) { joined = v; onStatus(v); } }
  function open() {
    if (closed) return;
    try { ws = new WebSocket(url); } catch (e) { setTimeout(open, retry); return; }
    ws.onopen = function () {
      retry = 1000;
      raw({ topic: full, event: 'phx_join', join_ref: '1', payload: { config: { broadcast: { self: false, ack: false }, presence: { key: '' }, private: false }, access_token: C.SUPABASE_KEY } });
      clearInterval(hb); hb = setInterval(function () { raw({ topic: 'phoenix', event: 'heartbeat', payload: {} }); }, 25000);
    };
    ws.onmessage = function (e) {
      var m; try { m = JSON.parse(e.data); } catch (x) { return; }
      if (m.event === 'phx_reply' && m.topic === full) setJ(m.payload && m.payload.status === 'ok');
      else if (m.event === 'broadcast' && m.payload) onEvent(m.payload.event, m.payload.payload || {});
      else if (m.event === 'phx_error' || m.event === 'phx_close') setJ(false);
    };
    ws.onclose = function () { clearInterval(hb); setJ(false); if (!closed) { setTimeout(open, retry); retry = Math.min(retry * 2, 10000); } };
    ws.onerror = function () { try { ws.close(); } catch (x) {} };
  }
  // HP sering menidurkan websocket saat layar mati: sambung ulang saat aktif lagi
  document.addEventListener('visibilitychange', function () { if (!document.hidden && ws && ws.readyState > 1) open(); });
  open();
  return {
    send: function (ev, p) { return raw({ topic: full, event: 'broadcast', payload: { type: 'broadcast', event: ev, payload: p || {} } }); },
    isJoined: function () { return joined; },
    close: function () { closed = true; clearInterval(hb); try { ws.close(); } catch (x) {} },
  };
};
