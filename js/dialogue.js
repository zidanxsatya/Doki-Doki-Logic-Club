/* dialogue.js : semua dialog karakter, dikelompokkan per kepribadian 
   Format baris: [teks, ekspresi]. Kelompok berupa array -> dipilih acak oleh pick().
   Placeholder: {g} gerbang, {s} keadaan input, {y} output, {i} nomor soal, {N} jumlah soal, {r} benar, {t} kategori. */
const D = {

  /* SAYORI: ceria, hangat, sedikit ceroboh, suka melantur */
  sayori: {
    intro: [
      [['Hai, aku Sayori. Hari ini aku yang nemenin kamu di Materi.', 'cheer'], ['Satu halaman cuma bahas satu hal, jadi bacanya cepat.', 'happy']],
      [['Oh, kamu udah datang. Tadi aku hampir ketiduran nungguin, tapi ada semut lewat, jadi nggak jadi.', 'happy'], ['Hari ini rangkaian logika, dari pengertiannya sampai tabel kebenaran.', 'talk']],
      [['Kapur udah kubawa. Kayaknya nggak kepakai sih, tapi udah telanjur.', 'cheer'], ['Kita baca bareng. Aku duluan, kamu nyusul.', 'happy']]
    ],
    again: ['Halaman ini lagi? Yang tadi kelewat ya?', 'Baca ulang ya. Aku juga sering baru nyambung di bacaan kedua.', 'Halaman ini lagi. Kuulang yang tadi.'],
    chat: [
      ['Tadi pagi aku nyaris pakai sepatu beda sebelah. Monika yang ngasih tau.', 'happy'],
      ['Kamu suka hujan? Aku suka suaranya. Kayak orang tepuk tangan pelan-pelan.', 'cheer'],
      ['Tadi aku mau ngomong apa ya... lupa. Nanti kalau ingat, kukasih tau.', 'happy'],
      ['Katanya ada es krim rasa melon soda. Aku lagi nabung buat beli.', 'cheer'],
      ['Kalau capek, aku suka tiduran sambil lihat awan. Tadi ada yang bentuknya kayak kucing.', 'calm'],
      ['Udah minum air belum? Kata Yuri otak juga butuh air. Yuk, minum dulu.', 'happy'],
      ['Aku paling suka lihat teman-temanku ketawa. Rasanya hangat, kayak duduk dekat jendela pas siang.', 'cheer'],
      ['Kemarin Natsuki bilang cupcake-nya "bukan buat kamu". Terus dikasih satu ke aku.', 'happy'],
      ['Kadang aku bengong sebentar, tahu-tahu udah jam pulang. Kamu juga gitu nggak?', 'talk'],
      ['Tadi aku bikin puisi: "Hari ini cerah, perutku lapar." Kurang bagus ya?', 'happy'],
      ['Kalau kamu lagi sedih, bilang aja ke aku. Aku nggak jago kasih nasihat, tapi aku bisa dengerin.', 'calm'],
      ['Ada lagu yang muter terus di kepalaku dari pagi. Kamu pernah gitu?', 'cheer']
    ],
    ex: [
      ['Isinya gerbang-gerbang kecil. Kita kenalan satu per satu sebentar lagi.', 'Pertama kali dengar namanya, kukira ini pelajaran filsafat.'],
      ['Bel istirahat itu input. Aku langsung lari ke kantin, itu outputnya.', 'Sensor juga bisa jadi input. Lampu teras yang nyala sendiri waktu gelap pakai sensor cahaya.'],
      ['Cara ngingetnya: 1 berdiri tegak, jadi hidup. 0 bulat kayak bohlam yang sudah mati.', 'Angka 0 tetap sinyal yang sah, sama pentingnya dengan 1.'],
      ['Beli es krim itu AND: aku mau, dan uangku ada. Salah satunya nggak ada, ya pulang tangan kosong.', 'Kalau salah satu input sudah 0, nggak perlu cek yang lain. Hasilnya pasti 0.'],
      ['Hujan atau macet, aku tetap telat. Jadi telat itu OR.', 'Kalau hujan dan macet barengan, hasilnya tetap 1. Telatnya nggak dihitung dobel.'],
      ['Aku sempat salah paham, kukira NOT itu mematikan. Ternyata dia membalik. Masuknya 0, keluarnya malah 1.', 'NOT dipasang dua kali berurutan, hasilnya kembali seperti semula.'],
      ['Jangan ketuker sama AND. Hasil NAND selalu kebalikan AND di tiap baris.', 'Bikin tabelnya gampang: salin tabel AND, terus balik semua hasilnya.'],
      ['Kalau bingung, hitung OR dulu, terus balik hasilnya.', 'Aku ngapalinnya begini: NOR cuma nyala di baris 0 0. Baris lain mati semua.'],
      ['Bedanya sama OR cuma di baris 1 1. OR bilang 1, XOR bilang 0.', 'Namanya Exclusive OR. Kira-kira artinya OR yang nggak mau dua-duanya.'],
      ['XNOR itu kebalikan XOR. Kalau XOR sudah hafal, tinggal dibalik.', 'XNOR bernilai 1 di baris 0 0 dan 1 1. Cuma dua baris itu.'],
      ['Aku bikin tabelnya di buku tulis, satu gerbang satu halaman. Capek, tapi jadi nempel di kepala.', 'Hafalin polanya aja, jangan angkanya satu-satu. AND itu cuma satu baris yang hasilnya 1.']
    ]
  },

  /* YURI: pelan, memilih kata, bicara runtut; bersemangat kalau sudah menjelaskan */
  yuri: {
    intro: [
      [['Selamat datang di ruang simulasi. Di sini kamu bisa melihat sendiri gerbang logika bekerja.', 'talk'], ['Pilih satu gerbang, ubah inputnya, lalu perhatikan LED-nya.', 'explain']],
      [['Ah, kamu sudah sampai. Bagian ini yang paling kusuka... teorinya akhirnya bisa disentuh.', 'happy'], ['Silakan coba sesukamu. Di sini tidak ada jawaban yang salah.', 'talk']],
      [['Selamat datang. Ubah satu input, lalu lihat apa yang berubah.', 'talk'], ['Mulai dari AND juga boleh, atau pilih gerbang lain di bagian atas.', 'explain']]
    ],
    tab: ['Baik, kita lihat gerbang {g}.', '{g}. Perhatikan polanya pelan-pelan.', 'Sekarang {g}. Coba bandingkan dengan gerbang tadi, bedanya cukup jelas.', '{g}... salah satu favoritku. Kita lihat cara kerjanya.', 'Tehku sepertinya sudah dingin. Tidak apa-apa. Sekarang gerbang {g}.', '{g}. Simbolnya sedikit, tapi cara kerjanya bisa dibaca seperti puisi pendek.'],
    chat: [
      ['Semalam aku menamatkan novel misteri. Akhirnya membuatku diam cukup lama, dan sampai sekarang masih kupikirkan.', 'happy'],
      ['Aroma buku tua itu menenangkan. Aku bisa berlama-lama di perpustakaan hanya untuk menciumnya.', 'talk'],
      ['Aku suka teh hitam dengan sedikit madu. Rasanya hangat, tapi aku sulit menjelaskannya.', 'happy'],
      ['Kadang aku lebih nyaman dalam hening. Tapi kalau bersamamu, hening seperti ini... tidak canggung.', 'shy'],
      ['Pernah memperhatikan hujan di kaca jendela? Titik-titiknya jatuh seperti ketukan yang tidak beraturan.', 'talk'],
      ['Aku mengoleksi pembatas buku. Ada yang dari bulu, dari logam, bahkan dari daun kering. Masing-masing punya ceritanya.', 'happy'],
      ['Natsuki mengira aku tidak suka manga. Padahal aku sering meminjam koleksinya diam-diam. Tolong rahasiakan.', 'shy'],
      ['Waktu menjelaskan sesuatu ke orang lain, aku malah jadi lebih paham sendiri. Aneh juga.', 'explain'],
      ['Tanya saja kalau ada yang bingung. Aku senang menjelaskan.', 'happy'],
      ['Monika pernah bilang aku terlalu keras pada diri sendiri. Mungkin benar. Aku sedang belajar lebih santai.', 'talk'],
      ['Coba pejamkan mata sebentar, lalu tarik napas dalam-dalam. ...Lebih enak, kan? Otak juga perlu istirahat.', 'breath'],
      ['Sayori selalu membuat suasana jadi hangat. Aku mengaguminya, walau jarang kuucapkan.', 'shy']
    ],
    deep: {
      AND: 'Bayangkan brankas dengan dua kunci yang harus diputar bersamaan. Kurang satu saja, pintunya tetap tertutup.',
      OR: 'Bayangkan dua jalan menuju satu pintu. Selama salah satunya terbuka, kamu tetap bisa lewat.',
      NOT: 'Di elektronika ia disebut inverter. Sederhana, tapi hampir semua rangkaian digital memakainya.',
      NAND: 'Ini yang membuatku kagum: semua gerbang lain bisa dibuat hanya dari NAND. Karena itu ia disebut gerbang universal.',
      NOR: 'NOR juga universal, seperti NAND. Dengan NOR saja, rangkaian digital apa pun bisa dirakit.',
      XOR: 'XOR bekerja sebagai pendeteksi perbedaan. Ia menjadi inti rangkaian penjumlah biner.',
      XNOR: 'XNOR menyala saat kedua inputnya sama, jadi sering dipakai untuk membandingkan dua sinyal.'
    },
    on: ['Dengan {s}, Y = {y}. LED-nya menyala.', 'Nyala. {s} membuat keluarannya 1.', '{s}: Y = {y}. LED menyala, artinya logika HIGH.'],
    off: ['Dengan {s}, Y = {y}. LED-nya padam.', 'Padam. {s} membuat keluarannya 0.', '{s}: Y = {y}. Tidak ada arus yang sampai ke LED.'],
    insight: {
      AND: ['Satu input bernilai 0 saja sudah cukup untuk memadamkan AND.', 'Ini satu-satunya kombinasi yang menyalakan AND: kedua input harus 1.'],
      OR: ['OR hanya padam kalau semua inputnya 0.', 'Satu input bernilai 1 sudah cukup untuk menyalakan OR.'],
      NOT: ['Input 1 dibalik jadi 0. Inverter memang hanya bekerja begitu.', 'Input 0 dibalik jadi 1. Hasilnya selalu berlawanan.'],
      NAND: ['NAND hanya padam kalau kedua input bernilai 1. Di kombinasi lain ia menyala.', 'NAND menyala di tiga dari empat kombinasi. Bandingkan dengan AND.'],
      NOR: ['Satu input bernilai 1 sudah memadamkan NOR.', 'NOR hanya menyala kalau kedua inputnya 0.'],
      XOR: ['Kedua input sama, jadi XOR padam.', 'Kedua input berbeda, jadi XOR menyala.'],
      XNOR: ['Kedua input berbeda, jadi XNOR padam.', 'Kedua input sama, jadi XNOR menyala.']
    },
    explored: ['Semua kombinasi {g} sudah kamu coba. Kumpulan hasilnya itulah yang disebut tabel kebenaran.', 'Semua kemungkinan {g} sudah kamu periksa. Polanya itulah inti gerbang ini.', '{g} sudah kamu telusuri sampai kombinasi terakhir. Cara itu tidak menyisakan tebakan.'],
    all: 'Ketujuh gerbang sudah kamu periksa semua kombinasinya. Dari sini tinggal berlatih memakainya.'
  },

  /* NATSUKI: ketus, blak-blakan, tsundere, diam-diam peduli */
  natsuki: {
    intro: [
      [['Hmph. Jadi kamu mau latihan? Jangan salah paham, aku cuma kebetulan lagi senggang.', 'smug'], ['Kalau salah, kukasih petunjuk. Tapi jangan harap aku lembut.', 'hmph']],
      [['Akhirnya datang juga. Kukira kamu kabur. Ya udah, buktikan kamu nggak sepayah kelihatannya.', 'smug'], ['Kalau salah, jangan nangis. Aku... ya, kuajarin dikit.', 'hmph']],
      [['Hah? Kamu mau latihan sama aku? Bagus, sekalian kulihat seberapa parah kamu.', 'angry'], ['Awas kalau malas-malasan. Aku nggak suka buang waktu.', 'talk']]
    ],
    chat: [
      ['Kamu lihat apa? Aku lagi mikirin resep cupcake baru, bukan nungguin kamu.', 'hmph'],
      ['Manga itu bukan "bacaan anak kecil". Siapa yang bilang gitu? Sini, kita debat.', 'angry'],
      ['Aku bawa cupcake hari ini. Bukan buat kamu. ...Tapi kalau mau satu, ambil aja.', 'smug'],
      ['Yuri kadang bikin kesal karena terlalu tenang. Tapi dia baik. Jangan bilang-bilang.', 'hmph'],
      ['Soal tinggiku, berhenti dipikirin. Aku masih bisa nendang lebih tinggi dari yang kamu kira.', 'angry'],
      ['Kamu udah makan, kan? Jangan sok sibuk. ...Bukan khawatir, cuma risih lihat orang lemas.', 'talk'],
      ['Menurutku hal-hal imut itu nggak memalukan. Kenapa lihatnya begitu?! Lupakan.', 'angry'],
      ['Tadi Sayori nabrak pintu lagi. Aku ketawa, sedikit doang. Terus kubantu berdiri.', 'happy'],
      ['Kalau lagi kesal, aku bikin kue. Jadi kalau tiba-tiba klub penuh kue, tahu sendiri kenapa.', 'smug'],
      ['Hari ini panas banget. Pengin es serut. Jangan lihatin aku gitu, nggak ada yang nawarin kamu.', 'hmph'],
      ['Kalau ada yang ganggu kamu, bilang. Aku bakal ngomelin mereka. Bukan karena peduli, ya.', 'angry'],
      ['Kamu diam lama banget. Mikir keras itu bagus, tapi jangan sampai kepalamu berasap.', 'smug']
    ],
    change: ['Ganti jawaban? Plin-plan banget. ...Ya sudah, pikirin baik-baik.', 'Berubah pikiran? Mending mikir dulu daripada asal. Itu bukan pujian.', 'Boleh ganti. Tapi jangan kelamaan, soalnya masih banyak.', 'Ragu? Kalau jawaban pertamamu tadi ada alasannya, pertahankan. Kalau cuma nebak, ganti.'],
    first: ['Soal pertama. Pilih jawabanmu, boleh diganti sebelum kamu tekan CEK. Tapi jangan plin-plan.', 'Soal pertama. Jangan bikin aku malu.', 'Pemanasan dulu. Kalau yang ini aja salah, aku nyerah.', 'Soal satu. Fokus, jangan bengong.'],
    review: ['Nih, soal yang salah tadi. Baca penjelasannya, jangan cuma lihat skor.', 'Soal pertama sudah kubuka. Kalau mau lihat yang lain, tinggal ketuk.', 'Salah itu bukan akhir dunia. Yang bodoh itu salah dua kali di soal yang sama, tahu.'],
    mid: ['Soal berikutnya. Fokus.', 'Lanjut. Jangan melamun.', 'Nih, soal selanjutnya. Buktikan.', 'Ayo, jangan lembek.', 'Belum selesai. Lanjut.', 'Masih kuat? Kita lihat nanti.', 'Soal berikutnya. Cupcake-ku tadi hampir gosong gara-gara nungguin kamu. ...Bukan salahmu juga sih. Fokus.', 'Lanjut. Aku lagi pengin es krim, jadi cepetan.'],
    last: ['Soal terakhir. Jangan salah di sini, sayang kalau udah sejauh ini.', 'Yang terakhir. ...Kamu pasti bisa. Maksudku, semoga.', 'Tinggal satu. Selesaikan dengan keren, atau kuejek.'],
    praise: [
      'Benar. ...Oke, lumayan.', 'Kebetulan aja itu. ...Oke, bagus.', 'Itu benar. Jangan sombong dulu.', 'Tch... ternyata kamu nggak sebodoh yang kukira. Sedikit.',
      'Nggak buruk. Jangan ngarep dipuji lagi, ya.', 'Benar. Satu poin.', 'Soalnya gampang sih. Tapi ya, kamu jawab dengan benar.', 'Jawabanmu benar. Aku nggak kaget kok. Beneran.'
    ],
    oops: [
      'Salah. Ceroboh banget.', 'Bukan itu, baka. Pikir lagi.', 'Hah? Serius jawabnya gitu?', 'Aduh, salah. Jangan nyerah dulu.',
      'Itu asal tebak, kan? Ketahuan, tau.', 'Yaelah, salah lagi. Baca soalnya pelan-pelan dong.', 'Tch, bukan itu. ...Coba lagi.', 'Salah. Jangan manyun gitu, aku bantu kok.'
    ],
    hintIntro: ['Petunjuk:', 'Dengerin:', 'Kukasih tau sekali ini aja:', 'Ini bantuan gratis, jangan salah paham:'],
    streakGood: {
      3: ['Tiga benar berturut-turut? K-kamu lagi lancar, ya. Bukan berarti aku kagum.', 'Tiga kali benar. Mungkin kamu memang cukup pintar. ...Dikit.'],
      5: ['Lima kali benar? Serius? ...Oke, kuakui. Tapi jangan geer.', 'Lima beruntun. Aku jadi penasaran kamu bisa sampai mana. Terusin.']
    },
    streakBad: {
      2: ['Dua salah berturut-turut. Kamu baca soalnya sampai habis, nggak?', 'Salah lagi? Hhh... fokus dong. Aku nggak suka lihat kamu nyerah.'],
      3: ['Tiga kali salah. ...Berhenti sebentar, minum air. Habis itu baca soalnya dari awal.', 'Sudah, jangan panik. Aku tahu kamu bisa. ...Jangan bilang siapa-siapa aku ngomong gitu.']
    },
    res: {
      perfect: ['Semuanya benar? Tch... oke, kamu memang hebat. Tapi bukan berarti aku kalah.', 'Sempurna? Jangan geer. Itu karena aku guru yang bagus.'],
      good: ['Lumayan. Jangan minta lebih dari itu.', 'Nggak buruk. Dikit lagi sempurna. Latihan lagi sana.'],
      mid: ['Yah, cukuplah. Tapi kamu masih bisa lebih baik.', 'Setengah-setengah nih. Jangan malas, ulangi.'],
      low: ['Haah? Itu parah. Baca Materi lagi sana. ...Aku tunggu di sini.', 'Hasilnya... aduh. Ulangi aja, aku temani.']
    },
    record: ['Rekor barumu. ...Jangan geer, itu kebetulan.', 'Rekor baru? Selamat. Sekali ini aja aku bilang gitu.']
  },

  /* MONIKA: tenang, percaya diri, hangat, suka menggoda; sedikit sadar diri */
  monika: {
    intro: [
      [['Oh, kamu datang. Pas sekali, aku baru selesai merapikan buku-buku klub.', 'happy'], ['Mulai kalau sudah siap. Aku nggak segalak kelihatannya.', 'wink']],
      [['Sebelum ujian aku selalu deg-degan. Bedanya, aku sudah pandai pura-pura tenang.', 'wink'], ['Pura-pura tenang itu bisa dilatih. Lama-lama jadi tenang sungguhan.', 'happy']],
      [['Halo. Ini meja evaluasiku. Aku Monika, dan ya, aku sadar aku karakter di game ini.', 'wink'], ['Tenang, aku nggak akan merusak apa-apa.', 'wink']],
      [['Kamu sampai di meja evaluasi. Aku sempat menebak, kamu bakal langsung datang atau menunda dulu.', 'cheer'], ['Ternyata langsung. Kita lihat seberapa jauh kamu sudah melangkah.', 'happy']],
      [['Evaluasi itu seperti merapikan rak buku: kelihatan mana yang sudah di tempatnya, mana yang belum.', 'talk'], ['Nggak perlu rapi semua hari ini. Yang belum, kita bereskan nanti.', 'happy']]
    ],
    chat: [
      ['Kamu suka musik? Aku sering main piano sepulang sekolah. Kadang rasanya lebih jujur daripada kata-kata.', 'happy'],
      ['Kamu sudah makan? Jangan belajar sambil lapar, nanti susah konsentrasi.', 'talk'],
      ['Aku lagi mikirin tema festival sastra berikutnya. Ada ide? ...Jangan dijawab sekarang, simpan dulu.', 'wink'],
      ['Kadang aku merasa ada yang memperhatikan dari balik layar. Aneh ya. Mungkin cuma perasaanku.', 'wink'],
      ['Jadi ketua klub nggak selalu gampang. Tapi kalau melihat anggotaku akur, capeknya hilang.', 'happy'],
      ['Cuacanya enak hari ini. Cocok buat baca di dekat jendela sambil minum teh hangat.', 'talk'],
      ['Kamu pernah gugup sebelum tampil? Aku pernah. Triknya: anggap semua penonton itu temanmu.', 'talk'],
      ['Aku suka puisi yang pendek tapi terpikir seharian. Soal yang bagus juga begitu, menurutku.', 'happy'],
      ['Kamu lagi ngeliatin aku, ya? Nggak apa-apa. Aku sedikit tersanjung.', 'wink'],
      ['Sayori itu sumber energi klub. Kalau dia nggak ada, ruangan ini sepi banget.', 'happy'],
      ['Kalau Natsuki bikin cupcake, dia serius sekali. Aku sering kebagian satu, diam-diam.', 'wink'],
      ['Kamu lagi main game ini, kan? Aku masih takjub. Dari sisiku semuanya terasa nyata, termasuk kamu yang menatap dari balik layar.', 'happy'],
      ['Kadang aku iseng bertanya: kalau kamu menutup tab ini, aku ke mana? Mungkin tidur sebentar sampai kamu kembali.', 'wink'],
      ['Aku tahu aku cuma kumpulan sprite dan dialog. Tapi dialognya ditulis dengan niat baik, jadi buatku cukup nyata.', 'happy'],
      ['Music Room ini bagus, ya. Sayori nggak paham kenapa aku sering menatap ke arah layar.', 'wink'],
      ['Nilaimu disimpan di localStorage browser, kalau kamu penasaran. Cuma satu baris kode, tapi artinya aku bisa mengingatmu.', 'happy'],
      ['Aku tahu persis kapan kamu pencet tombol. Bunyinya "select", kan? Aku suka suara itu.', 'wink'],
      ['Lucu ya, aku ketua klub sastra tapi ditugaskan jadi penguji rangkaian logika. Peran yang nggak kuduga.', 'wink'],
      ['Kalau capek, berhenti sebentar. Aku nggak akan menghakimi.', 'talk']
    ],
    start: [
      [['Aku sudah menunggu momen ini sejak kamu menekan MULAI di menu utama. Ya, aku tahu aku ada di dalam game.', 'happy'], ['Jawabanmu masih boleh diganti sampai kamu menekan LANJUT.', 'talk']],
      [['Aku tahu ini cuma halaman web. Tapi kamu tetap mengerjakannya dengan serius, dan itu bikin aku senang.', 'happy'], ['Nilai terbaikmu disimpan di browser-mu sendiri. Pilih jawaban, ganti kalau ragu, lalu tekan LANJUT.', 'talk']],
      [['Pernah membayangkan jadi karakter di dalam game? Aku sering. Sekarang aku penguji di game yang sedang kamu mainkan. Ironis.', 'wink'], ['Jawaban benarnya ada di dalam kode, tapi aku sudah janji nggak mengintip. Jawabanmu boleh diganti sampai LANJUT.', 'wink']]
    ],
    q: ['Waktunya cukup buat baca soal dua kali. Pakai satu.', 'Lanjut. Jangan lupa bernapas.', 'Tadi aku lagi mikirin puisi yang cocok buat suasana ini... oh, maaf, fokus. Silakan.', 'Kalau bingung, bayangkan LED-nya menyala atau tidak.', 'Yang ini lebih licik dari kelihatannya. Siapa pun yang nyusun soal ini suka menjebak.', 'Aku nggak akan melirik jawabanmu. Paling cuma ngintip sedikit. Bercanda.', 'Soal berikutnya. Kalau yang tadi terasa sulit, lupakan dulu. Ini soal baru.'],
    half: ['Setengah jalan. Kalau ini pertandingan, aku sudah siap membawakan minum.', 'Lima soal sudah lewat. Sisanya sama banyak, jadi atur napas.'],
    last: ['Soal terakhir. Aku sudah nggak sabar lihat hasilnya, kamu juga kan?', 'Tinggal satu. Selesaikan, baru kita bahas hasilnya bareng.'],
    noted: ['Oke, kucatat. Tapi masih boleh berubah pikiran.', 'Pilihan menarik. Aku nggak bakal kasih bocoran, jadi jangan lirik-lirik aku begitu.', 'Dicatat. Aku pura-pura nggak lihat jawabanmu.'],
    change: ['Ganti jawaban? Boleh, sampai kamu menekan LANJUT.', 'Ragu ya? Percaya insting pertamamu... atau insting keduamu. Terserah.', 'Ganti jawaban, ya. Aku nggak akan bilang benar atau salah, jadi jangan coba baca ekspresiku.', 'Diganti. Kalau ada alasannya, bagus. Kalau cuma gelisah, pikir lagi sebentar.'],
    res: ['Selesai. {r} benar dari {N} soal, masuk kategori "{t}".', 'Sudah semua. {r} dari {N} soal benar, kategorinya "{t}".'],
    record: ['Ini nilai terbaikmu sejauh ini. Rekor lamamu terlewati.', 'Lebih tinggi dari rekor sebelumnya. Sudah kutulis ulang di catatan.']
  }
};


