// Remote HP presenter: Supabase Realtime broadcast (websocket Phoenix, tanpa library).
// Memakai proyek Supabase SIstem City; kanal sis-remote-KODE.
window.RT = {
  SUPABASE_URL: 'https://evszlyyjonscowqvpbbd.supabase.co',
  SUPABASE_KEY: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImV2c3pseXlqb25zY293cXZwYmJkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTQ0Njc0MzQsImV4cCI6MjExMDA0MzQzNH0.R_APNS5accOI6FJ1AGD2GuebMNu8noXtHV-KRIu-P7Q',
};

// connect(topic, onEvent(ev, payload), onStatus(bool)) -> {send(ev, payload), close()}
window.RT.connect = function (topic, onEvent, onStatus) {
  var C = window.RT;
  onStatus = onStatus || function () {};
  if (/[?&]local=1/.test(location.search) && window.BroadcastChannel) { // uji coba antar-tab tanpa internet
    var bc = new BroadcastChannel(topic);
    bc.onmessage = function (e) { onEvent(e.data.ev, e.data.p || {}); };
    setTimeout(function () { onStatus(true); }, 50);
    return { send: function (ev, p) { bc.postMessage({ ev: ev, p: p || {} }); return true; }, isJoined: function () { return true; }, close: function () { bc.close(); } };
  }
  var url = C.SUPABASE_URL.replace(/^http/, 'ws') + '/realtime/v1/websocket?apikey=' + encodeURIComponent(C.SUPABASE_KEY) + '&vsn=1.0.0';
  var full = 'realtime:' + topic, ws = null, ref = 0, hb = null, joined = false, closed = false, retry = 1000, rtT = null;
  function raw(m) { if (ws && ws.readyState === 1) { m.ref = String(++ref); ws.send(JSON.stringify(m)); return true; } return false; }
  function setJ(v) { if (joined !== v) { joined = v; onStatus(v); } }
  function open() {
    if (closed || (ws && ws.readyState < 2)) return; // sudah ada koneksi aktif: jangan dobel
    clearTimeout(rtT);
    try { ws = new WebSocket(url); } catch (e) { rtT = setTimeout(open, retry); return; }
    var me = ws;
    ws.onopen = function () {
      if (me !== ws) return;
      retry = 1000;
      raw({ topic: full, event: 'phx_join', join_ref: '1', payload: { config: { broadcast: { self: false, ack: false }, presence: { key: '' }, private: false }, access_token: C.SUPABASE_KEY } });
      clearInterval(hb); hb = setInterval(function () { raw({ topic: 'phoenix', event: 'heartbeat', payload: {} }); }, 25000);
    };
    ws.onmessage = function (e) {
      if (me !== ws) return;
      var m; try { m = JSON.parse(e.data); } catch (x) { return; }
      if (m.event === 'phx_reply' && m.topic === full) setJ(m.payload && m.payload.status === 'ok');
      else if (m.event === 'broadcast' && m.payload) onEvent(m.payload.event, m.payload.payload || {});
      else if (m.event === 'phx_error' || m.event === 'phx_close') setJ(false);
    };
    ws.onclose = function () { if (me !== ws) return; clearInterval(hb); setJ(false); if (!closed) { clearTimeout(rtT); rtT = setTimeout(open, retry); retry = Math.min(retry * 2, 10000); } };
    ws.onerror = function () { try { ws.close(); } catch (x) {} };
  }
  // HP sering menidurkan websocket saat layar mati: sambung ulang saat aktif lagi
  document.addEventListener('visibilitychange', function () { if (!document.hidden) open(); });
  open();
  return {
    send: function (ev, p) { return raw({ topic: full, event: 'broadcast', payload: { type: 'broadcast', event: ev, payload: p || {} } }); },
    isJoined: function () { return joined; },
    close: function () { closed = true; clearInterval(hb); clearTimeout(rtT); try { ws.close(); } catch (x) {} },
  };
};
