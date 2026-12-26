/* story.js : MODE CERITA: Materi → Simulasi → Latihan → Evaluasi → akhir cerita, dengan keempat karakter 
   Dua sistem tampilan (sengaja dipisah):
   - Diskusi edukasi : potret statis di kiri (assets/img/portraits, satu gambar per ekspresi) + area materi besar di kanan.
   - Adegan cerita   : sprite TANPA mikrofon (assets/img/sprites, dari menucharacters Takeover), DIAM; yang berganti hanya pembicara.
   Mode Mandiri (menu: Materi/Simulasi/Latihan/Evaluasi) tidak berubah: Story.on === false.
   Format baris dialog Mode Cerita: [teks, ekspresi, siapa]. Tanpa "siapa" = karakter utama bagian itu. */

const Story = { on: false, key: 'tkm_story' };
const SK = { s: 'sayori', y: 'yuri', n: 'natsuki', m: 'monika' };
const STEPS = ['n_intro', 'materi', 'n_1', 'simulasi', 'n_2', 'latihan', 'n_3', 'k_alarm', 'k_tangga', 'k_brankas', 'n_4', 'evaluasi', 'n_end'];
const CHAPI = ['materi', 'simulasi', 'latihan', 'evaluasi'].map(id => STEPS.indexOf(id));   // indeks 4 bab belajar (kartu judul bab, langkah di menu)
const STEP_NAME = { n_intro: 'Pembukaan', materi: 'Materi', n_1: 'Menuju Simulasi', simulasi: 'Simulasi', n_2: 'Menuju Latihan', latihan: 'Latihan', n_3: 'Menuju Kasus Nyata', k_alarm: 'Kasus 1: Alarm', k_tangga: 'Kasus 2: Bel Rumah', k_brankas: 'Kasus 3: Brankas', n_4: 'Menuju Evaluasi', evaluasi: 'Evaluasi', n_end: 'Penutup' };
const NEXT_LABEL = { materi: 'LANJUT KE SIMULASI ▶', simulasi: 'LANJUT KE LATIHAN ▶', latihan: 'LANJUT KE EVALUASI ▶', evaluasi: 'LANJUT KE AKHIR CERITA ▶' };
const L = (w, t, e) => [t, e, SK[w] ?? w];   // L('y', 'teks', 'explain')

/* potret statis: ekspresi kode (sama dengan CHARS.expr) -> nama file di assets/img/portraits */
const PORT = {
  sayori: { neutral: 'neutral', calm: 'neutral', happy: 'happ', talk: 'wah', cheer: 'yeah', sad: 'concern', shock: 'ooh', down: 'concern' },
  yuri: { neutral: 'neutral', breath: 'neutral', shy: 'blush', talk: 'smile', happy: 'happy', explain: 'ahaha', shock: 'ahh', down: 'ehh' },
  natsuki: { neutral: 'neutral', smug: 'happy', talk: 'wah', happy: 'wah', angry: 'angy', hmph: 'hmmph', shock: 'what', down: 'sick' },
  monika: { neutral: 'neutral', talk: 'neutral', happy: 'ahaha', cheer: 'ahh', wink: 'ahh', shock: 'eeh', down: 'upset' }
};
/* label ekspresi -> kumpulan potret/sprite yang berputar (Story saja), supaya label yang sama tidak selalu menampilkan wajah yang sama.
   Isi kumpulan disesuaikan watak: Sayori ceria & jahil, Yuri pemalu & pemikir, Natsuki ekspresif & tsundere, Monika percaya diri & hangat. null (sprite) = sprite asli. */
const POOL = {
  sayori: { talk: ['wah', 'neutral', 'happ'], happy: ['happ', 'yeah', 'wah'], cheer: ['yeah', 'wah', 'ooh'], calm: ['neutral', 'happ'], playful: ['wah', 'yeah'], wink: ['yeah'], pout: ['grumpy'], sad: ['concern', 'ehh'], down: ['concern', 'ehh'], worry: ['ehh', 'concern'], shy: ['ehh', 'neutral'] },
  yuri: { talk: ['smile', 'neutral'], explain: ['ahaha', 'smile', 'neutral'], happy: ['happy', 'smile'], shy: ['blush', 'ehh'], calm: ['neutral', 'smile'], down: ['ehh', 'blush'] },
  natsuki: { talk: ['wah', 'neutral', 'happy'], smug: ['happy', 'neutral'], happy: ['wah', 'happy'], angry: ['angy', 'sick'], hmph: ['hmmph', 'neutral'], grump: ['hmmph', 'angy'], shy: ['hmmph', 'neutral'], down: ['sick'] },
  monika: { talk: ['neutral', 'ahaha'], happy: ['ahaha', 'ahh'], cheer: ['ahh', 'ahaha'], calm: ['neutral', 'ahaha'], wink: ['ahh'], down: ['upset', 'eeh'], shy: ['eeh', 'ahaha'] }
};
const CYC = {}, nextOf = (pool, key) => pool[CYC[key] = ((CYC[key] ?? -1) + 1) % pool.length];
const portSrc = (k, e) => { const pl = POOL[k][e] || PORT[k][e] && [PORT[k][e]]; return `assets/img/portraits/${k}_${pl ? nextOf(pl, k + e) : 'neutral'}.webp` };
const PCACHE = {};   // satu objek Image per potret, dibuat sekali & didecode di awal (dulu: new Image() tiap ganti ekspresi + fade 160ms)
const getPort = src => PCACHE[src] ??= (() => { const i = new Image(); i.src = src; i.decode && i.decode().catch(() => { }); return i })();
const preloadPortraits = () => { Object.keys(PORT).forEach(k => new Set([...Object.values(PORT[k]), ...Object.values(POOL[k]).flat()]).forEach(n => getPort(`assets/img/portraits/${k}_${n}.webp`))); Object.keys(CHARS).forEach(k => getPort(`assets/img/sprites/${k}.webp`)) };

/* kemajuan cerita (localStorage: tkm_story) */
/* v33 menyisipkan 4 langkah (3 kasus + jembatan) sebelum Evaluasi: simpanan lama (tanpa v) digeser sekali */
Story.prog = () => {   // v64: simpanan rusak (bukan objek, langkah di luar daftar, angka salah tipe) dibaca sebagai belum mulai atau dibetulkan; dulu langkah rusak membuat go(undefined) mengunci navigasi
  const p = store.get(Story.key, null, isObj), fresh = () => ({ step: 0, done: false, lat: null, ev: null, v: 2 }), num = (v, hi) => Number.isInteger(v) && v >= 0 && v <= hi ? v : null;
  if (!p || !nat(p.step)) return fresh();
  if (p.v !== 2) { if (p.step >= 7) p.step += 4; p.v = 2; if (p.step < STEPS.length) Story.save(p) }
  if (p.step >= STEPS.length) return fresh();
  p.done = !!p.done; p.lat = num(p.lat, 8); p.ev = num(p.ev, EVAL_N); p.kasus = num(p.kasus, 3) ?? 0;
  return p
};
Story.save = p => store.set(Story.key, p);
Story.start = fresh => { const p = Story.prog(); if (fresh) { p.step = 0; Story.save(p) } Story.on = true; preloadPortraits(); preloadExpr(); go(STEPS[p.step]) };
Story.advance = () => { const p = Story.prog(); p.step = Math.min(p.step + 1, STEPS.length - 1); Story.save(p); Story.on = true; go(STEPS[p.step]) };
/* v50: kartu bab layar penuh, satu rancangan per bab (gaya: bagian "v50" di style.css).
   Kartu tampil SEBELUM adegan bab dibuat: go() menyerahkan run() ke sini, dan run() dipanggil tepat saat kartu mulai menutup,
   jadi dialog tidak mengetik di balik kartu. Lewati: klik, ketuk, Enter, Spasi atau Esc (setelah 0,5 dtk). */
