// Đăng ký PWA + thông báo có bản mới; không can thiệp vào Blockly hoặc kết nối thiết bị.
(function () {
  if (!('serviceWorker' in navigator) || !(location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) return;
  let banner = null, waiting = null, accepted = false;
  function showUpdate(w) {
    if (w) waiting = w;
    if (banner) return;
    banner = document.createElement('div');
    banner.setAttribute('role', 'status');
    banner.style.cssText = 'position:fixed;left:50%;transform:translateX(-50%);bottom:calc(12px + env(safe-area-inset-bottom,0px));z-index:2147483000;max-width:calc(100% - 24px);display:flex;flex-wrap:wrap;gap:8px 10px;align-items:center;justify-content:center;padding:10px 14px;border-radius:14px;background:#0f172a;color:#fff;font:14px system-ui,"Segoe UI",sans-serif;box-shadow:0 4px 16px #0006';
    const t = document.createElement('span');
    t.textContent = i18t('Có bản DAT ROBO mới. Tải lại sẽ ngắt kết nối thiết bị (dự án được tự lưu).');
    const go = document.createElement('button'), later = document.createElement('button');
    go.textContent = i18t('Tải lại'); later.textContent = i18t('Để sau');
    go.style.cssText = 'border:0;border-radius:10px;padding:6px 12px;background:#0ea5e9;color:#fff;font:inherit;font-weight:600;cursor:pointer';
    later.style.cssText = 'border:0;border-radius:10px;padding:6px 12px;background:#334155;color:#fff;font:inherit;cursor:pointer';
    go.onclick = () => {
      accepted = true;
      if (waiting) { waiting.postMessage({ type: 'SKIP_WAITING' }); setTimeout(() => location.reload(), 3000); }
      else location.reload();
    };
    later.onclick = () => { banner.remove(); banner = null; };
    banner.append(t, go, later);
    document.body.appendChild(banner);
  }
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').then(reg => {
      if (reg.waiting && navigator.serviceWorker.controller) showUpdate(reg.waiting);
      reg.addEventListener('updatefound', () => {
        const nw = reg.installing;
        if (!nw) return;
        nw.addEventListener('statechange', () => { if (nw.state === 'installed' && navigator.serviceWorker.controller) showUpdate(nw); });
      });
    }).catch(err => console.warn('PWA service worker:', err));
    // sw.js báo index.html trên máy chủ đã khác bản đang cache
    navigator.serviceWorker.addEventListener('message', e => { if (e.data && e.data.type === 'APP_UPDATED') showUpdate(null); });
    // chỉ tải lại khi người dùng đã bấm "Tải lại" (tránh tải lại ở lần cài đầu do clients.claim)
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (accepted) location.reload(); });
  });
})();
