# Doki Doki Logic Club

Visual novel berbasis web untuk belajar rangkaian logika di mata pelajaran Teknik Kontrol Mekatronika (TKM). Pemain belajar gerbang logika bersama Sayori, Yuri, Natsuki, dan Monika dari *Doki Doki Literature Club*: membaca materi, mencoba gerbang, berlatih, lalu mengerjakan evaluasi.

Proyek ini dibuat dengan HTML, CSS, dan JavaScript biasa. Tidak ada framework, dependensi, maupun langkah build. Game bisa dimainkan di komputer dan HP, dan bisa dipasang ke layar utama seperti aplikasi.

![Menu utama](docs/screenshots/menu.webp)

## Daftar isi

- [Fitur](#fitur)
- [Tampilan](#tampilan)
- [Pasang sebagai aplikasi](#pasang-sebagai-aplikasi)
- [Menjalankan](#menjalankan)
- [Struktur proyek](#struktur-proyek)
- [Mengubah isi pelajaran](#mengubah-isi-pelajaran)
- [Data yang disimpan](#data-yang-disimpan)
- [Atribusi dan hak cipta](#atribusi-dan-hak-cipta)

## Fitur

Menu utama punya lima bagian belajar (Cerita, Materi, Simulasi, Latihan, Evaluasi), ditambah tombol HARIAN, Pengaturan, Peta, Achievement, dan suara di bagian atas. Susunan menu sama di komputer dan di HP: karakter di sebelah kiri, kartu menu di sebelah kanan dengan sedikit kemiringan. Kartu Cerita menampilkan empat langkah belajar beserta kemajuannya dan tombol MULAI CERITA (LANJUTKAN dan ULANG setelah dimulai). Tiap bagian dipandu satu karakter yang bereaksi terhadap jawaban dan perpindahan antarbagian.

| Bagian | Pemandu | Isi |
|---|---|---|
| Cerita | Keempat karakter | Tiga belas langkah dari materi sampai evaluasi, dengan adegan cerita di antaranya. Tiap bab belajar (Materi, Simulasi, Latihan, Evaluasi) dibuka dengan kartu layar penuh yang berbeda rancangannya, bisa dilewati dengan ketukan atau Enter. Setelah Latihan ada tiga kasus nyata (alarm toko, lampu tangga, brankas klub) yang dikerjakan dengan gerbang yang sudah dipelajari. Beberapa adegan memberi pilihan jawaban. Kemajuan tersimpan dan bisa dilanjutkan atau diulang. |
| Materi | Sayori | 11 halaman: pengertian rangkaian logika, input dan output, logika 0 dan 1, gerbang AND, OR, NOT, NAND, NOR, XOR, XNOR, dan tabel kebenaran. Setelah halaman terakhir ada Flash Card. |
| Simulasi | Yuri | Simulasi Dasar untuk 7 gerbang dengan saklar input, LED output, dan tabel kebenaran. Simulasi+ untuk menyusun rangkaian sendiri dan mengerjakan 24 tantangan. |
| Latihan | Natsuki | 16 jenis soal dalam tiga mode: Santai, Waktu, dan Berantai. Hasil berupa bintang, lencana, dan skor terbaik. Tombol PEMBAHASAN di layar hasil membuka soal yang salah beserta jawaban benar dan penjelasannya. |
| Evaluasi | Monika | 10 soal acak dari bank 19 soal, 30 detik per soal tanpa petunjuk, dengan empat kategori nilai dari "Perlu Belajar Lagi" sampai "Sangat Baik" dan pembahasan soal yang salah. Pemain punya 3 nyawa: setiap jawaban salah mengurangi satu, dan kalau nyawa habis Evaluasi berhenti di soal itu. Soal yang belum dikerjakan tidak dihitung benar. Di luar Mode Cerita, saat nyawa habis kadang muncul jumpscare Monika (peluang 30%): layar jadi hitam, suara lain diam, dan layar hasil baru tampil setelah efek suaranya selesai. |

### Panduan sekali tampil

Saat game dibuka, Sayori membawakan panduan empat halaman (selamat datang, urutan belajar, cara bermain, serta Harian, Peta, Pengaturan, dan Achievement) satu kali saja. Pemain baru dan pemain lama yang belum pernah melihatnya sama-sama mendapatkannya, tanpa menghapus kemajuan mereka. Panduan bisa dilewati kapan saja dan dibuka lagi dari Pengaturan > Panduan dan Aplikasi.

### Tantangan Harian

Tombol HARIAN di menu memberi satu soal per hari (Monika). Soal dibuat dari tanggal perangkat: sebagian dari generator soal Latihan (output gerbang, membaca rangkaian, persamaan Boolean, situasi nyata, dan jenis lain) dan sebagian dari bank soal Evaluasi, dengan siklus 14 hari yang tidak mengulang jenis soal. Soalnya sama seharian dan berganti tiap tengah malam menurut tanggal perangkat. Soal hanya bisa dijawab sekali; setelah itu muncul penjelasan dan jawaban benar. Menjawab, benar atau salah, menambah hari beruntun (streak). Melewatkan satu hari mengembalikan hitungan ke 0, sedangkan rekor terbaik tetap tersimpan. Tombol HARIAN berwarna pink selama soal hari ini belum dijawab dan berubah putih setelah dijawab; tujuh titik di tombol menunjukkan hasil tujuh hari terakhir. Tanggal diambil dari jam perangkat, jadi pemain yang mengubah jam bisa mengakali hitungan; game ini tidak punya server untuk memeriksanya.

### Peta Kemajuan

Tombol Peta di menu membuka satu layar ringkas: langkah Cerita yang sudah dicapai, bagian yang sudah dicoba, tantangan Simulasi+ yang selesai (misalnya 9 dari 24), dan skor terbaik tiap mode Latihan serta Evaluasi. Peta juga menampilkan hari beruntun Harian dan baris Kasus Nyata. Setelah Cerita mencapai kasus pertama, ketiga kasus bisa dibuka ulang dari Peta tanpa mengulang Cerita; tombol akhirnya kembali ke Peta dan kemajuan Cerita tidak berubah. Tiap baris lain membuka bagiannya. Peta hanya membaca data yang sudah ada di browser.

### Achievement

Ikon piala di menu (di sebelah kanan Peta) membuka daftar 29 achievement dalam tujuh kelompok: Cerita, Materi, Simulasi, Latihan, Evaluasi, Harian, dan Rahasia. Setiap achievement punya syarat yang tertulis jelas, misalnya membuka seluruh halaman Materi, menyelesaikan 10 tantangan Simulasi+ tanpa HINT, atau mengerjakan Harian 7 hari berturut-turut. Achievement yang belum terbuka menampilkan kemajuannya, misalnya 14 / 24.

Saat sebuah achievement terbuka, kartu kecil muncul di pojok layar dengan satu kalimat dari karakter yang cocok. Pada Latihan Waktu, Latihan Berantai, dan Evaluasi kartu ditahan sampai layar hasil atau sampai pemain pindah layar, supaya tidak menutupi soal yang sedang berjalan. Kalau beberapa achievement terbuka sekaligus, kartunya digabung. Tiga achievement rahasia tampil sebagai "???" sampai terbuka. Achievement tidak memberi hadiah selain pengakuan dan komentar karakter.

Pemain lama yang sudah punya kemajuan sebelum fitur ini ada mendapat achievement yang syaratnya sudah terpenuhi satu kali, lewat satu kartu ringkasan. Daftar dan waktu terbukanya tersimpan di browser (`tkm_ach`).

### Flash Card

19 kartu tanya-jawab yang diacak setiap kali dibuka. Ketuk kartu untuk membalik, gunakan tombol panah (atau tombol panah kiri dan kanan di keyboard) untuk pindah kartu. Tidak ada penilaian dan tidak ada yang disimpan.

### Simulasi+

- Seret kartu input dan gerbang ke kanvas, lalu tarik kabel di antaranya. Input bebas dari A sampai F, maksimal enam.
- Tabel kebenaran dan ekspresi Boolean rangkaian dihitung otomatis.
- Mode Langkah menelusuri rangkaian dari input ke output, satu gerbang per langkah.
- 24 tantangan dalam lima tingkat (Pemanasan, Dua gerbang, Gerbang universal, Merakit gerbang baru, Tantangan akhir) dengan label Mudah, Sedang, atau Sulit, misalnya membuat NOT atau XOR hanya dari gerbang NAND. Daftar tantangan menampilkan jumlah yang selesai dan penanda tantangan berikutnya.
- Tantangan dianggap selesai bila rangkaian cocok dengan seluruh tabel kebenaran dan pemain sudah menyetel input ke baris-baris yang diminta (lencana UJI menunjukkan kemajuannya). Tantangan yang selesai tersimpan.
- Tombol HINT punya tiga tingkat (konsep, struktur, langkah lengkap), gratis dan tidak disimpan.
- Undo dan redo dengan `Ctrl+Z` dan `Ctrl+Shift+Z` (atau `Ctrl+Y`). Di macOS pakai `Cmd`.

### Latihan

Ada 16 jenis soal, antara lain output gerbang, tabel kebenaran, mengenali gerbang, membaca rangkaian, persamaan Boolean, menebak gerbang dari tabel, mencocokkan simbol dengan nama, dan menyalakan LED lewat saklar. Latihan tidak memakai nyawa, jadi jawaban salah tidak mengurangi apa pun. Kartu mulai menampilkan skor terbaik dan tombol pilihan mode.

| Mode | Cara kerja |
|---|---|
| Santai | 8 soal, tanpa batas waktu. |
| Waktu | 8 soal dengan timer 45 detik per soal. Waktu habis dihitung salah. |
| Berantai | Soal datang terus sampai satu jawaban salah memutus rantainya. Tiap soal punya timer 45 detik, dan waktu habis dihitung salah. Level naik tiap 4 soal dan soalnya makin sulit. |

Di semua mode ada combo untuk jawaban benar beruntun, dan karakter lain sesekali muncul untuk berkomentar. Hasil Santai dan Waktu memberi 1 sampai 3 bintang, lencana sesi (Skor penuh, Beruntun, Kilat, Tepat waktu, Bangkit, Rekor baru), rata-rata waktu, dan skor terbaik. Hasil Berantai menampilkan jumlah benar, level tertinggi, dan rekor.

### Mode Cerita

Tiga kasus nyata muncul setelah Latihan dan sebelum Evaluasi. Pemain memilih gerbang untuk tiap tahap rangkaian (misalnya OR lalu AND pada alarm), dan rangkaian langsung diuji dengan lima skenario. Setiap skenario menampilkan hasil yang diharapkan dan hasil rangkaian pemain. Tombol petunjuk menjelaskan tahap pertama yang masih salah, dan tombol lanjut baru muncul setelah semua skenario lolos.

Di bab Simulasi, hanya gerbang AND yang terbuka saat bab dimulai. Tab gerbang lain berwarna gelap dan terbuka berurutan (OR, NOT, NAND, NOR, XOR, XNOR): setiap kali pemain mengubah input gerbang yang terbuka paling akhir, gerbang berikutnya terbuka. Kotak input A dan B yang belum pernah ditekan bersinar redup sebagai penanda, dan tab yang baru terbuka juga bersinar sampai diklik. Kemajuan buka gerbang tidak disimpan kalau pemain keluar di tengah bab. Simulasi Dasar yang dibuka dari menu tidak dikunci.

Dua pertanyaan di antara bab punya jawaban benar dan salah: gerbang yang outputnya 1 hanya kalau semua inputnya 1 (setelah Materi) dan output NAND untuk A = 1 dan B = 1 (setelah Simulasi). Jawaban benar berbunyi ding (dua nada naik) dan jawaban salah berbunyi tetot (dua nada turun), sama seperti di Latihan. Pilihan yang salah berubah merah lalu hilang, pilihan yang belum ditekan tetap ada, dan cerita baru lanjut setelah pemain menekan jawaban yang benar. Pertanyaan pendapat (alasan belajar, tempat gerbang logika dipakai, perasaan menjelang evaluasi) tidak punya jawaban salah, jadi semua pilihannya langsung melanjutkan cerita.

Di Mode Cerita, dialog bisa dimajukan dengan mengetuk di bagian mana saja pada layar, tidak harus tepat di kotak dialog. Tombol, tab, saklar, pilihan jawaban, kartu bab, dan potret karakter tetap memakai fungsinya sendiri. Di luar Mode Cerita, dialog tetap maju lewat kotak dialognya saja.

Bintang kecil yang muncul saat layar disentuh memakai warna keempat karakter dalam versi yang lebih terang: biru muda (Sayori), ungu (Yuri), pink muda (Natsuki), dan hijau muda (Monika), dengan sinar tipis sewarna dirinya. Efek ini berlaku di semua layar, bukan hanya Mode Cerita.

Tombol lanjut baru muncul setelah halaman materi terakhir dibaca, ketujuh gerbang di Simulasi terbuka, dan Latihan serta Evaluasi selesai. Keempat bagian lain bisa dibuka kapan saja dari menu.

### Pengaturan

- Volume musik dan volume efek suara punya slider sendiri.
- Mode tampilan: jendela atau layar penuh (layar penuh tidak tersedia di Safari iPhone dan iPad).
- Tema warna: Hijau (warna Monika, bawaan), Pink, Biru Muda, atau Ungu (warna Yuri). Pilihan langsung berlaku di semua layar dan tersimpan di browser. Warna karakter, kartu bab Cerita, dan ikon aplikasi tidak berubah.
- Tata letak: otomatis, desktop, atau mobile. Mode mobile selalu memakai tata letak mendatar. Kalau HP dipegang tegak, tampilan diputar 90 derajat lewat CSS (tepi atas game ada di sisi kanan layar), jadi cukup memiringkan HP ke kiri, dan kunci rotasi layar tidak mengganggu. Mode otomatis memilih mobile pada layar sentuh kecil dan pada jendela mendatar yang lebih sempit dari 768 px; jendela desktop yang tinggi dan sempit tetap memakai tata letak desktop.
- Panduan dan Aplikasi: membuka panduan lagi dan, bila browser mendukung, memasang game ke perangkat.
- Data Permainan: tombol Hapus progres menghapus kemajuan Cerita, skor, tantangan, Harian, dan Achievement di perangkat itu setelah satu konfirmasi, lalu memuat ulang. Pengaturan tetap tersimpan dan Panduan tampil lagi. Ini juga jalan pulih bila data tersimpan rusak.
- Semua pengaturan tersimpan di browser.

## Tampilan

| | |
|---|---|
| ![Peta Kemajuan](docs/screenshots/peta.webp) | ![Panduan](docs/screenshots/panduan.webp) |
| Peta Kemajuan | Panduan sekali tampil |
| ![Materi](docs/screenshots/materi.webp) | ![Flash Card](docs/screenshots/flash-card.webp) |
| Materi | Flash Card |
| ![Simulasi](docs/screenshots/simulasi.webp) | ![Simulasi+](docs/screenshots/simulasi-plus.webp) |
| Simulasi Dasar | Simulasi+ |
| ![Latihan](docs/screenshots/latihan.webp) | ![Evaluasi](docs/screenshots/evaluasi.webp) |
| Latihan | Evaluasi |
| ![Kasus alarm](docs/screenshots/kasus-alarm.webp) | ![Kasus brankas](docs/screenshots/kasus-brankas.webp) |
| Kasus nyata: alarm toko | Kasus nyata: brankas klub |
| ![Tantangan Harian](docs/screenshots/harian.webp) | ![Achievement](docs/screenshots/achievement.webp) |
| Tantangan Harian | Achievement |

Tampilan di HP (mendatar, sama saat HP tegak dan diputar):

![Tampilan di HP](docs/screenshots/mobile.webp)

## Pasang sebagai aplikasi

Game ini berupa aplikasi web progresif (PWA). Setelah dipasang, ia tampil dengan ikon sendiri di layar utama, terbuka tanpa bilah alamat browser, dan tetap jalan tanpa internet.

- **Android (Chrome) dan Chrome atau Edge di komputer:** buka Pengaturan > Panduan dan Aplikasi > Pasang di perangkat, atau pakai menu browser (Pasang aplikasi / Install).
- **iPhone dan iPad (Safari):** ketuk Bagikan, lalu Tambah ke Layar Utama.

Pemasangan butuh HTTPS atau `localhost`, jadi berlaku di GitHub Pages tetapi tidak pada berkas yang dibuka langsung dari disk.

## Menjalankan

Game ini statis, jadi cukup disajikan lewat server HTTP apa pun.

**Di komputer sendiri.** Jalankan dari folder proyek:

```
python -m http.server 8000
```

Lalu buka `http://localhost:8000`. Jangan membuka `index.html` dengan klik ganda: browser memblokir pemuatan berkas lokal yang dipakai game.

**Lewat GitHub Pages.** Buka *Settings > Pages*, pilih branch yang ingin dipublikasikan dengan folder root.

Setelah dimuat sekali, game tetap bisa dibuka tanpa internet berkat service worker (`sw.js`). Kode game selalu diambil dari jaringan lebih dulu agar pembaruan terbaca, sedangkan gambar, musik, dan font disimpan di cache. Kalau isi berkas di `assets/` diganti dengan nama yang sama, naikkan konstanta `V` di `sw.js` supaya cache lama dibuang. Service worker hanya aktif di `localhost` atau HTTPS.

Browser yang dipakai sebaiknya versi terbaru. Beberapa bagian tampilan memakai `:has()` dan container query.

## Struktur proyek

```
index.html            kerangka halaman
manifest.webmanifest  data aplikasi web (nama, ikon, warna) untuk pemasangan
sw.js                 service worker untuk cache offline
css/style.css         seluruh tampilan, termasuk tata letak mobile (kelas .m dan .sh)
js/core.js            utilitas, atlas karakter, audio, mesin dialog, gambar gerbang logika
js/content.js         materi, Flash Card, bank soal Latihan dan Evaluasi, kategori nilai, data credit
js/dialogue.js        dialog tiap karakter menurut kepribadiannya
js/story.js           naskah, alur, dan kartu bab Mode Cerita
js/settings.js        pengaturan tersimpan dan penyesuaian layout (termasuk memutar tampilan saat HP tegak)
js/simplus.js         pemilih mode Simulasi dan Simulasi+, daftar tantangan
js/app.js             menu, navigasi, Peta, Achievement, panduan, Materi, Simulasi Dasar, Latihan, Evaluasi
assets/               gambar, audio, font, ikon aplikasi, dan konfigurasi karakter
docs/screenshots/     gambar untuk README
CREDITS.md            daftar atribusi aset
```

## Mengubah isi pelajaran

| Yang diubah | Berkas |
|---|---|
| Halaman materi, kartu Flash Card, bank soal, kategori nilai | `js/content.js` |
| Gaya bicara karakter | `js/dialogue.js` |
| Naskah dan pilihan di Mode Cerita | `js/story.js` |
| Kasus nyata (sinyal, tahap, gerbang jawaban, skenario) | `js/story.js` (konstanta `KASUS`) |
| Tantangan Simulasi+ | `js/simplus.js` (konstanta `CH`; tiap tantangan punya `id` tetap dan kunci solusi `s` untuk hint tingkat 3) |
| Isi panduan sekali tampil | `js/app.js` (konstanta `TOUR`) |
| Daftar achievement, syarat, dan komentar karakter | `js/app.js` (konstanta `ACH`; tiap achievement punya `id` tetap yang tersimpan di `tkm_ach`, jadi jangan diganti atau dipakai ulang) |
| Jumlah dan durasi soal Evaluasi | `EVAL_N` dan `EVAL_TIME` di `js/content.js` |
| Peluang jumpscare Evaluasi (0 sampai 1) | `SCARE_CHANCE` di `js/app.js` |
| Durasi soal Latihan (Mode Waktu dan Berantai) | `LAT_TIME` di `js/content.js` |
| Kesulitan Mode Berantai (jenis soal per level) | `SC.latihan` di `js/app.js` (fungsi `lv` dan konstanta `POOL`) |

Menambah kartu Flash Card cukup dengan menambah satu objek ke daftar `FLASH`.

## Data yang disimpan

Semuanya disimpan di `localStorage` browser pemain. Tidak ada data yang dikirim ke server. Kalau data browser dihapus, kemajuan ikut hilang. Nilai tersimpan yang rusak atau bertipe salah diabaikan dan diganti nilai bawaan.

| Kunci | Isi |
|---|---|
| `tkm_settings` | Volume, mode tampilan, tema warna, tata letak |
| `tkm_story` | Kemajuan Mode Cerita, termasuk jumlah kasus nyata yang selesai |
| `tkm_latihan_best` | Skor terbaik Latihan Santai |
| `tkm_latihan_best_w` | Skor terbaik Latihan Mode Waktu |
| `tkm_chain_best` | Rekor Mode Berantai (jumlah benar dan level) |
| `tkm_eval_best` | Jumlah benar terbaik di Evaluasi (0 sampai 10) |
| `tkm_ch` | Daftar tantangan Simulasi+ yang sudah selesai |
| `tkm_seen` | Bagian yang pernah dibuka, dipakai Peta |
| `tkm_intro` | Penanda panduan sudah ditampilkan satu kali |
| `tkm_daily` | Riwayat Tantangan Harian (tanggal, benar atau salah) dan hari beruntun terbaik |
| `tkm_ach` | Achievement yang sudah terbuka (id dan waktu terbuka) dan catatan pendukungnya, misalnya halaman Materi yang sudah dibuka |

## Atribusi dan hak cipta

Proyek ini non-komersial dan dibuat untuk keperluan belajar. Karakter, grafis, musik, dan efek suara berasal dari proyek lain. Hak atas semuanya tetap milik pembuat aslinya.

- **Doki Doki Literature Club** dibuat oleh Dan Salvato dan Team Salvato. Karakter Sayori, Yuri, Natsuki, dan Monika milik mereka. Proyek ini mengikuti [IP Guidelines Team Salvato](https://teamsalvato.com/ip-guidelines): gratis dan non-komersial. Karya aslinya bisa didukung di [teamsalvato.com](https://teamsalvato.com).
- **Doki Doki Takeover** dibuat oleh Jorge-SunSpirit dan kontributornya. Sprite, potret, latar, musik, dan efek suara berasal dari [repositori Doki Doki Takeover](https://github.com/Jorge-SunSpirit/Doki-Doki-Takeover) yang berlisensi Apache 2.0. Teks lisensinya ada di [`LICENSE-DokiDokiTakeover.txt`](LICENSE-DokiDokiTakeover.txt).
- Font Anton dan Nunito memakai SIL Open Font License 1.1. Teks lisensinya ada di folder `assets/fonts`.
- Ikon aplikasi memakai gambar karakter buatan pemilik proyek (`assets/icons/`), dengan latar yang diperluas untuk versi maskable Android dan iOS.

Rincian aset per folder ada di [`CREDITS.md`](CREDITS.md). Daftar kredit juga tampil di dalam game, lewat Pengaturan > Credit.

## Pembaruan & Pengembangan Tambahan

Bagian ini merangkum penambahan fitur, peningkatan UX/QoL, dan perbaikan bug yang ditambahkan di atas versi `Update-1` tanpa mengubah materi inti, 24 tantangan Simulasi+, 29 Achievement, maupun alur Mode Cerita yang sudah ada.

### Media Pembelajaran TKM
- **Nama panggilan opsional**: dapat diisi pada halaman pertama Panduan atau di Pengaturan, lalu ditampilkan pada sapaan karakter dan Kartu Hasil yang diunduh.
- **Unduh Kartu Hasil (`.png`)**: tombol `⬇ UNDUH KARTU` di layar hasil Evaluasi Akhir dan akhir Mode Cerita menghasilkan kartu ringkasan nilai (960×540) mengikuti tema warna aktif.
- **Analisis Belajar (Peta Kemajuan)**: melacak gerbang logika yang paling sering salah dari sesi Latihan, Evaluasi, dan Harian (`tkm_stats`), disertai tombol cepat `Ulangi di Simulasi`.
- **Diagram Ladder PLC Interaktif**: tombol `⚡ LADDER PLC` di bilah atas Materi membuka simulasi kontak NO/NC dan koil PLC standar IEC (`AND`, `OR`, `NOT`, serta `Interlock Press (TKM)`).

### Pengembangan Simulasi+
- **Simpan / Muat lokal & Preset Half Adder**: tombol `SIMPAN / PRESET` di Mode Bebas menyediakan 4 slot simpan lokal (`tkm_sim_slots`, ikut terhapus saat Hapus progres) serta preset 1-klik **Half Adder** (`X = A⊕B` Sum, `Y = A·B` Carry).
- **Ekspor diagram rangkaian (`.png`)**: tombol `⬇ PNG` mengunduh gambar rangkaian lengkap dengan judul, kondisi input, dan persamaan Boolean.
- **Uji otomatis tabel kebenaran (`▶ AUTO`)**: menyapu semua kombinasi input secara otomatis tiap 0,8 detik di Mode Bebas dan berhenti saat tombol `■ STOP` ditekan atau ada interaksi manual.
- **Multi-Output (`+ OUTPUT Y`)**: mengaktifkan output kedua `Y` di Mode Bebas (otomatis disembunyikan saat Mode Tantangan agar 24 tantangan tetap menggunakan satu output `X`).
- **Navigasi keyboard pemilih mode Simulasi**: mendukung tombol panah `←`/`→` dan `Enter` untuk memilih antara Simulasi Dasar dan Simulasi+.

### Kontrol Visual Novel, Navigasi Keyboard & QoL
- **Kontrol dialog VN**: tombol `RIWAYAT` (`L`), `AUTO` (`O`), dan `SKIP` di kotak dialog, ditambah pengaturan **Kecepatan Teks** (`Pelan`, `Normal`, `Cepat`, `Instan`).
- **Konfirmasi keluar sesi**: mencegah progres kuis Latihan/Evaluasi hilang karena salah klik atau menekan `Esc`, sekaligus menjeda timer saat modal konfirmasi terbuka.
- **Navigasi keyboard penuh & Daftar Pintasan**: panah 2D (`↑↓←→`) + legenda di Menu Utama, tombol **`?`** dan opsi `Pintasan keyboard` di Pengaturan untuk membuka modal daftar pintasan, pil progres Materi yang bisa diklik, `←`/`→` di Materi & Simulasi Dasar, `A`/`B` untuk saklar Simulasi Dasar, `1`–`4` & `Enter` di kuis, serta pintasan global `M` untuk mute (status mute kini tersimpan di browser).
- **Caching BGM**: audio musik latar yang sudah di-decode disimpan di memori agar perpindahan layar lebih mulus.

### Pengaturan, Aksesibilitas & Perbaikan Bug
- **Toggle Efek Kejutan Evaluasi**: pengaturan `Aktif` / `Mati` untuk jumpscare Evaluasi Akhir (juga otomatis nonaktif jika `prefers-reduced-motion` aktif).
- **Ekspor & Impor Backup Progres (`.json`)**: mencadangkan seluruh kunci `tkm_*` ke file `.json` dan memulihkannya dengan validasi format sebelum menulis ke `localStorage`.
- **Peningkatan kontras tema Hijau & Ungu**: menambahkan bayangan tinta halus pada teks putih di atas tombol aksen agar lebih mudah dibaca tanpa mengubah warna tema.
- **Perbaikan minor**: perbaikan garis atas (overbar) rumus di belakang Flash Card, offset sprite Monika desktop agar ujung tangan tidak terpotong, teks petunjuk gerbang NOT di Simulasi Dasar, serta perbaikan redaksi soal Evaluasi di `js/content.js`.
- **Data tersimpan tambahan**: `tkm_stats` (statistik akurasi per gerbang), `tkm_sim_slots` (4 slot rangkaian Mode Bebas Simulasi+), serta kolom tambahan di `tkm_settings` (`muted`, `textSpeed`, `playerName`, `scare`).
