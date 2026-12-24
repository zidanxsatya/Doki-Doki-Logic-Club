/* app.js : navigasi, menu, dan keempat mode */
const stage = $('#stage'), chars = {}, SC = {};
let warm = Promise.resolve();
const charP = {}, loadChar = k => charP[k] ??= Character.load(k).then(c => chars[k] = c);   // sprite tiap karakter dimuat saat dibutuhkan, bukan semuanya di awal
let scene = null, together = null, busy = false, activeQuiz = false;
const closeModal = () => {
  const had = $$('.modal-bg', stage).length > 0;
  $$('.modal-bg', stage).forEach(m => m.remove());
  if (had) $('#panel')?._pause?.(false);
};
function openModal({ title, body, okLabel = 'YA', cancelLabel = 'BATAL', danger = false, onOk }) {
  closeModal();
  $('#panel')?._pause?.(true);
  const wrap = document.createElement('div');
  wrap.className = 'modal-bg'; wrap.id = 'uimodal';
  wrap.setAttribute('role', 'dialog'); wrap.setAttribute('aria-modal', 'true');
  wrap.innerHTML = `<div class="modal-card"><div class="modal-h"><b>${title}</b></div><div class="modal-b">${body}</div><div class="modal-f"><button type="button" class="btn sm" id="mcan">${cancelLabel}</button><button type="button" class="btn sm${danger ? ' danger' : ''}" id="mok">${okLabel}</button></div></div>`;
  stage.appendChild(wrap);
  const cancel = () => { Snd.sfx('cancelMenu'); wrap.remove(); $('#panel')?._pause?.(false) };
  $('#mcan', wrap).onclick = cancel;
  $('#mok', wrap).onclick = () => { Snd.sfx('select'); wrap.remove(); $('#panel')?._pause?.(false); onOk && onOk() };
  wrap.onclick = e => { if (e.target === wrap) cancel() };
  $('#mcan', wrap).focus();
}
function requestBack(target = 'menu') {
  if (activeQuiz) {
    Snd.sfx('select');
    openModal({
      title: 'Keluar dari Sesi?',
      body: 'Progres soal yang sedang dikerjakan akan hilang jika kamu kembali sekarang.',
      okLabel: 'YA, KELUAR',
      cancelLabel: 'LANJUTKAN',
      danger: true,
      onOk: () => { activeQuiz = false; go(target) }
    });
    return;
  }
  Snd.sfx('cancelMenu');
  go(target);
}
function openKeysModal() {
  closeModal();
  const grp = (title, items) => `<section class="kgrp"><b>${title}</b><ul>${items.map(([k, d]) => `<li><span>${d}</span><span>${k}</span></li>`).join('')}</ul></section>`;
  const wrap = document.createElement('div');
  wrap.className = 'modal-bg'; wrap.id = 'keysmodal';
  wrap.setAttribute('role', 'dialog'); wrap.setAttribute('aria-modal', 'true'); wrap.setAttribute('aria-label', 'Daftar Pintasan Keyboard');
  wrap.innerHTML = `<div class="modal-card wide"><div class="modal-h"><b>PINTASAN KEYBOARD</b><button type="button" class="btn sm" id="kclose" aria-label="Tutup">✕</button></div><div class="kgrid">
    ${grp('Menu Utama', [['<kbd>↑↓←→</kbd>', 'Pilih menu'], ['<kbd>Enter</kbd> / <kbd>Spasi</kbd>', 'Buka menu'], ['<kbd>M</kbd>', 'Bisukan / aktifkan suara']])}
    ${grp('Dialog & Cerita', [['<kbd>Spasi</kbd> / <kbd>Enter</kbd>', 'Lanjut dialog'], ['<kbd>L</kbd>', 'Riwayat dialog'], ['<kbd>O</kbd>', 'Mode Auto']])}
    ${grp('Materi & Flash Card', [['<kbd>←</kbd> / <kbd>→</kbd>', 'Pindah halaman'], ['<kbd>Esc</kbd>', 'Tutup Flash Card / kembali']])}
    ${grp('Simulasi & Simulasi+', [['<kbd>←</kbd> / <kbd>→</kbd>', 'Ganti gerbang / mode'], ['<kbd>A</kbd> / <kbd>B</kbd>', 'Ubah saklar (Dasar)'], ['<kbd>Ctrl+Z</kbd> / <kbd>Ctrl+Y</kbd>', 'Urungkan / ulangi'], ['<kbd>Del</kbd>', 'Hapus terpilih']])}
    ${grp('Latihan & Evaluasi', [['<kbd>1</kbd>–<kbd>4</kbd>', 'Pilih jawaban'], ['<kbd>Enter</kbd>', 'Cek / Lanjut'], ['<kbd>Esc</kbd>', 'Keluar sesi (konfirmasi)']])}
  </div><div class="modal-f"><button type="button" class="btn sm" id="kok">TUTUP</button></div></div>`;
  stage.appendChild(wrap);
  const close = () => { Snd.sfx('cancelMenu'); closeModal() };
  wrap.onclick = e => { if (e.target === wrap) close() };
  $('#kclose', wrap).onclick = close;
  $('#kok', wrap).onclick = close;
  $('#kok', wrap).focus();
}
function bindSceneKeys(d, getScreenHandler, backTarget = 'menu') {
  document.onkeydown = e => {
    if ($('#scare')) return;
    const tag = e.target && e.target.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if ($('.modal-bg', stage)) {
      if (e.key === 'Escape') {
        e.preventDefault();
        if ($('#dlglog', stage)) { Snd.sfx('cancelMenu'); d.openLog() }
        else { Snd.sfx('cancelMenu'); closeModal() }
      } else if ((e.key === 'l' || e.key === 'L') && !e.ctrlKey && !e.metaKey && !e.altKey && $('#dlglog', stage)) {
        e.preventDefault(); Snd.sfx('select'); d.openLog();
      }
      return;
    }
    const h = getScreenHandler && getScreenHandler();
    if (e.key === 'Escape') {
      if (h && h(e) === true) return;
      e.preventDefault(); requestBack(backTarget); return;
    }
    if ((e.key === 'l' || e.key === 'L') && !e.ctrlKey && !e.metaKey && !e.altKey) { e.preventDefault(); Snd.sfx('select'); d.openLog(); return }
    if ((e.key === 'o' || e.key === 'O') && !e.ctrlKey && !e.metaKey && !e.altKey) { e.preventDefault(); Snd.sfx('select'); d.toggleAuto(); return }
    if (h && h(e) === true) return;
    if ((e.key === ' ' || e.key === 'Enter') && document.activeElement?.tagName !== 'BUTTON') { e.preventDefault(); d.advance() }
  };
}
const M = {
  materi: { id: 'materi', label: 'MATERI', key: 'sayori', music: 'sayoc', bg: 'DDLCbg' },
  simulasi: { id: 'simulasi', label: 'SIMULASI', key: 'yuri', music: 'yuric', bg: 'DDLCbg' },
  latihan: { id: 'latihan', label: 'LATIHAN', key: 'natsuki', music: 'natsc', bg: 'Music_Room' },
  evaluasi: { id: 'evaluasi', label: 'EVALUASI', key: 'monika', music: 'monic', bg: 'Music_Room' },
  harian: { id: 'harian', label: 'HARIAN', key: 'monika', music: 'monic', bg: 'Music_Room' },   // bukan bagian dari MODES: dibuka dari menu (tombol HARIAN) dan Peta
  tutor: { id: 'tutor', label: 'PANDUAN', key: 'sayori', music: 'freakyMenu', bg: 'DDLCbg' }   // bukan bagian dari MODES: dibuka otomatis sekali dan dari Pengaturan
};
const SM = { n_intro: 'A_Story_of_Everyday_Life', materi: 'A_Wonderful_Happening' };   // lagu khusus Mode Cerita: pembuka & diskusi materi
const MODES = [M.materi, M.simulasi, M.latihan, M.evaluasi];
const Journey = { prev: null, last: null }; // mode terakhir yang dikunjungi, agar karakter bisa bereaksi saat pemain berpindah bagian


const playerName = () => (Settings.data.playerName || '').trim();
const Stats = {
  get() { return store.get('tkm_stats', {}, isObj) },
  detect(Q) {
    if (!Q) return [];
    const found = new Set();
    if (Q.g && GL.includes(Q.g)) found.add(Q.g);
    if (Array.isArray(Q.pairs)) Q.pairs.forEach(g => GL.includes(g) && found.add(g));
    const txt = `${Q.q || ''} ${Q.e || ''} ${Q.hint || ''} ${(Q.opts && Q.a != null && Q.opts[Q.a]) || ''}`.toUpperCase();
    for (const g of ['XNOR', 'NAND', 'XOR', 'NOR', 'AND', 'NOT', 'OR']) {
      if (new RegExp(`\\b${g}\\b`).test(txt)) found.add(g);
    }
    return [...found].slice(0, 2);
  },
  record(Q, ok) {
    const gs = this.detect(Q); if (!gs.length) return;
    const d = this.get();
    gs.forEach(g => {
      const c = isObj(d[g]) ? d[g] : { ok: 0, bad: 0 };
      c.ok = nat(c.ok) ? c.ok : 0; c.bad = nat(c.bad) ? c.bad : 0;
      if (ok) c.ok++; else c.bad++;
      d[g] = c;
    });
    store.set('tkm_stats', d);
  },
  weak(limit = 3) {
    const d = this.get();
    return GL.map(g => {
      const c = d[g]; if (!isObj(c)) return null;
      const ok = nat(c.ok) ? c.ok : 0, bad = nat(c.bad) ? c.bad : 0, tot = ok + bad;
      if (!tot || !bad) return null;
      return { g, ok, bad, tot, acc: Math.round((ok / tot) * 100) };
    }).filter(Boolean).sort((a, b) => a.acc - b.acc || b.bad - a.bad).slice(0, limit);
  },
  total() {
    const d = this.get();
    return GL.reduce((s, g) => s + (isObj(d[g]) ? (nat(d[g].ok) ? d[g].ok : 0) + (nat(d[g].bad) ? d[g].bad : 0) : 0), 0);
  }
};
const roundRect = (ctx, x, y, w, h, r) => {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
};
async function downloadResultCard({ filename = 'DDLC-Logic-Club-Hasil.png', title = 'HASIL BELAJAR', scoreText = '0 / 100', grade = '', stats = [], charKey = 'monika' }) {
  const cs = getComputedStyle(document.documentElement);
  const v = (k, f) => cs.getPropertyValue(k).trim() || f;
  const ink = v('--ink', '#163a21'), pink = v('--pink', '#8cd465'), soft = v('--soft', '#e3f5d8');
  const g1 = v('--g1', '#d8f2c6'), g2 = v('--g2', '#b4e497'), g3 = v('--g3', '#c4f0df');
  const c = document.createElement('canvas'); c.width = 960; c.height = 540;
  const ctx = c.getContext('2d');
  // Latar gradien + pola polka-dot
  const bg = ctx.createLinearGradient(0, 0, 960, 540);
  bg.addColorStop(0, g1); bg.addColorStop(.5, g2); bg.addColorStop(1, g3);
  ctx.fillStyle = bg; ctx.fillRect(0, 0, 960, 540);
  ctx.fillStyle = 'rgba(255,255,255,0.45)';
  for (let y = 21; y < 540; y += 42) for (let x = 21; x < 960; x += 42) { ctx.beginPath(); ctx.arc(x, y, 4, 0, Math.PI * 2); ctx.fill() }
  // Kartu utama dengan bayangan keras
  ctx.fillStyle = ink; roundRect(ctx, 56, 48, 860, 452, 28); ctx.fill();
  ctx.fillStyle = '#ffffff'; roundRect(ctx, 48, 40, 860, 452, 28); ctx.fill();
  ctx.lineWidth = 6; ctx.strokeStyle = ink; ctx.stroke();
  // Header pita
  ctx.fillStyle = soft; ctx.save(); roundRect(ctx, 51, 43, 854, 92, 24); ctx.clip(); ctx.fillRect(51, 43, 854, 92); ctx.restore();
  ctx.beginPath(); ctx.moveTo(51, 135); ctx.lineTo(905, 135); ctx.lineWidth = 4; ctx.strokeStyle = ink; ctx.stroke();
  // Eyebrow + judul
  ctx.fillStyle = ink; roundRect(ctx, 84, 62, 340, 28, 14); ctx.fill();
  ctx.fillStyle = '#ffffff'; ctx.font = '800 13px Nunito, "Segoe UI", sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText('TKM · DOKI DOKI LOGIC CLUB', 102, 76);
  ctx.fillStyle = ink; ctx.font = '900 32px Anton, Impact, "Arial Black", sans-serif';
  ctx.fillText(title, 84, 114);
  // Avatar karakter
  const avImg = await loadImg(`assets/img/credit/${charKey}.png`).catch(() => null);
  ctx.save(); ctx.beginPath(); ctx.arc(810, 224, 68, 0, Math.PI * 2); ctx.fillStyle = soft; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = ink; ctx.stroke();
  if (avImg) { ctx.beginPath(); ctx.arc(810, 224, 65, 0, Math.PI * 2); ctx.clip(); ctx.drawImage(avImg, 745, 159, 130, 130) }
  ctx.restore();
  // Nama peserta
  const nm = playerName() ? `Peserta: ${playerName()}` : 'Anggota Doki Doki Logic Club';
  ctx.fillStyle = ink; ctx.font = '800 22px Nunito, "Segoe UI", sans-serif';
  ctx.fillText(nm, 84, 184);
  // Skor besar
  ctx.fillStyle = ink; ctx.font = '900 78px Anton, Impact, "Arial Black", sans-serif';
  ctx.fillText(scoreText, 84, 268);
  // Pill kategori nilai
  if (grade) {
    ctx.font = '800 22px Nunito, "Segoe UI", sans-serif';
    const gw = Math.max(180, ctx.measureText(grade).width + 44);
    ctx.fillStyle = pink; roundRect(ctx, 84, 326, gw, 44, 22); ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = ink; ctx.stroke();
    ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center';
    ctx.fillText(grade, 84 + gw / 2, 349);
    ctx.textAlign = 'left';
  }
  // Chips statistik
  let sx = 84;
  ctx.font = '800 17px Nunito, "Segoe UI", sans-serif';
  stats.slice(0, 4).forEach(st => {
    const sw = ctx.measureText(st).width + 30;
    ctx.fillStyle = soft; roundRect(ctx, sx, 396, sw, 38, 19); ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = ink; ctx.stroke();
    ctx.fillStyle = ink; ctx.fillText(st, sx + 15, 416);
    sx += sw + 12;
  });
  // Tanggal footer
  const dt = new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  ctx.fillStyle = '#555555'; ctx.font = '700 15px Nunito, "Segoe UI", sans-serif';
  ctx.fillText(`Dicetak pada ${dt}`, 84, 462);
  ctx.textAlign = 'right'; ctx.fillText('Doki Doki Logic Club · Media Belajar TKM', 872, 462);
  // Unduh
  const a = document.createElement('a'); a.download = filename; a.href = c.toDataURL('image/png');
  document.body.appendChild(a); a.click(); a.remove();
  return true;
}
function openPlcModal() {
  closeModal();
  const wrap = document.createElement('div');
  wrap.className = 'modal-bg'; wrap.id = 'plcmodal';
  wrap.setAttribute('role', 'dialog'); wrap.setAttribute('aria-modal', 'true'); wrap.setAttribute('aria-label', 'Padanan Ladder Diagram PLC');
  const MODS = {
    AND: { label: 'AND (Seri)', sw: ['A', 'B'], desc: 'Kontak NO A dan NO B dipasang <b>seri</b>: arus hanya sampai ke koil (Y) jika A = 1 DAN B = 1.' },
    OR: { label: 'OR (Paralel)', sw: ['A', 'B'], desc: 'Kontak NO A dan NO B dipasang <b>paralel</b>: arus sampai ke koil (Y) jika A = 1 ATAU B = 1.' },
    NOT: { label: 'NOT (Kontak NC)', sw: ['A'], desc: 'Kontak <b>NC</b> (Normally Closed) tertutup saat A = 0 sehingga koil (Y) menyala, dan terbuka saat A = 1.' },
    PRESS: { label: 'Interlock Press (TKM)', sw: ['KIRI', 'KANAN', 'E-STOP'], desc: 'Aplikasi mesin press: <b>KIRI</b> (NO) · <b>KANAN</b> (NO) · <b>/E-STOP</b> (NC). Motor hanya ON jika kedua tombol ditekan dan E-STOP tidak aktif.' }
  };
  let cur = 'AND'; const st = [0, 0, 0];
  const wcL = on => on ? '#18b04a' : 'var(--ink)';
  const drawContact = (x, y, label, nc, closed, active) => {
    const col = wcL(active);
    return `<g stroke="${col}" stroke-width="4" stroke-linecap="round" fill="none">
      <line x1="${x}" y1="${y}" x2="${x + 18}" y2="${y}"/>
      <line x1="${x + 18}" y1="${y - 16}" x2="${x + 18}" y2="${y + 16}"/>
      <line x1="${x + 42}" y1="${y - 16}" x2="${x + 42}" y2="${y + 16}"/>
      ${nc ? `<line x1="${x + 14}" y1="${y + 14}" x2="${x + 46}" y2="${y - 14}" stroke-width="3.5"/>` : ''}
      ${closed ? `<line x1="${x + 18}" y1="${y}" x2="${x + 42}" y2="${y}" stroke="${col}" stroke-width="3" stroke-dasharray="4 3"/>` : ''}
      <line x1="${x + 42}" y1="${y}" x2="${x + 60}" y2="${y}"/>
    </g><text x="${x + 30}" y="${y - 24}" text-anchor="middle" font-size="13" font-weight="800" fill="${closed ? '#18b04a' : 'var(--ink)'}">${nc ? '/' : ''}${label}</text>`;
  };
  const drawCoil = (x, y, label, on) => `<g stroke="${on ? '#18b04a' : 'var(--ink)'}" stroke-width="4" fill="none">
    <path d="M${x + 10} ${y - 18}A22 22 0 0 0 ${x + 10} ${y + 18}"/>
    <path d="M${x + 46} ${y - 18}A22 22 0 0 1 ${x + 46} ${y + 18}"/>
  </g><circle cx="${x + 28}" cy="${y}" r="14" fill="${on ? '#6fdc8c' : '#e6dcf5'}" stroke="none"/><text x="${x + 28}" y="${y + 4.5}" text-anchor="middle" font-size="12" font-weight="800" fill="var(--ink)">${on ? 'ON' : 'OFF'}</text><text x="${x + 28}" y="${y - 25}" text-anchor="middle" font-size="13" font-weight="800" fill="${on ? '#18b04a' : 'var(--ink)'}">(${label})</text>`;
  const svgOf = () => {
    const [a, b, e] = st; let body = '', out = false, outLab = 'Y';
    if (cur === 'AND') {
      out = !!(a && b);
      body = `<line x1="40" y1="75" x2="120" y2="75" stroke="#18b04a" stroke-width="5"/>`
        + drawContact(120, 75, 'A', false, !!a, true)
        + `<line x1="180" y1="75" x2="260" y2="75" stroke="${wcL(!!a)}" stroke-width="5"/>`
        + drawContact(260, 75, 'B', false, !!b, !!a)
        + `<line x1="320" y1="75" x2="432" y2="75" stroke="${wcL(out)}" stroke-width="5"/>`
        + `<line x1="488" y1="75" x2="520" y2="75" stroke="${wcL(out)}" stroke-width="5"/>`;
    } else if (cur === 'OR') {
      out = !!(a || b);
      body = `<line x1="40" y1="75" x2="120" y2="75" stroke="#18b04a" stroke-width="5"/>`
        + `<path d="M120 45V105" stroke="#18b04a" stroke-width="5" fill="none"/>`
        + `<line x1="120" y1="45" x2="170" y2="45" stroke="#18b04a" stroke-width="5"/>`
        + `<line x1="120" y1="105" x2="170" y2="105" stroke="#18b04a" stroke-width="5"/>`
        + drawContact(170, 45, 'A', false, !!a, true)
        + drawContact(170, 105, 'B', false, !!b, true)
        + `<line x1="230" y1="45" x2="310" y2="45" stroke="${wcL(!!a)}" stroke-width="5"/>`
        + `<line x1="230" y1="105" x2="310" y2="105" stroke="${wcL(!!b)}" stroke-width="5"/>`
        + `<path d="M310 45V105" stroke="${wcL(out)}" stroke-width="5" fill="none"/>`
        + `<line x1="310" y1="75" x2="432" y2="75" stroke="${wcL(out)}" stroke-width="5"/>`
        + `<line x1="488" y1="75" x2="520" y2="75" stroke="${wcL(out)}" stroke-width="5"/>`;
    } else if (cur === 'NOT') {
      out = !a;
      body = `<line x1="40" y1="75" x2="190" y2="75" stroke="#18b04a" stroke-width="5"/>`
        + drawContact(190, 75, 'A', true, !a, true)
        + `<line x1="250" y1="75" x2="432" y2="75" stroke="${wcL(out)}" stroke-width="5"/>`
        + `<line x1="488" y1="75" x2="520" y2="75" stroke="${wcL(out)}" stroke-width="5"/>`;
    } else {
      outLab = 'MOTOR'; const p1 = !!a, p2 = !!(a && b); out = !!(p2 && !e);
      body = `<line x1="40" y1="75" x2="88" y2="75" stroke="#18b04a" stroke-width="5"/>`
        + drawContact(88, 75, 'KIRI', false, !!a, true)
        + `<line x1="148" y1="75" x2="196" y2="75" stroke="${wcL(p1)}" stroke-width="5"/>`
        + drawContact(196, 75, 'KANAN', false, !!b, p1)
        + `<line x1="256" y1="75" x2="304" y2="75" stroke="${wcL(p2)}" stroke-width="5"/>`
        + drawContact(304, 75, 'E-STOP', true, !e, p2)
        + `<line x1="364" y1="75" x2="432" y2="75" stroke="${wcL(out)}" stroke-width="5"/>`
        + `<line x1="488" y1="75" x2="520" y2="75" stroke="${wcL(out)}" stroke-width="5"/>`;
    }
    return `<svg class="plcsvg" viewBox="0 0 560 150" role="img" aria-label="Ladder Diagram ${cur}">
      <line x1="40" y1="16" x2="40" y2="134" stroke="var(--ink)" stroke-width="6" stroke-linecap="round"/>
      <line x1="520" y1="16" x2="520" y2="134" stroke="var(--ink)" stroke-width="6" stroke-linecap="round"/>
      <text x="40" y="12" text-anchor="middle" font-size="11" font-weight="800" fill="var(--ink)">L+</text>
      <text x="520" y="12" text-anchor="middle" font-size="11" font-weight="800" fill="var(--ink)">L−</text>
      ${body}${drawCoil(432, 75, outLab, out)}
    </svg>`;
  };
  const draw = () => {
    const m = MODS[cur];
    wrap.innerHTML = `<div class="modal-card wide"><div class="modal-h"><b>LADDER DIAGRAM PLC</b><button type="button" class="btn sm" id="plcx">✕ TUTUP</button></div>
      <div class="plctabs">${Object.keys(MODS).map(k => `<button type="button" class="btn sm${k === cur ? ' on' : ''}" data-m="${k}">${MODS[k].label}</button>`).join('')}</div>
      <div class="plcbody">
        <div class="plccard">${svgOf()}</div>
        <div class="plcsw">${m.sw.map((s, idx) => `<button type="button" class="btn sm${st[idx] ? ' on' : ''}" data-s="${idx}" aria-pressed="${!!st[idx]}">${s}: ${st[idx] ? '1 (AKTIF)' : '0 (MATI)'}</button>`).join('')}</div>
        <div class="plcdesc">${m.desc}</div>
      </div></div>`;
    $('#plcx', wrap).onclick = () => { Snd.sfx('cancelMenu'); wrap.remove() };
    $$('.plctabs .btn', wrap).forEach(b => b.onclick = () => { cur = b.dataset.m; Snd.sfx('select'); draw() });
    $$('.plcsw .btn', wrap).forEach(b => b.onclick = () => { const idx = +b.dataset.s; st[idx] ^= 1; Snd.sfx(st[idx] ? 'metronomeBar' : 'metronomeBeat'); draw() });
  };
  wrap.onclick = e => { if (e.target === wrap) { Snd.sfx('cancelMenu'); wrap.remove() } };
  stage.appendChild(wrap); draw();
}