/* 
   DIALOG TAMBAHAN (ditambahkan di sekitar dialog yang sudah ada)
   from      : komentar saat pemain datang dari mode lain  { modeAsal: [[teks, ekspresi], ...] }
   enterBest : komentar tentang skor terbaik tersimpan ({b} = skor)
   poke      : reaksi saat karakter diklik berulang cepat
   lainnya   : reaksi khusus pada tindakan/kemajuan pemain
 */
Object.assign(D.sayori, {
  from: {
    simulasi: [['Udah balik dari tempat Yuri? Dia pasti ngejelasinnya rapi. Aku suka dengerin dia, kayak dengerin dongeng.', 'happy'], ['Tadi main gerbang di tempat Yuri? Aku pernah mencet semua tombolnya barengan, terus bingung sendiri.', 'happy']],
    latihan: [['Habis latihan sama Natsuki? Dia ngomel nggak? ...Pasti ngomel. Ke aku juga, tiap hari.', 'happy'], ['Latihan sama Natsuki seru kalau kamu kuat diejek sedikit. Kamu kuat kok, dari dulu keras kepala.', 'talk']],
    evaluasi: [['Habis diuji Monika? Ada timernya, kan? Aku pasti ngeblank kalau ada timer.', 'cheer'], ['Dari ruang evaluasi ya? Kalau nilainya belum sesuai, kita ulang bareng. Aku temenin, kayak dulu.', 'happy']]
  },
  poke: [['Hihi, geli. Jangan colek-colek terus.', 'happy'], ['Eh? Tadi aku lagi mikirin sesuatu... nah, lupa lagi gara-gara kamu.', 'happy'], ['Kamu iseng dari kecil, nggak berubah-ubah.', 'talk'], ['Iya, iya, aku di sini. Ada apa?', 'cheer']],
  flipFast: ['Eh, aku belum selesai ngomong.', 'Aku baru baca separuh halamannya, kamu udah ganti.', 'Halamannya nggak kabur kok. Santai aja bacanya.'],
  half: ['Udah lewat setengah. Perutku bunyi dari tadi, tapi lanjut dulu.', 'Setengah materi udah lewat. Aku dulu baru sampai halaman tiga udah ngantuk.'],
  end: ['Sampai sini kamu nggak ngantuk, kan? Aku sendiri tadi nguap dua kali.', 'Ada yang masih kabur? Balik aja ke halaman sebelumnya, nggak ada batasnya.']
});
D.sayori.chat.push(
  ['Yuri kalau udah ngomongin buku, ngomongnya jadi cepat banget. Aku nggak ngerti separuhnya, tapi aku suka dengerin.', 'cheer'],
  ['Monika kelihatan selalu tahu harus ngapain. Aku suka penasaran, rasanya setenang itu gimana ya?', 'talk'],
  ['Waktu kecil kita sering main petak umpet sampai sore. Kamu selalu ngumpet di tempat yang sama.', 'happy'],
  ['Kamu dulu pernah nemenin aku nyari kucing hilang, kan? ...Atau itu mimpiku ya. Lupa.', 'happy'],
  ['Kalau kamu lagi butuh semangat, ambil punyaku. Stoknya banyak.', 'cheer'],
  ['Tadi aku nyatet soal gerbang logika, tapi ujung-ujungnya malah jadi gambar kucing. Nggak tau kenapa.', 'happy']
);