const chapImg = f => `<img class="c_cp" src="assets/img/portraits/${f}.webp" alt="" draggable="false">`;
const chapSch = () => {   // rangkaian AND: saklar A dan B -> gerbang -> lampu
  const W = { A: 'M20 14H58V23H73', B: 'M20 46H58V37H73', Y: 'M103 30H136' };
  const rays = [0, 1, 2, 3, 5, 6, 7].map(k => { const a = k * Math.PI / 4, c = Math.cos(a), s = Math.sin(a); return `<path d="M${146 + c * 11.5} ${30 + s * 11.5}L${146 + c * 15} ${30 + s * 15}"/>` }).join('');
  return `<svg class="c_sch c_h" viewBox="0 0 160 60" aria-hidden="true"><g>
    ${Object.values(W).map((d, k) => `<path class="c_wd" style="--k:${k}" pathLength="1" d="${d}"/>`).join('')}
    <path class="c_gt" d="M73 15H88A15 15 0 0 1 88 45H73Z"/>
    ${[['a', 10, 14], ['b', 42, 46]].map(([k, y, cy]) => `<rect class="c_sw c_${k}" x="6" y="${y}" width="14" height="8" rx="4"/><circle class="c_kn c_${k}" cx="16" cy="${cy}" r="2.6"/>`).join('')}
    ${Object.entries(W).map(([k, d]) => `<path class="c_wl c_${k}" pathLength="1" d="${d}"/>`).join('')}
    <g class="c_ry">${rays}</g><circle class="c_lp" cx="146" cy="30" r="8"/></g>
    <text x="13" y="7.6">A</text><text x="13" y="39.6">B</text><text x="146" y="49">Bab 2 dari 4</text></svg>`;
};
const CHAPS = {
  materi: {
    hold: 2700, out: 620,
    html: () => `<div class="c_bk"><section class="c_pg c_l"><h2 class="c_ct">Materi</h2><p class="c_cs">Sayori mengajakmu membaca ${MATERI.length} halaman, dari rangkaian logika sampai tabel kebenaran.</p>${chapImg('sayori_happ')}</section>
      <section class="c_pg c_r"><h3>Daftar halaman</h3><ol class="c_toc">${MATERI.map((m, i) => `<li style="--i:${i}"><span>${m.t}</span><i></i><b>${i + 1}</b></li>`).join('')}</ol></section>
      <i class="c_rb"><small>Bab</small><b>1</b><small>dari 4</small></i></div>`
  },
  simulasi: {
    hold: 2700, out: 650,
    html: () => `${chapSch()}<div class="c_tx"><h2 class="c_ct">Simulasi</h2><p class="c_cs">Yuri menyiapkan papan rangkaian. Ubah masukannya, lihat keluarannya.</p></div>${chapImg('yuri_smile')}`,
    pre(c) {   // titik lampu: kartu menutup seperti diafragma ke arah lampu yang menyala
      const r = Layout.box($('.c_lp', c)), s = Layout.box(c);
      c.style.setProperty('--lx', ((r.l + r.w / 2 - s.l) / s.w * 100).toFixed(1) + '%'); c.style.setProperty('--ly', ((r.t + r.h / 2 - s.t) / s.h * 100).toFixed(1) + '%');
    }
  },
  latihan: {
    hold: 2500, out: 520,
    html: () => `${chapImg('natsuki_wah')}<div class="c_sl"><h2 class="c_ct">Latihan</h2><p class="c_cs">Soal acak dari semua materi. Salah tidak mengurangi apa pun, jadi boleh coba lagi.</p></div><p class="c_bn">Bab 3 dari 4</p>`
  },
  evaluasi: {
    hold: 2800, out: 600,
    html: () => `${chapImg('monika_neutral')}<p class="c_cs c_cr">Monika menutup bab terakhir. Kerjakan semua soal, lalu lihat nilaimu.</p>
      <article class="c_sh"><header><h2 class="c_ct">Evaluasi</h2><span>Bab 4 dari 4</span></header>
      <dl><div class="c_rw"><dt>Jumlah soal</dt><dd>${EVAL_N}</dd></div><div class="c_rw"><dt>Waktu tiap soal</dt><dd>${EVAL_TIME} detik</dd></div><div class="c_rw"><dt>Nyawa</dt><dd>3</dd></div><div class="c_rw"><dt>Hasil akhir</dt><dd>Nilai dan kategori</dd></div></dl>
      <svg class="c_rg" viewBox="0 0 40 40" aria-hidden="true"><circle class="c_r0" cx="20" cy="20" r="16"/><circle class="c_r1" cx="20" cy="20" r="16" pathLength="100" transform="rotate(-90 20 20)"/><text class="c_n" x="20" y="24.4">${EVAL_TIME}</text><text class="c_u" x="20" y="31">detik</text></svg>
      <div class="c_st" aria-hidden="true">SIAP</div></article>`
  }
};
Story.chap = async (id, run, fade) => {   // selalu memanggil run() tepat sekali; kartu hanya untuk 4 bab di Mode Cerita
  const n = CHAPI.indexOf(STEPS.indexOf(id)) + 1, K = CHAPS[id]; let ran = false, bad = false, c; const go1 = () => { if (!ran) { ran = true; try { run() } catch (e) { bad = true; throw e } } };
  if (!Story.on || !n || !K) return go1();
  try {
    const rm = matchMedia('(prefers-reduced-motion:reduce)').matches;
    c = document.createElement('div'); c.className = 'chap'; c.dataset.s = id; c.setAttribute('role', 'status'); c.setAttribute('aria-label', `Bab ${n} dari 4: ${STEP_NAME[id]}`);
    c.innerHTML = `${K.html()}<p class="chint" aria-hidden="true">${document.body.classList.contains('m') ? 'Ketuk untuk lanjut' : 'Klik atau tekan Enter untuk lanjut'}</p>`;
    await Promise.race([Promise.all($$('img', c).map(i => i.decode ? i.decode().catch(() => { }) : 0)), wait(400)]);   // potret sudah di cache; jangan sampai muncul belakangan
    $('#stage').append(c); void c.offsetWidth; fade.classList.remove('on');   // kartu menutup layar lebih dulu, baru layar hitam diangkat
    const t0 = performance.now();
    await new Promise(done => {
      const end = () => { clearTimeout(tm); removeEventListener('keydown', key, true); c.removeEventListener('click', skip); done() },
        skip = () => { if (performance.now() - t0 > 500) end() },
        key = e => { if (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); skip() } },
        tm = setTimeout(end, rm ? 1500 : K.hold);
      c.addEventListener('click', skip); addEventListener('keydown', key, true);
    });
    K.pre?.(c); go1(); await wait(16); c.classList.add('out'); await wait(rm ? 200 : K.out);
  } catch (e) { if (bad) throw e; console.warn('kartu bab', e) }   // v64: galat dari run() (membangun layar) diteruskan ke go(); galat kartu saja cukup dicatat
  finally { c?.remove(); go1() }
};
Story.menuSub = () => { const p = Story.prog(); return p.step > 0 ? `Lanjutkan: ${STEP_NAME[STEPS[p.step]]}` : p.done ? `Selesai · nilai ${p.ev * 10}` : '' };

/* potret kiri (layout diskusi edukasi) */
function makeCast(ptEl) {
  const img = $('img', ptEl), nm = $('.pn', ptEl), cast = {}; let cur = '';
  Object.keys(CHARS).forEach(k => cast[k] = {
    key: k, cfg: CHARS[k],
    setExpression(e) {
      const src = portSrc(k, e), who = ptEl.dataset.k !== k; if (src === cur) return; cur = src;
      if (who) { ptEl.dataset.k = k; nm.textContent = CHARS[k].name; ptEl.style.setProperty('--pc', CHARS[k].color); ptEl.style.setProperty('--pd', CHARS[k].dk); ptEl.style.setProperty('--pp', `url(../assets/img/theme/${k}.webp)`) }
      const show = () => { if (cur !== src) return; img.src = src; if (who) { img.classList.remove('in'); void img.offsetWidth; img.classList.add('in') } };   // gambar sudah di cache -> tampil di frame yang sama; dialog tidak menunggu
      const g = getPort(src); g.complete && g.naturalWidth ? show() : (g.decode ? g.decode().then(show, show) : (g.onload = show))
    }
  });
  return cast;
}

/* kerangka diskusi edukasi mode cerita (pengganti scaffold biasa, API sama) */
Story.scaffold = (id, m = M[id]) => {
  const el = $('#scene'), n = STEPS.indexOf(id), tot = 4, no = CHAPI.indexOf(n) + 1;
  el.classList.add('story'); el.dataset.sec = id;
  el.innerHTML = `<div class="bg" data-b="${m.bg}" style="background-image:url(assets/img/${m.bg}.webp)"></div><div class="top"><button class="btn sm" id="back">◀ MENU</button><b>${m.label}</b><i class="hintc">Cerita ${no}/${tot}</i></div><div id="panel" class="panel"></div><div class="pt"><span class="pn"></span><img alt=""></div><div class="dlg"></div>`;
  const cast = makeCast($('.pt', el)), d = new Dialogue($('.dlg', el), cast[m.key], cast), bags = {}, chatOf = k => (bags[k] ??= bag(D[k].chat))();
  const chat = bag(D[m.key].chat);
  let last = performance.now(); const act = () => { last = performance.now() }, talk = () => { const k = d.ch.key, [t, e] = chatOf(k); d.say([[t, e, k]]) };
  addEventListener('pointerdown', act, true); addEventListener('keydown', act, true);
  const idle = setInterval(() => { if (performance.now() - last > 25000 && !d.typing && !d.q.length) { last = performance.now(); talk() } }, 2000);
  $('.pt', el).onclick = () => { if (d.typing || d.q.length) { d.advance(); return } Snd.sfx('select'); talk() };
  let keyHandler = null;
  $('#back').onclick = () => requestBack('menu');
  bindSceneKeys(d, () => keyHandler, 'menu');
  el.classList.add('on');
  scene = { cleanup() { clearInterval(idle); removeEventListener('pointerdown', act, true); removeEventListener('keydown', act, true); d.destroy(); el.classList.remove('story'); el.innerHTML = ''; document.onkeydown = null } };
  return { ch: cast[m.key], d, panel: $('#panel'), chat, onKey: fn => { keyHandler = fn } };
};