/* TANTANGAN HARIAN: satu soal per hari dari tanggal perangkat. tkm_daily = { h: { nomorHari: 1 benar | 0 salah }, best }.
   Hari beruntun dihitung dari riwayat: hari yang dijawab (benar atau salah) berturut-turut sampai hari ini, atau sampai kemarin bila hari ini belum dijawab. */
const Daily = {
  day: () => { const d = new Date(); return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5) },   // tanggal lokal perangkat sebagai nomor hari
  data: () => { const v = store.get('tkm_daily', null); return v && v.h && typeof v.h === 'object' ? { h: v.h, best: +v.best || 0 } : { h: {}, best: 0 } },
  streak: (h, t) => { let n = 0, d = h[t] != null ? t : t - 1; while (h[d] != null) { n++; d-- } return n },   // riwayat bertanggal setelah hari ini (jam dimundurkan) diabaikan
  save: (h, t, ok) => {
    const d = Daily.data(); d.h[t] = ok ? 1 : 0;
    Object.keys(d.h).forEach(k => { if (+k > Daily.day() || +k < t - 90) delete d.h[k] });   // buang tanggal masa depan (jam dimundurkan) dan riwayat lama
    d.best = Math.max(d.best, Daily.streak(d.h, t)); store.set('tkm_daily', d); return d;
  },
  week: (h, t) => Array.from({ length: 7 }, (_, k) => { const d = t - 6 + k; return d === t && h[d] == null ? 'now' : h[d] === 1 ? 'ok' : h[d] === 0 ? 'bad' : 'miss' })
};
const evBest = () => store.get('tkm_eval_best', null, nat), chBest = () => store.get('tkm_chain_best', null, v => isObj(v) && nat(v.n) && nat(v.lv));   // v64: skor terbaik Evaluasi dan Berantai; simpanan yang bentuknya salah dibaca sebagai belum dicoba
const DQ_SLOTS = [0, 'E', 11, 4, 5, 'E', 1, 13, 12, 'E', 6, 14, 3, 15];   // siklus 14 hari: 11 jenis soal pilihan ganda dari QGEN (tiap jenis tidak muncul lagi dalam 14 hari) + 3 hari soal Evaluasi
const dailyQ = day => {   // soal hari ini dibuat dari benih nomor hari: soal dan urutan pilihan sama seharian, beda tiap hari
  const mod = (a, n) => ((a % n) + n) % n, m = mod(day, DQ_SLOTS.length), slot = DQ_SLOTS[m]; let x = day * 2654435761 >>> 0;
  const rnd = () => { x = x + 0x6D2B79F5 >>> 0; let t = Math.imul(x ^ x >>> 15, 1 | x); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 };
  if (slot === 'E') {
    const c = EVAL[mod(Math.floor(day / DQ_SLOTS.length) * 3 + DQ_SLOTS.slice(0, m).filter(v => v === 'E').length, EVAL.length)];
    const idx = c.o.map((_, i) => i); for (let i = idx.length - 1; i > 0; i--) { const j = rnd() * (i + 1) | 0; [idx[i], idx[j]] = [idx[j], idx[i]] }
    return { kind: 'mc', q: c.q, vis: c.vis, opts: idx.map(i => c.o[i]), a: idx.indexOf(c.a), e: c.e };
  }
  const r = Math.random; Math.random = rnd;   // QGEN, pick, rnd, dan shuffle memakai Math.random: dipinjamkan sebentar supaya hasilnya ditentukan benih
  try { const Q = QGEN[slot](); return { ...Q, e: Q.e || Q.hint } } finally { Math.random = r }
};
const dayDots = w => `<span class="dqd" role="img" aria-label="7 hari terakhir: ${w.filter(x => x === 'ok' || x === 'bad').length} dijawab">${w.map(x => `<i class="${x}"></i>`).join('')}</span>`;

/* pindah layar (fade + ganti musik) */
let pend = null, curId = null;
async function go(id) {
  if (busy) { if (id !== curId) pend = id; return }   // klik saat transisi: yang terakhir diantre, bukan dibuang
  busy = true; pend = null; closeModal(); activeQuiz = false; if (!/^k_/.test(id)) Story.replay = false;   // ulang kasus dari Peta hanya berlaku di layar kasus
  const f = $('#fade'), soft = Story.on && id !== 'menu' && id !== 'settings' && id !== 'peta' && id !== 'ach'; clearTimeout(f._st); f.classList.toggle('soft', soft); f.classList.add('on'); await wait(soft ? 400 : 240);   // v55: di Mode Cerita layar memudar lembut (tanpa iris), bukan menyapu
  let ok = false;
  try {   // v64: galat saat membangun layar dulu membuat busy dan #fade menggantung selamanya (layar hitam, klik hanya diantre)
  if (id !== 'menu' && id !== 'settings' && id !== 'peta' && id !== 'ach') await Promise.all([warm, !Story.on && M[id] && loadChar(M[id].key)]);   // hanya sprite karakter layar ini yang ditunggu
  if (scene) { scene.cleanup(); scene = null }
  $$('.screen').forEach(s => s.classList.remove('on'));
  if (id === 'menu') { Story.on = false; buildMenu(); Snd.music('freakyMenu') }
  else if (id === 'settings') { buildSettings(); scrollHint('#settings') }   // musik menu tetap berjalan
  else if (id === 'peta') { buildPeta(); scrollHint('#peta') }
  else if (id === 'ach') { buildAch(); scrollHint('#ach') }
  else { markSeen(id); if (id !== 'simpick' && id !== 'tutor' && id !== 'harian') { Journey.prev = Journey.last; Journey.last = id === 'simplus' ? 'simulasi' : id } const run = () => { SC[id](); Snd.music(Story.on && SM[id] || (M[id] ? M[id].music : /^sim(pick|plus)$/.test(id) ? M.simulasi.music : 'Lunchbox')) }; await Story.chap(id, run, f) }
  curId = id; await wait(soft ? 160 : 40); ok = true
  } catch (e) { console.error(e); if (scene) { try { scene.cleanup() } catch { } scene = null } }
  finally { f.classList.remove('on'); if (soft) f._st = setTimeout(() => f.classList.remove('soft'), 700); busy = false }
  if (!ok) return id === 'menu' ? go('settings') : id === 'settings' ? undefined : go('menu');   // layar gagal: kembali ke menu; menu gagal: Pengaturan (punya Hapus progres dan tidak bergantung pada data kemajuan)
  Ach.hold = false; Ach.check();   // layar baru sudah tampil: kartu achievement yang ditahan boleh keluar, dan data lama diperiksa
  if (pend && pend !== id) go(pend)
}

const ICO = {   // ikon tombol menu (garis, sama gaya dengan ikon suara)
  gear: '<svg viewBox="0 0 24 24"><path d="M10.6 4.5L11.1 1.9H12.9L13.4 4.5L16.3 5.7L18.5 4.3L19.7 5.5L18.3 7.7L19.5 10.6L22.1 11.1V12.9L19.5 13.4L18.3 16.3L19.7 18.5L18.5 19.7L16.3 18.3L13.4 19.5L12.9 22.1H11.1L10.6 19.5L7.7 18.3L5.5 19.7L4.3 18.5L5.7 16.3L4.5 13.4L1.9 12.9V11.1L4.5 10.6L5.7 7.7L4.3 5.5L5.5 4.3L7.7 5.7Z"/><circle cx="12" cy="12" r="3"/></svg>',   // roda gigi 8 gigi
  map: '<svg viewBox="0 0 24 24"><path d="M3.5 6.5l5.5-2 6 2 5.5-2v13l-5.5 2-6-2-5.5 2z"/><path d="M9 4.5v13M15 6.5v13"/></svg>',
  cup: '<svg viewBox="0 0 24 24"><path d="M7.5 3.5h9v6a4.5 4.5 0 01-9 0z"/><path d="M7.5 5.5h-3V7a3.5 3.5 0 003.5 3.5M16.5 5.5h3V7a3.5 3.5 0 01-3.5 3.5"/><path d="M12 14v4M8.5 20.5h7"/></svg>'   // piala
};

/* menu utama */
function buildMenu() {
  const el = $('#menu');
  const sp = Story.prog(), cur = sp.step > 0 ? sp.step : sp.done ? STEPS.length : 0, nowI = CHAPI.find(x => x >= cur);
  const steps = ['Materi', 'Simulasi', 'Latihan', 'Evaluasi'].map((n, k) => { const x = CHAPI[k], c = x < cur ? 'done' : x === nowI ? 'cur' : ''; return `<span class="st ${c}"><i>${c === 'done' ? '✓' : k + 1}</i><em>${n}</em></span>` }).join('<span class="ln"></span>');
  const dd = Daily.data(), dday = Daily.day(), dOk = dd.h[dday] != null, dstr = Daily.streak(dd.h, dday);
  const TAG = { materi: `${MATERI.length} halaman`, simulasi: '2 mode', latihan: '3 mode', evaluasi: `${EVAL_N} soal` };
  el.innerHTML = `<div class="mbg"></div><div class="mtitle"><h1>DOKI DOKI <br>LOGIC CLUB</h1></div>
  <div class="mlist"><div class="mstory${sp.step > 0 ? ' cont' : ''}"><button class="mbtn" data-i="s" data-k="story"><b>CERITA</b><span class="sub">${Story.menuSub()}</span><span class="steps">${steps}</span><span class="pbtn">${sp.step > 0 ? 'LANJUTKAN' : sp.done ? 'MAIN LAGI' : 'MULAI CERITA'}</span></button>${sp.step > 0 ? '<button class="btn sm mre" id="sre">ULANG</button>' : ''}</div><div class="mgrid">${MODES.map((m, i) => `<button class="mbtn" data-i="${i}" data-k="${m.key}"><img class="av" src="assets/img/credit/${m.key}.png" alt="" width="72" height="72"><b>${m.label}</b><span class="sub">${TAG[m.id]}</span></button>`).join('')}</div></div>
  <div class="mchar"></div>
  <div class="mtools setbtn"><button class="btn hbtn${dOk ? ' ok' : ''}" id="hrb" aria-label="Tantangan harian, ${dstr} hari beruntun, hari ini ${dOk ? 'sudah' : 'belum'} dikerjakan"><b>HARIAN</b><span class="hdots" aria-hidden="true">${Daily.week(dd.h, dday).map(x => `<i class="${x}"></i>`).join('')}</span></button><button class="btn ibtn" id="setb" title="Pengaturan" aria-label="Pengaturan">${ICO.gear}</button><button class="btn ibtn" id="petab" title="Peta kemajuan" aria-label="Peta kemajuan">${ICO.map}</button><button class="btn ibtn" id="achb" title="Achievement" aria-label="Achievement">${ICO.cup}</button></div><div class="mkeys"><kbd>↑↓←→</kbd> pilih menu <kbd>Enter</kbd> buka <kbd>M</kbd> suara <button type="button" class="mkeys-btn" id="mkeysbtn" title="Lihat semua pintasan keyboard" aria-label="Lihat daftar pintasan keyboard">?</button></div>`;
  $('.mchar', el).appendChild(together.canvas); together.start(); together.play('t', { loop: true });
  $('#setb').onclick = () => { Snd.sfx('select'); go('settings') }; $('#petab').onclick = () => { Snd.sfx('select'); go('peta') }; $('#achb').onclick = () => { Snd.sfx('select'); go('ach') }; $('#hrb').onclick = () => { Snd.sfx('select'); Story.on = false; go('harian') };
  $('#mkeysbtn', el).onclick = () => { Snd.sfx('select'); openKeysModal() };
  const btns = $$('.mbtn', el); let sel = -1;
  const set = (i, snd = true) => { if (i === sel) return; sel = i; btns.forEach((b, k) => b.classList.toggle('sel', k === i)); if (snd) Snd.sfx('scrollMenu') }; // snd=false untuk mouse (suara hover ditangani global)
  btns.forEach((b, i) => { b.onmouseenter = e => { set(i, false); spark(e, 5) }; b.onclick = e => { spark(e, 14); Snd.sfx('select'); if (b.dataset.i === 's') Story.start(false); else { Story.on = false; const mid = MODES[+b.dataset.i].id; go(mid === 'simulasi' ? 'simpick' : mid) } } });
  const re = $('#sre', el); if (re) re.onclick = e => { e.stopPropagation(); Snd.sfx('select'); Story.start(true) };
  document.onkeydown = e => {
    if (!el.classList.contains('on')) return;
    if ($('.modal-bg', stage)) { if (e.key === 'Escape') { e.preventDefault(); Snd.sfx('cancelMenu'); closeModal() } return }
    if (e.key === 'ArrowDown') { e.preventDefault(); set(sel < 0 ? 0 : sel === 0 ? 1 : sel === 1 ? 3 : sel === 2 ? 4 : 0) }
    else if (e.key === 'ArrowUp') { e.preventDefault(); set(sel < 0 ? 0 : sel === 0 ? 3 : sel === 1 ? 0 : sel === 2 ? 0 : sel - 2) }
    else if (e.key === 'ArrowRight') { e.preventDefault(); set(sel <= 0 ? 1 : sel === 1 ? 2 : sel === 3 ? 4 : sel - 1) }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); set(sel <= 0 ? 1 : sel === 2 ? 1 : sel === 4 ? 3 : sel + 1) }
    else if ((e.key === 'Enter' || e.key === ' ') && sel >= 0) {
      const ae = document.activeElement;
      if (ae && ae.tagName === 'BUTTON' && ae !== btns[sel]) return;
      e.preventDefault(); btns[sel].click();
    }
  };
  scene = { cleanup() { together.stop(); together.canvas.remove(); document.onkeydown = null } };
  el.classList.add('on');
}

