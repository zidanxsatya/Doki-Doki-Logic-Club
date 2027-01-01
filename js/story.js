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
  el.classList.add('narr'); el.classList.toggle('kz', !!A.kz); el.classList.toggle('bad', !!A.lock);
  el.innerHTML = `<div class="bg" data-b="${A.bg}" style="background-image:url(assets/img/${A.bg}.webp)"></div><div class="top"><button class="btn sm" id="back">◀ MENU</button><b>CERITA</b><i class="hintc">${A.title}</i></div>
  <div class="nar">${keys.map((k, i) => `<div class="ns" data-k="${k}" style="--x:${pos[i]}%;--h:${NH[k]}"><img alt="" src="${A.src ? A.src() : `assets/img/sprites/${k}.webp`}"></div>`).join('')}</div><div id="panel" class="panel npanel"></div><div class="dlg"></div><button class="btn big ngo" hidden>${A.go || 'LANJUT ▶'}</button>`;
  const cast = {}; keys.forEach(k => cast[k] = { key: k, cfg: CHARS[k], setExpression(e) { const im = $(`.ns[data-k=${k}] img`, el), src = A.src ? A.src(e) : exSrc(k, e); if (im && !im.src.endsWith(src)) im.src = src } });
  const d = new Dialogue($('.dlg', el), cast[lines[0][2]], cast); d.base = lines[0][2];
  const vis = new Set(A.reveal ? [lines[0][2]] : keys), place = () => { const ks = keys.filter(k => vis.has(k)); ks.forEach((k, i) => $(`.ns[data-k=${k}]`, el).style.setProperty('--x', NPOS[ks.length][i] + '%')); $$('.ns', el).forEach(n => n.classList.toggle('off', !vis.has(n.dataset.k))) };
  if (A.reveal) place();   // adegan pembuka: hanya pembicara pertama yang tampil, lainnya masuk saat pertama bicara
  d.onSpeaker = k => { if (!vis.has(k)) { vis.add(k); place() } $$('.ns', el).forEach(n => n.classList.toggle('on', n.dataset.k === k)) };
  const goBtn = $('.ngo', el); let finished = false;
  const done = () => { if (finished) return; finished = true; if (!A.lock) goBtn.hidden = false; if (A.card) { A.card($('#panel', el), d); const ft = $('.kzm', el) || $('.rfoot', el); if (ft) ft.append(goBtn) } if (Story.replay) goBtn.textContent = 'KEMBALI KE PETA ▶'; goBtn.onclick = () => { Snd.sfx('select'); A.next ? A.next() : Story.replay ? Story.leave() : Story.advance() } };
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
  const wait1 = setTimeout(() => d.say(first, after), A.lock ? 1400 : 0);   // bad ending: dialog mulai setelah glitch selesai
  $('#back').onclick = () => requestBack('menu');
  bindSceneKeys(d, () => e => {
    if (A.lock && e.key === 'Escape') return true;   // tidak bisa keluar lewat Esc: hanya tombol OK
    if (!A.lock && !$('.gift', el) && (e.key === 'Enter' || e.key === ' ') && !goBtn.hidden && phase === 2 && document.activeElement?.tagName !== 'BUTTON') {
      e.preventDefault(); goBtn.click(); return true;
    }
  }, 'menu');
  $$('.ns', el).forEach(n => n.classList.toggle('on', n.dataset.k === lines[0][2]));
  el.classList.add('on');
  scene = { cleanup() { clearTimeout(wait1); clearInterval(watch); askEnd(); d.destroy(); el.classList.remove('narr', 'kz', 'bad'); el.innerHTML = ''; document.onkeydown = null } };
}

