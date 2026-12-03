// Konfigurasi endpoint online untuk pelacak pengunjung saat di-deploy ke GitHub Pages.
// Isi `endpoint` dengan URL Cloudflare Worker atau Google Apps Script Anda (lihat folder `worker/`).
// Saat dibiarkan kosong dan dibuka di localhost (`127.0.0.1`), pelacak otomatis memakai `/api/visits`.
window.VISITOR_TRACKER_CONFIG = {
  endpoint: ''
};