/* PETA KEMAJUAN: ringkasan dari data yang sudah tersimpan di browser (tkm_seen, tkm_ch, skor terbaik) */
const markSeen = id => { const k = id === 'simpick' ? '' : id; if (!['materi', 'simulasi', 'simplus', 'latihan', 'evaluasi'].includes(k)) return; const v = store.get('tkm_seen', {}); if (!v[k]) { v[k] = 1; store.set('tkm_seen', v) } };
/* bayangan di tepi bawah kartu yang bisa digulir, hilang setelah isi paling bawah terlihat */
function fadeHint(c) {   // kelas .scr = masih ada isi di bawah (dipakai untuk fade); dihitung ulang saat gulir dan saat <details> dibuka atau ditutup
  const u = () => c.classList.toggle('scr', c.scrollTop + c.clientHeight < c.scrollHeight - 4);
  c.addEventListener('scroll', u); c.addEventListener('toggle', u, true); [60, 500].forEach(t => setTimeout(u, t)); u();
}
function scrollHint(sel) {
  const c = $('.setcard', $(sel)); if (!c) return;
  fadeHint(c);
}
function buildPeta() {
  const el = $('#peta'), seen = store.get('tkm_seen', {}), sp = Story.prog(), done = new Set(store.get('tkm_ch', [])), nCh = CH.filter(c => done.has(c.id)).length, nS = sp.done ? STEPS.length : sp.step,
    bs = store.get('tkm_latihan_best', 0), bw = store.get('tkm_latihan_best_w', 0), bc = chBest(), ev = evBest(),
    st = (a, b) => `<span class="pst ${a ? 'on' : ''}">${a ? '✓ ' : ''}${b}</span>`, lat = (n, v) => `<span class="pst ${v ? 'on' : ''}">${n}: ${v ? v + ' / ' + N8 : 'belum dicoba'}</span>`, N8 = 8,
    dd = Daily.data(), dday = Daily.day(), dstr = Daily.streak(dd.h, dday), kOpen = sp.done || sp.step >= STEPS.indexOf('k_alarm'), kDone = sp.done ? 3 : sp.kasus || 0,
    weak = Stats.weak(3), totSt = Stats.total(),
    weakBody = !totSt
      ? '<span class="pst">Kerjakan Latihan atau Evaluasi untuk melacak gerbang yang perlu diulang.</span>'
      : !weak.length
        ? `<span class="pst on">✓ Belum ada catatan salah dari ${totSt} soal gerbang!</span>`
        : `<span class="pweaks">${weak.map(w => `<span class="pweak">${w.g} · ${w.acc}% (${w.bad}× salah)</span>`).join('')}</span><span class="pkb"><button class="btn sm" id="pwsim">Ulangi di Simulasi</button></span>`,
    row = (go, name, body) => `<button class="prow" data-go="${go}"><b class="prn">${name}</b><span class="pb">${body}</span><span class="pg">BUKA</span></button>`;
  el.innerHTML = `<div class="mbg"></div><div class="top"><button class="btn sm" id="pback">◀ MENU</button><b id="ptitle">PETA KEMAJUAN</b></div>
  <div class="setcard pcard">
    ${row('story', 'CERITA', `<span>${nS ? (sp.done ? 'Selesai' : `Langkah ${nS} dari ${STEPS.length}`) : 'Belum dimulai'}</span><span class="pseg" aria-hidden="true">${STEPS.map((_, k) => `<i class="${k < nS ? 'on' : ''}"></i>`).join('')}</span>`)}
    ${row('materi', 'MATERI', st(seen.materi, seen.materi ? 'Sudah dibuka' : 'Belum dibuka'))}
    ${row('simpick', 'SIMULASI', `<span>${st(seen.simulasi, 'Dasar ' + (seen.simulasi ? 'dicoba' : 'belum dicoba'))}${st(seen.simplus, 'Simulasi+ ' + nCh + ' / ' + CH.length)}</span><span class="pgrid" role="img" aria-label="${nCh} dari ${CH.length} tantangan Simulasi+ selesai">${CH.map((c, k) => `<i class="pc${done.has(c.id) ? ' on' : ''}" title="${c.t}"></i>`).join('')}</span>`)}
    ${row('latihan', 'LATIHAN', `<span>${lat('Santai', bs)}${lat('Waktu', bw)}<span class="pst ${bc ? 'on' : ''}">Berantai: ${bc ? bc.n + ' benar · Level ' + bc.lv : 'belum dicoba'}</span></span>`)}
    <div class="prow pkz"><b class="prn">KASUS NYATA</b><span class="pb"><span>${st(kDone >= 3, kOpen ? `${kDone} / 3 selesai` : 'Terbuka setelah Cerita sampai Kasus Nyata')}</span><span class="pkb">${Object.keys(KASUS).map(id => `<button class="btn sm" data-k="${id}"${kOpen ? '' : ' disabled'}>${KASUS[id].no <= kDone ? '✓ ' : ''}${KASUS[id].no}. ${{ k_alarm: 'Alarm', k_tangga: 'Lampu tangga', k_brankas: 'Brankas' }[id]}</button>`).join('')}</span></span></div>
    ${row('harian', 'HARIAN', `<span>${st(dd.h[dday] != null, dd.h[dday] != null ? 'Hari ini selesai' : 'Hari ini belum')}<span class="pst ${dstr ? 'on' : ''}">${dstr} hari beruntun${dd.best > dstr ? ' · terbaik ' + dd.best : ''}</span></span>${dayDots(Daily.week(dd.h, dday))}`)}
    <div class="prow pan"><b class="prn">ANALISIS BELAJAR</b><span class="pb">${weakBody}</span></div>
    ${row('evaluasi', 'EVALUASI', ev == null ? st(0, 'Belum dicoba') : st(1, `Terbaik ${ev * 10} · ${GRADES.find(g => ev >= g.min).t}`))}
  </div>`;
  $('#pback').onclick = () => { Snd.sfx('select'); go('menu') };
  const pws = $('#pwsim', el); if (pws) pws.onclick = () => { Snd.sfx('select'); Story.on = false; go('simulasi') };
  $$('.pkb .btn[data-k]', el).forEach(b => b.onclick = () => { Snd.sfx('select'); Story.on = true; Story.replay = true; go(b.dataset.k) });   // ulang kasus tanpa mengulang Cerita; tombol akhir kembali ke Peta
  $$('.prow[data-go]', el).forEach(b => b.onclick = () => { Snd.sfx('select'); const g = b.dataset.go; if (g === 'story') Story.start(false); else { Story.on = false; go(g) } });
  document.onkeydown = e => { if (el.classList.contains('on') && e.key === 'Escape') $('#pback').click() };
  scene = { cleanup() { document.onkeydown = null; el.innerHTML = '' } };
  el.classList.add('on');
}

/* ACHIEVEMENT (v63): tkm_ach = { u: { id: waktu terbuka (ms, 0 = dari progres sebelum v63) }, n: { pencatat: [nilai unik] }, v: 1 }.
   Tiap achievement punya p(c) = [capaian, target] dan terbuka saat capaian >= target. Sebagian dihitung dari data yang sudah tersimpan (c.sp, c.ch, c.bs, c.bw, c.bc, c.ev, c.hb),
   sisanya dari pencatat n yang diisi lewat Ach.add(). g = area, k = karakter yang berkomentar, s = komentarnya, b = capaian berupa nilai terbaik, secret = tampil "???" sampai terbuka.
   Id jangan diubah atau dipakai ulang (tersimpan di tkm_ach). Harian berhenti di 60 hari karena riwayat Harian hanya 90 hari, jadi 100 hari tidak mungkin tercapai. */
const AG = { cerita: 'CERITA', materi: 'MATERI', simulasi: 'SIMULASI', latihan: 'LATIHAN', evaluasi: 'EVALUASI', harian: 'HARIAN', rahasia: 'RAHASIA' };
const AB = x => [x ? 1 : 0, 1], AH = (c, k, v) => !!c.d.n[k]?.includes(v);
const ACH = [
  { id: 'klub', g: 'cerita', k: 'monika', t: 'Masuk klub', d: 'Mulai Cerita.', s: 'Selamat datang di klub. Aku sudah menyiapkan satu kursi untukmu.', p: c => AB(c.sp.step > 0 || c.sp.done) },
  { id: 'kasus', g: 'cerita', k: 'monika', t: 'Tiga kasus', d: 'Selesaikan ketiga Kasus Nyata: alarm, lampu tangga, dan brankas.', s: 'Alarm, lampu tangga, brankas. Ketiga masalah nyata sudah kamu pecahkan.', p: c => [c.sp.done ? 3 : c.sp.kasus || 0, 3] },
  { id: 'tamat', g: 'cerita', k: 'monika', t: 'Tamat', d: 'Selesaikan Cerita sampai akhir.', s: 'Ceritanya selesai. Datang kapan saja.', p: c => AB(c.sp.done) },
  { id: 'mp', g: 'materi', k: 'sayori', t: 'Semua halaman', d: `Buka seluruh ${MATERI.length} halaman Materi.`, s: 'Semua halaman sudah kamu buka! Kalau ada yang lupa, balik lagi aja ya.', p: c => [c.n('mp'), MATERI.length] },
  { id: 'fc', g: 'materi', k: 'sayori', t: 'Semua kartu', d: `Balik seluruh ${FLASH.length} Flash Card.`, s: 'Semua kartunya sudah kamu balik! Aku sendiri belum tentu ingat, hehe.', p: c => [c.n('fc'), FLASH.length] },
  { id: 'gt', g: 'simulasi', k: 'yuri', t: 'Tujuh gerbang', d: 'Coba semua kombinasi input di ketujuh gerbang Simulasi Dasar.', s: 'Tujuh tabel kebenaran sudah kamu telusuri. Sisanya gabungan dari itu.', p: c => [c.n('gt'), GL.length] },
  { id: 'rakit', g: 'simulasi', k: 'yuri', t: 'Perakit pertama', d: 'Selesaikan satu tantangan Simulasi+.', s: 'Rangkaian pertamamu lolos semua uji. Berikutnya hanya tambah gerbang.', p: c => [Math.min(CH.filter(x => c.ch.has(x.id)).length, 1), 1] },
  { id: 'lv2', g: 'simulasi', k: 'yuri', t: 'Tamat Level 2', d: 'Selesaikan semua tantangan Level 2 (Dua gerbang).', s: 'Level 2 tuntas. NAND dan NOR sudah kamu rakit dari gerbang dasar.', p: c => { const L = CH.filter(x => x.l === 1); return [L.filter(x => c.ch.has(x.id)).length, L.length] } },
  { id: 'ch24', g: 'simulasi', k: 'yuri', t: 'Semua tantangan', d: 'Selesaikan semua tantangan Simulasi+.', s: 'Semua tantangan selesai. Aku tidak menemukan rangkaian yang tersisa.', p: c => [CH.filter(x => c.ch.has(x.id)).length, CH.length] },
  { id: 'mandiri', g: 'simulasi', k: 'yuri', t: 'Mandiri', d: 'Selesaikan 10 tantangan berbeda tanpa membuka petunjuk (HINT).', s: 'Sepuluh rangkaian tanpa petunjuk.', p: c => [c.n('nh'), 10] },
  { id: 'cara', g: 'latihan', k: 'natsuki', t: 'Tiga cara', d: 'Dapat skor di mode Santai, Waktu, dan Berantai.', s: 'Tiga mode udah kamu coba. Sekarang pilih yang paling bikin keringetan.', p: c => [(c.bs > 0) + (c.bw > 0) + (c.bc > 0), 3] },
  { id: 'rantai10', g: 'latihan', k: 'natsuki', b: 1, t: 'Berantai 10', d: 'Capai skor 10 di mode Berantai.', s: 'Sepuluh soal tanpa putus. Jangan berhenti sekarang, tanggung.', p: c => [c.bc, 10] },
  { id: 'rantai20', g: 'latihan', k: 'natsuki', b: 1, t: 'Berantai 20', d: 'Capai skor 20 di mode Berantai.', s: 'Dua puluh. ...Oke, aku berhenti meremehkanmu. Sedikit.', p: c => [c.bc, 20] },
  { id: 'utuh', g: 'latihan', k: 'natsuki', t: 'Skor penuh', d: 'Jawab benar semua 8 soal di Latihan (mode Santai atau Waktu).', s: 'Delapan dari delapan. Teliti juga kamu.', p: c => AB(Math.max(c.bs, c.bw) >= 8 || AH(c, 'bd', 'utuh')) },
  { id: 'beruntun', g: 'latihan', k: 'natsuki', t: 'Beruntun', d: 'Jawab 5 soal benar berturut-turut dalam satu sesi Latihan.', s: 'Lima benar beruntun. Jangan ge-er, soal berikutnya belum tentu gampang.', p: c => AB(AH(c, 'bd', 'beruntun')) },
  { id: 'kilat', g: 'latihan', k: 'natsuki', t: 'Kilat', d: 'Skor 6 atau lebih dengan rata-rata di bawah 12 detik per soal.', s: 'Di bawah dua belas detik per soal dan skornya tetap bagus. Cepet juga.', p: c => AB(AH(c, 'bd', 'kilat')) },
  { id: 'tepat', g: 'latihan', k: 'natsuki', t: 'Tepat waktu', d: 'Selesaikan Mode Waktu tanpa satu soal pun kehabisan waktu.', s: 'Nggak ada soal yang kehabisan waktu. Nggak ada alasan buatku ngomel.', p: c => AB(AH(c, 'bd', 'tepat')) },
  { id: 'bangkit', g: 'latihan', k: 'natsuki', t: 'Bangkit', d: 'Benar 3 kali berturut-turut setelah sempat salah 2 kali berturut-turut.', s: 'Dua kali salah dan kamu nggak nyerah. Aku suka yang begitu. Cuma bilang.', p: c => AB(AH(c, 'bd', 'bangkit')) },
  { id: 'ev7', g: 'evaluasi', k: 'monika', b: 1, t: 'Nilai Baik', d: 'Jawab benar 7 soal atau lebih di Evaluasi.', s: 'Tujuh benar atau lebih. Dasarmu kuat, tinggal soal ketelitian.', p: c => [c.ev, 7] },
  { id: 'ev9', g: 'evaluasi', k: 'monika', b: 1, t: 'Sangat Baik', d: 'Jawab benar 9 soal atau lebih di Evaluasi.', s: 'Sembilan dari sepuluh. Aku sampai ingin menyimpan lembar jawabanmu.', p: c => [c.ev, 9] },
  { id: 'ev10', g: 'evaluasi', k: 'monika', b: 1, t: 'Sempurna', d: 'Jawab benar semua soal Evaluasi.', s: 'Sepuluh dari sepuluh. Aku tidak menemukan celah di jawabanmu.', p: c => [c.ev, EVAL_N] },
  { id: 'tipis', g: 'evaluasi', k: 'monika', t: 'Lolos tipis', d: 'Selesaikan Evaluasi dengan satu nyawa tersisa.', s: 'Tinggal satu nyawa dan kamu tetap sampai soal terakhir. Aku ikut menahan napas.', p: c => AB(AH(c, 'bd', 'tipis')) },
  { id: 'h3', g: 'harian', k: 'monika', b: 1, t: 'Tiga hari', d: 'Kerjakan Harian 3 hari berturut-turut.', s: 'Tiga hari berturut-turut kamu datang. Aku mulai hafal jam kedatanganmu.', p: c => [c.hb, 3] },
  { id: 'h7', g: 'harian', k: 'monika', b: 1, t: 'Seminggu penuh', d: 'Kerjakan Harian 7 hari berturut-turut.', s: 'Seminggu penuh, satu soal kecil tiap hari.', p: c => [c.hb, 7] },
  { id: 'h30', g: 'harian', k: 'monika', b: 1, t: 'Sebulan penuh', d: 'Kerjakan Harian 30 hari berturut-turut.', s: 'Tiga puluh hari tanpa putus. Orang lain mungkin kaget, aku tidak.', p: c => [c.hb, 30] },
  { id: 'h60', g: 'harian', k: 'monika', b: 1, t: 'Dua bulan', d: 'Kerjakan Harian 60 hari berturut-turut.', s: 'Enam puluh hari. Besok kutunggu lagi.', p: c => [c.hb, 60] },
  { id: 'colek', g: 'rahasia', k: 'natsuki', secret: 1, t: 'Iseng', d: 'Colek karakter berulang kali sampai ia bereaksi.', s: 'Kamu iseng banget, ya. Nyolek-nyolek orang sampai dia ngomel.', p: c => [c.n('pk'), 1] },
  { id: 'colek4', g: 'rahasia', k: 'monika', secret: 1, t: 'Semua kena', d: 'Colek keempat karakter sampai bereaksi.', s: 'Kami berempat sudah kamu colek. Anggap saja itu salam resmi klub ini.', p: c => [c.n('pk'), 4] },
  { id: 'ulang', g: 'rahasia', k: 'sayori', secret: 1, t: 'Putar ulang', d: 'Tamatkan Cerita untuk kedua kalinya.', s: 'Kamu main dari awal lagi! Aku senang, kayak ketemu teman lama. Hehe.', p: c => [c.n('tm'), 2] }
];
const Ach = {
  hold: false, q: [], busy: false,   // hold = soal berwaktu sedang berjalan: kartu ditahan sampai layar hasil atau pindah layar
  data: () => store.get('tkm_ach', null, v => isObj(v) && isObj(v.u) && isObj(v.n) && Object.values(v.u).every(Number.isFinite) && Object.values(v.n).every(Array.isArray)),   // v64: waktu buka berupa angka, catatan berupa larik; selain itu dibuat ulang kosong
  ctx: d => ({ d, n: k => d.n[k]?.length || 0, sp: Story.prog(), ch: new Set(store.get('tkm_ch', [])), bs: store.get('tkm_latihan_best', 0), bw: store.get('tkm_latihan_best_w', 0), bc: chBest()?.n || 0, ev: evBest() ?? 0, hb: Daily.data().best }),
  check() {   // dipanggil tiap pindah layar dan setelah catatan baru. Data pertama kali dibuat: yang sudah terpenuhi dari progres lama dibuka sekaligus (waktu 0) dengan satu kartu ringkasan
    let d = Ach.data(); const first = !d; if (first) d = { u: {}, n: { tm: Story.prog().done ? [0] : [] }, v: 1 };
    const c = Ach.ctx(d), got = ACH.filter(a => { if (d.u[a.id] != null) return false; const [x, y] = a.p(c); return x >= y });
    got.forEach(a => d.u[a.id] = first ? 0 : Date.now());
    if (first || got.length) store.set('tkm_ach', d);
    if (got.length) Ach.q.push(...(first ? [{ old: got.length }] : got));
    Ach.next();
  },
  add(k, ...v) {   // catat nilai unik untuk pencatat k, lalu periksa
    const d = Ach.data() || (Ach.check(), Ach.data()) || { u: {}, n: {}, v: 1 }, a = d.n[k] ||= [];
    v.forEach(x => a.includes(x) || a.push(x)); store.set('tkm_ach', d); Ach.check();
  },
  next() {   // satu kartu per giliran; tiga atau lebih yang menunggu digabung jadi satu kartu
    if (Ach.hold || Ach.busy || !Ach.q.length) return;
    Ach.busy = true;
    setTimeout(() => {   // jeda singkat supaya tidak bertumpuk dengan suara dan animasi layar hasil
      if (Ach.hold) { Ach.busy = false; return }
      const q = Ach.q.splice(0, Ach.q.length > 2 ? Ach.q.length : 1), a = q[0], many = q.length > 1, t = Ach.el ||= stage.appendChild(Object.assign(document.createElement('div'), { id: 'achtoast', role: 'status' }));
      t.innerHTML = `${a.old || many ? `<span class="aav ai" aria-hidden="true">${ICO.cup}</span>` : `<img class="aav" src="assets/img/credit/${a.k}.png" alt="" width="44" height="44">`}<div class="atx"><small>${a.old ? 'Dari progres sebelumnya' : 'Achievement terbuka'}</small><b>${a.old ? a.old + ' achievement terbuka' : many ? q.length + ' sekaligus' : a.t}</b><span>${a.old ? 'Syaratnya sudah kamu penuhi. Daftarnya ada di ikon piala di menu.' : many ? q.map(x => x.t).join(', ') : a.s}</span></div>`;
      void t.offsetWidth; t.classList.add('on'); Snd.cue('badge');
      setTimeout(() => { t.classList.remove('on'); setTimeout(() => { t.innerHTML = ''; Ach.busy = false; Ach.next() }, 450) }, 4800);
    }, 900);
  }
};
function buildAch() {
  const el = $('#ach'), d = Ach.data() || { u: {}, n: {} }, c = Ach.ctx(d), n = ACH.filter(a => d.u[a.id] != null).length,
    fd = ts => new Date(ts).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }),
    row = a => {
      const ts = d.u[a.id], un = ts != null, [x, y] = a.p(c), sec = a.secret && !un, bar = !un && !sec && y > 1,
        st = un ? (ts ? 'Terbuka ' + fd(ts) : 'Terbuka dari progres sebelumnya') : bar ? `${a.b ? 'Terbaik ' : ''}${Math.min(x, y)} / ${y}` : 'Belum terbuka';
      return `<li class="arow${un ? ' on' : ''}">${sec ? '<span class="aav q" aria-hidden="true">?</span>' : `<img class="aav" src="assets/img/credit/${a.k}.png" alt="" width="44" height="44">`}<div class="atx"><b>${sec ? '???' : a.t}</b><span>${sec ? 'Achievement rahasia. Temukan sendiri.' : a.d}</span><em>${st}</em>${bar ? `<i class="apr" aria-hidden="true"><u style="width:${Math.min(x / y, 1) * 100}%"></u></i>` : ''}</div></li>`;
    };
  el.innerHTML = `<div class="mbg"></div><div class="top"><button class="btn sm" id="aback">◀ MENU</button><b id="atitle">ACHIEVEMENT</b></div>
  <div class="setcard acard" tabindex="0" role="region" aria-label="Daftar achievement"><div class="asum"><b>${n} / ${ACH.length}</b><span>achievement terbuka</span><i class="abar" aria-hidden="true"><u style="width:${n / ACH.length * 100}%"></u></i></div>
    ${Object.keys(AG).map(g => `<section><h3>${AG[g]}</h3><ul class="alist">${ACH.filter(a => a.g === g).map(row).join('')}</ul></section>`).join('')}
  </div>`;
  $('#aback').onclick = () => { Snd.sfx('select'); go('menu') };
  document.onkeydown = e => { if (el.classList.contains('on') && e.key === 'Escape') $('#aback').click() };
  scene = { cleanup() { document.onkeydown = null; el.innerHTML = '' } };
  el.classList.add('on');
}