/* adegan cerita: sprite diam + dialog multi-karakter */
const NPOS = { 1: [50], 2: [40, 60], 3: [31, 50, 69], 4: [24, 42, 59, 77] };   // pusat tiap karakter (% lebar layar) menurut jumlah karakter
const NH = { sayori: 687, yuri: 782, natsuki: 628, monika: 793 };               // tinggi sprite (px asli, sudah dipangkas) -> tinggi relatif tetap
/* ekspresi adegan cerita = sprite badan penuh per ekspresi (assets/img/expr/{k}_{nama}.webp, dari lembar ekspresi; sel berwatermark dibuang).
   Label dialog tak terdaftar / tanpa sprite = sprite asli assets/img/sprites/{k}.webp. Tanpa idle: badan tidak bergerak, hanya gambar yang diganti. */
const EX = {
  sayori: { happy: ['happy', 'playful'], cheer: ['playful', 'happy'], talk: ['calm', null, 'happy'], playful: ['playful'], calm: ['calm'], sad: ['sad', 'cry'], down: ['sad'], worry: ['cry', 'sad'], shock: ['shock'], pout: ['kiss'], shy: ['shy'], wink: ['wink'] },
  yuri: { shy: ['shy'], happy: ['happy'], shock: ['shock'], calm: ['calm'], down: ['calm'], talk: [null, 'calm'], explain: [null, 'calm'] },
  natsuki: { happy: ['happy'], smug: ['happy', null], shock: ['shock'], shy: ['shy', 'blush'], hmph: ['hmph', 'grump'], angry: ['grump', 'hmph'], grump: ['grump'], down: ['grump', 'blush'], talk: [null, 'happy'] },
  monika: { happy: ['happy', 'smile'], cheer: ['happy'], talk: ['smile', null], calm: ['smile'], down: ['down'], wink: ['wink'], shock: ['shock'] }
};
const exSrc = (k, e) => { const pl = EX[k][e], n = pl && nextOf(pl, 's' + k + e); return n ? `assets/img/expr/${k}_${n}.webp` : `assets/img/sprites/${k}.webp` };
const preloadExpr = () => Object.keys(EX).forEach(k => new Set(Object.values(EX[k]).flat().filter(Boolean)).forEach(n => getPort(`assets/img/expr/${k}_${n}.webp`)));
function narrScene(id) {
  const A = ST[id], el = $('#scene'), lines = typeof A.lines === 'function' ? A.lines() : A.lines;
  const all = [...lines, ...(A.win || []), ...(A.hints || []), ...(A.ask ? A.ask.opts.flatMap(o => o.lines) : [])], keys = ['sayori', 'yuri', 'natsuki', 'monika'].filter(k => all.some(l => l[2] === k)), pos = NPOS[keys.length];
  el.classList.add('narr'); el.classList.toggle('kz', !!A.kz);
  el.innerHTML = `<div class="bg" data-b="${A.bg}" style="background-image:url(assets/img/${A.bg}.webp)"></div><div class="top"><button class="btn sm" id="back">◀ MENU</button><b>CERITA</b><i class="hintc">${A.title}</i></div>
  <div class="nar">${keys.map((k, i) => `<div class="ns" data-k="${k}" style="--x:${pos[i]}%;--h:${NH[k]}"><img alt="" src="assets/img/sprites/${k}.webp"></div>`).join('')}</div><div id="panel" class="panel npanel"></div><div class="dlg"></div><button class="btn big ngo" hidden>${A.go || 'LANJUT ▶'}</button>`;
  const cast = {}; keys.forEach(k => cast[k] = { key: k, cfg: CHARS[k], setExpression(e) { const im = $(`.ns[data-k=${k}] img`, el), src = exSrc(k, e); if (im && !im.src.endsWith(src)) im.src = src } });
  const d = new Dialogue($('.dlg', el), cast[lines[0][2]], cast); d.base = lines[0][2];
  const vis = new Set(A.reveal ? [lines[0][2]] : keys), place = () => { const ks = keys.filter(k => vis.has(k)); ks.forEach((k, i) => $(`.ns[data-k=${k}]`, el).style.setProperty('--x', NPOS[ks.length][i] + '%')); $$('.ns', el).forEach(n => n.classList.toggle('off', !vis.has(n.dataset.k))) };
  if (A.reveal) place();   // adegan pembuka: hanya pembicara pertama yang tampil, lainnya masuk saat pertama bicara
  d.onSpeaker = k => { if (!vis.has(k)) { vis.add(k); place() } $$('.ns', el).forEach(n => n.classList.toggle('on', n.dataset.k === k)) };
  const goBtn = $('.ngo', el); let finished = false;
  const done = () => { if (finished) return; finished = true; goBtn.hidden = false; if (A.card) { A.card($('#panel', el), d); const ft = $('.kzm', el) || $('.rfoot', el); if (ft) ft.append(goBtn) } if (Story.replay) goBtn.textContent = 'KEMBALI KE PETA ▶'; goBtn.onclick = () => { Snd.sfx('select'); A.next ? A.next() : Story.replay ? Story.leave() : Story.advance() } };
  /* pilihan (A.ask): dialog sampai pertanyaan -> baris pilihan di bawah kotak dialog -> reaksi sesuai pilihan -> sisa dialog (setelah A.skip baris). Tanpa A.ask: perilaku lama. */
  const ask = A.ask, first = ask ? lines.slice(0, ask.at + 1) : lines, rest = ask ? lines.slice(ask.at + 1 + (ask.skip || 0)) : [];
  const graded = !!ask && ask.opts.some(o => o.ok);   // pilihan yang punya ok: true = pertanyaan dengan jawaban benar dan salah. Jawaban salah tidak melanjutkan cerita: pilihannya hilang dan pemain mencoba lagi. Tanpa ok (pertanyaan pendapat): semua pilihan melanjutkan cerita
  let phase = ask ? 0 : 2;   // 0 = sebelum pilihan, 1 = menunggu pilihan, 2 = setelah
  let ro = null;
  const askEnd = () => { if (ro) ro.disconnect(); ro = null; const r = $('.askrow', el); if (r) r.remove(); el.classList.remove('asking'); el.style.removeProperty('--ab') };
  const askUI = () => {
    /* tanpa kartu putih: tombol pilihan satu baris di dalam .dlg, tepat di bawah kotak dialog. Kelas asking menaikkan kotak dialog setinggi baris itu (CSS), tinggi baris dibaca ResizeObserver supaya tetap benar bila teks tombol turun baris atau layar berputar. */
    const R = document.createElement('div'); R.className = 'askrow'; R.setAttribute('role', 'group'); R.setAttribute('aria-label', ask.q);
    R.innerHTML = ask.opts.map((o, i) => `<button class="opt" data-i="${i}">${o.t}</button>`).join('');
    $('.dlg', el).append(R);
    const fitAsk = () => el.style.setProperty('--ab', R.offsetHeight + 'px'); fitAsk(); el.classList.add('asking'); ro = new ResizeObserver(fitAsk); ro.observe(R);
    R.onclick = e => {
      e.stopPropagation(); const b = e.target.closest('.opt'); if (!b) return; const o = ask.opts[+b.dataset.i];   // stopPropagation: klik tombol tidak boleh ikut memajukan dialog (.dlg)
      if (graded) Snd.cue(o.ok ? 'ok' : 'bad'); else Snd.sfx('select');   // pertanyaan benar atau salah: ding atau tetot menggantikan bunyi klik
      if (graded && !o.ok) { b.disabled = true; b.classList.add('bad'); setTimeout(() => b.remove(), 350); d.say(o.lines, after); const nx = $('.opt:not(:disabled)', R); if (nx) nx.focus({ preventScroll: true }); return }   // salah: pilihan itu merah lalu hilang, cerita tidak lanjut (phase tetap 1), pilihan lain tetap sampai yang benar ditekan
      askEnd(); phase = 2; d.say([...o.lines, ...rest], after)
    };
    $('.opt', R).focus({ preventScroll: true });
  };
  const after = () => { if (phase === 0) { phase = 1; askUI() } else if (phase === 2) done() };
  const watch = setInterval(() => { if (!d.typing && !d.q.length && d.shown && phase !== 1) { after(); if (phase === 2) clearInterval(watch) } }, 200);
  d.say(first, after);
  $('#back').onclick = () => requestBack('menu');
  bindSceneKeys(d, () => e => {
    if ((e.key === 'Enter' || e.key === ' ') && !goBtn.hidden && phase === 2 && document.activeElement?.tagName !== 'BUTTON') {
      e.preventDefault(); goBtn.click(); return true;
    }
  }, 'menu');
  $$('.ns', el).forEach(n => n.classList.toggle('on', n.dataset.k === lines[0][2]));
  el.classList.add('on');
  scene = { cleanup() { clearInterval(watch); askEnd(); d.destroy(); el.classList.remove('narr', 'kz'); el.innerHTML = ''; document.onkeydown = null } };
}