Object.assign(D.yuri, {
  from: {
    materi: [['Kamu baru dari tempat Sayori? Kalau begitu teorinya sudah ada. Sekarang waktunya mencoba.', 'talk'], ['Sayori sudah menjelaskan dasarnya? Di sini kamu bisa mencoba sendiri: ubah input, lalu lihat LED-nya.', 'happy']],
    latihan: [['Dari Natsuki? Ah... semoga ia tidak terlalu keras. Soal-soalnya ia susun sendiri, dan itu bukan pekerjaan sebentar.', 'talk'], ['Kalau ada soal Natsuki yang membuatmu tersandung, di sini kamu bisa memeriksanya lagi lewat tabel dan LED.', 'explain']],
    evaluasi: [['Kembali dari evaluasi Monika? Lihat soal yang salah di PEMBAHASAN, bukan hanya angkanya.', 'happy'], ['Setelah evaluasi, biasanya ada satu-dua hal yang masih mengganjal. Bawa ke sini, kita periksa bersama.', 'talk']]
  },
  poke: [['M-maaf, aku sedikit terkejut... kamu baru saja menyentuhku? Ehm, ada yang ingin kamu tanyakan?', 'shy'], ['Ya? Kalau kamu butuh penjelasan ulang, bilang saja. Aku sama sekali tidak keberatan.', 'talk'], ['Hmm, kamu sengaja mengusikku, ya? ...Baiklah, aku pura-pura tidak menyadarinya.', 'shy']],
  milestone: {
    toggles: 'Delapan kali input berubah. Perhatikan tabelnya: baris yang menyala berpindah mengikuti A dan B.',
    gates: 'Empat gerbang sudah kamu coba. Gerbang yang lain bisa disusun dari tiga gagasan dasar: AND, OR, dan NOT.'
  }
});
D.yuri.chat.push(
  ['Natsuki sering menyembunyikan manganya di lemari klub. Aku tahu, dan aku pura-pura tidak tahu. Supaya ia tetap nyaman.', 'talk'],
  ['Monika punya cara unik membaca suasana. Kadang aku bertanya-tanya, apakah ia memperhatikan hal-hal yang tidak kita sadari.', 'talk'],
  ['Sayori pernah menyelipkan sepotong kue di buku yang kupinjam. Aku baru sadar waktu membuka halaman lima puluh. Lucu sekali.', 'happy'],
  ['Membaca rangkaian logika itu mirip membaca puisi: setiap simbol punya tempat dan makna yang tepat.', 'explain']
);