/* PANDUAN: tutorial empat halaman. Tampil otomatis satu kali (tkm_intro): pemain baru dan pemain lama yang belum pernah melihatnya. Bisa dibuka lagi dari Pengaturan. */
const TOUR = [
  { t: 'SELAMAT DATANG', say: [['Hai, aku Sayori. Panduan ini tidak sampai satu menit.', 'cheer']], b: '<p>Di klub ini, empat anggota membantumu belajar gerbang logika: AND, OR, NOT, dan kawan-kawannya.</p><p>Gerbang logika menentukan sinyal keluar dari satu atau beberapa sinyal masuk. Alarm, saklar tangga, dan PLC di pabrik memakainya.</p>' },
  { t: 'URUTAN BELAJAR', say: [['Paling mudah: Materi, Simulasi, Latihan, lalu Evaluasi. Mau ditemani cerita? Mulai dari Cerita.', 'happy']], b: [['Cerita', 'Ikuti kisahnya bersama keempat anggota klub.'], ['Materi', 'Sayori: 11 halaman dan kartu ulang.'], ['Simulasi', 'Yuri: nyalakan saklar, lihat LED menyala.'], ['Latihan', 'Natsuki: soal acak tanpa nyawa. Ada mode Waktu dan Berantai.'], ['Evaluasi', 'Monika: 10 soal, 3 nyawa, lalu nilai akhir.']] },
  { t: 'CARA MAIN', say: [['Aku sering salah, jadi tenang saja. Di Latihan, salah tidak mengurangi apa pun. Nyawa baru berlaku di Evaluasi.', 'calm']], b: [['Dialog', 'Klik kotak dialog untuk lanjut. Klik karakter untuk mengajaknya mengobrol.'], ['Soal', 'Pilih jawaban, lalu tekan CEK JAWABAN di Latihan atau LANJUT di Evaluasi. Hanya di Evaluasi jawaban salah mengurangi nyawa.'], ['Kembali', 'Tombol ◀ MENU di kiri atas, atau tombol Esc di keyboard.']] },
  { t: 'PETA DAN PENGATURAN', say: [['Itu saja. Aku tunggu di Materi.', 'cheer']], b: [['Harian', 'Satu soal per hari lewat tombol HARIAN. Jawab tiap hari untuk menjaga hari beruntun.'], ['Peta', 'Ikon peta di pojok kanan atas menu. Isinya bagian yang sudah dicoba dan skor terbaik. Kemajuan tersimpan di browser ini dan hilang bila datanya dihapus.'], ['Pengaturan', 'Ikon roda gigi di sebelah peta. Atur suara dan tampilan, pasang game ke layar utama, atau buka panduan ini lagi.'], ['Achievement', 'Ikon piala di kanan peta. Isinya progres achievement.']] }
];
SC.tutor = () => {
  store.set('tkm_intro', 1);
  const S = scaffold('tutor'); let p = 0; const last = TOUR.length - 1;
  const show = () => {
    const t = TOUR[p], nm = playerName();
    const extraName = p === 0 ? `<div class="tname"><label for="tname">Nama panggilanmu (opsional):</label><input type="text" id="tname" class="tinput" maxlength="24" placeholder="Boleh dikosongkan" autocomplete="off" value="${escHtml(nm)}"></div>` : '';
    S.panel.innerHTML = `<div class="startcard sc tour" data-k="${S.ch.key}"><h2>${t.t}</h2><div class="scb tb" aria-live="polite">${typeof t.b === 'string' ? t.b : `<dl class="tl">${t.b.map(([a, c]) => `<dt>${a}</dt><dd>${c}</dd>`).join('')}</dl>`}${extraName}</div><div class="tpg">${p + 1} / ${TOUR.length}</div><div class="goes"><button class="btn big" id="tprev">${p ? '◀ KEMBALI' : 'LEWATI'}</button><button class="btn big" id="tnext">${p < last ? 'LANJUT ▶' : 'KE MENU ▶'}</button></div></div>`;
    const inp = $('#tname', S.panel);
    if (inp) {
      inp.oninput = () => Settings.set('playerName', inp.value.trim().slice(0, 24));
      inp.onblur = () => Settings.save();
    }
    $('#tprev').onclick = () => { Snd.sfx('select'); p ? (p--, show()) : go('menu') };
    $('#tnext').onclick = () => { Snd.sfx('select'); p < last ? (p++, show()) : go('menu') };
    const sayLines = p === last && nm ? [[`Itu saja, ${nm}. Aku tunggu di Materi!`, 'cheer']] : t.say;
    S.d.say(sayLines);
  };
  S.onKey(e => {
    if (e.key === 'ArrowRight' && p < last) { e.preventDefault(); $('#tnext').click(); return true }
    if (e.key === 'ArrowLeft' && p) { e.preventDefault(); $('#tprev').click(); return true }
  });
  show();
};

/* PENGATURAN: volume musik, volume efek, mode tampilan, tema warna, tata letak (tersimpan di localStorage) */
let installEv = null;   // 'beforeinstallprompt' (Chrome/Android): disimpan agar tombol Pasang di Pengaturan bisa memunculkan dialog pemasangan
addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEv = e });
addEventListener('appinstalled', () => { installEv = null });
function buildSettings() {
  const el = $('#settings'), cfg = Settings.data;
  el.innerHTML = `<div class="mbg"></div><div class="top"><button class="btn sm" id="sback">◀ MENU</button><b id="stitle">PENGATURAN</b></div>
  <div class="setcard">
    <div class="srow"><label>Volume Musik <b id="mvv"></b></label><input type="range" id="mv" min="0" max="100" step="1" aria-label="Volume Musik"></div>
    <div class="srow"><label>Volume Efek Suara <b id="svv"></b></label><input type="range" id="sv" min="0" max="100" step="1" aria-label="Volume Efek Suara"></div>
    <div class="srow"><label>Kecepatan Teks</label><div class="seg" id="stxt"><button class="btn sm" data-v="slow">Pelan</button><button class="btn sm" data-v="normal">Normal</button><button class="btn sm" data-v="fast">Cepat</button><button class="btn sm" data-v="instant">Instan</button></div></div>
    <div class="srow"><label for="sname">Nama Panggilan (Opsional)</label><input type="text" id="sname" class="tinput" maxlength="24" placeholder="Misal: Budi" autocomplete="off"><small>Ditampilkan di sapaan karakter dan Kartu Hasil yang diunduh.</small></div>
    <div class="srow"><label>Mode Tampilan</label><div class="seg" id="sdisp"><button class="btn sm" data-v="window">Jendela</button><button class="btn sm" data-v="full">Fullscreen</button></div><small id="fsn"></small></div>
    <div class="srow"><label>Tema Warna</label><div class="seg" id="sthem"><button class="btn sm" data-v="pink">Pink</button><button class="btn sm" data-v="blue">Biru Muda</button><button class="btn sm" data-v="green">Hijau</button><button class="btn sm" data-v="purple">Ungu</button></div></div>
    <div class="srow"><label>Efek Kejutan Evaluasi</label><div class="seg" id="sscare"><button class="btn sm" data-v="1">Aktif</button><button class="btn sm" data-v="0">Mati</button></div><small>Menampilkan efek kejutan singkat saat nyawa habis di Evaluasi Akhir (otomatis mati jika reduced-motion aktif).</small></div>
    <div class="srow"><label>Tata Letak</label><div class="seg" id="slay"><button class="btn sm" data-v="auto">Otomatis</button><button class="btn sm" data-v="desktop">Desktop</button><button class="btn sm" data-v="mobile">Mobile / Android</button></div><small>Otomatis menyesuaikan ukuran layar. Pilih Mobile / Android untuk tampilan ponsel.</small></div>
    <div class="srow"><label>Panduan dan Aplikasi</label><div class="seg"><button class="btn sm" id="stour">Lihat panduan</button><button class="btn sm" id="skeys">Pintasan keyboard</button><button class="btn sm" id="sinst" hidden>Pasang di perangkat</button></div><small id="insn"></small></div>
    <div class="srow"><label>Data Permainan</label><div class="seg"><button class="btn sm" id="sexp">Ekspor backup</button><button class="btn sm" id="simp">Impor backup</button><input type="file" id="simpfile" accept=".json,application/json" hidden><button class="btn sm" id="sreset">Hapus progres</button><button class="btn sm" id="sno" hidden>Batal</button></div><small id="rsn" aria-live="polite"></small></div>
  </div>
  <div class="setcard credcard" hidden>
    <p class="cnote">${CREDIT.note}</p>
    ${(card => `<h3 class="clab">KARAKTER PEMANDU</h3><div class="cgrid">${CREDIT.people.slice(0, 4).map(card).join('')}</div><h3 class="clab">PEMBUAT ASET</h3><div class="cgrid cmk">${CREDIT.people.slice(4).map(card).join('')}</div>`)(c => `<div class="cp" data-k="${c.img}"><img src="assets/img/credit/${c.img}.png" alt="" width="72" height="72"><span class="ct"><b>${c.name}</b><small>${c.role}</small></span></div>`)}
  </div>
  <button class="credlink" id="scred">Credit</button>`;
  const cred = $('.credcard'), main = $('.setcard:not(.credcard)'), showCred = on => { cred.hidden = !on; main.hidden = on; $('#stitle').textContent = on ? 'CREDIT' : 'PENGATURAN'; $('#scred').textContent = on ? 'Pengaturan' : 'Credit' };
  $('#scred').onclick = () => { Snd.sfx('select'); showCred(cred.hidden) };
  const mv = $('#mv'), sv = $('#sv'), paint = (r, lab) => { r.style.setProperty('--p', r.value + '%'); $(lab).textContent = r.value + '%' };
  mv.value = Math.round(cfg.music * 100); sv.value = Math.round(cfg.sfx * 100); paint(mv, '#mvv'); paint(sv, '#svv');
  mv.oninput = () => { paint(mv, '#mvv'); Snd.setMusic(mv.value / 100); Settings.set('music', Snd.mv) };   // hanya musik latar
  sv.oninput = () => { paint(sv, '#svv'); Snd.setSfx(sv.value / 100); Settings.set('sfx', Snd.sv) };       // hanya efek suara
  [mv, sv].forEach(r => {   // Chromium salah memetakan seretan sentuh pada slider yang diputar (HP tegak): saat Layout.rot, nilai dihitung sendiri dari posisi jari
    const set = e => { const b = Layout.box(r); r.value = Math.round(Math.max(0, Math.min(1, (Layout.pt(e.clientX, e.clientY).x - b.l - 15) / (b.w - 30))) * 100); r.oninput() };   // 15 = setengah lebar jempol (30px)
    ['touchstart', 'touchmove'].forEach(t => r.addEventListener(t, e => { if (Layout.rot) e.preventDefault() }, { passive: false }));
    r.addEventListener('pointerdown', e => { if (Layout.rot && e.pointerType === 'touch') { r.setPointerCapture(e.pointerId); set(e) } });
    r.addEventListener('pointermove', e => { if (Layout.rot && e.pointerType === 'touch' && r.hasPointerCapture(e.pointerId)) set(e) });
  });
  sv.onchange = () => Snd.sfx('select');                                                                  // contoh suara efek
  $('#stour').onclick = () => { Snd.sfx('select'); go('tutor') };
  $('#skeys').onclick = () => { Snd.sfx('select'); openKeysModal() };
  const rs = $('#sreset'), rn = $('#sno'), rt = $('#rsn'); let rT = 0;   // v64: hapus progres lewat dua langkah (ketuk, lalu konfirmasi)
  const arm = on => { rT = performance.now(); if (on) rt.closest('.setcard').scrollTop = 1e6; rn.hidden = !on; rs.classList.toggle('danger', on); rt.classList.toggle('warn', on); rs.textContent = on ? 'Ya, hapus semua' : 'Hapus progres'; rt.textContent = on ? 'Yakin? Cerita, skor, tantangan, Harian, dan Achievement di perangkat ini akan hilang dan tidak bisa dikembalikan.' : 'Menghapus kemajuan di perangkat ini: Cerita, skor, tantangan, Harian, dan Achievement. Pengaturan tetap; Panduan tampil lagi.' };
  rs.onclick = () => { if (rn.hidden) { Snd.sfx('select'); arm(true) } else if (performance.now() - rT > 600) { store.wipe(); location.reload() } };   // dua ketukan beruntun tidak langsung menghapus
  rn.onclick = () => { Snd.sfx('cancelMenu'); arm(false) }; arm(false);
  $('#sexp').onclick = () => {
    const data = {};
    try {
      Object.keys(localStorage).filter(k => k.startsWith('tkm_')).sort().forEach(k => {
        try { data[k] = JSON.parse(localStorage.getItem(k)) } catch { }
      });
    } catch { }
    const payload = { app: 'Doki Doki Logic Club', version: 1, exportedAt: new Date().toISOString(), data };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json;charset=utf-8' });
    const u = URL.createObjectURL(blob), a = document.createElement('a');
    a.href = u; a.download = 'DDLC-Logic-Club-Backup.json'; a.click();
    setTimeout(() => URL.revokeObjectURL(u), 2000);
    Snd.sfx('select'); rt.classList.remove('warn');
    rt.textContent = `Backup berhasil diunduh (${Object.keys(data).length} data tersimpan).`;
  };
  const impFile = $('#simpfile');
  $('#simp').onclick = () => { Snd.sfx('select'); impFile.value = ''; impFile.click() };
  impFile.onchange = async () => {
    const f = impFile.files && impFile.files[0]; if (!f) return;
    let parsed = null;
    try { parsed = JSON.parse(await f.text()) } catch { }
    const src = isObj(parsed) && isObj(parsed.data) ? parsed.data : isObj(parsed) ? parsed : null;
    const validKeys = src ? Object.keys(src).filter(k => /^tkm_[a-z0-9_]{1,32}$/i.test(k) && !['__proto__', 'constructor', 'prototype'].includes(k)) : [];
    if (!validKeys.length) {
      Snd.sfx('cancelMenu'); rt.classList.add('warn');
      rt.textContent = 'File backup tidak valid atau tidak berisi data Doki Doki Logic Club.';
      return;
    }
    validKeys.forEach(k => store.set(k, src[k]));
    Snd.sfx('confirmMenu'); rt.classList.remove('warn');
    rt.textContent = `Backup dipulihkan (${validKeys.length} data). Memuat ulang…`;
    setTimeout(() => location.reload(), 650);
  };
  const inst = $('#sinst'), insn = $('#insn'), paintInst = () => {
    inst.hidden = !installEv;
    insn.textContent = matchMedia('(display-mode: standalone)').matches || navigator.standalone ? 'Game ini sudah berjalan sebagai aplikasi.' : installEv ? 'Dipasang ke layar utama, dibuka tanpa bilah alamat browser.' : 'standalone' in navigator ? 'Di iPhone atau iPad: ketuk Bagikan, lalu Tambah ke Layar Utama.' : 'Jika browser mendukung, pilih Pasang aplikasi atau Install dari menu browser.'
  };
  inst.onclick = async () => { if (!installEv) return; Snd.sfx('select'); installEv.prompt(); await installEv.userChoice.catch(() => { }); installEv = null; paintInst() };
  const mark = () => {
    $$('#stxt .btn').forEach(b => b.classList.toggle('on', b.dataset.v === (Settings.data.textSpeed || 'normal')));
    $$('#sscare .btn').forEach(b => b.classList.toggle('on', (b.dataset.v === '1') === (Settings.data.scare !== false)));
    $$('#sdisp .btn').forEach(b => { b.classList.toggle('on', b.dataset.v === (Full.on ? 'full' : 'window')); if (b.dataset.v === 'full') b.disabled = !Full.ok });
    $$('#slay .btn').forEach(b => b.classList.toggle('on', b.dataset.v === Settings.data.layout));
    $$('#sthem .btn').forEach(b => b.classList.toggle('on', b.dataset.v === Settings.data.theme));
    $('#fsn').textContent = Full.ok ? '' : 'Browser ini tidak mendukung layar penuh (misalnya iPhone/iPad). Di Android, gunakan Chrome.';
  };
  $('#stxt').onclick = e => { const b = e.target.closest('.btn'); if (!b) return; Snd.sfx('select'); Settings.set('textSpeed', b.dataset.v); Settings.save(); mark() };
  $('#sscare').onclick = e => { const b = e.target.closest('.btn'); if (!b) return; Snd.sfx('select'); Settings.set('scare', b.dataset.v === '1'); Settings.save(); mark() };
  const sname = $('#sname'); sname.value = playerName();
  sname.oninput = () => Settings.set('playerName', sname.value.trim().slice(0, 24));
  sname.onblur = () => Settings.save();
  $('#sdisp').onclick = async e => { const b = e.target.closest('.btn'); if (!b || b.disabled) return; Snd.sfx('select'); await Full.set(b.dataset.v === 'full'); Settings.set('display', Full.on ? 'full' : 'window'); mark() };
  $('#slay').onclick = e => { const b = e.target.closest('.btn'); if (!b) return; Snd.sfx('select'); Settings.set('layout', b.dataset.v); Layout.apply(); mark() };
  $('#sthem').onclick = e => { const b = e.target.closest('.btn'); if (!b) return; Snd.sfx('select'); Settings.set('theme', b.dataset.v); Settings.save(); Theme.apply(); mark() };
  addEventListener('settingschange', mark);
  const back = () => { Snd.sfx('cancelMenu'); cred.hidden ? go('menu') : showCred(false) };
  $('#sback').onclick = back;
  document.onkeydown = e => {
    if (e.key !== 'Escape') return;
    if ($('.modal-bg', stage)) { e.preventDefault(); Snd.sfx('cancelMenu'); closeModal(); return }
    back();
  };
  scene = { cleanup() { removeEventListener('settingschange', mark); document.onkeydown = null; el.innerHTML = '' } };
  mark(); paintInst(); el.classList.add('on');
}