/* NASKAH CERITA */
const ST = {
  n_intro: {
    bg: 'DDLCbg', title: 'Ketuk di mana saja untuk lanjut', go: 'MULAI BELAJAR: MATERI ▶', reveal: true,   // karakter masuk satu per satu saat pertama kali bicara
    ask: { at: 16, q: 'Kenapa kamu mau belajar rangkaian logika?', opts: [
      { t: 'Supaya lulus ujian', lines: [L('n', 'Bagus, tujuannya jelas. Aku suka orang yang tahu maunya.', 'smug'), L('s', 'Ujiannya kapan, sih? ...Eh, aku juga belum belajar.', 'worry')] },
      { t: 'Penasaran saja', lines: [L('m', 'Penasaran aja udah cukup buat mulai, kok.', 'happy'), L('y', 'Orang yang penasaran biasanya cepat menangkap. ...Aku senang mendengarnya.', 'shy')] },
      { t: 'Disuruh guru', lines: [L('s', 'Hehe, sama! Awalnya aku juga terpaksa.', 'playful'), L('n', 'Terpaksa juga nggak masalah. Yang penting sampai selesai.', 'hmph')] }
    ] },
    lines: [
      L('s', 'Eh, kamu udah datang! Hai hai! Aku Sayori. Kamu yang mau belajar buat ujian Teknik Kontrol Mekatronika itu, kan?', 'happy'),
      L('s', 'Soalnya... rangkaian logika bikin kepalaku muter-muter. Makanya aku ngajak teman-teman klub belajar bareng. Ayo, ikut!', 'worry'),
      L('s', 'Nah, ini klubku! Biasanya kami baca puisi sambil ngemil di sini. Hari ini kita pakai buat belajar. Duduk di mana aja, ya!', 'cheer'),
      L('s', 'Hmm, yang lain mana ya...? Ah, itu dia! Natsuki!', 'calm'),
      L('n', 'Sayori! Mejanya belum kamu rapiin, tahu! ...Eh? Siapa dia? Oh, yang mau ikut belajar itu?', 'angry'),
      L('s', 'Meja nanti aja! Tamunya dulu, hehe.', 'playful'),
      L('n', 'Aku Natsuki. Kalau mau belajar, jangan setengah-setengah. Aku bikin kartu soal sendiri, lho. B-bukan khusus buat Sayori, ya!', 'hmph'),
      L('s', 'Natsuki, jangan galak dulu! Dia kan baru datang.', 'pout'),
      L('n', 'Aku nggak galak, cuma jujur. ...Beda, kok.', 'grump'),
      L('y', 'M-maaf, aku terlambat... Aku Yuri. Semalam aku merangkum catatan gerbang logika. Kalau mau, boleh dipinjam.', 'shy'),
      L('s', 'Wah, Yuri baik banget! Aku pinjam duluan, ya!', 'wink'),
      L('n', 'Pinjam duluan, bacanya kapan-kapan. Kebiasaanmu banget.', 'smug'),
      L('m', 'Sepertinya semua sudah kumpul. Selamat datang! Aku Monika, ketua klub.', 'calm'),
      L('m', 'Hari ini klub sastra kita nyamar jadi Doki Doki Logic Club. Aturannya cuma satu: nggak ada yang ketinggalan. Yang ragu, tanya. Yang paham, jelasin.', 'happy'),
      L('s', 'Aku bagian yang ragu!', 'cheer'),
      L('n', 'Berarti aku yang jelasin. Pembagian tugas yang adil.', 'smug'),
      L('m', 'Terus, kamu sendiri: kenapa mau belajar rangkaian logika hari ini?', 'talk'),
      L('y', 'Soal urutan belajarnya, sudah kuatur: materi, simulasi, latihan soal, lalu evaluasi.', 'explain'),
      L('n', 'Latihan soal bagianku! Jangan harap aku lembek.', 'smug'),
      L('m', 'Rapi banget urutannya, ya? Kayak ada yang udah nyusun jalan ceritanya buat kita. ...Ahaha, abaikan aja.', 'wink'),
      L('s', 'Pokoknya Materi dulu. Aku duduk di sebelahmu, biar bisa nyontek.', 'cheer')
    ]
  },
  n_1: {
    bg: 'DDLCbg', title: 'Materi selesai', go: 'KE SIMULASI ▶',
    ask: { at: 2, q: 'Gerbang apa yang outputnya 1 hanya kalau semua inputnya 1?', opts: [
      { t: 'AND', ok: true, lines: [L('n', 'Betul, AND! Kamu lebih cepet dari Sayori.', 'happy'), L('s', 'Eh, aku juga mau jawab itu! Beneran!', 'worry'), L('y', 'Dua saklar seri: lampu baru menyala kalau keduanya tertutup. Itu AND.', 'explain')] },
      { t: 'OR', lines: [L('n', 'OR itu cukup satu input yang bernilai 1. Yang dicari AND!', 'angry'), L('s', 'Yah, sama kayak aku... Kita senasib!', 'worry'), L('y', 'Wajar tertukar. OR itu seperti dua saklar paralel: satu saja tertutup, lampu sudah menyala.', 'explain')] },
      { t: 'XOR', lines: [L('y', 'XOR keluarannya 1 kalau kedua input berbeda. Kalau keduanya 1, hasilnya justru 0. Yang dicari AND.', 'explain'), L('n', 'Berani juga jawabanmu. Tapi salah arah.', 'smug')] }
    ] },
    lines: [
      L('y', 'Sebelas halaman sudah selesai. Dasarnya cuma dua nilai: 1 untuk HIGH, 0 untuk LOW. Semua gerbang bekerja di atas itu.', 'calm'),
      L('s', 'Aku juga makin paham, lho! ...Mungkin. Sedikit.', 'happy'),
      L('n', 'Sedikit? Buktikan. Gerbang apa yang outputnya 1 cuma kalau semua inputnya 1?', 'smug'),
      L('s', 'Oke, AND: semua input harus 1. Kutulis di telapak tangan, biar nggak lupa.', 'cheer'),
      L('m', 'Makanya kita lanjut ke Simulasi. Di sana salah tebak nggak ada yang negur, lampunya langsung kasih jawaban.', 'calm'),
      L('y', 'Bagian ini favoritku. Kamu ubah inputnya, lalu lihat sendiri gerbangnya bereaksi.', 'happy')
    ]
  },
  n_2: {
    bg: 'Music_Room', title: 'Simulasi selesai', go: 'KE LATIHAN ▶',
    ask: { at: 6, q: 'Kalau A = 1 dan B = 1, berapa output NAND?', opts: [
      { t: '0', ok: true, lines: [L('n', 'Betul, 0! AND-nya 1, terus dibalik jadi 0.', 'smug'), L('s', 'Wah, aku tadi hampir jawab 1...', 'worry')] },
      { t: '1', lines: [L('n', 'Salah! AND-nya memang 1, tapi NAND membaliknya jadi 0.', 'hmph'), L('y', 'Jebakan klasik: lupa membalik di akhir. Itu yang Natsuki maksud dengan licik.', 'calm')] }
    ] },
    lines: [
      L('n', 'Udah puas mainin gerbang? Sekarang giliranku nguji kamu!', 'smug'),
      L('s', 'Aduh, deg-degan...', 'worry'),
      L('y', 'Tenang. Tadi kamu sudah lihat sendiri pola tiap gerbang. Kalau ragu, bayangkan tabel kebenarannya.', 'calm'),
      L('n', 'Aku siapin delapan soal. Beberapa lumayan licik, jadi siap-siap.', 'smug'),
      L('s', 'Licik?! Natsuki, jangan nakut-nakutin dong!', 'shock'),
      L('n', 'Licik itu maksudnya jebakan buat yang kurang teliti. Ada yang ngira NAND sama kayak AND. Padahal NAND itu AND yang dibalik.', 'hmph'),
      L('n', 'Nah, coba jawab dulu: kalau A = 1 dan B = 1, berapa output NAND?', 'smug'),
      L('y', 'Jebakannya adil, kok. Semuanya bisa dijawab lewat tabel kebenaran.', 'calm'),
      L('m', 'Salah di Latihan tidak mengurangi apa pun, jadi jangan takut mencoba. Jawabanmu juga masih bisa diganti sebelum dicek.', 'happy'),
      L('s', 'Natsuki, tadi katanya nggak galak.', 'playful'),
      L('n', 'D-diam, Sayori! Ayo mulai!', 'shy')
    ]
  },
  n_3: {
    bg: 'Music_Room', title: 'Latihan selesai', go: 'KE KASUS NYATA ▶',
    ask: { at: 4, q: 'Menurutmu, gerbang logika paling sering muncul di mana?', opts: [
      { t: 'Alarm dan sensor', lines: [L('m', 'Tepat. Itu kasus pertama kita.', 'happy'), L('n', 'Jangan senang dulu. Sekarang buktikan sendiri.', 'smug')] },
      { t: 'Tombol dan bel', lines: [L('s', 'Bel rumahku begitu! Nanti kita bahas.', 'cheer'), L('y', 'Itu kasus kedua. Satu bel, dua tombol.', 'happy')] },
      { t: 'Belum kepikiran', lines: [L('y', 'Wajar. Justru itu yang mau kita lihat sekarang.', 'calm'), L('s', 'Aku juga belum kepikiran. Kita lihat bareng aja.', 'happy')] }
    ] },
    lines: [
      L('m', 'Latihan selesai. Sebelum Evaluasi, ada satu hal yang mau kami tunjukkan.', 'calm'),
      L('s', 'Kasus nyata! Ternyata gerbang yang kamu pelajari dipakai di sekitar kita.', 'cheer'),
      L('n', 'Bukan teori doang. Lihat gambar alatnya, jawab, lalu perhatikan sendiri akibatnya.', 'smug'),
      L('y', 'Ada tiga kasus: alarm, bel rumah, dan brankas. Tiap kasus satu alat dan satu gerbang.', 'explain'),
      L('m', 'Sebelum mulai, tebak dulu: menurutmu gerbang logika paling sering muncul di mana?', 'talk'),
      L('y', 'Sebenarnya hampir di mana-mana: alarm, lampu, pintu otomatis, mesin cuci. Semuanya memutuskan sesuatu dari beberapa sinyal.', 'explain'),
      L('s', 'Ayo mulai dari alarm!', 'cheer')
    ]
  },
  n_4: {
    bg: 'Music_Room', title: 'Kasus selesai', go: 'KE EVALUASI AKHIR ▶',
    ask: { at: 5, q: 'Bagaimana perasaanmu menjelang evaluasi?', opts: [
      { t: 'Gugup sedikit', lines: [L('m', 'Wajar. Tarik napas dulu, kerjakan satu per satu.', 'calm'), L('s', 'Aku juga gugup. Dari tadi tanganku dingin.', 'worry')] },
      { t: 'Siap!', lines: [L('n', 'Percaya diri itu bagus. Asal tetap teliti.', 'smug'), L('m', 'Wah, semangatmu nular ke aku.', 'happy')] },
      { t: 'Lapar, mau cupcake', lines: [L('n', 'D-dasar! Ujian dulu, cupcake belakangan!', 'angry'), L('s', 'Hehe, ujung-ujungnya selalu ke cupcake.', 'playful')] }
    ] },
    lines: [
      L('m', 'Tiga kasus selesai. Sekarang bagian yang paling kutunggu: Evaluasi akhir.', 'calm'),
      L('s', 'Aku udah siapin permen keberuntungan!', 'playful'),
      L('n', 'Permen apanya... Kamu udah jauh lebih lancar dari waktu pertama datang. B-bukan berarti aku khawatir, ya!', 'shy'),
      L('m', 'Dua kalimat pertama itu perhatian, Natsuki. Kalimat terakhir pembelaan diri.', 'wink'),
      L('n', 'Monika!', 'angry'),
      L('s', 'Ngomong-ngomong, kamu sendiri gugup nggak menjelang evaluasi?', 'talk'),
      L('y', `Sepuluh soal, tanpa petunjuk, dengan batas ${EVAL_TIME} detik per soal.`, 'calm'),
      L('m', 'Nyawamu ada tiga. Kalau ketiganya hilang karena jawaban salah, Evaluasinya berhenti.', 'calm'),
      L('s', 'Habis ujian kita makan cupcake bareng, ya? Natsuki pasti udah nyiapin!', 'happy'),
      L('n', 'C-cupcake? Memang udah kubuat. Tapi itu hadiah buat yang ngerjain dengan baik, ya!', 'shy'),
      L('y', 'Eh... kalau boleh tahu, rasanya apa?', 'shy'),
      L('n', 'Rahasia sampai ujian selesai.', 'smug'),
      L('m', 'Setelah ini ceritanya tutup. Tinggal teh Yuri dan cupcake Natsuki.', 'wink')
    ]
  },
  n_end: {
    bg: 'DDLCbg', title: 'Akhir cerita', go: 'KEMBALI KE MENU',
    next: () => { Story.on = false; go('menu') },
    lines: () => {
      const p = Story.prog(), r = p.ev ?? 0, N = EVAL_N, hi = r >= 8, mid = r >= 5, g = GRADES.find(x => r >= x.min);
      return [
        L('m', `Evaluasi akhirmu: ${r} dari ${N} benar, nilai ${r * 10}. Kategorinya "${g.t}".`, hi ? 'happy' : 'calm'),
        ...(hi ? [L('s', 'Tadi aku lompat dari kursi pas lihat nilainya! Beneran, kursinya sampai geser.', 'cheer'), L('n', 'Hmph... lumayan. Eh, bagus. Bagus banget, maksudku. Jangan geer!', 'hmph'), L('m', 'Natsuki, itu pujian jujur pertamamu hari ini. Kucatat.', 'wink'), L('n', 'B-bukan pujian! Itu... penilaian objektif!', 'shy'), L('y', 'Coba jelaskan XOR ke temanmu. Kalau dia paham, berarti pemahamanmu memang sudah kuat.', 'happy')]
          : mid ? [L('s', 'Wah, hampir! Tinggal beberapa soal yang masih nyangkut.', 'happy'), L('n', 'Lumayan. Yang salah tinggal dilatih lagi, kan? Latihanku selalu terbuka.', 'smug'), L('s', 'Tapi jangan yang licik-licik lagi, ya...', 'worry'), L('n', 'Justru yang licik itu yang paling berguna.', 'hmph'), L('y', 'Soal yang salah bisa dibuka lewat PEMBAHASAN. Dari situ kelihatan halaman Materi mana yang perlu dibaca ulang.', 'calm')]
            : [L('s', 'Aku pernah dapat lebih rendah dari itu, lho. Kertasnya masih kusimpan.', 'happy'), L('y', 'Materi dan Simulasi bisa dibuka lagi kapan saja. Mulai dari halaman yang soalnya tadi salah.', 'talk'), L('n', 'Jangan nyerah! Aku masih punya setumpuk soal... dan nggak bakal kasihan, ya. Hmph!', 'angry'), L('m', 'Maksud Natsuki: dia bakal nemenin kamu sampai bisa. Dengan cara yang galak.', 'wink'), L('n', 'Aku nggak bilang begitu! ...Tapi ya, begitu.', 'shy')]),
        hi ? L('n', 'Cupcake-nya buat kalian semua. Yang paling gede buat kamu. Anggap aja bonus!', 'happy')
          : mid ? L('n', 'Cupcake-nya tetap ada, kok. Tapi buat dapat dua, kamu harus latihan sekali lagi!', 'smug')
            : L('n', 'Cupcake-nya kusimpan dulu. Kita ulang belajarnya, baru makan bareng. Janji!', 'down'),
        L('s', 'Kalau besok lupa AND sama OR, tanya aku. Kujawab... setelah kucek buku dulu.', 'cheer'),
        L('m', 'Ceritanya sampai di sini. Kalau mau mengulang dari awal, tombolnya ada di kartu hasil.', 'wink')
      ];
    },
    card: panel => {
      const p = Story.prog(), r = p.ev ?? 0, g = GRADES.find(x => r >= x.min);
      panel.innerHTML = `<div class="startcard res" data-t="monika"><h2>HASIL CERITA</h2><div class="rg"><div><b>${p.lat ?? '-'}</b>Latihan /8</div><div><b>${r * 10}</b>Evaluasi</div><div><b>${r / EVAL_N * 100}%</b>Benar</div></div><p class="grade">${g.t}</p><div class="rfoot"><button class="btn" id="again">↻ MAIN CERITA LAGI</button><button class="btn sm" id="dlstory">⬇ UNDUH KARTU</button></div></div>`;
      $('#again', panel).onclick = () => { Snd.sfx('select'); Story.start(true) };
      $('#dlstory', panel).onclick = async e => {
        const b = e.currentTarget; Snd.sfx('select');
        await downloadResultCard({
          filename: 'DDLC-Logic-Club-Cerita.png',
          title: 'TAMAT MODE CERITA',
          scoreText: `${r * 10} / 100`,
          grade: g.t,
          stats: [`Latihan: ${p.lat ?? '-'}/8`, `Evaluasi: ${r}/${EVAL_N}`, `Akurasi: ${Math.round(r / EVAL_N * 100)}%`],
          charKey: 'monika'
        });
        b.textContent = '✓ TERSIMPAN'; setTimeout(() => { if (b.isConnected) b.textContent = '⬇ UNDUH KARTU' }, 1800);
      };
    }
  },

  /* komentar karakter lain di dalam tiap bagian (muncul kontekstual, bukan setiap baris) */
  materi: {
    enter: [L('y', 'Aku ikut. Istilah yang belum jelas, tanyakan saja.', 'talk'), L('n', 'Kalau Sayori salah ngomong, biar aku yang koreksi.', 'smug'), L('s', 'Heii, aku nggak sesering itu salah!', 'pout'), L('m', 'Sudah, sudah. Kita mulai dari halaman pertama.', 'calm')],
    pg: {
      0: [L('m', 'Di pabrik, keputusan seperti ini dipegang PLC. Isinya rangkaian logika yang sama dengan yang kita pelajari.', 'calm'), L('s', 'PLC itu apa? Permen?', 'worry'), L('n', 'Programmable Logic Controller. Alat di panel mesin, bukan permen.', 'angry'), L('y', 'Ia membaca sinyal dari sensor dan tombol, lalu menyalakan atau mematikan motor dan lampu sesuai program.', 'explain')],
      1: [L('s', 'Rangkaian yang di tengah itu namanya gerbang, kan? Kerjanya apa?', 'talk'), L('n', 'Memutuskan. Lihat input, tentukan output. Itu saja.', 'smug'), L('y', 'Input bisa berupa sensor, tombol, atau saklar. Output bisa berupa lampu, motor, atau buzzer.', 'explain')],
      2: [L('y', 'Di rangkaian sungguhan, 0 itu tegangan rendah dan 1 itu tegangan tinggi. Nilai pastinya tidak dipersoalkan, yang dilihat hanya sisi mana.', 'explain'), L('s', 'Berarti tegangan tingginya nggak harus pas satu angka?', 'talk'), L('y', 'Tidak harus. Selama masih di atas batas tinggi, nilainya tetap dibaca 1.', 'calm'), L('n', 'Yang penting jangan ketukar. 0 mati, 1 hidup. Ketukar, kujewer.', 'angry')],
      3: [L('y', 'Di panel mesin, motor baru jalan kalau tombol START ditekan dan pintu pengaman tertutup. Salah satunya tidak terpenuhi, motor diam.', 'explain'), L('s', 'Jadi kalau pintunya masih kebuka, motornya ngambek?', 'playful'), L('n', 'Motornya aman. Kamu juga.', 'hmph')],
      4: [L('s', 'Kalau sensornya ada tiga, satu aja yang aktif udah cukup, ya?', 'talk'), L('n', 'Iya. Syaratnya longgar. Yang susah justru bikin hasilnya jadi 0.', 'smug'), L('y', 'Semua inputnya harus 0 baru hasilnya 0, berapa pun jumlahnya.', 'explain')],
      5: [L('m', 'Di diagram, NOT digambar segitiga dengan lingkaran kecil di ujungnya. Lingkaran itu tanda pembalik.', 'calm'), L('s', 'Kalau lingkarannya ditaruh di ujung gerbang lain, berarti hasilnya dibalik juga?', 'talk'), L('y', 'Tepat. Karena itu NAND dan NOR digambar seperti AND dan OR dengan lingkaran di ujungnya.', 'explain'), L('n', 'Nama lain NOT itu inverter. Hafalkan dua-duanya.', 'hmph')],
      6: [L('y', 'NAND disebut gerbang universal. Semua gerbang lain bisa dibangun hanya dari NAND.', 'explain'), L('s', 'Satu gerbang bisa jadi semuanya? Serius?', 'shock'), L('n', 'Buktikan dulu. Bikin NOT pakai NAND, bisa?', 'smug'), L('y', 'Bisa. Hubungkan kedua input NAND ke sinyal yang sama, hasilnya kebalikan sinyal itu.', 'calm'), L('n', '...Oke. Itu masuk akal.', 'hmph')],
      7: [L('n', 'Coba sebutkan, NOR dan OR bedanya di mana?', 'smug'), L('s', 'OR nyala kalau ada satu yang 1. NOR kebalikannya, jadi... mati kalau ada satu yang 1?', 'worry'), L('y', 'Benar. NOR mati kalau ada satu saja yang 1, dan nyala hanya kalau semuanya 0.', 'explain'), L('n', 'Nah. Dia bisa, kalau mau mikir.', 'hmph')],
      8: [L('y', 'XOR juga dipakai di rangkaian penjumlah. Hasil 1 + 1 di kolom paling kanan itu 0, sama seperti output XOR.', 'explain'), L('s', 'Berarti 1 + 1 itu 0? Kukira 2.', 'worry'), L('y', 'Dalam biner, 2 ditulis 10. Angka paling kanannya 0, itu yang keluar dari XOR.', 'calm'), L('n', 'Angka 1 di depannya urusan pelajaran lain. Jangan tanya sekarang.', 'hmph')],
      9: [L('s', 'XNOR itu... OR yang dibalik?', 'worry'), L('y', 'Itu NOR. XNOR adalah XOR yang dibalik.', 'calm'), L('n', 'Namanya mirip semua, wajar ketukar. Tulis aja: XOR itu beda, XNOR itu sama.', 'happy')],
      10: [L('m', 'Di Simulasi, tabelnya ada di sebelah gerbang dan baris yang aktif disorot waktu kamu ganti input.', 'happy'), L('s', 'Kalau inputnya dua, empat baris. Kalau tiga, enam baris, ya?', 'talk'), L('y', 'Delapan. Tiap tambah satu input, jumlah barisnya jadi dua kali lipat.', 'explain'), L('n', 'Enam dari mana? Dua kali tiga? Itu asal kali-kali.', 'angry'), L('s', 'Aku nggak asal! Aku cuma... memperkirakan.', 'pout')]
    },
    end: [L('m', 'Itu halaman terakhir. Semua materi sudah kamu baca.', 'happy'), L('n', 'Jangan senang dulu. Hafal belum tentu paham.', 'smug'), L('s', 'Aku sih udah paham semuanya. Kecuali XNOR, nanti kutanya Yuri lagi.', 'happy')]
  },
  sim: {
    enter: [L('s', 'Wah, ada lampunya! Boleh aku yang pencet duluan?', 'cheer'), L('y', 'Silakan. Klik kotak A atau B yang bersinar, lalu perhatikan LED-nya.', 'talk'), L('n', 'Lihat tabelnya dulu, baru pencet. Jangan asal, kayak ngetik PIN sambil ngelamun.', 'smug'), L('m', 'Gerbang lain masih gelap. Ubah input AND dulu, nanti OR terbuka, begitu seterusnya. Ceritanya lanjut kalau semua gerbang sudah terbuka.', 'calm')],
    gate: {
      AND: [L('n', 'AND: kalau ada satu saja yang 0, selesai. Mati.', 'smug'), L('s', 'Aku coba A nyala, B mati... lampunya mati! Natsuki benar!', 'shock')],
      OR: [L('s', 'OR itu kayak "mau es krim atau kue?" Dapat salah satu pun senang!', 'playful'), L('n', 'Dan kalau dapat dua-duanya, kamu lebih senang lagi. Outputnya tetap 1, ya.', 'smug')],
      NOT: [L('s', 'Eh, kotak B-nya hilang!', 'shock'), L('m', 'NOT cuma punya satu input, jadi B tidak dipakai. Outputnya selalu kebalikan A.', 'calm')],
      NAND: [L('n', 'Hei, NAND itu AND yang dibalik. Jawab cepat: kapan outputnya 0?', 'smug'), L('s', 'Hmm, kalau semuanya 0?', 'worry'), L('y', 'Hanya ketika A dan B sama-sama 1. Coba klik keduanya dan lihat sendiri.', 'happy')],
      NOR: [L('s', 'NOR... jadi nyala cuma kalau semuanya mati? Aneh, tapi keren!', 'happy'), L('y', 'Betul. Semua inputnya harus 0, baru outputnya 1.', 'calm')],
      XOR: [L('m', 'XOR itu "salah satu, tapi nggak dua-duanya." Perhatikan bedanya sama OR.', 'wink'), L('n', 'Cek baris A = 1, B = 1. OR nyala di situ, XOR mati.', 'smug')],
      XNOR: [L('n', 'Kebalikan XOR. Sama-sama = nyala. Gampang, kan?', 'talk'), L('s', 'Gampang! ...asal kamu nggak nanya aku lima menit lagi.', 'playful')]
    },
    unlock: {
      OR: [L('y', 'OR sudah terbuka. Klik tab OR yang bersinar, lalu ubah inputnya.', 'talk')],
      NOT: [L('s', 'NOT terbuka! Tabnya bersinar, ayo klik. Habis itu pencet kotaknya.', 'cheer')],
      NAND: [L('n', 'NAND terbuka. Tabnya bersinar, klik sana. Jangan cuma dipelototin.', 'smug')],
      NOR: [L('m', 'NOR terbuka. Sama seperti tadi: klik tabnya, lalu ubah inputnya.', 'happy')],
      XOR: [L('s', 'XOR terbuka! Klik tabnya yang bersinar. Setelah ini tinggal satu gerbang lagi.', 'cheer')]
    },
    ok: [L('m', 'Semua gerbang sudah terbuka! Siap lanjut ke Latihan?', 'happy'), L('s', 'Yuk yuk! Natsuki udah nungguin tuh.', 'cheer'), L('n', 'Siapa yang nungguin? Aku cuma... lagi nyiapin soal. Kebetulan di sini.', 'shy')]
  },
  lat: {
    enter: [L('m', 'Latihan ini delapan soal acak. Kalau hasilnya kurang, tinggal diulang, dan soalnya diacak lagi.', 'talk'), L('y', 'Kalau ragu, bayangkan tabel kebenarannya.', 'talk'), L('s', 'Aku nonton dari belakang aja ya. Aku nggak akan bantu, soalnya aku juga belum tentu bisa.', 'cheer'), L('n', 'Diam aja, Sayori! ...Tapi nyemangatin boleh, sedikit.', 'shy')],
    ok: [L('s', 'Benar! Aku hampir loncat dari kursi.', 'cheer'), L('y', 'Tepat. Soalnya cukup menjebak, dan kamu tidak terjebak.', 'happy'), L('m', 'Satu lagi tercatat.', 'happy'), L('n', 'Yang itu memang soal mudah. Tunggu yang berikutnya.', 'smug'), L('s', 'Natsuki, kamu senyum tadi, aku lihat!', 'playful')],
    bad: [L('s', 'Aku juga bakal milih yang itu tadi. Pilihannya mirip-mirip.', 'worry'), L('y', 'Coba lihat petunjuknya. Sering kali kuncinya cuma satu pola sederhana.', 'talk'), L('m', 'Yang tadi sudah dibahas. Fokus ke soal berikutnya.', 'calm'), L('n', 'Baca soalnya lagi, kali ini sampai kata terakhir.', 'hmph')],
    half: { good: [L('m', 'Setengah jalan dan hasilmu bagus. Pertahankan ritmenya.', 'happy'), L('n', 'Jangan sombong dulu. Soal berikutnya sengaja kubuat lebih menjebak.', 'smug')], bad: [L('y', 'Tidak apa-apa. Coba baca soalnya sampai kata terakhir sebelum menjawab.', 'calm'), L('s', 'Masih ada setengah lagi. Masih sempat dibalikkan.', 'cheer')] },
    end: s => [s >= 6 ? L('s', 'Skornya bagus! Habis ini gantian kamu yang ngajarin aku.', 'cheer') : L('s', 'Satu set penuh udah kamu selesaikan. Aku aja belum pernah sampai habis.', 'happy'), s >= 6 ? L('n', 'Lumayan. Tapi aku punya soal yang lebih sulit kalau kamu mau.', 'smug') : L('n', 'Nilainya belum bagus. Ulang aja, soalnya diacak lagi.', 'shy'), L('m', 'Satu set udah selesai. Kalau siap, kita lanjut ke Evaluasi.', 'talk')]
  },
  eval: {
    enter: [L('n', 'Evaluasi, ya? Kali ini nggak ada hint dariku. Jangan ngandelin aku!', 'smug'), L('y', 'Baca tiap soal sampai selesai. Banyak kesalahan terjadi di kata terakhir.', 'talk'), L('s', 'Tarik napas dulu. Aku selalu lupa itu waktu ujian.', 'playful'), L('m', 'Natsuki bilang tanpa hint, tapi dia yang paling gelisah.', 'wink'), L('n', 'A-aku nggak gelisah!', 'shy')],
    half: [L('s', 'Udah setengah. Aku udah ngantuk, tapi kamu jangan.', 'cheer'), L('y', 'Ritmemu masih konsisten. Pertahankan.', 'explain'), L('n', 'Setengahnya lagi bukan alasan buat santai. Teliti!', 'hmph')],
    swap: [L('n', 'Yakin mau diganti? Hmph... terserah, itu hakmu.', 'grump'), L('m', 'Ganti jawaban itu boleh. Asal ada alasannya, bukan cuma karena ragu.', 'calm')],
    end: s => [s >= 7 ? L('n', 'Bagus juga. Jangan senang dulu!', 'smug') : L('n', 'Masih bisa lebih baik. Lihat PEMBAHASAN.', 'talk'), L('s', s >= 7 ? 'Natsuki, kamu senyum lagi!' : 'Tos dulu. Nanti aku yang traktir es krim.', s >= 7 ? 'playful' : 'cheer'), L('y', 'Soal yang salah tadi bisa dibuka lewat PEMBAHASAN.', 'calm')]
  }
};