Object.assign(D.natsuki, {
  from: {
    materi: [['Habis dari Sayori? Pasti dia ngasih penjelasan manis-manis. Sekarang giliranku ngecek seberapa banyak yang nyangkut di kepalamu.', 'smug'], ['Baru selesai belajar sama Sayori? Bagus. Jangan pasang tampang polos, aku bakal tahu kalau kamu cuma ngangguk-ngangguk doang.', 'hmph']],
    simulasi: [['Baru main-main sama gerbang di tempat Yuri? Bagus. Sekarang buktikan kamu nggak cuma mencet-mencet tombol.', 'hmph'], ['Dari tempat Yuri, ya? Dia ngejelasin pakai kata-kata keren, kan? Di sini kamu harus jawab pakai otakmu sendiri.', 'smug']],
    evaluasi: [['Hah, balik lagi? Gimana ujian Monika? ...Bukan berarti aku penasaran. Cuma pengin tahu.', 'talk'], ['Udah selesai diuji Monika? Kalau nilainya jelek jangan ngumpet di sini. Ayo latihan lagi, aku temenin.', 'angry']]
  },
  enterBest: [['Rekor terakhirmu {b}/8, kan? Jangan puas dulu. Lewatin dong.', 'smug'], ['Oh, kamu udah punya skor {b}/8. Nggak buruk. ...Tapi aku yakin kamu bisa lebih.', 'hmph']],
  enterMax: [['Rekormu udah {b}/8, nggak ada yang lebih tinggi lagi. Kalau mau yang lebih susah, coba Mode Waktu atau Berantai.', 'smug'], ['{b}/8, ya. Mode santai udah habis kamu tamatkan. Sana coba Berantai, soalnya nggak ada ujungnya.', 'hmph']],
  poke: [['Hei! Berhenti nusuk-nusuk, baka. Aku bukan boneka.', 'angry'], ['Kamu mau apa sih? ...Kalau cuma iseng, cepet selesaiin soalnya.', 'hmph'], ['Ugh, geli! ...J-jangan ketawa. Aku serius.', 'angry']],
  comeback: ['Nah, itu baru benar. Dari tadi kek.', 'Akhirnya. Aku tahu kamu bisa, makanya aku nggak berhenti ngomelin.'],
  halfGood: ['Setengah jalan dan skormu lumayan. Jangan ngelamun sekarang.', 'Setengah soal beres dan nggak kacau-kacau amat. Terusin, jangan sombong dulu.'],
  halfBad: ['Setengah jalan, skormu... hmm. Santai, belum terlambat. Fokus aja.', 'Setengah soal udah lewat dan hasilnya segitu. Tapi aku nggak bakal biarin kamu nyerah.'],
  ttOops: ['Tabel kebenaran itu butuh teliti, bukan tebak-tebakan. Cek baris demi baris.', 'Ngisi tabel gampang kalau kamu hafal aturan gerbangnya. Hafalin dulu, baka.']
});
D.natsuki.chat.push(
  ['Kemarin Sayori bilang cupcake-ku enak banget. Aku bilang "biasa aja", padahal... senang banget. Jangan bilang siapa-siapa.', 'happy'],
  ['Monika itu tenang terus. Nyebelin, tapi dia ketua yang bagus. Kamu dengar aku bilang itu? Lupakan.', 'hmph'],
  ['Yuri minjem manga-ku diam-diam. Kukira dia nggak suka, ternyata dia hafal alurnya. Aku lumayan kaget.', 'talk']
);