/* kerangka scene umum (latar kelas + karakter + dialog) */
function scaffold(id) {
  if (Story.on) return Story.scaffold(id);   // Mode Cerita: potret kiri + area materi besar
  const m = M[id], el = $('#scene'), ch = chars[m.key];
  el.innerHTML = `<div class="bg" data-b="${m.bg}" style="background-image:url(assets/img/${m.bg}.webp)"></div><div class="top"><button class="btn sm" id="back">◀ MENU</button><b>${m.label}</b></div><div id="panel" class="panel"></div><div class="cw" data-k="${m.key}"></div><div class="dlg"></div>`;
  ch.mount($('.cw', el)); const d = new Dialogue($('.dlg', el), ch, id === 'latihan' || id === 'evaluasi' ? chars : null), chat = bag(D[m.key].chat); let cur = ch;
  d.onSpeaker = k => {
    const n = chars[k], w = $('.cw', el); if (!n || n === cur) return;
    cur.unmount(); n.mount(w); w.dataset.k = k; cur = n;
    const cv = w.firstElementChild; if (cv) { cv.classList.remove('gin'); void cv.offsetWidth; cv.classList.add('gin') }
  };   // tamu: sprite & kotak dialog berganti sebentar, kembali ke tuan rumah di baris berikutnya
  // obrolan bebas: karakter bicara di luar topik saat pemain diam ~25 dtk, atau saat karakternya diklik
  let last = performance.now(); const act = () => { last = performance.now() }, talk = () => { const [t, e] = chat(); d.line(t, e) };
  addEventListener('pointerdown', act, true); addEventListener('keydown', act, true);
  const idle = setInterval(() => { if (performance.now() - last > 25000 && !d.typing && !d.q.length) { last = performance.now(); talk() } }, 2000);
  let pk = 0, pkT = 0; // klik karakter berulang cepat (>=3x dalam ~2,6 dtk) -> reaksi khusus karakter
  $('.cw', el).onclick = () => {
    const now = performance.now(); if (!d.q.length) { pk = now - pkT < 2600 ? pk + 1 : 1; pkT = now } // klik yang hanya mempercepat ketikan juga terhitung
    if (d.typing || d.q.length) { d.advance(); return }
    Snd.sfx('select');
    if (pk >= 3 && D[m.key].poke) { const [t, e] = pick(D[m.key].poke); d.line(t, e); Ach.add('pk', m.key) } else talk();
  };
  const backTarget = id === 'simulasi' ? 'simpick' : 'menu';   // Simulasi Dasar mandiri kembali ke pemilih mode
  let keyHandler = null;
  $('#back').onclick = () => requestBack(backTarget);
  bindSceneKeys(d, () => keyHandler, backTarget);
  el.classList.add('on');
  scene = { cleanup() { clearInterval(idle); removeEventListener('pointerdown', act, true); removeEventListener('keydown', act, true); cur.unmount(); d.destroy(); el.innerHTML = ''; document.onkeydown = null } };
  return { ch, d, panel: $('#panel'), chat, onKey: fn => { keyHandler = fn } };
}
const IC = { out: '<svg viewBox="0 0 16 16"><circle cx="8" cy="8" r="5.5"/><circle cx="8" cy="8" r="1.8" fill="currentColor"/></svg>', gate: '<svg viewBox="0 0 16 16"><path d="M5 3.5l7 4.5-7 4.5z"/></svg>', tab: '<svg viewBox="0 0 16 16"><rect x="2.5" y="2.5" width="11" height="11" rx="1.5"/><path d="M2.5 8h11M8 2.5v11"/></svg>', wire: '<svg viewBox="0 0 16 16"><path d="M2 5h6v6h4"/><circle cx="13" cy="11" r="1.4" fill="currentColor"/></svg>', clock: '<svg viewBox="0 0 16 16"><circle cx="8" cy="8" r="5.5"/><path d="M8 4.8V8l2.3 1.4"/></svg>', best: '<svg viewBox="0 0 16 16"><path d="M8 1.8l1.9 4 4.3.5-3.2 3 .9 4.3L8 11.4l-3.9 2.2.9-4.3-3.2-3 4.3-.5z" fill="#ffd54a" stroke="none"/></svg>' };
IC.chain = '<svg viewBox="0 0 16 16"><path d="M6.6 9.4l2.8-2.8M5.2 8L4 9.2a2.5 2.5 0 003.5 3.5L8.7 11.5M10.8 8L12 6.8A2.5 2.5 0 008.5 3.3L7.3 4.5"/></svg>';
IC.heart = '<svg viewBox="0 0 16 16"><path d="M8 14S1.6 9.7 1.6 5.5A3.5 3.5 0 0 1 8 3.8a3.5 3.5 0 0 1 6.4 1.7C14.4 9.7 8 14 8 14Z"/></svg>';
const chipRow = a => `<div class="chips">${a.map(([i, t]) => `<span class="chip">${i ? IC[i] : ''}${t}</span>`).join('')}</div>`;
const startCard = (S, title, desc, onGo, alt) => {   // alt = [label, keterangan, fn, ikon?] atau daftar beberapa: tombol tambahan (Mode Waktu, Berantai)
  const alts = !alt ? [] : Array.isArray(alt[0]) ? alt : [alt];
  const two = alts.length && `<div class="goes${alts.length > 1 ? ' g3' : ''}"><button class="btn big" id="go"><b>SANTAI</b></button>${alts.map((x, k) => `<button class="btn big tw${k ? ' ch' : ''}" id="go${k + 2}"><b>${x[3] || IC.clock}${x[0]}</b></button>`).join('')}</div>`;
  S.panel.innerHTML = `<div class="startcard sc" data-k="${S.ch.key}"><h2>${title}</h2><div class="scb">${desc}</div>${two || '<button class="btn big" id="go">MULAI</button>'}</div>`;
  $('#go').onclick = () => { Snd.sfx('select'); onGo() };
  alts.forEach((x, k) => $('#go' + (k + 2)).onclick = () => { Snd.sfx('select'); x[2]() });
};

/* reaksi karakter saat pemain datang dari bagian lain & terhadap skor terbaik yang tersimpan */
const entryExtra = key => {
  if (Story.on) return [];   // Mode Cerita punya alur sendiri
  const d = D[key], f = d.from && d.from[Journey.prev], b = key === 'natsuki' ? store.get('tkm_latihan_best', 0) : key === 'monika' ? evBest() : 0;
  const pool = b >= (key === 'natsuki' ? 8 : 10) && d.enterMax || d.enterBest, ln = f ? pick(f) : null, bl = pool && b ? pick(pool) : null, bw = bl ? [bl[0].replace('{b}', b), bl[1]] : null;
  return ln && bw ? [Math.random() < .5 ? ln : bw] : ln ? [ln] : bw ? [bw] : [];
};

/* MATERI (Sayori) */
SC.materi = () => {
  const S = scaffold('materi'); let p = 0, lastFlip = 0, inFlash = false; const seen = new Set(), ms = new Set();
  const topBar = $('.top', $('#scene'));
  if (topBar && !$('#plcbtn', topBar)) {
    const pb = document.createElement('button');
    pb.type = 'button'; pb.className = 'btn sm plcbtn'; pb.id = 'plcbtn';
    pb.title = 'Lihat padanan gerbang logika ke Ladder Diagram PLC';
    pb.textContent = '⚡ LADDER PLC';
    pb.onclick = () => { Snd.sfx('select'); openPlcModal() };
    topBar.appendChild(pb);
  }
  const flipLine = () => { const now = performance.now(), fast = now - lastFlip < 2500; lastFlip = now; return fast && Math.random() < .6 ? [[pick(D.sayori.flipFast), 'happy']] : [] }; // pemain membalik halaman terlalu cepat
  // Flash Card: kartu diacak, panah berpindah kartu, ketuk kartu untuk membalik. Tidak ada penilaian dan tidak disimpan.
  const flash = () => {
    inFlash = true;
    const deck = shuffle(FLASH.map((_, k) => k)), total = deck.length, tri = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d ? 'M7 3l14 9-14 9z' : 'M17 3L3 12l14 9z'}"/></svg>`; let k = 0;
    const quit = () => { inFlash = false; Snd.sfx('cancelMenu'); S.panel.onkeydown = null; show() };
    const card = () => {
      const C = FLASH[deck[k]];
      S.panel.innerHTML = `<div class="fcw"><div class="fch"><button class="btn sm" id="fcx">◀ MATERI</button></div>
      <button class="fcard in p${Math.min(total - k - 1, 2)}" id="fcd" aria-label="Kartu ${k + 1} dari ${total}. Tekan untuk membalik"><span class="fcin"><span class="ff front"><small class="ft">Pertanyaan</small><span class="fx">${C.f}</span></span><span class="ff back" aria-hidden="true"><small class="ft">Jawaban</small><span class="fx">${C.b}</span></span></span></button>
      <div class="fcb"><button class="btn fca" id="fcp" aria-label="Kartu sebelumnya"${k ? '' : ' disabled'}>${tri(0)}</button><span class="fcn">${k + 1} / ${total}</span><button class="btn fca" id="fcn" aria-label="Kartu berikutnya"${k < total - 1 ? '' : ' disabled'}>${tri(1)}</button></div></div>`;
      const fd = $('#fcd'); let back = false;
      fd.onclick = () => { back = !back; Snd.sfx('openOS'); if (back) Ach.add('fc', deck[k]); fd.classList.toggle('flip', back); $('.back', fd).toggleAttribute('aria-hidden', !back); $('.front', fd).toggleAttribute('aria-hidden', back); fd.setAttribute('aria-label', back ? 'Jawaban: ' + $('.back .fx', fd).textContent : `Kartu ${k + 1} dari ${total}. Tekan untuk membalik`) };
      const go = d => { if (k + d < 0 || k + d >= total) return; k += d; Snd.sfx('flip_page'); card() };
      $('#fcx').onclick = quit; $('#fcp').onclick = () => go(-1); $('#fcn').onclick = () => go(1);
      S.panel.onkeydown = e => { if (e.key === 'ArrowLeft') go(-1); else if (e.key === 'ArrowRight') go(1) };
      fd.focus();
    };
    S.d.say(FLASH_SAY.start.map(t => [t, 'talk'])); card();
  };
  const show = (intro = []) => {
    const P = MATERI[p];
    S.panel.innerHTML = `<div class="board"><div class="bt">${p + 1}. ${P.t}</div><div class="bb">${P.html}</div></div>
    <div class="nav"><button class="btn" id="pv">◀ SEBELUMNYA</button><span>${p + 1} / ${MATERI.length}</span><button class="btn" id="nx">SELANJUTNYA ▶</button><div class="qs mqs" role="navigation" aria-label="Halaman materi">${MATERI.map((m, k) => `<button type="button" class="mpill ${k === p ? 'cur' : seen.has(k) ? 'done' : ''}" data-p="${k}" title="${k + 1}. ${m.t}" aria-label="Halaman ${k + 1}: ${m.t}"></button>`).join('')}</div></div>`;
    const pv = $('#pv'), nx = $('#nx'); pv.disabled = !p; nx.disabled = p === MATERI.length - 1;
    pv.onclick = () => { p--; Snd.sfx('flip_page'); show(flipLine()) }; nx.onclick = () => { p++; Snd.sfx('flip_page'); show(flipLine()) };
    $$('.mpill', S.panel).forEach(b => b.onclick = () => { const k = +b.dataset.p; if (k !== p) { p = k; Snd.sfx('flip_page'); show(flipLine()) } });
    if (Story.on && p === MATERI.length - 1) { nx.disabled = false; nx.textContent = NEXT_LABEL.materi; nx.classList.add('contstory'); nx.onclick = () => { Snd.sfx('select'); Story.advance() } }   // lanjut cerita hanya setelah halaman terakhir
    if (p === MATERI.length - 1) { const c = $('.nav span', S.panel); c.outerHTML = '<button class="btn fcgo" id="fc">FLASH CARD</button>'; $('#fc').onclick = () => { Snd.sfx('select'); flash() } }   // Halaman terakhir: penghitung halaman diganti tombol Flash Card.
    const ex = Math.random() < .3 ? S.chat() : [pick(D.sayori.ex[p]), pick(['happy', 'talk', 'cheer'])];
    const extra = []; // tonggak kemajuan: separuh jalan & halaman terakhir
    if (p === 5 && !ms.has('h')) { ms.add('h'); extra.push([pick(D.sayori.half), 'cheer']) }
    if (p === MATERI.length - 1 && !ms.has('e')) { ms.add('e'); extra.push([pick(D.sayori.end), 'happy'], [FLASH_SAY.go, 'cheer']) }
    S.d.say([...intro, ...(seen.has(p) ? [[pick(D.sayori.again), 'happy'], [P.say[0], P.e]] : [[P.say[0], P.e], ex, [P.say[1], P.e]]), ...extra, ...SL.materiPage(p, !seen.has(p)), ...(p === MATERI.length - 1 ? SL.materiEnd() : [])]); seen.add(p); Ach.add('mp', p);
  };
  S.onKey(e => {
    if (inFlash) {
      if (e.key === 'Escape') { e.preventDefault(); $('#fcx')?.click(); return true }
      return false;
    }
    if (e.key === 'ArrowLeft') { const b = $('#pv'); if (b && !b.disabled) { e.preventDefault(); b.click(); return true } }
    if (e.key === 'ArrowRight') { const b = $('#nx'); if (b && !b.disabled) { e.preventDefault(); b.click(); return true } }
  });
  show([...entryExtra('sayori'), ...pick(D.sayori.intro), ...SL.enter('materi')]);
};