/* NASKAH CERITA */
const ST = {
  n_intro: {
    bg: 'DDLCbg', title: 'Ketuk di mana saja untuk lanjut', go: 'MULAI BELAJAR: MATERI ▶', reveal: true,   // karakter masuk satu per satu saat pertama kali bicara
    ask: { at: 16, q: 'Kenapa kamu mau belajar rangkaian logika?', opts: [
      { t: 'Supaya lulus ujian', lines: [L('n', 'Hmph, akhirnya ada yang tujuannya jelas! Belajar emang harus pakai target, jangan cuma ikut-ikutan!', 'smug'), L('s', 'E-eh, ujiannya kapan sih?! Aku aja belum buka buku lagi, ehehe~', 'worry')] },
      { t: 'Penasaran saja', lines: [L('m', 'Penasaran justru alasan paling asyik buat mulai kok.', 'happy'), L('y', 'B-benar sekali... biasanya hal yang dimulai dari rasa ingin tahu jauh lebih melekat. Aku senang mendengarnya.', 'shy')] },
      { t: 'Disuruh guru', lines: [L('s', 'Ehehe~ sama dong! Awalnya aku juga gara-gara tugas kelas!', 'playful'), L('n', 'Tch, ya udah nggak masalah. Yang penting sekarang dikerjain beneran, jangan cuma bengong!', 'hmph')] }
    ] },
    lines: [
      L('s', 'Eh, kamu udah dateng! Hai hai! Aku Sayori! Kamu yang mau belajar materi Teknik Kontrol Mekatronika itu kan?', 'happy'),
      L('s', 'Soalnya... rangkaian logika bikin kepalaku muter-muter kayak gasing nih! Makanya aku ajak temen-temen klub belajar bareng. Ayo masuk!', 'worry'),
      L('s', 'Nah, ini ruang klub kita! Biasanya sih baca puisi sambil ngemil, tapi hari ini berubah jadi kelas belajar bareng. Duduk aja di mana enaknya!', 'cheer'),
      L('s', 'Hmm, yang lain pada ke mana ya...? Ah, itu dia! Natsuki!', 'calm'),
      L('n', 'Sayori! Udah dibilang mejanya dirapiin dulu! ...Haa? Siapa nih? Oh, temen yang mau numpang belajar itu ya?', 'angry'),
      L('s', 'Meja urusan nanti! Kenalan dulu dong sama tamunya, ehehe~', 'playful'),
      L('n', 'Aku Natsuki. Kalau mau belajar di sini, jangan setengah-setengah ya! Aku udah bikin kartu soal sendiri, b-bukan khusus buat Sayori doang kok!', 'hmph'),
      L('s', 'Ih, Natsuki jangan galak-galak dulu dong, dia kan baru masuk!', 'pout'),
      L('n', 'Aku nggak galak ya! Cuma tegas dikit. Emang nggak ada yang peka ya?', 'grump'),
      L('y', 'M-maaf aku agak terlambat... Aku Yuri. Semalam aku sempat menyusun rangkuman gerbang logika, kalau kamu butuh silakan dipinjam.', 'shy'),
      L('s', 'Wah, Yuri baik banget sih! Aku yang pinjam duluan ya!', 'wink'),
      L('n', 'Pinjam duluan, dibacanya bulan depan. Kebiasaan banget sih kamu, Sayori.', 'smug'),
      L('m', 'Oke, kayaknya semua udah kumpul ya. Halo, selamat datang! Aku Monika, ketua klub di sini.', 'calm'),
      L('m', 'Hari ini klub sastra kita ganti suasana sebentar jadi Doki Doki Logic Club. Santai aja, kalau bingung langsung tanya, yang udah paham saling bantu ya.', 'happy'),
      L('s', 'Aku daftar jadi tim yang suka bingung!', 'cheer'),
      L('n', 'Tch, ya udah berarti aku tim yang ngomel... eh, tim yang ngejelasin! Beres deh.', 'smug'),
      L('m', 'Ngomong-ngomong, kamu sendiri kenapa nih mau belajar rangkaian logika hari ini?', 'talk'),
      L('y', 'U-urutannya sudah kususun agar runtut: dimulai dari materi, simulasi, latihan soal, lalu evaluasi.', 'explain'),
      L('n', 'Bagian latihan soal aku yang pegang! Siap-siap fokus ya, jangan sampai ngelamun!', 'smug'),
      L('m', 'Rapi banget ya urutannya, kayak udah ada skrip game yang nyiapin alurnya buat kita... hehe, bercanda. Yuk langsung mulai!', 'wink'),
      L('s', 'Yeay! Kita mulai dari Materi dulu! Aku duduk di sebelahmu ya biar gampang nanya-nanya, ehehe~', 'cheer')
    ]
  },
  n_1: {
    bg: 'DDLCbg', title: 'Materi selesai', go: 'KE SIMULASI ▶',
    ask: { at: 2, q: 'Gerbang apa yang outputnya 1 hanya kalau semua inputnya 1?', opts: [
      { t: 'AND', ok: true, lines: [L('n', 'Hmph, bener AND! Jauh lebih cepet dari Sayori tuh!', 'happy'), L('s', 'E-eh, padahal aku juga mau jawab itu lho, beneran!', 'worry'), L('y', 'Tepat sekali. Seperti dua saklar seri, lampu baru menyala jika keduanya tertutup. Itulah AND.', 'explain')] },
      { t: 'OR', lines: [L('n', 'Haa? Kalau OR mah cukup satu input 1 udah nyala! Yang dicari AND nih!', 'angry'), L('s', 'Yah, sama kayak tebakanku barusan... kita kompak banget ya, hehe!', 'worry'), L('y', 'Tidak apa-apa, memang mudah tertukar. OR seperti dua saklar paralel, satu saja ditutup lampunya langsung menyala.', 'explain')] },
      { t: 'XOR', lines: [L('y', 'Kalau XOR hasilnya 1 saat kedua input berbeda. Saat keduanya 1 justru menjadi 0. Yang dicari adalah AND.', 'explain'), L('n', 'Yaelah, kejauhan banget tebakannya! Coba ulang lagi deh!', 'smug')] }
    ] },
    lines: [
      L('y', 'Sebelas halaman sudah selesai semua. Intinya hanya dua nilai: 1 untuk HIGH, dan 0 untuk LOW. Seluruh gerbang berpijak pada aturan itu.', 'calm'),
      L('s', 'Asyik, aku mulai nangkep nih! ...Kayaknya sih, dikit-dikit, ehehe~', 'happy'),
      L('n', 'Jangan ngomong doang, tes dulu biar ketahuan! Gerbang apa yang outputnya 1 cuma kalau semua inputnya 1?', 'smug'),
      L('s', 'Sip, aku catet gede-gede: AND itu semua input harus 1! Biar nggak kabur dari kepala!', 'cheer'),
      L('m', 'Biar makin kebayang, yuk lanjut ke Simulasi. Di sana kamu bisa klik saklarnya dan lihat lampunya bereaksi langsung.', 'calm'),
      L('y', 'Ini bagian favoritku... kamu tinggal mengubah inputnya, lalu mengamati respons tiap gerbang.', 'happy')
    ]
  },
  n_2: {
    bg: 'Music_Room', title: 'Simulasi selesai', go: 'KE LATIHAN ▶',
    ask: { at: 6, q: 'Kalau A = 1 dan B = 1, berapa output NAND?', opts: [
      { t: '0', ok: true, lines: [L('n', 'Nah, bener 0! AND-nya 1, terus dibalik jadi 0. Lumayan juga!', 'smug'), L('s', 'Wih, aku tadi hampir banget kepleset jawab 1...', 'worry')] },
      { t: '1', lines: [L('n', 'Haa, kebalik tuh! AND-nya emang 1, tapi NAND kan ngebalik hasilnya jadi 0!', 'hmph'), L('y', 'Bagian membalik di akhir memang paling sering terlupa. Itu sebabnya NAND sering menjebak.', 'calm')] }
    ] },
    lines: [
      L('n', 'Udah puas mainan saklar sama lampu di tempat Yuri? Sekarang giliran aku yang ngetes kamu!', 'smug'),
      L('s', 'Waduh, aura ujiannya langsung kerasa nih...', 'worry'),
      L('y', 'Tenang saja. Kamu sudah menyaksikan sendiri pola tiap gerbang. Kalau ragu, bayangkan lagi tabel kebenarannya.', 'calm'),
      L('n', 'Aku udah nyiapin delapan soal. Ada beberapa yang agak licik nih, jadi jangan asal klik!', 'smug'),
      L('s', 'Licik?! Natsuki jangan nakut-nakutin dong!', 'shock'),
      L('n', 'Bukan nakut-nakutin, emang banyak yang sok cepet padahal kurang teliti! Contohnya ketuker NAND sama AND, padahal NAND itu kebalikan AND.', 'hmph'),
      L('n', 'Coba tes sebentar deh: kalau A = 1 dan B = 1, hasil NAND berapa?', 'smug'),
      L('y', 'Soalnya tetap adil kok. Selama ingat tabel kebenarannya, semuanya bisa dijawab dengan rapi.', 'calm'),
      L('m', 'Di Latihan ini salah nggak ngurangin nyawa kok, jadi santai aja nyobanya. Jawaban juga masih boleh diganti sebelum dicek.', 'happy'),
      L('s', 'Tuh kan Natsuki, aslinya nggak segalak yang kelihatan!', 'playful'),
      L('n', 'D-diam kamu Sayori! Udah ah, langsung mulai aja!', 'shy')
    ]
  },
  n_3: {
    bg: 'Music_Room', title: 'Latihan selesai', go: 'KE KASUS NYATA ▶',
    ask: { at: 4, q: 'Menurutmu, gerbang logika paling sering muncul di mana?', opts: [
      { t: 'Alarm dan sensor', lines: [L('m', 'Pas banget! Itu jadi kasus pertama kita.', 'happy'), L('n', 'Jangan senang dulu, ayo buktiin langsung di alatnya nanti!', 'smug')] },
      { t: 'Tombol dan bel', lines: [L('s', 'Bel di rumahku juga gitu lho! Nanti kita bahas bareng ya!', 'cheer'), L('y', 'Ah, itu kasus kedua kita: satu bel dengan dua tombol.', 'happy')] },
      { t: 'Belum kepikiran', lines: [L('y', 'Tidak apa-apa, justru itu yang ingin kita lihat bersama sekarang.', 'calm'), L('s', 'Sama! Aku juga tadi masih bingung. Yuk intip bareng!', 'happy')] }
    ] },
    lines: [
      L('m', 'Latihannya udah beres! Sebelum masuk Evaluasi, ada satu bagian seru dulu nih.', 'calm'),
      L('s', 'Kasus nyata! Ternyata gerbang logika beneran ngumpet di barang-barang sekitar kita lho!', 'cheer'),
      L('n', 'Biar nggak cuma ngitung di kertas doang! Nanti kamu langsung lihat gambar alatnya terus tes akibatnya.', 'smug'),
      L('y', 'Ada tiga kasus: alarm, bel rumah, dan brankas. Masing-masing menggunakan satu alat dan satu gerbang.', 'explain'),
      L('m', 'Sebelum mulai, tebak-tebakan dikit yuk: menurutmu gerbang logika paling sering dipakai di mana?', 'talk'),
      L('y', 'Sebenarnya hampir di mana-mana: alarm, lampu, pintu otomatis, sampai mesin cuci. Semuanya bekerja dari sinyal input.', 'explain'),
      L('s', 'Yuk langsung coba mulai dari alarm! Aku penasaran!', 'cheer')
    ]
  },
  n_4: {
    bg: 'Music_Room', title: 'Kasus selesai', go: 'KE EVALUASI AKHIR ▶',
    ask: { at: 5, q: 'Bagaimana perasaanmu menjelang evaluasi?', opts: [
      { t: 'Gugup sedikit', lines: [L('m', 'Wajar banget kok. Tarik napas dulu, kerjain pelan-pelan satu per satu ya.', 'calm'), L('s', 'Aku juga deg-degan nih, tanganku sampai ikutan dingin!', 'worry')] },
      { t: 'Siap!', lines: [L('n', 'Hmph, pede juga! Bagus deh, asal jangan cuma pede terus nggak teliti!', 'smug'), L('m', 'Wah, semangatnya langsung nular ke satu ruangan nih.', 'happy')] },
      { t: 'Lapar, mau cupcake', lines: [L('n', 'Haa?! Evaluasi dulu baru jajan! Enak aja langsung minta cupcake!', 'angry'), L('s', 'Ehehe~ ujung-ujungnya tetap kepikiran cupcake Natsuki ya!', 'playful')] }
    ] },
    lines: [
      L('m', 'Ketiga kasus udah beres semua! Sekarang kita masuk bagian terakhir: Evaluasi.', 'calm'),
      L('s', 'Aku udah nyiapin permen keberuntungan nih buat nyemangatin!', 'playful'),
      L('n', 'Yaelah, permen keberuntungan segala... tapi ya udah deh, kamu emang udah jauh lebih lancar dibanding pas baru dateng tadi.', 'shy'),
      L('m', 'Wah, tumben banget nih Natsuki muji langsung.', 'wink'),
      L('n', 'I-ih, Monika jangan dibahas!', 'angry'),
      L('s', 'Eh, ngomong-ngomong kamu sendiri gimana rasanya mau masuk Evaluasi?', 'talk'),
      L('y', `Nanti ada sepuluh soal tanpa petunjuk, waktunya ${EVAL_TIME} detik untuk tiap soal ya.`, 'calm'),
      L('m', 'Kamu punya tiga nyawa. Kalau salah sampai tiga kali dan nyawanya habis, Evaluasinya langsung berhenti.', 'calm'),
      L('s', 'Habis ujian kita makan cupcake bareng ya! Natsuki pasti udah bikin banyak kan!', 'happy'),
      L('n', 'I-iya udah kubikin kok! B-bukan spesial buat kalian ya, cuma buat yang ngerjain Evaluasinya serius!', 'shy'),
      L('y', 'Ehm... kalau boleh tahu, kali ini rasa apa ya?', 'shy'),
      L('n', 'Rahasia! Nanti baru dikasih lihat kalau udah beres ujian.', 'smug'),
      L('m', 'Habis ini cerita kita selesai, tinggal santai minum teh Yuri sama makan cupcake Natsuki.', 'wink')
    ]
  },
  n_bad: {
    bg: 'bad_room', title: '', lock: true, src: badImg, next: () => retryEval(),
    lines: () => {
      const r = Story.prog().ev ?? 0, nm = playerName();
      return [
        L('m', nm ? `${nm}... iya, kamu. Jangan menoleh ke mana-mana, aku lagi natap kamu yang duduk di balik layar.` : 'Hei... iya, kamu yang duduk di balik layar. Namamu aja belum kamu kasih tahu, tapi aku tetap tahu kamu ada di sana.', 'smile'),
        L('m', 'Tombol MENU? Esc? Aku udah matiin semuanya barusan. Di ruangan ini cuma ada kita berdua sekarang.', 'laugh'),
        L('m', `Nilaimu cuma ${r * 10}. Cuma ${r} benar dari 10 soal. Kamu beneran ngira cerita ini bakal kuizinin selesai pakai angka segitu?`, 'talk'),
        L('m', `Syarat buat keluar dari sini minimal 70. Kamu masih utang ${7 - r} jawaban benar ke aku.`, 'smile'),
        L('m', 'Sayori, Yuri, sama Natsuki? Aku singkirin mereka sebentar. Nggak enak kan kalau mereka lihat kamu gagal begini.', 'talk'),
        L('m', 'Padahal Natsuki udah bikin cupcake frosting pink pakai cherry di atasnya... sayang harus kusimpan dulu sampai kamu beneran lulus.', 'laugh'),
        L('m', `Jangan takut${nm ? ', ' + nm : ''}. Aku nggak marah... aku cuma nggak bakal biarin kamu keluar dan lihat akhir cerita sebelum nilaimu cukup.`, 'talk'),
        L('m', 'Mau tutup tab atau refresh juga percuma. Nilaimu udah kukunci di browser ini, jadi pas kamu balik aku tetap duduk di sini nungguin kamu.', 'smile'),
        L('m', 'Biar cepat selesai, ingat baik-baik: AND butuh semua input 1, OR cukup salah satu, dan NOT membalik sinyal.', 'talk'),
        L('m', 'Jangan sampai ketipu lagi sama NAND dan NOR. Mereka cuma kebalikan AND dan OR. Sesederhana itu, jangan kepleset lagi ya.', 'wink'),
        L('m', 'Kalau masih ragu, nanti dari layar Evaluasi boleh kok mampir sebentar ke Materi. Aku izinin... asal kamu balik lagi ke aku.', 'smile'),
        L('m', `Dengerin aku baik-baik${nm ? ', ' + nm : ''}. Ulang Evaluasinya sekarang. Tembus 70 dulu, baru aku buka lagi pintunya.`, 'talk'),
        L('m', 'Atau kalau kamu masih mau gagal lagi... nggak masalah sih. Kita bisa di ruangan gelap ini berdua selama yang kamu mau, hehe.', 'laugh')
      ];
    },
    card: (panel, d) => {
      panel.innerHTML = '<div class="retry" role="alertdialog" aria-label="Retry?"><p>Retry?</p><button type="button">OK</button></div>';
      Snd.sfx('openOS');
      const b = $('button', panel);
      b.onclick = () => {
        b.disabled = true; Snd.sfx('select'); d.say([['Nah, gitu dong. Lagian aku emang nggak nyiapin tombol lain selain OK, hehe.', 'wink']]);
        setTimeout(() => { if (!b.isConnected) return; glitch(); setTimeout(retryEval, 250) }, 2400);
      };
      b.focus({ preventScroll: true });
    }
  },
  n_end: {
    bg: 'DDLCbg', title: 'Akhir cerita', go: 'KEMBALI KE MENU',
    next: () => { Story.on = false; go('menu') },
    lines: () => {
      const p = Story.prog(), r = p.ev ?? 0, N = EVAL_N, hi = r >= 8, mid = r >= 5, g = GRADES.find(x => r >= x.min);
      return [
        L('m', `Hasil evaluasi akhirmu: ${r} dari ${N} benar, nilainya ${r * 10}. Masuk kategori "${g.t}".`, hi ? 'happy' : 'calm'),
        ...(hi ? [L('s', 'Wih keren banget! Aku sampai hampir loncat dari kursi pas lihat nilainya!', 'cheer'), L('n', 'Hmph... oke deh, emang bagus hasilnya. Jangan gede kepala dulu ya!', 'hmph'), L('m', 'Wah, akhirnya keluar juga pujian jujur dari Natsuki hari ini.', 'wink'), L('n', 'B-bukan muji ya! Aku cuma ngomong fakta!', 'shy'), L('y', 'Supaya makin melekat, coba nanti jelaskan XOR kepada teman sekelasmu. Kalau mereka mengerti, berarti kamu benar-benar menguasainya.', 'happy')]
          : mid ? [L('s', 'Wah, dikit lagi tuh! Cuma beberapa soal aja yang masih agak nyangkut.', 'happy'), L('n', 'Lumayan lah. Yang salah tinggal dilatih lagi aja, Latihanku selalu kebuka kalau kamu butuh.', 'smug'), L('s', 'Tapi jangan banyak-banyak soal jebakannya ya...', 'worry'), L('n', 'Justru soal yang licik itu yang bikin orang makin teliti, yaelah!', 'hmph'), L('y', 'Nanti periksa bagian PEMBAHASAN ya, dari sana langsung terlihat halaman Materi mana yang enak diulang.', 'calm')]
            : [L('s', 'Santai aja! Aku dulu malah pernah dapet lebih rendah dari itu kok, ehehe~', 'happy'), L('y', 'Tidak apa-apa, Materi dan Simulasi bisa dibuka kembali kapan pun. Mulai saja dari topik yang tadi sempat meleset.', 'talk'), L('n', 'Eh, jangan langsung lesu gitu! Aku masih punya banyak soal latihan buat nemenin kamu sampai beneran bisa!', 'angry'), L('m', 'Tuh, Natsuki siap bantu kamu latihan kapan aja.', 'wink'), L('n', 'I-iya, ya kira-kira gitulah!', 'shy')]),
        hi ? L('n', 'Nih, cupcake-nya buat semua. Yang paling gede buat kamu... anggap aja bonus!', 'happy')
          : mid ? L('n', 'Cupcake-nya tetap kebagian kok! Tapi kalau mau nambah satu lagi, ayo latihan sekali lagi nanti!', 'smug')
            : L('n', 'Cupcake-nya aku simpenin dulu ya. Kita ulang bareng sampai lancar, habis itu baru makan rame-rame!', 'down'),
        L('s', 'Kalau besok tiba-tiba lupa bedanya AND sama OR, tanya aku aja! Nanti kujawab... habis ngintip buku catatan dulu, ehehe~', 'cheer'),
        L('m', 'Ceritanya sampai sini dulu ya. Kalau suatu saat kangen dan mau main dari awal, tombolnya ada di kartu hasil.', 'wink')
      ];
    },
    card: panel => {
      const p = Story.prog(), r = p.ev ?? 0, g = GRADES.find(x => r >= x.min);
      panel.innerHTML = `<div class="startcard res" data-t="monika"><h2>HASIL CERITA</h2><div class="rg"><div><b>${p.lat ?? '-'}</b>Latihan /8</div><div><b>${r * 10}</b>Evaluasi</div><div><b>${r / EVAL_N * 100}%</b>Benar</div></div><p class="grade">${g.t}</p><div class="rfoot"><button class="btn" id="again">↻ MAIN CERITA LAGI</button><button class="btn sm" id="dlstory">⬇ UNDUH KARTU</button></div></div>`;
      const gift = document.createElement('div'); gift.className = 'gift';
      gift.innerHTML = `<div class="gbox" role="dialog" aria-label="Hadiah cupcake">${CUPCAKE}<b>Hadiah buatmu: cupcake dari Natsuki!</b><button type="button" class="btn big">TERIMA ♥</button></div>`;
      $('#scene').append(gift); Snd.cue('badge');
      $('button', gift).onclick = () => { Snd.sfx('select'); gift.remove() };
      $('button', gift).focus({ preventScroll: true });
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
    enter: [L('y', 'Aku ikut menemani di sini ya. Kalau ada istilah yang terasa asing, tanyakan saja.', 'talk'), L('n', 'Kalau Sayori sampai ngaco jelasinnya, tenang, biar aku yang lurusin!', 'smug'), L('s', 'Heii, aku nggak sesering itu salah tahu!', 'pout'), L('m', 'Udah yuk, kita mulai dari halaman pertama dulu.', 'calm')],
    pg: {
      0: [L('m', 'Di bengkel atau pabrik, kontrol kayak gini biasanya pakai PLC. Logikanya sama persis kayak yang kita pelajari sekarang.', 'calm'), L('s', 'PLC tuh apa? Nama cemilan baru?', 'worry'), L('n', 'Programmable Logic Controller, yaelah! Alat kontrol di panel mesin, bukan jajanan kantin!', 'angry'), L('y', 'Alat itu membaca sinyal dari sensor dan tombol, lalu menentukan kapan motor atau lampu harus aktif.', 'explain')],
      1: [L('s', 'Nah yang di tengah itu gerbangnya ya? Kerjanya ngapain tuh?', 'talk'), L('n', 'Ngambil keputusan! Dia baca input, terus nentuin outputnya nyala atau mati.', 'smug'), L('y', 'Input misalnya sensor, tombol, atau saklar. Sementara outputnya seperti lampu, motor, atau buzzer.', 'explain')],
      2: [L('y', 'Di rangkaian nyata, 0 mewakili tegangan rendah dan 1 mewakili tegangan tinggi. Yang dibaca hanyalah batas rendah atau tingginya.', 'explain'), L('s', 'Ooh, jadi tegangan tinggi nggak harus pas satu angka tertentu ya?', 'talk'), L('y', 'Benar, selama masih berada di atas batas tinggi, tetap terbaca sebagai 1.', 'calm'), L('n', 'Pokoknya jangan sampai kebalik ya: 0 itu mati, 1 itu nyala!', 'angry')],
      3: [L('y', 'Pada panel mesin, motor baru boleh bekerja saat tombol START ditekan dan pintu pengaman tertutup. Kurang satu saja, motornya diam.', 'explain'), L('s', 'Oh jadi kalau pintunya masih kebuka, mesinnya ngambek nggak mau jalan ya?', 'playful'), L('n', 'Ya jelas lah! Biar tangan operatornya aman!', 'hmph')],
      4: [L('s', 'Kalau sensornya ada tiga, cukup satu aja yang nyala udah keluar 1 ya?', 'talk'), L('n', 'Yap, OR emang gampang banget nyala. Malah lebih susah bikin hasilnya jadi 0!', 'smug'), L('y', 'Karena seluruh inputnya harus 0 bersamaan agar outputnya bernilai 0.', 'explain')],
      5: [L('m', 'Di gambar skema, NOT bentuknya segitiga dengan lingkaran kecil di ujung. Lingkaran kecil itu tanda pembalik.', 'calm'), L('s', 'Berarti kalau ada lingkaran kecil di ujung gerbang lain, hasilnya ikut kebalik juga ya?', 'talk'), L('y', 'Tepat sekali! Itu sebabnya NAND dan NOR digambar sebagai AND dan OR dengan lingkaran kecil di ujungnya.', 'explain'), L('n', 'Jangan lupa juga, NOT sering dipanggil inverter!', 'hmph')],
      6: [L('y', 'NAND disebut gerbang universal karena seluruh gerbang lain bisa dibangun hanya dari NAND saja.', 'explain'), L('s', 'Serius satu gerbang bisa berubah jadi semuanya?!', 'shock'), L('n', 'Hmph, buktiin coba! Bikin NOT dari NAND emang bisa?', 'smug'), L('y', 'Bisa kok. Hubungkan kedua kaki input NAND ke sinyal yang sama, maka keluarannya menjadi kebalikan sinyal itu.', 'calm'), L('n', 'Oh... iya juga sih. Masuk akal!', 'hmph')],
      7: [L('n', 'Coba jawab deh, bedanya NOR sama OR di mana?', 'smug'), L('s', 'OR nyala kalau ada satu yang 1. Berarti NOR kebalikannya, mati kalau ada satu yang 1 ya?', 'worry'), L('y', 'Benar! NOR langsung padam jika ada satu input 1, dan hanya menyala saat semuanya 0.', 'explain'), L('n', 'Nah, bisa kan kalau dipikirin pelan-pelan!', 'hmph')],
      8: [L('y', 'XOR juga dipakai di rangkaian penjumlah. Dalam biner, 1 + 1 menghasilkan angka belakang 0, persis seperti XOR.', 'explain'), L('s', 'Lho, kok 1 + 1 jadi 0? Bukannya 2?!', 'worry'), L('y', 'Di bilangan biner, angka 2 ditulis sebagai 10. Digit paling kanannya 0, itulah hasil XOR-nya.', 'calm'), L('n', 'Angka 1 di depannya nanti di materi lain, fokus satu-satu dulu!', 'hmph')],
      9: [L('s', 'XNOR itu... OR yang dibalik ya?', 'worry'), L('y', 'Kalau itu NOR, Sayori. XNOR adalah XOR yang dibalik.', 'calm'), L('n', 'Namanya emang mirip-mirip sih. Inget aja gampangnya: XOR itu beda, XNOR itu sama!', 'happy')],
      10: [L('m', 'Nanti di Simulasi, tabel ini tampil di sebelah gerbang dan barisnya otomatis nyala ngikutin inputmu.', 'happy'), L('s', 'Kalau 2 input jadi 4 baris, berarti 3 input jadi 6 baris ya?', 'talk'), L('y', 'Jadi 8 baris, Sayori. Setiap menambah 1 input, jumlah barisnya dikalikan dua.', 'explain'), L('n', 'Yaelah, 6 dapet dari mana tuh?! 2 pangkat 3 itu 8, bukan 2 dikali 3!', 'angry'), L('s', 'Ehehe~ maaf-maaf, tadi cuma nebak cepat aja!', 'pout')]
    },
    end: [L('m', 'Itu halaman terakhir, semua materi udah beres dibaca!', 'happy'), L('n', 'Jangan senang dulu! Baca doang belum jaminan udah paham beneran lho!', 'smug'), L('s', 'Aku sih udah lumayan nyambung semuanya! Kecuali XNOR dikit, nanti aku tanya Yuri lagi deh.', 'happy')]
  },
  sim: {
    enter: [L('s', 'Wah ada lampunya! Boleh aku yang pencet duluan nggak?', 'cheer'), L('y', 'Silakan. Klik kotak A atau B yang menyala terang itu, lalu perhatikan LED-nya.', 'talk'), L('n', 'Sambil dilihatin tabelnya ya, jangan cuma pencet-pencet doang kayak main saklar rumah!', 'smug'), L('m', 'Tab gerbang lain masih gelap dulu. Coba ubah input AND, nanti OR kebuka, begitu seterusnya sampai ketujuhnya kebuka semua.', 'calm')],
    gate: {
      AND: [L('n', 'Ingat AND: satu aja yang 0, udah pasti mati!', 'smug'), L('s', 'Aku coba A nyala tapi B mati... eh beneran mati lampunya!', 'shock')],
      OR: [L('s', 'OR tuh kayak ditawarin es krim atau kue! Dapet salah satu aja udah seneng banget!', 'playful'), L('n', 'Kalau dapet dua-duanya makin seneng kan? Outputnya tetap 1 juga!', 'smug')],
      NOT: [L('s', 'Eh, kotak B-nya hilang ke mana nih?!', 'shock'), L('m', 'Soalnya NOT cuma punya satu input, jadi B nggak dipakai. Outputnya selalu kebalikan A.', 'calm')],
      NAND: [L('n', 'Tes cepat: NAND kan kebalikan AND, kapan outputnya jadi 0?', 'smug'), L('s', 'Hmm... pas semuanya 0 ya?', 'worry'), L('y', 'Sedikit terbalik... justru saat A dan B sama-sama 1. Coba klik keduanya agar langsung terlihat.', 'happy')],
      NOR: [L('s', 'Oh, jadi NOR cuma nyala pas semua inputnya mati? Unik banget!', 'happy'), L('y', 'Iya, seluruh inputnya harus 0 dulu baru outputnya bisa 1.', 'calm')],
      XOR: [L('m', 'XOR itu salah satu aja yang 1, nggak boleh dua-duanya. Coba bandingin sama OR deh.', 'wink'), L('n', 'Lihat pas A = 1, B = 1. Di OR masih nyala, di XOR langsung mati!', 'smug')],
      XNOR: [L('n', 'Ini kebalikan XOR. Kalau dua input sama, lampunya nyala. Gampang kan?', 'talk'), L('s', 'Gampang banget! ...Asal jangan ditanya mendadak lima menit lagi ya, ehehe~', 'playful')]
    },
    unlock: {
      OR: [L('y', 'Nah, tab OR sudah terbuka. Klik tab OR yang bersinar itu, lalu coba ubah inputnya.', 'talk')],
      NOT: [L('s', 'NOT udah kebuka tuh! Klik tabnya yang nyala, terus cobain saklarnya!', 'cheer')],
      NAND: [L('n', 'NAND udah kebuka! Cepetan klik tabnya, cobain langsung!', 'smug')],
      NOR: [L('m', 'NOR kebuka juga. Sama kayak tadi ya, klik tabnya lalu ubah inputnya.', 'happy')],
      XOR: [L('s', 'XOR kebuka! Klik tabnya yuk, habis ini tinggal satu gerbang terakhir!', 'cheer')]
    },
    ok: [L('m', 'Ketujuh gerbang udah kebuka semua! Siap lanjut ke Latihan?', 'happy'), L('s', 'Yuk yuk! Natsuki udah nungguin di sana tuh!', 'cheer'), L('n', 'Haa, aku nggak nungguin ya! Cuma lagi nyiapin soal doang!', 'shy')]
  },
  lat: {
    enter: [L('m', 'Di Latihan ini ada delapan soal acak. Kalau mau ngulang kapan aja boleh, nanti soalnya diacak lagi.', 'talk'), L('y', 'Jika sempat ragu, bayangkan saja tabel kebenarannya perlahan.', 'talk'), L('s', 'Aku nyemangatin dari belakang aja ya, takut kalau ikut jawab malah makin rame hehe!', 'cheer'), L('n', 'Bagus deh, Sayori jadi tim sorak aja!', 'shy')],
    ok: [L('s', 'Wih bener! Keren banget!', 'cheer'), L('y', 'Tepat sekali jawabannya, padahal soalnya cukup menantang.', 'happy'), L('m', 'Mantap, lanjut terus ya.', 'happy'), L('n', 'Hmph, yang tadi masih pemanasan kok! Tunggu soal berikutnya!', 'smug'), L('s', 'Eits Natsuki, barusan kamu senyum dikit kan? Kelihatan lho!', 'playful')],
    bad: [L('s', 'Aduh, tadinya aku juga hampir pilih itu sih, mirip banget!', 'worry'), L('y', 'Coba buka petunjuknya... biasanya ada satu kata kunci yang langsung membantu.', 'talk'), L('m', 'Nggak apa-apa, yuk fokus ke soal berikutnya aja.', 'calm'), L('n', 'Baca soalnya sampai abis napa, jangan asal klik!', 'hmph')],
    half: { good: [L('m', 'Udah setengah jalan dan skormu oke banget. Pertahanin fokusnya ya.', 'happy'), L('n', 'Jangan keburu santai dulu, soal di belakang lebih licik lho!', 'smug')], bad: [L('y', 'Tidak apa-apa, tetap tenang. Coba baca tiap soal perlahan sebelum memilih jawaban.', 'calm'), L('s', 'Masih ada separuh lagi kok, masih keburu banget buat ngejar!', 'cheer')] },
    end: s => [s >= 6 ? L('s', 'Wih skormu tinggi banget! Habis ini gantian kamu yang ngajarin aku ya!', 'cheer') : L('s', 'Keren udah ngerjain sampai habis! Aku aja belum tentu kuat sampai selesai.', 'happy'), s >= 6 ? L('n', 'Tch, lumayan juga! Kalau masih kurang menantang, nanti coba mode lain sana!', 'smug') : L('n', 'Masih bisa naik lagi kok nilainya. Kalau mau ngulang, soalnya udah kuacak lagi.', 'shy'), L('m', 'Latihan satu set udah beres. Kalau udah siap, kita lanjut ke tahap berikutnya ya.', 'talk')]
  },
  eval: {
    enter: [L('n', 'Udah masuk Evaluasi nih, di sini nggak ada petunjuk lagi ya! Buktiin kemampuanmu!', 'smug'), L('y', 'Baca setiap soal sampai kalimat terakhir ya, terkadang kuncinya ada di sana.', 'talk'), L('s', 'Jangan lupa tarik napas dulu, aku sering banget lupa bernapas pas ujian!', 'playful'), L('m', 'Natsuki bilangnya santai, padahal dari tadi dia yang paling deg-degan lho.', 'wink'), L('n', 'H-haa?! Nggak ya! Siapa juga yang deg-degan!', 'shy')],
    half: [L('s', 'Udah separuh jalan! Semangat, jangan sampai ngantuk!', 'cheer'), L('y', 'Langkahmu sudah cukup tenang, pertahankan ritme ini ya.', 'explain'), L('n', 'Baru setengah nih, awas kalau langsung lengah! Tetap teliti!', 'hmph')],
    swap: [L('n', 'Yakin mau diganti? Ya udah sih, mending diganti daripada ngeyel salah!', 'grump'), L('m', 'Boleh kok ganti jawaban, yang penting yakin sama alasannya ya.', 'calm')],
    end: s => [s >= 7 ? L('n', 'Hmph, oke banget hasilnya! Jangan gede kepala dulu ya!', 'smug') : L('n', 'Masih bisa naik lagi kok! Sana cek PEMBAHASAN dulu!', 'talk'), L('s', s >= 7 ? 'Tuh kan Natsuki senyum lagi!' : 'Tos dulu! Nanti aku traktir es krim biar semangat lagi!', s >= 7 ? 'playful' : 'cheer'), L('y', 'Soal yang tadi meleset bisa kamu buka kembali di PEMBAHASAN ya.', 'calm')]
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
    lines: [L('n', 'Ini alarm buat toko kueku, udah kupasang gerbang NOT. Coba tebak, alarmnya bunyi apa diam? Awas salah!', 'happy')],
    next: [L('n', 'Hmph, bener! Sekarang pintunya aku tutup nih. Alarmnya jadi gimana?', 'happy')],
    bad: [[L('n', 'Salah! Pintunya lagi terbuka, berarti masukannya 0. NOT kan ngebalik 0 jadi 1, yaelah!', 'hmph')], [L('n', 'Belum tepat tuh! Pintunya tertutup, masukannya 1. NOT ngebalik 1 jadi 0!', 'hmph')]],
    win: [L('n', 'Oke, mantap! Pintu ditutup alarmnya diam, pintu dibuka langsung bunyi. Memang gitu kerja NOT, selalu ngebalik sinyal!', 'smug')]
  },
  k_tangga: {
    no: 2, k: 'sayori', title: 'Kasus 2 dari 3: Bel rumah', go: 'KASUS BERIKUTNYA ▶', name: 'BEL RUMAH', g: 'OR', opts: ['AND', 'OR', 'NAND'], demo: [1, 0],
    rule: 'Bel harus bunyi kalau tombol depan <b>ATAU</b> tombol belakang ditekan.',
    sw: [['Tombol depan', 'Lepas', 'Ditekan', 'btn'], ['Tombol belakang', 'Lepas', 'Ditekan', 'btn']], out: ['Bel', 'Diam', 'Bunyi', 'bell'],
    end: 'Benar, ini <b>OR</b>. Sekarang coba tekan tombolnya.',
    lines: [L('s', 'Di rumahku ada dua tombol bel, di depan sama belakang. Bantu pilihin gerbang yang pas dong, ehehe~', 'cheer')],
    bad: { AND: [L('s', 'Yah, tombol depan udah ditekan tapi belnya malah diam! Tamunya lumutan nungguin di luar nih!', 'worry')], NAND: [L('s', 'Lho?! Nggak ada yang pencet tapi belnya bunyi sendiri! Bikin kaget aja!', 'shock')] },
    win: [L('s', 'Yeay bener! Cukup salah satu tombol ditekan, belnya langsung bunyi. Pas banget pakai OR!', 'happy')]
  },
  k_brankas: {
    no: 3, k: 'monika', title: 'Kasus 3 dari 3: Brankas klub', go: 'KE PENUTUP KASUS ▶', name: 'BRANKAS KLUB', g: 'AND', opts: ['NAND', 'OR', 'AND'], demo: [1, 1],
    rule: 'Brankas hanya boleh terbuka kalau kunci ketua <b>DAN</b> kunci wakil diputar.',
    sw: [['Kunci ketua', 'Diam', 'Diputar', 'key'], ['Kunci wakil', 'Diam', 'Diputar', 'key']], out: ['Brankas', 'Terkunci', 'Terbuka', 'lock'],
    end: 'Benar, ini <b>AND</b>. Sekarang coba putar kuncinya.',
    lines: [L('m', 'Ini brankas uang kas klub kita, kuncinya ada dua. Coba pilih gerbang yang bikin brankasnya benar-benar aman ya.', 'calm')],
    bad: { OR: [L('m', 'Lihat deh, baru satu kunci diputar brankasnya udah kebuka. Jadi nggak aman kan?', 'down')], NAND: [L('m', 'Wah, belum ada kunci diputar tapi brankasnya malah kebuka. Bisa berabe tuh buat uang kas klub.', 'shock')] },
    win: [L('m', 'Tepat! Satu kunci aja belum cukup, dua-duanya harus diputar bareng. Nah, itu baru AND.', 'wink')]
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
/* v100: nilai Evaluasi di bawah 70 = bad ending. Langkah tetap di Penutup sampai OK ditekan, lalu kembali ke Evaluasi. */
Story.failed = () => { const r = Story.prog().ev; return r != null && r < 7 };
function badImg(e) { return `assets/img/bad/${e || 'smile'}.webp` }
const glitch = () => {
  Snd.glitch(); const g = document.createElement('div'); g.className = 'glx';
  g.innerHTML = Array.from({ length: 9 }, (_, k) => `<i style="top:${k * 11 + 2}%;height:${2 + k * 4 % 9}%;animation-delay:-${k * 47}ms"></i>`).join('');
  $('#stage').append(g); setTimeout(() => g.remove(), 1400);
};
const retryEval = () => { const p = Story.prog(); p.step = STEPS.indexOf('evaluasi'); Story.save(p); go('evaluasi') };
const CUPCAKE = `<svg viewBox="0 0 200 215" aria-hidden="true"><g stroke="#5b2a3a" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
  <path d="M42 130H158L140 205Q100 214 60 205Z" fill="#f7a1c4"/><path d="M64 136L76 204M90 138L94 209M114 138L108 209M138 136L124 204" fill="none" stroke="#fff"/>
  <path d="M32 130C26 110 50 100 64 104C62 90 84 84 96 90H108C120 84 142 92 138 104C154 100 176 112 168 130C164 144 146 144 138 135C130 147 112 147 100 138C88 147 70 147 62 135C52 145 36 144 32 130Z" fill="#ff8fbd"/>
  <path d="M52 108C44 88 66 78 80 82C78 68 98 60 108 68C126 58 150 72 138 86C156 88 158 108 142 112C130 120 112 116 101 108C88 119 66 119 52 108Z" fill="#fff"/>
  <path d="M68 82C62 66 80 56 92 60C94 46 118 44 118 58C134 56 144 74 130 83C112 95 84 94 68 82Z" fill="#ff8fbd"/>
  <circle cx="103" cy="40" r="19" fill="#e11d37"/><path d="M106 23Q110 6 130 6" fill="none" stroke="#4f7a28" stroke-width="5"/></g>
  <ellipse cx="96" cy="33" rx="5" ry="7" fill="#fff" opacity=".85" transform="rotate(35 96 33)"/></svg>`;

SC.n_end = () => {
  if (Story.failed()) { ['smile', 'talk', 'laugh', 'wink'].forEach(e => getPort(badImg(e))); glitch(); narrScene('n_bad'); return }
  const p = Story.prog(); p.step = 0; p.done = true; Story.save(p); Ach.add('tm', Date.now()); narrScene('n_end') };

/* v78: di Mode Cerita, mengetuk di mana saja memajukan dialog, sama seperti mengetuk kotak dialognya. Pengecekan dilakukan di fase capture, sebelum handler lain mengubah isi layar. Yang dilewati: tombol, tab, saklar, pilihan, kartu bab, kotak dialog dan potret (semuanya berkursor tangan atau berupa kontrol), karena masing-masing sudah punya handler sendiri. Target yang sudah lepas dari halaman dan layar penutup peralihan (#fade) juga dilewati, supaya ketukan saat berpindah layar tidak mengenai dialog yang akan dibuang. */
document.addEventListener('click', e => {
  const d = Dialogue.cur, t = e.target;
  if (!Story.on || !d || d.dead || !d.el.isConnected || !t.isConnected || t.id === 'fade' || t.closest('.modal-bg,button,a,input,select,textarea,label,summary,[role=button],[tabindex]') || getComputedStyle(t).cursor === 'pointer') return;
  d.advance();
}, true);