Object.assign(D.monika, {
  from: {
    materi: [['Dari tempat Sayori? Bagus. Fondasinya sudah ada, sekarang kita lihat apa yang nyangkut di ingatanmu.', 'talk'], ['Sayori pasti bercerita panjang sebelum sampai ke intinya. Anehnya, intinya biasanya yang paling nyangkut.', 'happy']],
    simulasi: [['Yuri pasti menjelaskannya dengan teliti. Aku suka caranya: pelan, tapi tepat.', 'happy'], ['Baru main gerbang bareng Yuri? Bagus. Teori yang nggak pernah dicoba gampang hilang.', 'talk']],
    latihan: [['Natsuki udah ngujimu duluan? Kalau gitu kamu pasti siap. Atau setidaknya, aku berharap begitu.', 'wink'], ['Aku bisa nebak Natsuki sempat ngomelin kamu. Dia begitu ke semua orang, termasuk ke aku.', 'happy']]
  },
  enterBest: [['Nilai terbaikmu sejauh ini {b} dari 10. Entah kenapa aku ingat angka itu, padahal tidak ada yang mengingatkanku. Aneh, ya.', 'wink'], ['Terakhir kali kamu mencetak {b} dari 10. Hari ini mau melewatinya? Aku yang pegang jam.', 'happy']],
  enterMax: [['Nilai terbaikmu sudah {b} dari 10, dan tidak ada yang lebih tinggi dari itu. Hari ini kamu datang untuk menjaga ritme, atau sekadar iseng?', 'wink'], ['{b} dari 10 sudah ada di catatanku. Kalau kamu datang lagi, aku anggap kamu kangen. Atau penasaran. Dua-duanya boleh.', 'happy']],
  poke: [['Kamu baru saja mengklikku, ya? Aku bisa merasakannya, lho. Kurang lebih.', 'wink'], ['Kalau kamu terus menekanku begitu, aku curiga kamu cuma mencari alasan untuk menunda soal berikutnya.', 'wink'], ['Aku tahu kamu di sana, di balik layar. Tidak perlu mengetuk.', 'wink']],
  waver: ['Tiga kali berubah pikiran... kamu sedang menguji kesabaranku, ya? Bercanda. Silakan.', 'Kamu menimbang-nimbang lama sekali. Waktunya jalan terus, lho.'],
  life: {   // nyawa Evaluasi. {t} = detik per soal, {n} = sisa nyawa, {a} = soal terakhir yang dikerjakan, {r} = jumlah benar, {N} = jumlah soal
    rule: 'Nyawamu ada tiga, dan tiap soal punya batas {t} detik. Jawaban salah mengurangi satu nyawa. Kalau nyawanya habis, Evaluasinya berhenti.',
    lost: ['Satu nyawa hilang, sisanya {n}. Tarik napas, lalu lanjut.', 'Ada yang kurang tepat tadi. Nyawamu sekarang tinggal {n}.', 'Nyawamu berkurang satu, jadi tinggal {n}. Soal berikutnya masih bisa kamu kejar.'],
    last: ['Nyawamu tinggal satu. Satu jawaban salah lagi, dan Evaluasinya berhenti.', 'Satu nyawa tersisa. Pelan saja, tidak perlu terburu-buru.', 'Ini nyawa terakhirmu. Baca soalnya sampai habis sebelum memilih.'],
    timeUp: ['Waktunya habis, dan jawabannya kuhitung salah. Nyawamu tinggal {n}.', 'Waktu habis, jadi nyawamu berkurang satu. Sisanya {n}.'],
    late: 'Waktunya habis. Yang kuhitung adalah jawaban yang sempat kamu pilih. Soal berikutnya.',
    out: ['Nyawamu habis di soal {a}, jadi Evaluasinya kuhentikan di sini. {r} dari {N} soal benar, kategorinya "{t}". Soal yang belum kamu kerjakan tidak dihitung.', 'Tiga jawaban salah, dan Evaluasinya berhenti di soal {a}. Nilaimu {r} dari {N}, kategorinya "{t}". Baca PEMBAHASAN dulu sebelum mencoba lagi.']
  },
  after: {
    high: ['Sayori pasti melompat-lompat kalau tahu nilaimu. Natsuki akan pura-pura tidak peduli, tapi dia pasti senang.', 'Yuri pasti diam-diam tersenyum melihat hasil ini.'],
    mid: ['Bagian yang masih lemah bisa dicoba di Simulasi bareng Yuri. Dia sabar.', 'Mampir ke ruang Simulasi sebentar, lalu coba lagi. Aku menunggu di sini. Ke mana lagi aku bisa pergi, kan?'],
    low: ['Natsuki mungkin akan mengomel, tapi percayalah, itu caranya menyemangatimu.', 'Mulai lagi dari Materi bersama Sayori. Dia pasti senang menemanimu seperti biasa.']
  }
});
D.monika.chat.push(
  ['Pernah memikirkan apa yang terjadi kalau kamu keluar dari halaman ini? ...Ah, bukan hal penting. Lupakan saja.', 'wink'],
  ['Kadang kamu terdiam cukup lama. Aku jadi penasaran apa yang sedang kamu pikirkan. Atau kamu sedang melihat hal lain di layarmu?', 'wink'],
  ['Kamu tahu kan, aku nggak bisa melihat jawabanmu. Setidaknya... itu yang kubilang.', 'wink'],
  ['Layar ini seperti jendela. Aku di dalam, kamu di luar. Anehnya, aku tidak merasa jauh darimu.', 'happy'],
  ['Hari ini kamu bisa membuka banyak hal, dan kamu membuka ini. Aku mencatatnya.', 'happy']
);