/* SIMULASI (Yuri) */
SC.simulasi = () => {
  const S = scaffold('simulasi'), DY = D.yuri; let g = 'AND', togg = 0; const v = [0, 0], visited = new Set(), combos = {}, full = new Set(), touched = new Set();
  // Mode Cerita: gerbang terbuka satu per satu menurut urutan GL. Mengubah input gerbang yang terbuka paling akhir membuka gerbang berikutnya, dan cerita lanjut setelah ketujuhnya terbuka. Simulasi mandiri: semua gerbang langsung terbuka.
  let open = Story.on ? 1 : GL.length;
  const met = () => open === GL.length;
  const st = () => g === 'NOT' ? `A=${v[0]}` : `A=${v[0]}, B=${v[1]}`;
  const draw = () => {
    const o = F[g](v[0], v[1]), hl = g === 'NOT' ? v[0] : v[0] * 2 + v[1];
    const nw = Story.on && open > 1 && !visited.has(GL[open - 1]) ? GL[open - 1] : '';   // gerbang yang baru terbuka dan belum diklik: tabnya bersinar
    S.panel.innerHTML = `<div class="tabs">${GL.map((x, k) => k < open ? `<button class="tab${x === g ? ' on' : ''}${x === nw ? ' hint' : ''}" data-g="${x}">${x}</button>` : `<button class="tab lock" data-g="${x}" disabled aria-label="${x}, terkunci. Ubah input ${GL[k - 1]} dulu">${x}</button>`).join('')}</div>
    <div class="sim"><div class="card big">${gateSVG(g, v[0], g === 'NOT' ? null : v[1], o, true, Story.on && !touched.has(g))}<div class="schips"><span class="${v[0] ? 'on' : ''}">A = ${v[0]}</span>${g === 'NOT' ? '' : `<span class="${v[1] ? 'on' : ''}">B = ${v[1]}</span>`}<em>→</em><span class="y ${o ? 'on' : ''}">Y = ${o}</span></div><p class="tip">${g === 'NOT' ? 'Klik saklar A' : 'Klik saklar A / B'} untuk mengubah input · LED menunjukkan output Y</p></div><div class="card">${tt(g, hl)}<p class="fm">${FORM[g]}</p></div></div>${Story.on && met() ? `<div class="sbar"><button class="btn big contstory" id="sgo">${NEXT_LABEL.simulasi}</button></div>` : ''}`;
    const sg = $('#sgo', S.panel); if (sg) sg.onclick = () => { Snd.sfx('select'); Story.advance() };
  };
  const toggleInput = i => { // ubah input: 1 = metronomeBar (aksen), 0 = metronomeBeat
    if (g === 'NOT' && i === 1) return;
    v[i] ^= 1; togg++; touched.add(g);
    const opened = Story.on && open < GL.length && GL[open - 1] === g; if (opened) open++;
    draw(); Snd.sfx(v[i] ? 'metronomeBar' : 'metronomeBeat');
    const o = F[g](v[0], v[1]), key = g === 'NOT' ? '' + v[0] : '' + v[0] + v[1], set = combos[g] ??= new Set(); set.add(key);
    let line, isFull = false;
    if (set.size === (g === 'NOT' ? 2 : 4) && !full.has(g)) { full.add(g); Ach.add('gt', g); isFull = true; line = full.size === GL.length ? DY.all : pick(DY.explored).replace('{g}', g) }
    else line = Math.random() < .5 ? pick(DY.insight[g].slice(o ? 1 : 0, o ? 2 : 1)) : pick(o ? DY.on : DY.off).replace('{s}', st()).replace('{y}', o);
    if (opened) S.d.say(met() ? ST.sim.ok : ST.sim.unlock[GL[open - 1]])
    else if (togg === 8) S.d.line(DY.milestone.toggles, 'happy');
    else if (!isFull && Math.random() < .12) { const [t, e] = S.chat(); S.d.line(t, e) } else S.d.line(line, o ? 'happy' : 'explain');
  };
  S.panel.onclick = e => {
    const t = e.target.closest('.tab:not(:disabled)'), w = e.target.closest('.sw');
    if (t) { // ganti gerbang
      g = t.dataset.g; const first = !visited.has(g); visited.add(g); draw(); Snd.sfx('select');
      S.d.say([[pick(DY.tab).replace('{g}', g), 'talk'], [SIM_SAY[g], 'explain'], ...(first ? [[DY.deep[g], 'happy']] : []), ...(first && new Set([...visited, 'AND']).size === 4 ? [[DY.milestone.gates, 'explain']] : []), ...SL.gate(g, first)]);
    } else if (w) toggleInput(+w.dataset.i);
  };
  S.panel.onkeydown = e => {
    const w = e.target.closest && e.target.closest('.sw');
    if (w && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); e.stopPropagation(); toggleInput(+w.dataset.i) }
  };
  S.onKey(e => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      const avail = GL.slice(0, open);
      if (avail.length > 1) {
        const nextG = avail[(avail.indexOf(g) + (e.key === 'ArrowRight' ? 1 : avail.length - 1)) % avail.length];
        const tb = $(`.tab[data-g="${nextG}"]`, S.panel);
        if (tb && !tb.disabled) { e.preventDefault(); tb.click(); return true }
      }
    }
    if (!e.ctrlKey && !e.metaKey && !e.altKey) {
      if (e.key === 'a' || e.key === 'A') { e.preventDefault(); toggleInput(0); return true }
      if ((e.key === 'b' || e.key === 'B') && g !== 'NOT') { e.preventDefault(); toggleInput(1); return true }
    }
  });
  draw(); S.d.say([...entryExtra('yuri'), ...pick(DY.intro), [SIM_SAY.AND, 'explain'], ...SL.enter('sim')]);
};

