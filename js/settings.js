/* settings.js : pengaturan tersimpan (suara, mode tampilan, tema warna, tata letak) + layout adaptif desktop/mobile */
const Settings = {
  data: { music: .55, sfx: .7, muted: false, textSpeed: 'normal', playerName: '', scare: true, layout: 'auto', display: 'window', theme: 'green', ...store.get('tkm_settings', {}) },
  save() { store.set('tkm_settings', this.data) },
  set(k, v) { this.data[k] = v; clearTimeout(this._t); this._t = setTimeout(() => this.save(), 250) }   // slider: tulis localStorage sekali setelah berhenti
};
{ const c = Settings.data, v = (x, f) => Number.isFinite(x) ? clamp01(x) : f;   // simpanan rusak (bukan angka, nilai tak dikenal) kembali ke bawaan
  c.music = v(c.music, .55); c.sfx = v(c.sfx, .7); c.muted = !!c.muted; c.scare = c.scare !== false; if (!['slow', 'normal', 'fast', 'instant'].includes(c.textSpeed)) c.textSpeed = 'normal'; c.playerName = typeof c.playerName === 'string' ? c.playerName.trim().slice(0, 24) : ''; if (!['auto', 'desktop', 'mobile'].includes(c.layout)) c.layout = 'auto'; if (!['window', 'full'].includes(c.display)) c.display = 'window'; if (!['pink', 'blue', 'green', 'purple'].includes(c.theme)) c.theme = 'green' }
/* Tema warna: token ada di css/style.css (:root, :root[data-theme=blue], :root[data-theme=green], :root[data-theme=purple]). index.html memasang atribut lebih awal supaya halaman tidak berkedip dan punya salinan warna bilah browser. Tema bawaan sejak v71 adalah Hijau; Pink tetap tersedia lewat Pengaturan. */
const Theme = { bar: { pink: '#1b1030', blue: '#0d1b2f', green: '#0e2416', purple: '#150a35' }, apply() { const t = Settings.data.theme; document.documentElement.dataset.theme = t; const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = this.bar[t] } };
Theme.apply();
Snd.mv = clamp01(+Settings.data.music); Snd.sv = clamp01(+Settings.data.sfx); Snd.muted = !!Settings.data.muted;   // terapkan volume & mute tersimpan

/* Fullscreen (Fullscreen API; pada iOS Safari tidak tersedia) */
const Full = {
  get ok() { const d = document; return !!(d.fullscreenEnabled || d.webkitFullscreenEnabled) },
  get on() { const d = document; return !!(d.fullscreenElement || d.webkitFullscreenElement) },
  async set(v) {
    const d = document, e = d.documentElement;
    try { if (v && !this.on) await (e.requestFullscreen || e.webkitRequestFullscreen).call(e); else if (!v && this.on) await (d.exitFullscreen || d.webkitExitFullscreen).call(d) } catch (err) { }
  }
};
['fullscreenchange', 'webkitfullscreenchange'].forEach(ev => document.addEventListener(ev, () => {
  Settings.set('display', Full.on ? 'full' : 'window'); Layout.apply(); dispatchEvent(new Event('settingschange'));
}));

/* Layout adaptif: SATU game untuk desktop & Android.
   Desktop : kanvas logis 1280x720 diskalakan (tampilan asli, tidak berubah).
   Mobile  : kanvas logis SELALU mendatar (tinggi 420, lebar >= 700); isi diatur ulang lewat CSS body.m.
             HP dipegang tegak: kanvas yang sama diputar 90 derajat lewat CSS (tepi ATAS game = sisi KANAN layar), jadi pemain cukup memiringkan HP ke kiri, tanpa bergantung pada kunci rotasi OS.
   Koordinat layar (clientX/Y) tidak boleh dikonversi sendiri dengan rect/offsetWidth: pakai Layout.pt() dan Layout.box(), yang paham rotasi. */
const Layout = {
  mobile: false, rot: false, s: 1,
  resolve() {
    const m = Settings.data.layout; if (m === 'mobile') return true; if (m === 'desktop') return false;
    const small = Math.min(innerWidth, innerHeight), coarse = matchMedia('(pointer:coarse)').matches;
    return coarse ? small < 820 : innerWidth >= innerHeight && (small < 480 || innerWidth < 768);   // jendela desktop yang tinggi-sempit tidak diputar: pakai tampilan desktop
  },
  apply() {
    const st = $('#stage'), w = innerWidth, h = innerHeight, mob = this.resolve(), rot = mob && h > w, vw = rot ? h : w, vh = rot ? w : h;   // vw x vh = layar mendatar yang dilihat pemain
    const s = mob ? Math.min(vh / 420, vw / 700) : Math.min(w / 1280, h / 720);
    st.style.cssText = mob
      ? `width:${vw / s}px;height:${vh / s}px;left:0;top:0;margin:0;transform-origin:0 0;transform:${rot ? `translate(${w}px,0) rotate(90deg) ` : ''}scale(${s})`
      : `width:1280px;height:720px;left:50%;top:50%;margin:-360px 0 0 -640px;transform-origin:center;transform:scale(${s})`;
    st.style.setProperty('--cw', vw / s); st.style.setProperty('--vh', vh / 100 + 'px');   // --cw = lebar kanvas logis (dipakai judul menu HP supaya tidak menabrak tombol HARIAN di kanvas tersempit). --vh: pengganti satuan vh di CSS: 1% tinggi layar MENDATAR (vh asli = tinggi fisik, salah sumbu saat diputar)
    const changed = mob !== this.mobile; this.mobile = mob; this.rot = rot; this.s = s;
    document.body.classList.toggle('m', mob); document.body.classList.toggle('sh', mob && vh <= 400);   // sh = layar mendatar pendek (<= 400 px): soal dipadatkan
    if (changed) dispatchEvent(new Event('layoutchange'));
  },
  pt(cx, cy) { const r = $('#stage').getBoundingClientRect(), s = this.s; return this.rot ? { x: (cy - r.top) / s, y: (r.right - cx) / s } : { x: (cx - r.left) / s, y: (cy - r.top) / s } },   // titik layar -> titik logis #stage
  box(el) { const r = el.getBoundingClientRect(), a = this.pt(r.left, r.top), b = this.pt(r.right, r.bottom), t = Math.min(a.y, b.y), h = Math.abs(a.y - b.y); return { l: Math.min(a.x, b.x), t, w: Math.abs(a.x - b.x), h, b: t + h } },   // kotak elemen dalam piksel logis #stage
  init() { this.apply(); addEventListener('resize', () => this.apply()); addEventListener('orientationchange', () => setTimeout(() => this.apply(), 150)) }
};