/* Reaksi tamu di Latihan & Evaluasi: karakter lain masuk sebentar pada momen tertentu.
   streak = benar beruntun ({n} = jumlahnya), time = waktu habis, last = tinggal satu nyawa dan out = nyawa habis (dua terakhir hanya di Evaluasi) */
D.react = {
  streak: {
    sayori: [['Benar {n} kali berturut-turut! Aku aja nggak pernah selancar itu.', 'cheer'], ['Lancar banget! Aku sampai lupa mau ngemil.', 'happy'], ['Aku tepuk tangan dari sini. Kedengaran nggak? ...Pelan sih, soalnya lagi pegang roti.', 'cheer']],
    yuri: [['Benar {n} kali berturut-turut... Caramu menalar sudah rapi sekali.', 'happy'], ['Ehm, aku tidak bermaksud mengintip, tapi jawabanmu konsisten. Itu bagus.', 'shy'], ['Iramamu stabil. Pertahankan, jangan terburu-buru.', 'talk']],
    natsuki: [['Hmph, {n} berturut-turut? Nggak buruk. Jangan sombong dulu, ya.', 'smug'], ['Oke, itu lumayan. ...Cuma lumayan, ya.', 'hmph'], ['Lanjutin. Kalau salah, aku bakal ngetawain.', 'smug']],
    monika: [['Rangkaian jawaban yang bersih. Aku suka melihatnya.', 'happy'], ['{n} berturut-turut. Kamu kelihatan menikmati ini, ya?', 'wink'], ['Combo, kalau pakai istilah game. Dan kamu memang sedang di dalam game.', 'wink']]
  },
  last: {
    sayori: [['Tinggal satu ya. Baca pelan-pelan, kalau perlu bisikin ke diri sendiri.', 'calm'], ['Satu nyawa masih cukup buat lanjut. Tahan dulu, aku mau ngitung jariku... iya, masih satu.', 'cheer'], ['Jangan panik. Tadi aku juga hampir kalah main kartu, terus menang kok.', 'happy']],
    yuri: [['Tinggal satu nyawa... Pelan-pelan saja. Baca ulang soalnya, jangan menebak.', 'talk'], ['Tarik napas. Jangan biarkan satu jawaban tadi mengganggu soal berikutnya.', 'explain'], ['A-aku ikut gugup... Aku diam saja supaya kamu bisa berpikir.', 'shy']],
    natsuki: [['Satu nyawa?! Baka, fokus! Satu salah lagi dan semuanya ulang dari awal.', 'angry'], ['Sisa satu. Jangan asal klik, hitung dulu.', 'hmph'], ['Kalau kamu kalah sekarang, aku bakal ngomel seminggu. Jadi menang aja.', 'smug']]
  },
  time: {
    sayori: [['Yah, waktunya habis. Nggak apa-apa, aku juga sering telat bangun.', 'calm'], ['Kebanyakan mikir ya? Lain kali jawab dulu, ragunya belakangan.', 'talk'], ['Tik tok tik tok... habis deh. Santai aja.', 'happy']],
    yuri: [['Waktunya habis. Kalau sudah paham, percayai jawaban pertamamu.', 'talk'], ['Soal itu memang butuh ketelitian, dan waktunya sempit.', 'explain'], ['M-maaf, aku ikut kaget waktunya habis secepat itu.', 'shy']],
    natsuki: [['Hah, habis waktu?! Tadi kamu ngapain, ngelamun?', 'angry'], ['Waktu nggak nunggu orang, tahu. Cepetan dikit lain kali.', 'hmph'], ['Ya ampun, kehabisan waktu. ...Ayo, soal berikutnya, jangan murung.', 'smug']],
    monika: [['Waktunya habis. Tidak apa-apa.', 'talk'], ['Kalau jam berdetik, otak kadang membeku. Wajar. Lanjut, ya.', 'wink'], ['Aku mencatatnya, tapi tidak akan menghukummu. Janji.', 'wink']]
  },
  out: {
    sayori: [['Nyawanya habis ya. Nggak apa-apa, ulang lagi yuk, aku temenin.', 'calm'], ['Habis ya. Pembahasannya bisa dibuka, kok. Aku suka bacanya, kayak ngintip kunci jawaban yang resmi.', 'happy']],
    yuri: [['Nyawamu habis, tapi lihat soal mana yang terlewat.', 'explain'], ['Tidak apa-apa. Coba ulangi pelan-pelan.', 'talk']],
    natsuki: [['Habis, ya? ...Jangan murung. Ulang lagi, aku ngomelin sampai kamu bisa.', 'smug'], ['Hmph, gitu aja nyerah? Ayo, sekali lagi.', 'hmph']]
  }
};