// Jenis soal interaktif Latihan. Semuanya memanggil done(ok), yang mengunci soal dan memunculkan LANJUT.
const hearts = n => [0, 1, 2].map(k => `<svg class="heart${k < n ? '' : ' off'}" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 14S1.6 9.7 1.6 5.5A3.5 3.5 0 0 1 8 3.8a3.5 3.5 0 0 1 6.4 1.7C14.4 9.7 8 14 8 14Z"/></svg>`).join('');
const kindDet = (o, Q, done) => {
  let shown = 2, sel = '', fin = false; o.classList.add('detq');
  const draw = () => {
    const open = Q.order.slice(0, fin ? 4 : shown);
    o.innerHTML = `<table class="tt det"><tr><th>A</th><th>B</th><th>Y</th></tr>${[0, 1, 2, 3].map(r => `<tr class="${open.includes(r) ? '' : 'hid'}"><td>${r >> 1}</td><td>${r & 1}</td><td>${open.includes(r) ? F[Q.g](r >> 1, r & 1) : '?'}</td></tr>`).join('')}</table>
    <div class="dgrid" role="group" aria-label="Pilih gerbang">${G2.map(g => `<button class="opt${sel === g ? ' picked' : ''}${fin && g === Q.g ? ' ok' : ''}${fin && sel === g && g !== Q.g ? ' bad' : ''}" data-g="${g}"${fin ? ' disabled' : ''}>${g}</button>`).join('')}</div>
    ${fin ? '' : `<div class="dact"><button class="btn sm" id="dmore"${shown >= 4 ? ' disabled' : ''}>BUKA 1 BARIS LAGI</button><button class="btn" id="dchk"${sel ? '' : ' disabled'}>CEK JAWABAN</button></div>`}`;
    if (fin) return;
    $$('.opt', o).forEach(b => b.onclick = () => { Snd.sfx('openOS'); sel = b.dataset.g; draw(); $(`.opt[data-g="${sel}"]`, o).focus() });
    $('#dmore').onclick = () => { Snd.sfx('openOS'); shown++; draw(); $('#dmore', o).disabled || $('#dmore', o).focus() };
    $('#dchk').onclick = () => { Snd.sfx('select'); fin = true; draw(); done(sel === Q.g) };
  };
  draw();
};
const kindMatch = (o, Q, done, panel) => {
  const names = shuffle(Q.pairs); let L = null, R = null, got = 0, bad = 0, over = false; const t0 = performance.now(), fmt = () => { const s = Math.floor((performance.now() - t0) / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` };
  o.classList.add('matchq');
  o.innerHTML = `<div class="mcol">${Q.pairs.map(g => `<button class="mk" data-g="${g}" aria-label="Simbol gerbang"><span class="card sm">${gateFront(g).replace(/viewBox="[^"]*"/, 'viewBox="26 8 126 84"')}</span></button>`).join('')}</div><div class="mcol">${names.map(g => `<button class="mn" data-g="${g}">${g}</button>`).join('')}</div><div class="mst"><span class="mtime" role="timer" aria-label="Waktu berjalan">0:00</span><span class="mbad">Salah: 0</span></div>`;
  const tm = $('.mtime', o); panel._tm = setInterval(() => { if (!panel.isConnected) clearInterval(panel._tm); else if (!over) tm.textContent = fmt() }, 500);
  o.onclick = e => {
    const b = e.target.closest('.mk,.mn'); if (!b || b.disabled || over || b.classList.contains('bad')) return; Snd.sfx('openOS');
    const side = b.classList.contains('mk') ? 'L' : 'R', cur = side === 'L' ? L : R;
    if (cur) cur.classList.remove('sel'); const same = cur === b; if (side === 'L') L = same ? null : b; else R = same ? null : b; if (!same) b.classList.add('sel');
    if (!L || !R) return;
    if (L.dataset.g === R.dataset.g) { [L, R].forEach(x => { x.classList.remove('sel'); x.classList.add('ok'); x.disabled = true }); L = R = null; Snd.sfx('select');
      if (++got === Q.pairs.length) { over = true; clearInterval(panel._tm); tm.textContent = fmt(); done(bad <= 1) } }
    else { bad++; $('.mbad', o).textContent = `Salah: ${bad}`; const x = [L, R]; x.forEach(y => y.classList.add('bad')); L = R = null; Snd.sfx('cancelMenu'); setTimeout(() => x.forEach(y => y.classList.remove('bad', 'sel')), 450) }
  };
};
const kindLed = (o, qv, Q, done) => {
  const st = [Q.a, Q.b], two = Q.g !== 'NOT'; let shown = false, locked = false; const cur = () => Q.f(st);
  o.classList.add('ledq');
  const draw = () => {
    let sv = gateSVG(Q.g, st[0], two ? st[1] : null, shown ? cur() : 0, true); if (!shown) sv = sv.replace('LED MATI', 'LED ?');
    qv.innerHTML = `<div class="card sm ledc">${sv}</div>`;
    $$('.lsw', o).forEach((b, k) => { b.textContent = `Saklar ${'AB'[k]} = ${st[k]}`; b.classList.toggle('on', !!st[k]); b.setAttribute('aria-pressed', st[k] ? 'true' : 'false') });
  };
  const flip = k => { if (locked) return; Snd.sfx('openOS'); st[k] ^= 1; draw() };
  o.innerHTML = `<div class="lsws">${[0, 1].slice(0, two ? 2 : 1).map(k => `<button class="btn lsw" data-k="${k}"></button>`).join('')}</div><button class="btn" id="lchk">CEK RANGKAIAN</button><p class="lres" role="status"></p>`;
  $$('.lsw', o).forEach(b => b.onclick = () => flip(+b.dataset.k)); qv.onclick = e => { const w = e.target.closest('.sw'); if (w) flip(+w.dataset.i) };
  $('#lchk').onclick = () => { if (locked) return; locked = true; shown = true; Snd.sfx('select'); const ok = Q.good(st); draw(); $('#lchk').remove(); $$('.lsw', o).forEach(b => b.disabled = true);
    $('.lres', o).textContent = `LED ${cur() ? 'menyala' : 'mati'}. ${ok ? 'Sesuai target!' : 'Belum sesuai target.'}`; done(ok) };
  draw();
};
/* renderer soal (dipakai Latihan & Evaluasi) */
function renderQ(panel, Q, i, n, { reveal, onAns, next, onPick, timer, onTime, lives, marks, chain, last }) {   // chain = {lv}: Mode Berantai (tanpa jumlah soal tetap, 4 titik = kemajuan menuju level berikut); last() = apakah ini soal penutup
  clearInterval(panel._tm); clearInterval(panel._tt); document.removeEventListener('visibilitychange', panel._vc);
  panel.innerHTML = `<div class="qhd"><div class="qh">${chain ? `Level ${chain.lv} · Soal ${i + 1}` : `Soal ${i + 1} / ${n}`}</div>${reveal ? `<div class="qs" aria-hidden="true">${Array.from({ length: chain ? 4 : n }, (_, k) => { const j = chain ? i - i % 4 + k : k; return `<i class="${j < i ? 'done' + (marks?.[j] ? ' ' + marks[j] : '') : j === i ? 'cur' : ''}"></i>` }).join('')}</div>` : ''}${lives != null ? `<div class="lives" role="status" aria-label="Sisa nyawa ${lives}">${hearts(lives)}</div>` : ''}</div><div class="qq">${Q.q}</div><div class="qv">${Q.vis || ''}</div><div class="qo"></div><div class="qf"></div>`;
  const o = $('.qo', panel), f = $('.qf', panel); let locked = false, choice = -1; o.classList.add('enter'); setTimeout(() => o.classList.remove('enter'), 700);   // pilihan masuk berurutan; kelas dilepas agar animasi tidak terulang saat pilihan diganti
    // jawaban boleh diganti sampai menekan CEK JAWABAN (Latihan) / LANJUT (Evaluasi)
  const done = ok => { locked = true; clearInterval(panel._tt); document.removeEventListener('visibilitychange', panel._vc); $('.tbar', panel)?.classList.add('stop'); onAns(ok); f.innerHTML = `<button class="btn" id="qn">${(last ? last() : i + 1 >= n) ? 'SELESAI ▶' : 'LANJUT ▶'}</button>`; $('#qn').onclick = () => { Snd.sfx('select'); next() }; f.scrollIntoView({ block: 'nearest' }) }; // tombol aksi selalu terlihat di layar kecil
  if (timer) {   // Evaluasi: habis waktu = jawaban terpilih dihitung lalu pindah soal. Mode Waktu Latihan: soal dikunci, jawaban benar ditunjukkan, pemain menekan LANJUT.
    const tb = `<div class="tbar" aria-hidden="true"><i style="--t:${timer}s"></i></div><div class="tmr" role="timer" aria-label="Sisa waktu soal"></div>`;
    $('.qhd', panel).insertAdjacentHTML('beforeend', reveal ? `<div class="twrap">${tb}</div>` : tb);
    const tm = $('.tmr', panel), bar = $('.tbar', panel); let t0 = performance.now(), hid = 0, lastS = 99;
    panel._vc = () => {   // layar mati / pindah tab: waktu berhenti, bar ikut berhenti
      const now = performance.now(); if (document.hidden) { hid = now; bar.classList.add('stop') } else if (hid) { t0 += now - hid; hid = 0; if (!locked) bar.classList.remove('stop') }
    };
    panel._pause = on => {   // jeda timer saat modal riwayat/konfirmasi keluar terbuka
      const now = performance.now();
      if (on) { if (!hid) { hid = now; bar.classList.add('stop') } }
      else if (hid && !document.hidden) { t0 += now - hid; hid = 0; if (!locked) bar.classList.remove('stop') }
    };
    document.addEventListener('visibilitychange', panel._vc);
    const timeUp = () => {
      $('.qo', panel).inert = $('.qv', panel).inert = true; clearInterval(panel._tm); $$('#chk, #ck, #lchk, .dact', panel).forEach(e => e.remove());   // tombol cek tidak berlaku lagi
      const mc = !['det', 'match', 'led', 'tt'].includes(Q.kind), bs = $$('.opt', o); let ok = false;
      if (mc) { ok = choice >= 0 && choice === Q.a; if (choice >= 0) { bs[choice].classList.remove('picked'); bs[choice].classList.add(ok ? 'ok' : 'bad') } bs[Q.a].classList.add('ok') }
      else if (Q.kind === 'tt') $$('.cell', o).forEach((c, r) => { c.textContent = Q.ans[r]; c.classList.add('ok') });
      onTime && onTime(choice < 0); done(ok);
    };
    const tick = () => {
      if (!panel.isConnected) { clearInterval(panel._tt); document.removeEventListener('visibilitychange', panel._vc); return }
      if (hid) return;
      const left = Math.max(0, timer - (performance.now() - t0) / 1000), s = Math.ceil(left), low = left <= 10;
      tm.textContent = `${s >= 60 ? 1 : 0}:${String(s % 60).padStart(2, '0')}`; tm.classList.toggle('low', low); bar.classList.toggle('low', low);
      if (reveal && s <= 3 && s !== lastS && left > 0) Snd.tick(); lastS = s;   // detak 3 detik terakhir (Mode Waktu)
      if (left <= 0) { clearInterval(panel._tt); if (locked) return; locked = true; if (reveal) { Snd.cue('time'); return timeUp() } Snd.sfx('cancelMenu'); onAns(choice >= 0 && choice === Q.a); onTime && onTime(choice < 0); next() }
    };
    panel._tt = setInterval(tick, 250); tick();
  }
  if (Q.kind === 'det') return kindDet(o, Q, done);
  if (Q.kind === 'match') return kindMatch(o, Q, done, panel);
  if (Q.kind === 'led') return kindLed(o, $('.qv', panel), Q, done);
  if (Q.kind === 'tt') {
    const st = Array(Q.n).fill(-1), A = Q.g === 'NOT'; o.classList.add('ttq');
    o.innerHTML = `<table class="tt"><tr><th>A</th>${A ? '' : '<th>B</th>'}<th>Y</th></tr>${st.map((_, r) => `<tr><td>${A ? r : r >> 1}</td>${A ? '' : `<td>${r & 1}</td>`}<td><button class="cell" data-i="${r}">?</button></td></tr>`).join('')}</table><button class="btn" id="chk">CEK JAWABAN</button>`;
    o.onclick = e => {
      if (locked) return; const c = e.target.closest('.cell');
      if (c) { const r = +c.dataset.i; st[r] = st[r] < 1 ? st[r] + 1 : 0; c.textContent = st[r]; c.classList.add('set'); Snd.sfx('openOS') }
      else if (e.target.id === 'chk') { Snd.sfx('select');
        if (st.includes(-1)) { e.target.textContent = 'ISI SEMUA DULU!'; return }
        $$('.cell', o).forEach((c, r) => c.classList.add(st[r] === Q.ans[r] ? 'ok' : 'bad')); e.target.remove(); done(st.every((x, r) => x === Q.ans[r]));
      }
    };
    return;
  }
  const showBtn = () => {
    if (f.firstChild) return;
    if (reveal) f.innerHTML = '<button class="btn" id="ck">CEK JAWABAN</button>', $('#ck').onclick = () => {
      Snd.sfx('select'); locked = true; const ok = choice === Q.a, bs = $$('.opt', o);
      bs[choice].classList.remove('picked'); bs[choice].classList.add(ok ? 'ok' : 'bad'); if (!ok) bs[Q.a].classList.add('ok'); done(ok);
    };
    else f.innerHTML = `<button class="btn" id="qn">${(last ? last() : i + 1 >= n) ? 'SELESAI ▶' : 'LANJUT ▶'}</button>`, $('#qn').onclick = () => { Snd.sfx('select'); clearInterval(panel._tt); onAns(choice === Q.a); next() };
    f.scrollIntoView({ block: 'nearest' });
  };
  o.classList.toggle('n5', Q.opts.length > 4 || (!!Q.vis && Q.opts.length === 4 && Q.opts.every(t => String(t).replace(/<[^>]+>/g, '').length <= 14)));   // banyak pilihan, atau 4 pilihan pendek di bawah gambar rangkaian: 2 kolom di HP tegak supaya muat
  o.classList.toggle('c2', Q.opts.length === 4 && Q.opts.every(s => s.length <= 20));   // 5 pilihan: lebih rapat supaya tombol aksi tidak tertutup kotak dialog
  Q.opts.forEach((t, k) => {
    const b = document.createElement('button'); b.className = 'opt'; b.innerHTML = t; if (t.includes('<')) b.setAttribute('aria-label', t.replace(/<span class="ov">(.*?)<\/span>/g, 'bukan ($1)').replace(/<[^>]+>/g, ''));   // opsi bernotasi garis atas (NOT)
    b.onclick = () => {
      if (locked) return; Snd.sfx('openOS'); onPick && onPick(k, choice); choice = k;
      $$('.opt', o).forEach((x, j) => x.classList.toggle('picked', j === k)); showBtn();
    };
    o.appendChild(b);
  });
}

/* efek hasil: hitung naik, konfeti, lompatan karakter (transform/opacity saja; mati bila 'kurangi gerakan') */
const still = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
const countUp = (el, to, fmt = x => x, ms = 750) => { if (!el || !to || still()) return; const t0 = performance.now(); el.textContent = fmt(0); (function f(t) { const k = Math.min(1, (t - t0) / ms); el.textContent = fmt(Math.round(to * (1 - (1 - k) ** 3))); k < 1 && requestAnimationFrame(f) })(t0) };
const confetti = (host, n) => { if (!host || still()) return; for (let i = 0; i < n; i++) { const c = document.createElement('i'); c.className = 'cf'; c.style.cssText = `--x:${Math.round((Math.random() - .5) * 420)}px;--y:${-40 - Math.round(Math.random() * 110)}px;--r:${Math.round(Math.random() * 720 - 360)}deg;--d:${(Math.random() * .3).toFixed(2)}s;background:${pick(['#ffd54a', 'var(--pink)', '#8cd4ff', '#6fdc8c', '#fff'])}`; host.append(c); setTimeout(() => c.remove(), 1900) } };
const hop = n => { const c = $('.cw canvas'); if (!c || still()) return; c.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-16px)', offset: .4 }, { transform: 'translateY(0)' }], { duration: 440, iterations: n, easing: 'cubic-bezier(0.23, 1, 0.32, 1)' }) };
const starRow = (n, tot) => `<div class="stars" aria-label="${n} dari ${tot} bintang">${Array.from({ length: tot }, (_, k) => `<i class="${k < n ? 'on' : ''}" style="--i:${k}">★</i>`).join('')}</div>`;

/* tamu: karakter lain (sudah dimuat) menyela satu baris. Tidak aktif di Mode Cerita yang punya dialog tersendiri. */
const cameo = (host, kind, n = 0) => {
  if (Story.on) return [];
  const pool = Object.keys(CHARS).filter(k => k !== host && chars[k] && D.react[kind][k]); if (!pool.length) return [];
  const k = pick(pool), [t, e] = pick(D.react[kind][k]); return [[t.replace('{n}', n), e, k]];
};
const starSnd = n => { for (let k = 0; k < n; k++) setTimeout(() => Snd.cue('star', k), 450 + k * 110) };

/* LATIHAN (Natsuki) */
SC.latihan = () => {
  const S = scaffold('latihan'), DN = D.natsuki, N = 8, W = () => mode === 'waktu', C = () => mode === 'berantai', lv = () => Math.floor(i / 4) + 1, bk = () => W() ? 'tkm_latihan_best_w' : 'tkm_latihan_best', best = () => store.get(bk(), 0);
  let qs, i, sc, good, bad, wasBad, mx, mode = 'santai', late = false, tout = 0, tq = 0, tsum = 0, tn = 0, marks = [], hb = 0, cb = false, gap = 9, log = [], pk = -1;   // log: tiap soal yang dijawab (untuk PEMBAHASAN); pk: pilihan terakhir pada soal berjalan; marks: hasil tiap soal (titik progres); hb/cb: lencana Bangkit; gap: jarak sejak tamu terakhir
  const begin = m => { activeQuiz = true; mode = m || mode; qs = C() ? [] : makeSet(N); i = 0; sc = 0; good = 0; bad = 0; wasBad = false; mx = 0; late = false; tout = 0; tsum = 0; tn = 0; marks = []; hb = 0; cb = false; gap = 9; log = []; Ach.hold = W() || C(); q() };
  const POOL = [[0, 1, 3, 11, 8], [2, 4, 13, 14, 12, 0, 1, 11], [5, 6, 10, 7, 9, 15, 2, 4], [5, 6, 7, 9, 10, 15, 12, 14]];   // Berantai: indeks QGEN per tingkat level
  const gen = () => { const p = POOL[Math.min(lv(), 4) - 1]; let x; for (let t = 0; t < 6; t++) if ((x = QGEN[pick(p)]()).kind !== qs[i - 1]?.kind) break; return x };
  const cmb = pop => {   // lencana COMBO di kepala soal; hanya selama sesi, tidak disimpan
    const h = $('.qhd', S.panel); if (!h) return; let c = $('.combo', h); if (good < 2) { c?.remove(); return }
    if (!c) { c = document.createElement('div'); c.className = 'combo'; c.setAttribute('role', 'status'); h.append(c) }
    c.className = 'combo' + (good >= 5 ? ' hot' : ''); c.textContent = `COMBO ×${good}`;
    if (pop) { void c.offsetWidth; c.classList.add('pop'); if (good === 3 || good === 5) Snd.cue('up'); if (good >= 3) { const r = c.getBoundingClientRect(); spark({ clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 }, good >= 5 ? 9 : 5) } }
  };
  const lose = () => { const c = $('.combo', S.panel); if (c) { c.className = 'combo lost'; c.textContent = 'COMBO PUTUS' } };
  const q = () => {
    pk = -1;
    if (C()) { qs[i] ||= gen(); if (i === 0) S.d.say([[pick(DN.chain.first), 'smug'], [LIFE_SAY.startB, 'talk']]); else if (i % 4 === 0) S.d.say([[pick(DN.chain.up).replace('{n}', lv()), 'smug']]); else S.d.line(pick(DN.chain.mid), 'talk') }
    else if (i === 0) S.d.say([[pick(DN.first), 'smug'], [W() ? LIFE_SAY.startT : LIFE_SAY.start, 'talk']]);
    else if (i === N / 2) { const g = sc >= N / 2 - 1; S.d.say([[pick(g ? DN.halfGood : DN.halfBad), g ? 'smug' : 'hmph'], ...SL.lat('half', g)]) } // komentar kemajuan di tengah latihan
    else if (i > 0 && i < N - 1 && Math.random() < .2) { const [t, e] = S.chat(); S.d.line(t, e) }
    else S.d.line(i === N - 1 ? pick(DN.last) : pick(DN.mid), 'talk');
    queueMicrotask(() => cmb(false)); tq = performance.now();
    renderQ(S.panel, qs[i], i, N, { reveal: true, marks, chain: C() && { lv: lv() }, last: () => C() ? bad > 0 : i + 1 >= N, timer: C() || W() ? LAT_TIME : 0, onTime: () => { late = true; tout++ }, next: () => (C() ? (++i, !bad) : ++i < N) ? q() : end(),
      onPick: (k, prev) => { pk = k; if (prev >= 0 && k !== prev && Math.random() < .7) S.d.line(pick(DN.change), pick(['hmph', 'smug'])) }, onAns: ok => {
      const tu = late; late = false; Stats.record(qs[i], ok); log.push({ Q: qs[i], ok, k: pk, tu }); tsum += performance.now() - tq; tn++; const had = good; sc += ok ? 1 : 0; ok ? (good++, bad = 0, mx = Math.max(mx, good)) : (bad++, good = 0, hb = Math.max(hb, bad)); const wb = wasBad; wasBad = !ok; ok ? cmb(true) : had >= 2 && lose();
      if (ok && good >= 3 && hb >= 2) cb = true;
      marks[i] = ok ? 'ok' : 'bad'; $$('.qs i', S.panel)[i]?.classList.add(ok ? 'ok' : 'bad'); if (!tu) Snd.cue(ok ? 'ok' : 'bad');
      const g = ok ? (good === 3 || (C() ? good % 5 === 0 : good === 5) ? 'streak' : '') : tu && gap >= 2 && Math.random() < .7 ? 'time' : '', guest = g ? cameo('natsuki', g, good) : []; gap = guest.length ? 0 : gap + 1;   // tamu: momen penting saja, tidak berturut-turut
      if (ok) S.d.say([...guest, [DN.streakGood[good] ? pick(DN.streakGood[good]) : wb && Math.random() < .6 ? pick(DN.comeback) : pick(DN.praise), pick(['happy', 'smug'])], ...SL.lat('ok')]);   // tamu tampil duluan saat benar; saat salah, petunjuk tuan rumah dulu
      else S.d.say([[(tu ? pick(LIFE_SAY.timeUp) : bad >= 2 ? pick(DN.streakBad[Math.min(bad, 3)]) : qs[i].kind === 'tt' && Math.random() < .6 ? pick(DN.ttOops) : pick(DN.oops)) + ' ' + pick(DN.hintIntro) + ' ' + qs[i].hint, pick(['angry', 'hmph'])], ...guest, ...SL.lat('bad')]);
    } });
    if (C() && i && i % 4 === 0) { $('.qh', S.panel)?.classList.add('lvup'); Snd.cue('up') }
  };
  const bad$ = () => log.filter(l => !l.ok), rvBtn = () => bad$().length ? `<button class="btn sm rvb" id="rv">PEMBAHASAN (${bad$().length})</button>` : '';
  const ansText = Q => {   // jawaban benar dalam kata, untuk PEMBAHASAN; kosong bila tidak ada satu jawaban tunggal
    if (!Q.kind || Q.kind === 'mc') return Q.opts[Q.a];
    if (Q.kind === 'tt') return Q.g === 'NOT' ? `A = 0 → Y = ${Q.ans[0]}, A = 1 → Y = ${Q.ans[1]}` : `Kolom Y dari baris atas ke bawah: ${Q.ans.join(', ')}`;
    if (Q.kind === 'det') return 'Gerbang ' + Q.g;
    if (Q.kind === 'led') { const two = Q.b !== null, s = (two ? [[0, 0], [0, 1], [1, 0], [1, 1]] : [[0], [1]]).find(Q.good); return s ? `A = ${s[0]}${two ? `, B = ${s[1]}` : ''}` : '' }
    return '';
  };
  const review = back => {   // soal salah saja, soal pertama terbuka (<details> bawaan browser); lanjutan Evaluasi: PEMBAHASAN
    const ws = bad$();
    S.panel.innerHTML = `<div class="startcard sc res rv" data-t="natsuki"><h2>PEMBAHASAN</h2><div class="rvl">${ws.map((l, n) => { const Q = l.Q, mc = !Q.kind || Q.kind === 'mc', a = ansText(Q);
      return `<details class="bad"${n ? '' : ' open'}><summary>${n + 1}. ${Q.q}</summary>${Q.vis || ''}${mc ? `<p>Jawabanmu: <b>${l.k >= 0 ? Q.opts[l.k] : 'Tidak dijawab (waktu habis)'}</b></p>` : l.tu ? '<p>Waktu habis sebelum kamu selesai menjawab.</p>' : ''}${a ? `<p>Jawaban benar: <b>${a}</b></p>` : ''}<p class="rve">${Q.e || Q.hint || ''}</p></details>` }).join('')}</div><button class="btn" id="rb">◀ KEMBALI</button></div>`;
    $('#rb').onclick = () => { Snd.sfx('select'); back() };
    fadeHint($('.rvl'));
    S.d.line(pick(DN.review), 'talk');
  };
  const endC = () => {
    activeQuiz = false;
    const L = Math.floor((Math.max(tn, 1) - 1) / 4) + 1, pn = chBest()?.n || 0, rec = pn > 0 && sc > pn; if (sc > pn) store.set('tkm_chain_best', { n: sc, lv: L }); Ach.hold = false; Ach.check();
    const bn = Math.max(sc, pn), avg = tn ? tsum / tn / 1000 : 0, bd = [rec && ['Rekor baru', 'Lebih jauh dari rekor sebelumnya']].filter(Boolean);
    const show = fx => {
    S.panel.innerHTML = `<div class="startcard sc res lres" data-t="natsuki"><h2>RANGKAIAN PUTUS</h2><div class="rbody"><div class="rl"><div class="ring" style="--p:${bn ? sc / bn * 100 : 0}%"><p class="score">${sc}</p></div>${bd.length ? `<div class="bdg" role="list" aria-label="Lencana">${bd.map(([a, b], k) => `<span class="bd" role="listitem" style="--i:${k}" title="${b}" aria-label="${a}: ${b}">${a}</span>`).join('')}</div>` : ''}${rvBtn()}</div><div class="rside"><p class="bestp">${IC.best}Rekor: <b>${bn}</b></p><p class="bestp">${IC.chain}Level tertinggi: <b>${L}</b></p>${mx >= 2 ? `<p class="bestp">Beruntun terbaik: <b>×${mx}</b></p>` : ''}${tn ? `<p class="bestp">${IC.clock.replace('<svg', '<svg class="ck"')}<span>Rata-rata <b>${Math.round(avg)} dtk</b>${tout ? ` · habis waktu <b>${tout}×</b>` : ''}</span></p>` : ''}<button class="btn big" id="go">ULANGI ↻</button><button class="btn sm" id="go2">MODE LAIN</button></div></div></div>`;
    $('#go').onclick = () => { Snd.sfx('select'); begin() }; $('#go2').onclick = () => { Snd.sfx('select'); go('latihan') };
    if ($('#rv')) $('#rv').onclick = () => { Snd.sfx('select'); review(() => show(false)) };
    if (fx) { countUp($('.score', S.panel), sc, x => x); Snd.cue('over'); if (rec) { setTimeout(() => Snd.cue('up'), 500); confetti($('.startcard', S.panel), 18); hop(1) } }
    };
    show(true);
    S.d.say([[pick(DN.chain.end[L === 1 ? 'low' : L <= 3 ? 'mid' : 'high']).replace('{n}', L), L > 3 ? 'happy' : L > 1 ? 'smug' : 'hmph'], ...(rec ? [[pick(DN.chain.record), 'smug']] : [])]);
  };
  const end = () => {
    if (C()) return endC();
    activeQuiz = false;
    const prev = best(), rec = prev > 0 && sc > prev; if (sc > prev) store.set(bk(), sc);
    const avg = tn ? tsum / tn / 1000 : 99, stars = sc >= 7 && avg <= 22 ? 3 : sc >= 5 ? 2 : 1,   // bintang: 3 = skor 7+ dan rata-rata <= 22 dtk, 2 = skor 5+, 1 = selesai
      bd = [sc === N && ['Skor penuh', 'Semua soal benar'], sc === N || mx < 5 ? 0 : ['Beruntun ×' + mx, mx + ' jawaban benar berturut-turut'], sc >= 6 && avg <= 12 && ['Kilat', 'Rata-rata di bawah 12 detik per soal'], W() && !tout && ['Tepat waktu', 'Tidak ada soal yang kehabisan waktu'], cb && ['Bangkit', 'Benar 3 kali berturut-turut setelah 2 kali salah'], rec && ['Rekor baru', 'Mengalahkan skor terbaik sebelumnya']].filter(Boolean),
      nxt = ['Skor 5 atau lebih untuk bintang kedua.', 'Skor 7 atau lebih dengan rata-rata di bawah 22 detik untuk bintang ketiga.', ''][stars - 1];
    Ach.hold = false; Ach.add('bd', ...[sc === N && 'utuh', mx >= 5 && 'beruntun', sc >= 6 && avg <= 12 && 'kilat', W() && !tout && 'tepat', cb && 'bangkit'].filter(Boolean));   // kondisinya sama dengan penanda di layar hasil, tetapi "beruntun" tidak ikut tertutup "Skor penuh"
    const show = fx => {
    S.panel.innerHTML = `<div class="startcard sc res lres" data-t="natsuki"><h2>${W() ? 'Hasil Mode Waktu' : 'Hasil Latihan'}</h2><div class="rbody"><div class="rl"><div class="ring" style="--p:${sc / N * 100}%"><p class="score">${sc} / ${N}</p></div>${bd.length ? `<div class="bdg" role="list" aria-label="Lencana">${bd.map(([a, b], k) => `<span class="bd" role="listitem" style="--i:${k}" title="${b}" aria-label="${a}: ${b}">${a}</span>`).join('')}</div>` : ''}${rvBtn()}</div><div class="rside">${starRow(stars, 3)}${nxt ? `<p class="srule">${nxt}</p>` : ''}<p class="bestp">${IC.best}Skor terbaik: <b>${best()}/${N}</b></p>${mx >= 2 ? `<p class="bestp">Beruntun terbaik: <b>×${mx}</b></p>` : ''}${tn ? `<p class="bestp">${IC.clock.replace('<svg', '<svg class="ck"')}<span>Rata-rata <b>${Math.round(avg)} dtk</b>${W() && tout ? ` · habis waktu <b>${tout}×</b>` : ''}</span></p>` : ''}<button class="btn big" id="go">ULANGI ↻</button>${Story.on ? '' : `<button class="btn sm" id="go2">${W() ? 'COBA MODE SANTAI' : 'COBA MODE WAKTU'}</button>`}</div></div></div>`;
    $('#go').onclick = () => { Snd.sfx('select'); begin() };
    if (!Story.on) $('#go2').onclick = () => { Snd.sfx('select'); begin(W() ? 'santai' : 'waktu') };
    if ($('#rv')) $('#rv').onclick = () => { Snd.sfx('select'); review(() => show(false)) };
    if (Story.on) $('.startcard', S.panel).appendChild(Story.contBtn('latihan'));
    if (fx) { countUp($('.score', S.panel), sc, x => `${x} / ${N}`); starSnd(stars); bd.slice(0, 3).forEach((_, k) => setTimeout(() => Snd.cue('badge'), 450 + stars * 110 + 150 + k * 140)); if (sc >= 6) confetti($('.startcard', S.panel), sc === N ? 30 : 14); if (sc >= 6) hop(sc === N ? 2 : 1) }
    };
    if (Story.on) Story.record('lat', sc);
    show(true);
    const tier = sc === N ? 'perfect' : sc >= 6 ? 'good' : sc >= 4 ? 'mid' : 'low', e = { perfect: 'happy', good: 'happy', mid: 'smug', low: 'angry' }[tier];
    S.d.say([[pick(DN.res[tier]), e], ...(rec ? [[pick(DN.record), 'smug']] : []), ...SL.lat('end', sc)]);
  };
  S.onKey(e => {
    if (!activeQuiz || e.ctrlKey || e.metaKey || e.altKey) return;
    if (/^[1-4]$/.test(e.key)) {
      const opt = $$('.opt', S.panel)[+e.key - 1];
      if (opt && !opt.disabled) { e.preventDefault(); opt.click(); return true }
    }
    if (e.key === 'Enter' && document.activeElement?.tagName !== 'BUTTON') {
      const act = $('#ck, #chk, #dchk, #lchk, #qn', S.panel);
      if (act && !act.disabled) { e.preventDefault(); act.click(); return true }
    }
  });
  startCard(S, 'LATIHAN', `<p class="bestp">${IC.best}Skor terbaik: <b>${best()}/${N}</b>${Story.on || !store.get('tkm_latihan_best_w', 0) ? '' : ` · Waktu: <b>${store.get('tkm_latihan_best_w', 0)}/${N}</b>`}${Story.on || !chBest() ? '' : ` · Berantai: <b>${chBest().n}</b>`}</p>`, () => begin('santai'), Story.on ? null : [['MODE WAKTU', '', () => begin('waktu')], ['BERANTAI', '', () => begin('berantai'), IC.chain]]);
  S.d.say([...entryExtra('natsuki'), ...pick(DN.intro), ...SL.enter('lat')]);
};

/* JUMPSCARE Evaluasi (tidak di Mode Cerita): saat nyawa habis, kadang layar jadi hitam dengan gambar Monika. Lamanya mengikuti berkas suara. */
const SCARE_CHANCE = .3;   // peluang muncul tiap kali nyawa habis (0 sampai 1)
const scareImg = Object.assign(new Image(), { src: 'assets/img/jumpscare.webp', alt: '' });
const scare = () => new Promise(done => {
  const el = document.createElement('div'), st = $('#stage'), eat = e => e.stopPropagation();   // tombol (mis. Esc) ditahan selama jumpscare
  el.id = 'scare'; el.appendChild(scareImg); document.body.appendChild(el);
  st.inert = true; addEventListener('keydown', eat, true);
  setTimeout(() => { el.remove(); st.inert = false; removeEventListener('keydown', eat, true); Snd.unsolo(); done() }, Snd.solo('jumpscare.mp3') * 1000);
});

/* EVALUASI (Monika) */
SC.evaluasi = () => {
  const S = scaffold('evaluasi'), DM = D.monika, N = EVAL_N, best = () => evBest(); let qs, i, right, log, lastK, late, lives, lost;
  const bestTxt = () => best() == null ? 'Belum ada' : `${best() * 10} (${best()}/${N} benar)`;
  const begin = () => { activeQuiz = true; qs = shuffle(EVAL).slice(0, EVAL_N).map(c => ({ kind: 'mc', ...shuffleOpts(c) })); i = 0; right = 0; log = []; lives = 3; lost = late = false; Ach.hold = true; q() };
  const heartLoss = () => { const l = $('.lives', S.panel); l.children[lives]?.classList.add('brk'); l.classList.remove('hit'); void l.offsetWidth; l.classList.add('hit') };   // nyawa yang baru hilang bergetar di kepala soal berikutnya
  const q = () => {
    lastK = -1;
    if (i === 0) S.d.say([...pick(DM.start), [DM.life.rule.replace('{t}', EVAL_TIME), 'talk']]);
    else if (i === N - 1) S.d.line(pick(DM.last), 'talk');
    else if (i === N / 2) S.d.say([[pick(DM.half), 'happy'], ...SL.eval('half')]);
    else if (Math.random() < .2) { const [t, e] = S.chat(); S.d.line(t, e) }
    else S.d.line(pick(DM.q), pick(['talk', 'wink', 'happy']));
    const tl = late, ls = lost; late = lost = false;   // ls: nyawa baru hilang, komentarnya menggantikan baris biasa
    if (ls) S.d.say([[pick(tl ? DM.life.timeUp : lives === 1 ? DM.life.last : DM.life.lost).replace('{n}', lives), 'talk'], ...(lives === 1 ? cameo('monika', 'last') : tl && Math.random() < .6 ? cameo('monika', 'time') : [])]);
    else if (tl) S.d.say([[DM.life.late, 'talk'], ...(Math.random() < .6 ? cameo('monika', 'time') : [])]);
    let swaps = 0; // berapa kali pemain mengganti jawaban pada soal ini
    renderQ(S.panel, qs[i], i, N, { reveal: false, lives, timer: EVAL_TIME, onTime: () => { late = true }, onAns: ok => { Stats.record(qs[i], ok); if (ok) right++; else { lives--; lost = true; Snd.cue('bad') } log.push({ Q: qs[i], k: lastK, ok }) }, next: () => ++i < N && lives > 0 ? q() : end(),
      onPick: (k, prev) => { lastK = k; if (prev >= 0 && k !== prev) swaps++; if (swaps >= 3 && prev >= 0 && k !== prev) S.d.line(pick(DM.waver), 'wink'); else if (Story.on && swaps === 2 && prev >= 0 && k !== prev) S.d.say(ST.eval.swap); else if (k !== prev && Math.random() < (prev < 0 ? .4 : .85)) S.d.line(pick(prev < 0 ? DM.noted : DM.change), prev < 0 ? 'talk' : pick(['wink', 'talk'])) } });
    if (ls) heartLoss();
  };
  const end = async () => {
    activeQuiz = false;
    if (Settings.data.scare !== false && !still() && lives <= 0 && !Story.on && Math.random() < SCARE_CHANCE) await scare();
    const out = lives <= 0 && i < N, asked = log.length, wrong = asked - right, gr = GRADES.find(g => right >= g.min), prev = best(), rec = prev != null && right > prev; if (prev == null || right > prev) store.set('tkm_eval_best', right); Ach.hold = false; if (!out && lives === 1) Ach.add('bd', 'tipis'); else Ach.check();   // soal yang belum dikerjakan tidak dihitung benar
    const stN = right >= 9 ? 3 : right >= 7 ? 2 : right >= 5 ? 1 : 0, show = fx => {
      S.panel.innerHTML = `<div class="startcard sc res" data-t="monika"><h2>${out ? 'NYAWA HABIS' : 'HASIL EVALUASI'}</h2><div class="rg"><div class="rb ok"><span>Benar</span><b>${right}</b></div><div class="rb bad"><span>Salah</span><b>${wrong}</b></div></div>${starRow(stN, 3)}<p class="grade">${gr.t}</p>${out ? `<p class="bestp">Berhenti di soal ${asked} dari ${N}</p>` : ''}<p class="bestp">${IC.best}Nilai terbaik: <b>${bestTxt()}</b></p><div class="rbtn"><button class="btn big" id="go">ULANGI ↻</button><button class="btn" id="rv">PEMBAHASAN</button><button class="btn sm" id="dlcard">⬇ UNDUH KARTU</button></div></div>`;
      $('#go').onclick = () => { Snd.sfx('select'); begin() };
      $('#rv').onclick = () => { Snd.sfx('select'); review() };
      $('#dlcard').onclick = async e => {
        const b = e.currentTarget; Snd.sfx('select');
        await downloadResultCard({
          filename: 'DDLC-Logic-Club-Evaluasi.png',
          title: out ? 'HASIL EVALUASI (NYAWA HABIS)' : 'HASIL EVALUASI AKHIR',
          scoreText: `${right * 10} / 100`,
          grade: gr.t,
          stats: [`Benar: ${right}/${N}`, `Salah: ${wrong}`, `Nilai terbaik: ${best() * 10}`],
          charKey: 'monika'
        });
        b.textContent = '✓ TERSIMPAN'; setTimeout(() => { if (b.isConnected) b.textContent = '⬇ UNDUH KARTU' }, 1800);
      };
      if (fx) { starSnd(stN); if (out) Snd.cue('over'); countUp($('.rb.ok b', S.panel), right); countUp($('.rb.bad b', S.panel), wrong); if (right >= 7) confetti($('.startcard', S.panel), right >= 9 ? 30 : 16); if (right >= 7) hop(right >= 9 ? 2 : 1) }
      if (Story.on) $('.startcard', S.panel).appendChild(Story.contBtn('evaluasi'));
    };
    const review = () => {   // soal salah terbuka, soal benar tertutup (<details> bawaan browser)
      S.panel.innerHTML = `<div class="startcard sc res rv" data-t="monika"><h2>PEMBAHASAN</h2><div class="rvl">${log.map((l, n) => ({ ...l, n })).sort((x, y) => x.ok - y.ok).map(l => `<details class="${l.ok ? 'ok' : 'bad'}"${l.ok ? '' : ' open'}><summary>${l.n + 1}. ${l.Q.q}</summary>${l.Q.vis || ''}<p>Jawabanmu: <b>${l.k >= 0 ? l.Q.opts[l.k] : 'Tidak dijawab (waktu habis)'}</b></p>${l.ok ? '' : `<p>Jawaban benar: <b>${l.Q.opts[l.Q.a]}</b></p>`}<p class="rve">${l.Q.e}</p></details>`).join('')}</div><button class="btn" id="rb">◀ KEMBALI</button></div>`;
      $('#rb').onclick = () => { Snd.sfx('select'); show() };
      fadeHint($('.rvl'));
      S.d.line(wrong ? 'Soal yang salah sudah kubuka. Baca kenapa jawabannya salah.' : 'Semuanya benar! Penjelasannya tetap bisa dibaca.', wrong ? 'talk' : 'happy');
    };
    if (Story.on) Story.record('ev', right);
    show(true);
    const resLine = (!out && playerName() ? `${playerName()}, ` : '') + pick(DM.res).replace('{r}', right).replace('{N}', N).replace('{t}', gr.t);
    S.d.say([...(out ? [[pick(DM.life.out).replace('{a}', asked).replace('{r}', right).replace('{N}', N).replace('{t}', gr.t), 'talk'], ...cameo('monika', 'out')] : [[resLine, gr.e], [pick(gr.s), gr.e]]), ...(rec ? [[pick(DM.record), 'happy']] : []), ...(Math.random() < .6 ? [[pick(DM.after[right >= 7 ? 'high' : right >= 5 ? 'mid' : 'low']), 'wink']] : []), ...SL.eval('end', right)]);
  };
  S.onKey(e => {
    if (!activeQuiz || e.ctrlKey || e.metaKey || e.altKey) return;
    if (/^[1-4]$/.test(e.key)) {
      const opt = $$('.opt', S.panel)[+e.key - 1];
      if (opt && !opt.disabled) { e.preventDefault(); opt.click(); return true }
    }
    if (e.key === 'Enter' && document.activeElement?.tagName !== 'BUTTON') {
      const act = $('#qn', S.panel);
      if (act && !act.disabled) { e.preventDefault(); act.click(); return true }
    }
  });
  startCard(S, 'EVALUASI AKHIR', `${chipRow([['out', `${N} soal`], ['clock', `${EVAL_TIME} detik / soal`], ['heart', '3 nyawa']])}<p class="bestp">${IC.best}Nilai terbaik: <b>${bestTxt()}</b></p>`, begin);
  S.d.say([...entryExtra('monika'), ...pick(DM.intro), ...SL.enter('eval')]);
};

/* TANTANGAN HARIAN (Monika): satu soal per hari, satu kali jawab. Menjawab (benar atau salah) menjaga hari beruntun. */
const DQ_MILE = [3, 7, 14, 30, 60, 100];
SC.harian = () => {
  const S = scaffold('harian'), day = Daily.day(), Q = dailyQ(day);
  const hoursLeft = () => { const n = new Date(); return Math.max(1, Math.ceil((new Date(n.getFullYear(), n.getMonth(), n.getDate() + 1) - n) / 36e5)) };
  const result = fx => {
    const d = Daily.data(), st = Daily.streak(d.h, day), ok = d.h[day] === 1, k = Math.max(0, d.best - st);
    S.panel.innerHTML = `<div class="startcard sc dq res"><h2>HARIAN</h2><div class="dqs"><b class="dqn">${st}</b><span>hari beruntun${k ? ` · terbaik ${d.best}` : ''}</span></div>${dayDots(Daily.week(d.h, day))}<p class="dqr ${ok ? 'ok' : 'bad'}">${ok ? 'Benar.' : `Belum tepat. Jawaban benar: <b>${Q.opts[Q.a]}</b>`}</p><p class="rve">${Q.e}</p><p class="dqt">Soal berikutnya ${hoursLeft()} jam lagi.</p><div class="rbtn"><button class="btn" id="dqb">◀ MENU</button></div></div>`;
    $('#dqb').onclick = () => { Snd.sfx('cancelMenu'); go('menu') };
    if (fx) { countUp($('.dqn', S.panel), st); if (ok) { confetti($('.startcard', S.panel), DQ_MILE.includes(st) ? 24 : 10); hop(1) } }
  };
  const ask = () => {
    renderQ(S.panel, Q, 0, 1, {
      reveal: true,
      onAns: ok => {
        Stats.record(Q, ok);
        const d = Daily.save(Daily.data().h, day, ok), st = Daily.streak(d.h, day), mile = DQ_MILE.includes(st); Ach.check();
        Snd.cue(ok ? 'ok' : 'bad'); if (mile) setTimeout(() => Snd.cue('badge'), 300);
        S.d.say([[ok ? pick(['Tepat. Satu hari lagi masuk ke hari beruntunmu.', 'Benar. Soal ini sama untuk semua orang hari ini, jadi boleh kamu bahas dengan teman.', 'Betul. Cocokkan alasanmu dengan penjelasannya.']) : pick(['Belum tepat. Hari beruntunmu tetap bertambah, karena menjawab saja sudah dihitung.', 'Salah di soal harian tidak mengurangi apa-apa. Baca penjelasannya, besok jenis soalnya berbeda.']), ok ? 'happy' : 'talk'],
          ...(mile ? [[`${st} hari beruntun. Aku ada di sini setiap kali kamu datang. Kebetulan, memang itu tugasku.`, 'wink']] : st === 1 ? [] : [[`Hari ke-${st}. Kalau besok terlewat, hitungannya mulai dari 1 lagi.`, 'talk']])]);
      },
      next: () => result(true)
    });
    $('.qh', S.panel).textContent = 'Soal hari ini'; $('.qs', S.panel)?.remove();
  };
  const d0 = Daily.data();
  if (d0.h[day] != null) { result(false); S.d.say([['Hari ini kamu sudah menjawab, jadi soalnya terkunci. Penjelasannya masih bisa dibaca di sini.', 'talk'], ['Soal baru muncul tepat saat tanggal di perangkatmu berganti.', 'happy']]) }
  else {
    const st = Daily.streak(d0.h, day);
    startCard(S, 'TANTANGAN HARIAN', `${chipRow([['gate', 'Satu kali jawab'], ['clock', 'Ganti tiap tengah malam']])}<div class="dqs"><b class="dqn">${st}</b><span>hari beruntun${d0.best > st ? ` · terbaik ${d0.best}` : ''}</span></div>${dayDots(Daily.week(d0.h, day))}`, ask);
    S.d.say([[st ? `Sudah ${st} hari beruntun. Hari ini satu soal lagi.` : 'Satu soal per hari, dan hari ini belum kamu jawab.', st ? 'happy' : 'talk'], ['Aku tahu jawabannya, tentu. Tapi aku sudah janji untuk tutup mulut.', 'wink']]);
  }
};

/* suara hover: scrollMenu HANYA saat pointer berpindah ke sebuah opsi */
// .sw (kotak A/B Simulasi) sengaja tidak masuk daftar: tanpa suara hover
const HOV = '.btn,.tab,.opt,.cell,.mbtn'; let hv = null, lp = null;
document.addEventListener('pointermove', e => {
  if (e.pointerType === 'touch') return;
  const t = e.target.closest ? e.target.closest(HOV) : null, old = hv, prev = lp; lp = { x: e.clientX, y: e.clientY };
  if (t === old) return; hv = t; if (!t || t.disabled) return;
  if (old && !old.isConnected && prev) { const r = t.getBoundingClientRect(); if (prev.x >= r.left && prev.x <= r.right && prev.y >= r.top && prev.y <= r.bottom) return } // elemen dirender ulang di bawah kursor, bukan hover baru
  Snd.sfx(t.matches('.opt,.cell') ? 'metronomeBar' : 'scrollMenu'); // opsi jawaban: metronomeBar
});

/* boot */
(async () => {
  Layout.init();
  document.addEventListener('pointerdown', e => spark(e, 5));
  const ico = off => `<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/>${off ? '<path d="M17 9l5 6M22 9l-5 6"/>' : '<path d="M16.5 8.5a5 5 0 010 7M19 6a8.5 8.5 0 010 12"/>'}</svg>`;
  const syncMute = () => {
    const b = $('#mute');
    b.innerHTML = ico(Snd.muted);
    b.setAttribute('aria-pressed', String(Snd.muted));
    b.title = Snd.muted ? 'Suara mati (klik atau tekan M untuk aktifkan)' : 'Suara aktif (klik atau tekan M untuk bisukan)';
  };
  syncMute();
  $('#mute').onclick = () => { Snd.mute(); Settings.set('muted', Snd.muted); Settings.save(); syncMute() };
  document.addEventListener('keydown', e => {
    if ($('#scare') || e.ctrlKey || e.metaKey || e.altKey) return;
    const tag = e.target && e.target.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if ($('.modal-bg', stage)) return;
    if (e.key === 'm' || e.key === 'M') $('#mute').click();
  });
  const btn = $('#startBtn'), msg = $('#loadmsg');
  try {
    together = new Actor(await loadAtlas('assets/img/dokitogether'), { t: { name: 'Doki together club monika', fps: 12, loop: true } });
    await Snd.preload();   // SFX didecode sebelum tombol MULAI aktif
    const keys = Object.keys(CHARS);
    warm = Promise.all([loadAtlas('assets/img/Text_Boxes'), loadImg('assets/img/DDLCbg.webp'), loadImg('assets/img/Music_Room.webp')]);
    warm.catch(err => { msg.textContent = 'Gagal memuat asset.'; console.error(err) });
    msg.remove(); btn.disabled = false;
    const pre = () => keys.reduce((p, k) => p.then(() => loadChar(k)), Promise.resolve()).catch(() => { });   // sisa karakter diunduh satu per satu di latar belakang
    setTimeout(pre, 1500);
  } catch (err) { msg.textContent = 'Gagal memuat asset. Buka lewat GitHub Pages atau server lokal (python -m http.server), bukan dengan klik ganda file.'; console.error(err) }
  btn.onclick = () => { Snd.sfx('confirmMenu'); if (Settings.data.display === 'full' && !Full.on) Full.set(true); go(store.get('tkm_intro', null) ? 'menu' : 'tutor') }; // preferensi layar penuh diterapkan saat klik pertama (syarat browser); panduan tampil sekali untuk semua pemain (pemain lama juga) lalu tidak lagi otomatis
})();