/* KASUS NYATA (v98): tiap kasus punya gambar benda dan gambar gerbang. Dua jenis soal: "tebak hasil" (gerbang sudah terpasang, pemain menebak keadaan alat) dan "pilih gerbang" (pemain memilih gambar gerbang, lalu melihat akibatnya pada alat).
   k = satu-satunya karakter di kotak kiri; g = gerbang yang benar; sw = masukan [nama, teks saat 0, teks saat 1, gambar]; out = alat [nama, teks saat 0, teks saat 1, gambar].
   guess = urutan keadaan masukan yang ditanyakan (soal tebak hasil); opts = pilihan gerbang, demo = posisi yang diperlihatkan saat jawaban benar, bad = komentar saat salah pilih. */
const KASUS = {
  k_alarm: {
    no: 1, k: 'natsuki', title: 'Kasus 1 dari 3: Alarm toko', go: 'KASUS BERIKUTNYA ▶', name: 'ALARM TOKO KUE', g: 'NOT', guess: [0, 1],
    rule: 'Gerbang ini menerima <b>1</b> kalau pintu tertutup, <b>0</b> kalau terbuka.',
    sw: [['Pintu', 'Terbuka', 'Tertutup', 'door']], out: ['Alarm', 'Diam', 'Bunyi', 'bell'],
    end: 'Alarm bunyi kalau pintu <b>TIDAK</b> tertutup. <b>NOT</b> membalik sinyal.',
    lines: [L('n', 'Ini alarm toko kueku. Gerbang NOT sudah terpasang. Coba tebak, alarmnya bunyi atau diam?', 'happy')],
    next: [L('n', 'Benar! Sekarang pintunya kututup. Alarmnya gimana?', 'happy')],
    bad: [[L('n', 'Bukan. Pintunya terbuka, masukannya 0. NOT membalik 0 jadi 1.', 'hmph')], [L('n', 'Bukan. Pintunya tertutup, masukannya 1. NOT membalik 1 jadi 0.', 'hmph')]],
    win: [L('n', 'Pintar. Pintu ditutup, alarm diam. Pintu dibuka, alarm bunyi. NOT itu selalu membalik.', 'smug')]
  },
  k_tangga: {
    no: 2, k: 'sayori', title: 'Kasus 2 dari 3: Bel rumah', go: 'KASUS BERIKUTNYA ▶', name: 'BEL RUMAH', g: 'OR', opts: ['AND', 'OR', 'NAND'], demo: [1, 0],
    rule: 'Bel harus bunyi kalau tombol depan <b>ATAU</b> tombol belakang ditekan.',
    sw: [['Tombol depan', 'Lepas', 'Ditekan', 'btn'], ['Tombol belakang', 'Lepas', 'Ditekan', 'btn']], out: ['Bel', 'Diam', 'Bunyi', 'bell'],
    end: 'Benar, ini <b>OR</b>. Sekarang coba tekan tombolnya.',
    lines: [L('s', 'Rumahku punya tombol bel di depan dan di belakang. Bantu pasang gerbangnya, ya!', 'cheer')],
    bad: { AND: [L('s', 'Tombol depan udah ditekan, tapi belnya diam! Tamunya nunggu terus.', 'worry')], NAND: [L('s', 'Eh? Nggak ada yang nekan, tapi belnya bunyi sendiri!', 'shock')] },
    win: [L('s', 'Yeay! Satu tombol aja udah cukup buat bunyiin bel. Itu OR!', 'happy')]
  },
  k_brankas: {
    no: 3, k: 'monika', title: 'Kasus 3 dari 3: Brankas klub', go: 'KE PENUTUP KASUS ▶', name: 'BRANKAS KLUB', g: 'AND', opts: ['NAND', 'OR', 'AND'], demo: [1, 1],
    rule: 'Brankas hanya boleh terbuka kalau kunci ketua <b>DAN</b> kunci wakil diputar.',
    sw: [['Kunci ketua', 'Diam', 'Diputar', 'key'], ['Kunci wakil', 'Diam', 'Diputar', 'key']], out: ['Brankas', 'Terkunci', 'Terbuka', 'lock'],
    end: 'Benar, ini <b>AND</b>. Sekarang coba putar kuncinya.',
    lines: [L('m', 'Ini brankas uang kas kita, kuncinya ada dua. Pilih gerbang yang membuatnya aman.', 'calm')],
    bad: { OR: [L('m', 'Lihat, baru satu kunci diputar tapi brankasnya sudah terbuka. Itu tidak aman.', 'down')], NAND: [L('m', 'Belum ada kunci yang diputar, tapi brankasnya terbuka. Siapa pun bisa ambil uang kas.', 'shock')] },
    win: [L('m', 'Satu kunci saja tidak cukup, harus dua-duanya. Itu AND.', 'wink')]
  }
};
/* gambar benda sederhana. v: 0, 1, atau null (belum diketahui) */
function benda(kind, v) {
  const P = (d, fill = 'none', w = 4) => `<path d="${d}" fill="${fill}" stroke="var(--ink)" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`,
    C = (x, y, r, fill) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="var(--ink)" stroke-width="3"/>`, off = '#d8d4dc';
  const art = {
    door: () => v ? P('M20 8H60V74H20Z', '#d99a63') + C(50, 42, 4, '#ffe680') : P('M20 8H60V74H20Z', '#5a3d52') + P('M20 8L40 18V66L20 74Z', '#d99a63') + C(35, 43, 3, '#ffe680'),
    bell: () => P('M40 12C27 12 23 24 23 36C23 50 15 54 14 60H66C65 54 57 50 57 36C57 24 53 12 40 12Z', v ? '#ffcf3f' : off) + C(40, 68, 6, v ? '#ffcf3f' : off) + (v ? P('M12 20Q4 32 12 44') + P('M68 20Q76 32 68 44') : ''),
    lock: () => P(v ? 'M28 38V20a12 12 0 0 1 24 0v5' : 'M28 38V27a12 12 0 0 1 24 0v11') + P('M17 38H63V74H17Z', v === 1 ? '#8fe08f' : v === 0 ? '#ffcf3f' : off) + C(40, 53, 5, 'var(--ink)') + P('M40 55V64'),
    key: () => `<g transform="rotate(${v ? 90 : 0} 40 40)">${C(40, 22, 14, '#ffcf3f')}${C(40, 22, 5, '#fff')}${P('M40 36V70M40 58H52M40 68H50', 'none', 6)}</g>`,
    btn: () => P('M12 54H68V72H12Z', off) + P(v ? 'M24 54V46Q40 40 56 46V54Z' : 'M24 54V32Q40 22 56 32V54Z', '#ff6b81')
  };
  return `<svg class="kzpic" viewBox="0 0 80 80" aria-hidden="true">${art[kind]()}</svg>`;
}
function kasusScene(id) {
  const c = KASUS[id], S = Story.scaffold('materi', { label: 'KASUS', key: c.k, bg: 'DDLCbg' }), v = c.sw.map(() => 0); let shown = c.guess ? c.g : null, solved = false, r = 0;
  const res = (g, x) => g === 'NOT' ? F.NOT(x[0]) : F[g](x[0], x[1]);
  const card = (kind, val, name, text) => `${benda(kind, val)}<small>${name}</small><b>${text}</b>`;
  if (c.guess) v[0] = c.guess[0];
  $('.hintc').textContent = c.title;
  const opts = c.guess ? [1, 0].map(x => `<button class="kzopt" data-x="${x}">${benda(c.out[3], x)}<b>${c.out[1 + x]}</b></button>`) : c.opts.map(g => `<button class="kzopt" data-x="${g}">${circ(g, null, { alt: 'Gambar gerbang ' + g })}<b>${g}</b></button>`);
  S.panel.innerHTML = `<div class="board kz"><div class="bt">${c.name}</div><div class="bb"><p class="kzd">${c.rule}</p>
    <div class="kzc"><div class="kzin">${c.sw.map((s, k) => `<button class="kzsw" data-k="${k}"></button>`).join('')}</div><span aria-hidden="true">➜</span><div class="kzg"></div><span aria-hidden="true">➜</span><div class="kzout" role="status"></div></div>
    <p class="kzq" aria-live="polite"></p><div class="kzo">${opts.join('')}</div></div></div>
    <div class="nav kzn"><button class="btn big ngo" hidden>${Story.replay ? 'KEMBALI KE PETA ▶' : c.go}</button></div>`;
  const P = S.panel, go = $('.ngo', P), q = $('.kzq', P), ask = () => `${c.sw[0][0]} <b>${c.sw[0][1 + v[0]].toLowerCase()}</b>. Alarmnya bunyi atau diam?`;
  let answered = false;   // soal tebak hasil: hasil alat baru terlihat setelah dijawab benar
  const draw = () => {
    $$('.kzsw', P).forEach((b, k) => { b.innerHTML = card(c.sw[k][3], v[k], c.sw[k][0], c.sw[k][1 + v[k]]); b.classList.toggle('on', !!v[k]); b.setAttribute('aria-pressed', !!v[k]); b.disabled = c.guess ? !solved : !shown });
    const o = shown && (!c.guess || answered) ? res(shown, v) : null, out = $('.kzout', P);
    out.innerHTML = card(c.out[3], o, c.out[0], o == null ? '?' : c.out[1 + o]); out.classList.toggle('on', !!o);
    $('.kzg', P).innerHTML = shown ? `${circ(shown, null, { alt: 'Gerbang ' + shown })}<small>${shown}</small>` : '<b>?</b>';
  };
  const win = () => { solved = true; go.hidden = false; q.innerHTML = c.end; Story.record('kasus', Math.max(Story.prog().kasus || 0, c.no)); S.d.say(c.win) };
  const nextAsk = () => { r++; answered = false; v[0] = c.guess[r]; q.innerHTML = ask(); $$('.kzopt', P).forEach(b => { b.disabled = false; b.classList.remove('ok', 'bad') }); draw() };
  P.onclick = e => {
    const t = e.target.closest('.kzsw'), a = e.target.closest('.kzopt');
    if (t && !t.disabled) { v[+t.dataset.k] ^= 1; Snd.sfx(v[+t.dataset.k] ? 'metronomeBar' : 'metronomeBeat'); draw(); return }
    if (!a || a.disabled || solved) return;
    const x = c.guess ? +a.dataset.x : a.dataset.x, ok = x === (c.guess ? res(c.g, v) : c.g);
    Snd.cue(ok ? 'ok' : 'bad'); a.classList.add(ok ? 'ok' : 'bad');
    if (c.guess) {
      if (!ok) { a.disabled = true; S.d.say(c.bad[r]); return }
      answered = true; $$('.kzopt', P).forEach(b => b.disabled = true);
      if (r + 1 < c.guess.length) { draw(); S.d.say(c.next); q.innerHTML = 'Benar!'; setTimeout(() => { if (a.isConnected) nextAsk() }, 1600); return }
      win();
    } else {
      shown = x;
      if (ok) { c.demo.forEach((n, k) => v[k] = n); $$('.kzopt', P).forEach(b => b.disabled = true); win() }
      else {   // salah pilih: pasang posisi pertama tempat gerbang pilihan berbeda dari gerbang yang benar, supaya akibatnya langsung terlihat
        const bad = [[0, 0], [1, 0], [0, 1], [1, 1]].find(y => res(x, y) !== res(c.g, y)); bad.forEach((n, k) => v[k] = n);
        a.disabled = true; q.innerHTML = 'Belum tepat. Lihat alatnya, lalu pilih gambar lain.'; S.d.say(c.bad[x]);
      }
    }
    draw();
  };
  go.onclick = () => { Snd.sfx('select'); Story.replay ? Story.leave() : Story.advance() };
  q.innerHTML = c.guess ? ask() : 'Gerbang mana yang cocok?'; draw(); S.d.say(c.lines);
}
Object.keys(KASUS).forEach(id => SC[id] = () => kasusScene(id));

/* pengait ke scene (dipanggil dari app.js; semuanya [] / no-op bila Mode Cerita mati) */
const SL = {
  enter: k => Story.on ? ST[k].enter : [],
  materiPage: (p, first) => Story.on && first ? (ST.materi.pg[p] || []) : [],
  materiEnd: () => Story.on ? ST.materi.end : [],
  gate: (g, first) => Story.on && first ? ST.sim.gate[g] : [],
  lat: (k, a) => Story.on ? (k === 'ok' || k === 'bad' ? (Math.random() < .4 ? [pick(ST.lat[k])] : []) : k === 'half' ? ST.lat.half[a ? 'good' : 'bad'] : ST.lat.end(a)) : [],
  eval: (k, a) => Story.on ? (k === 'half' ? [pick(ST.eval.half)] : k === 'swap' ? (Math.random() < .5 ? ST.eval.swap : []) : ST.eval.end(a)) : []
};

/* tombol "lanjut cerita" yang muncul hanya setelah aktivitas wajib selesai */
Story.contBtn = (id, label = NEXT_LABEL[id]) => { const b = document.createElement('button'); b.className = 'btn big contstory'; b.textContent = label; b.onclick = () => { Snd.sfx('select'); Story.advance() }; return b };
Story.leave = () => { Story.replay = false; Story.on = false; go('peta') };
Story.record = (k, v) => { const p = Story.prog(); p[k] = v; Story.save(p) };

SC.n_intro = () => narrScene('n_intro'); SC.n_1 = () => narrScene('n_1'); SC.n_2 = () => narrScene('n_2'); SC.n_3 = () => narrScene('n_3'); SC.n_4 = () => narrScene('n_4');
SC.n_end = () => { const p = Story.prog(); p.step = 0; p.done = true; Story.save(p); Ach.add('tm', Date.now()); narrScene('n_end') };

/* v78: di Mode Cerita, mengetuk di mana saja memajukan dialog, sama seperti mengetuk kotak dialognya. Pengecekan dilakukan di fase capture, sebelum handler lain mengubah isi layar. Yang dilewati: tombol, tab, saklar, pilihan, kartu bab, kotak dialog dan potret (semuanya berkursor tangan atau berupa kontrol), karena masing-masing sudah punya handler sendiri. Target yang sudah lepas dari halaman dan layar penutup peralihan (#fade) juga dilewati, supaya ketukan saat berpindah layar tidak mengenai dialog yang akan dibuang. */
document.addEventListener('click', e => {
  const d = Dialogue.cur, t = e.target;
  if (!Story.on || !d || d.dead || !d.el.isConnected || !t.isConnected || t.id === 'fade' || t.closest('.modal-bg,button,a,input,select,textarea,label,summary,[role=button],[tabindex]') || getComputedStyle(t).cursor === 'pointer') return;
  d.advance();
}, true);