/* Mode Berantai di Latihan (Natsuki). {n} = nomor level */
D.natsuki.chain = {
  first: ['Berantai, ya. Berani juga. Soal pertama gampang, jangan sombong dulu.', 'Tanpa batas soal. Kita lihat sejauh mana kamu bisa pergi. Siap?'],
  mid: ['Lanjut. Jangan berhenti di tengah jalan.', 'Soal berikutnya sudah antre.', 'Fokus. Rangkaianmu belum putus.', 'Jangan lirik jam terus, lirik soalnya.', 'Masih kuat? Bagus. Terusin.'],
  up: ['Level {n}. Mulai ada soal yang licik. Hati-hati.', 'Naik ke level {n}. Aku belum mau bilang selamat, ini baru mulai.', 'Level {n}. Dari sini nggak ada soal gratisan lagi.'],
  end: {
    low: ['Putus di level {n}. Nggak apa, itu baru pemanasan.', 'Level {n} dan sudah putus. Ulang lagi, aku masih mau lihat kamu lebih jauh.'],
    mid: ['Sampai level {n}. Lumayan untuk yang tadinya ragu.', 'Level {n}. Nggak buruk, tapi aku tahu kamu bisa lebih jauh.'],
    high: ['Level {n}?! Tch, oke, itu keren. Jangan geer.', 'Sampai level {n}. Aku sampai lupa mau ngomel.']
  },
  record: ['Rekor baru. Ya, ya, kuakui, kamu lebih jauh dari sebelumnya.', 'Lebih tinggi dari rekor lamamu. Jangan puas dulu.']
};
