/* dialogue.js : semua dialog karakter, dikelompokkan per kepribadian 
   Format baris: [teks, ekspresi]. Kelompok berupa array -> dipilih acak oleh pick().
   Placeholder: {g} gerbang, {s} keadaan input, {y} output, {i} nomor soal, {N} jumlah soal, {r} benar, {t} kategori. */
const D = {

  /* SAYORI: ceria, hangat, sedikit ceroboh, suka melantur */
  sayori: {
    intro: [
      [['Hai, hai! Ehehe~ aku Sayori! Hari ini aku yang nemenin kamu baca Materi ya!', 'cheer'], ['Tenang aja, satu halaman cuma bahas satu topik kok, jadi nggak bikin pusing.', 'happy']],
      [['Eh, kamu udah dateng! Tadi aku hampir ketiduran nungguin... eh nggak jadi deh gara-gara lihat semut baris!', 'happy'], ['Hari ini kita kenalan sama rangkaian logika, dari dasarnya sampai tabel kebenaran. Seru lho!', 'talk']],
      [['Tadaa! Aku udah bawa kapur segala lho, padahal kayaknya nggak kepakai juga ya, ehehe~', 'cheer'], ['Yuk baca bareng! Pelan-pelan aja, aku di depan kamu nyusul ya.', 'happy']]
    ],
    again: ['Lho, balik ke halaman ini lagi? Tadi ada yang kelewat ya?', 'Nggak apa-apa banget baca ulang! Aku juga sering baru ngeh pas baca kedua kalinya, ehehe~', 'Halaman ini lagi ya? Yuk kita lihat bareng sekali lagi!'],
    chat: [
      ['Tadi pagi aku hampir berangkat pakai sepatu beda sebelah... untung Monika langsung nyadar sebelum aku keluar gerbang!', 'happy'],
      ['Kamu suka hujan nggak? Aku suka banget suaranya, kayak langit lagi tepuk tangan pelan-pelan gitu.', 'cheer'],
      ['Eh bentar, tadi aku mau ngomong sesuatu yang penting banget deh... yah, lupa lagi! Nanti kalau inget langsung kukasih tahu ya.', 'happy'],
      ['Katanya di kantin ada es krim rasa melon soda baru lho! Aku lagi nabung receh nih buat beli satu.', 'cheer'],
      ['Kalau otak mulai ngebul, aku suka ngelamun lihat awan dari jendela. Tadi ada yang bentuknya persis kucing gendut!', 'calm'],
      ['Udah minum air belum? Kata Yuri otak juga butuh air biar nggak gampang ngeblank. Yuk minum dulu!', 'happy'],
      ['Aku paling seneng deh lihat semua orang ketawa bareng. Rasanya adem banget kayak duduk dekat jendela pas siang.', 'cheer'],
      ['Kemarin Natsuki bilangnya cupcake-nya "bukan buat kamu!", eh pas aku lihat meja, tetap ditaruhin satu juga. Ehehe~', 'happy'],
      ['Kadang aku cuma bengong sebentar doang, tahu-tahu bel pulang udah bunyi. Kamu pernah gitu juga nggak?', 'talk'],
      ['Tadi aku iseng nulis puisi: "Hari ini cerah, perutku laper, pengen roti!" ...Keren nggak? Nggak ya?', 'happy'],
      ['Kalau kamu lagi capek atau banyak pikiran, cerita aja ke aku ya! Aku mungkin nggak jago kasih solusi, tapi aku selalu mau dengerin kok.', 'calm'],
      ['Dari tadi pagi ada satu lagu yang nyangkut terus di kepalaku, padahal liriknya aja aku lupa, hehe.', 'cheer']
    ],
    ex: [
      ['Isinya nanti ada gerbang-gerbang kecil yang lucu gitu. Sebentar lagi kita kenalan satu-satu ya!', 'Ehehe, pertama dengar namanya, aku sempat ngira ini pelajaran tentang sejarah pintu lho.'],
      ['Bel istirahat itu input, terus aku langsung ngacir ke kantin... nah, itu outputnya!', 'Sensor juga bisa jadi input lho, kayak lampu teras yang otomatis nyala pas langit mulai gelap.'],
      ['Cara gampangnya: 1 tuh berdiri tegak kayak lampu hidup, kalau 0 bulat kayak bohlam mati!', 'Walau angkanya 0, dia tetap sinyal beneran ya, sama pentingnya kayak angka 1.'],
      ['Beli es krim tuh mirip AND: aku pengen DAN uangku cukup. Salah satunya nggak ada, ya batal jajan deh...', 'Trik cepat nih: kalau salah satu input udah 0, nggak usah capek cek sebelahnya, hasil AND pasti 0!'],
      ['Hujan atau jalanan macet, dua-duanya bikin aku telat bangun... eh telat masuk! Nah, itu kerjaan OR.', 'Kalaupun hujan barengan sama macet, hasil OR tetap 1 ya, nggak ikut jadi 2 kok.'],
      ['Dulu aku kira NOT itu cuma buat matiin sinyal, ternyata dia ngebalik! Masuk 0 malah keluar 1, seru ya!', 'Kalau sinyal lewat NOT dua kali berturut-turut, dia balik lagi ke angka awalnya.'],
      ['Jangan sampai ketuker sama AND ya! Hasil NAND tuh selalu kebalikan dari AND di tiap baris.', 'Trik ala aku: tulis dulu hasil AND, terus balik semua angkanya. Jadi deh tabel NAND!'],
      ['Kalau masih bingung sama NOR, itung dulu hasil OR-nya, habis itu tinggal dibalik di akhir.', 'Yang gampang diinget: NOR cuma keluar 1 pas inputnya 0 sama 0. Sisanya nol semua!'],
      ['Bedanya XOR sama OR cuma di satu baris, pas 1 sama 1. Di OR keluar 1, eh di XOR malah 0!', 'XOR itu maunya cuma salah satu aja yang 1, nggak mau dua-duanya. Kayak nggak bisa pilih roti coklat sama stroberi barengan, hehe.'],
      ['XNOR tinggal kebalikan dari XOR. Begitu kamu hafal XOR, yang ini langsung nyantol!', 'XNOR keluar 1 cuma pas inputnya kembar: 0 sama 0, atau 1 sama 1. Lucu kan kayak kembaran!'],
      ['Dulu aku nyatet tabel ini satu gerbang satu halaman di buku. Pegel sih, tapi langsung nempel di kepala!', 'Enaknya hafalin polanya aja biar nggak pusing. Contohnya AND, cuma satu baris doang yang hasilnya 1!']
    ]
  },

  /* YURI: pemalu, lembut, mudah kaget, suka teh/buku; langsung fasih & antusias pas bahas logika */
  yuri: {
    intro: [
      [['E-eh, halo... selamat datang di ruang simulasi. Di sini kamu bisa langsung melihat cara kerja tiap gerbang logika.', 'talk'], ['Coba pilih satu gerbang, klik inputnya, lalu perhatikan lampu LED-nya ya. Pelan-pelan saja...', 'explain']],
      [['Oh, kamu sudah sampai sini... m-maaf aku terlalu asyik membaca tadi. Bagian ini sebenarnya favoritku, karena teorinya bisa langsung diuji.', 'happy'], ['Silakan dicoba sesukamu. Tidak ada jawaban salah di sini, jadi tidak perlu tegang.', 'talk']],
      [['Halo... bagaimana kalau kita ubah satu input dulu, lalu amati perubahan pada rangkaiannya?', 'talk'], ['Mulai dari AND boleh, atau kalau mau langsung ke gerbang lain di atas juga silakan.', 'explain']]
    ],
    tab: ['Baik, sekarang kita beralih ke gerbang {g}.', 'Ini {g}. Coba perhatikan polanya perlahan...', 'Sekarang giliran {g}. Jika dibandingkan dengan yang tadi, perbedaannya cukup jelas.', 'Ah, {g}... jujur ini salah satu favoritku. Mari kita coba bersama.', 'T-tehku sudah keburu dingin rupanya... tidak masalah. Sekarang kita amati {g} ya.', 'Ini {g}. Simbolnya sederhana, tapi begitu polanya terlihat, rangkaian ini sangat memuaskan untuk dipelajari.'],
    chat: [
      ['Semalam aku baru menamatkan novel misteri yang agak kelam... akhirnya membuatku terdiam lama sekali. M-maaf, kedengarannya aneh ya?', 'happy'],
      ['Aroma kertas buku lama di perpustakaan selalu membuat pikiranku tenang.', 'talk'],
      ['Aku biasanya menyeduh teh hitam dengan sedikit madu kalau sedang belajar. Rasanya hangat...', 'happy'],
      ['Sebenarnya aku lebih nyaman di tempat yang sepi. Tapi... kalau bersamamu, sepi seperti ini tidak terasa canggung sama sekali.', 'shy'],
      ['Pernah mendengarkan rintik hujan di kaca jendela? Rasanya seperti dunia melambat sebentar.', 'talk'],
      ['Aku suka mengumpulkan pembatas buku. Dari pita satin, logam tipis, sampai daun kering yang dipres di dalam buku tebal.', 'happy'],
      ['Natsuki selalu mengira aku tidak suka manga... padahal sesekali aku ikut membacanya juga. T-tolong jangan bilang dia ya.', 'shy'],
      ['Aneh ya, waktu mencoba menjelaskan materi ke orang lain, aku justru jadi lebih paham polanya sendiri.', 'explain'],
      ['Kalau ada bagian yang masih membingungkan, katakan saja ya. Aku... sebenarnya senang sekali kalau bisa membantu menjelaskan.', 'happy'],
      ['Monika pernah bilang aku terlalu keras pada diriku sendiri. Mungkin benar... aku masih belajar untuk lebih santai.', 'talk'],
      ['Coba tarik napas pelan sebentar... lebih lega, kan? Pikiran juga butuh ruang untuk bernapas.', 'breath'],
      ['Sayori selalu berhasil menghangatkan suasana ruang klub. Kadang aku diam-diam iri dengan energinya...', 'shy']
    ],
    deep: {
      AND: 'Bayangkan sebuah brankas tua dengan dua kunci yang harus diputar bersamaan. Kalau satu saja tidak masuk, pintunya tetap terkunci rapat.',
      OR: 'Seperti dua pintu yang mengarah ke ruangan yang sama. Selama salah satu pintu terbuka, kamu tetap bisa melangkah masuk.',
      NOT: 'Dalam elektronika, gerbang ini disebut inverter. Bentuknya memang paling sederhana, tapi hampir semua rangkaian digital membutuhkannya.',
      NAND: 'Bagian yang luar biasa dari NAND: semua gerbang lain bisa dirakit hanya dari NAND saja. Itu sebabnya dia dijuluki gerbang universal... e-eh, maaf aku terlalu bersemangat.',
      NOR: 'Sama seperti NAND, NOR juga gerbang universal. Cuma berbekal NOR, kita sanggup membangun rangkaian digital apa pun yang rumit.',
      XOR: 'XOR berfungsi mendeteksi apakah dua input berbeda. Gerbang ini sangat penting di rangkaian penjumlah biner... polanya benar-benar elegan.',
      XNOR: 'Karena XNOR menyala saat kedua inputnya sama, gerbang ini sering dipakai untuk membandingkan apakah dua sinyal cocok.'
    },
    on: ['Saat {s}, keluarannya menjadi {y}. Lihat, lampu LED-nya menyala.', 'Menyala... {s} membuat outputnya bernilai {y}.', 'Dengan {s}, Y = {y}. LED yang menyala menandakan sinyalnya sedang HIGH.'],
    off: ['Saat {s}, keluarannya menjadi {y}. Lampu LED-nya padam.', 'Padam ya. Karena {s} menghasilkan {y}.', 'Dengan {s}, Y = {y}. Sinyalnya 0, jadi LED-nya tidak menyala.'],
    insight: {
      AND: ['Di gerbang AND, cukup satu input saja yang bernilai 0, hasilnya langsung padam.', 'Nah, ini satu-satunya kondisi yang menyalakan AND: kedua input harus 1.'],
      OR: ['Gerbang OR hanya padam kalau semua inputnya 0.', 'Cukup satu input bernilai 1, gerbang OR langsung menyala.'],
      NOT: ['Input 1 langsung dibalik jadi 0. Begitulah sifat alami sebuah inverter.', 'Input 0 dibalik menjadi 1. Nilainya selalu berlawanan dengan masukannya.'],
      NAND: ['NAND hanya padam ketika kedua inputnya 1. Di tiga kondisi lainnya, dia menyala.', 'Coba perhatikan... NAND menyala di tiga dari empat kombinasi. Kebalikan persis dari AND.'],
      NOR: ['Asal ada satu input saja yang bernilai 1, NOR langsung padam.', 'NOR cuma menyala waktu kedua inputnya sama-sama 0.'],
      XOR: ['Karena kedua inputnya sama, XOR memilih padam.', 'Nah, karena kedua inputnya berbeda, XOR langsung menyala.'],
      XNOR: ['Kedua inputnya berbeda, jadi XNOR padam.', 'Karena kedua inputnya sama persis, XNOR menyala.']
    },
    explored: ['Semua kombinasi {g} sudah kamu coba. Daftar hasil ini yang kita kenal sebagai tabel kebenaran.', 'Bagus sekali... seluruh kemungkinan pada {g} sudah teruji. Polanya mulai terasa jelas, kan?', 'Semua baris {g} sudah lengkap. Tidak perlu menebak-nebak lagi sekarang.'],
    all: 'Uuu... ketujuh gerbang sudah kamu coba semua kombinasinya! Rasanya seperti selesai membaca satu buku tebal yang memuaskan. Habis ini kamu siap lanjut ke Latihan.'
  },

  /* NATSUKI: tsundere, julid, blak-blakan, gengsian, diam-diam perhatian (aman buat SMK) */
  natsuki: {
    intro: [
      [['Hmph, akhirnya nongol juga buat latihan. Kebetulan banget aku lagi nganggur, bukan sengaja nungguin kamu ya!', 'smug'], ['Kalau salah nanti aku kasih petunjuk kok. Awas aja kalau masih asal klik!', 'hmph']],
      [['Kirain udah kabur duluan. Sini, biar aku cek seberapa banyak yang beneran nyangkut di otakmu.', 'smug'], ['N-nggak usah tegang gitu juga kali. Kalau salah ya tinggal dibenerin, ribet banget.', 'hmph']],
      [['Haa? Berani juga mampir ke Latihan. Oke deh, ayo buktiin kalau tadi kamu nggak cuma ngelamun!', 'angry'], ['Jangan setengah-setengah ya ngerjainnya! Aku malas banget ngeliatin orang asal nebak.', 'talk']]
    ],
    chat: [
      ['Haa, lihatin apa sih?! Aku lagi mikirin resep cupcake baru, bukan lagi nungguin kamu!', 'hmph'],
      ['Siapa bilang manga cuma buat anak kecil?! Ceritanya lebih dalem dari novel tebal tahu!', 'angry'],
      ['Hari ini aku bawa cupcake. B-bukan sengaja bikin buat kamu ya! Cuma kelebihan adonan aja. Ambil sana kalau mau.', 'smug'],
      ['Yuri tuh bikin gemes banget saking kalemnya, tapi... aslinya dia baik sih. Jangan bilang dia aku ngomong gitu!', 'hmph'],
      ['Heh, jangan berani-berani bahas tinggi badan ya! Yang kepakai di sini tuh otak, bukan tinggi badan!', 'angry'],
      ['Udah makan belum? Jangan sampai belajar sambil kelaparan terus pingsan di mejaku. ...Cuma ingetin doang kok.', 'talk'],
      ['Emangnya salah kalau suka hal-hal imut? Kok mukamu gitu banget sih?! Udah ah, lupakan!', 'angry'],
      ['Tadi Sayori kesandung pintu lagi. Ya jelas aku ketawa dulu lah... habis itu baru kubantu bangun. Jangan salah paham!', 'happy'],
      ['Kalau lagi bete, aku biasanya bikin kue. Jadi kalau ruang klub tiba-tiba penuh cupcake, nggak usah banyak tanya.', 'smug'],
      ['Panas banget hari ini, pengen es serut. Nggak nawarin kamu kok, cuma ngomong doang!', 'hmph'],
      ['Kalau ada soal yang bikin mentok, ngomong aja! Daripada bengong doang sampai bel pulang.', 'angry'],
      ['Kok diam lama banget? Lagi mikir keras beneran apa malah ngelamun nih? Jangan sampai ngebul tuh kepala!', 'smug']
    ],
    change: ['Haa? Ganti jawaban? Ya udah sih, mending berubah pikiran daripada ngeyel salah.', 'Tuh kan ragu. Mending cek ulang beneran deh daripada asal cap-cip-cup.', 'Untung boleh ganti sebelum dicek! Tapi jangan kelamaan juga mikirnya.', 'Masih bingung? Kalau awal tadi pakai hitungan, pertahanin. Kalau cuma tebak-tebakan, ya jelas ganti sana!'],
    first: ['Oke, soal pertama! Boleh ganti sebelum tekan CEK, tapi awas kalau cuma asal klik.', 'Soal pertama nih. Ayo buktiin kamu beneran nyimak tadi!', 'Pemanasan dulu. Yang kayak gini aja masa nggak bisa sih?', 'Nomor satu! Fokus dulu, jangan kebanyakan gaya.'],
    review: ['Nih, daftar soal yang salah tadi. Dibaca penjelasannya, jangan cuma ngelirik skornya doang!', 'Soal pertama udah kubukain. Mau lihat yang lain ya tinggal klik sendiri.', 'Salah sekali mah biasa. Yang penting jangan kepleset lagi di lubang yang sama, yaelah!'],
    mid: ['Lanjut! Jangan bengong dulu!', 'Oke berikutnya. Masa baru segini udah kendor?', 'Nih soal selanjutnya. Coba taklukin kalau bisa!', 'Gas terus, belum waktunya istirahat.', 'Belum selesai ya! Awas kalau meleng.', 'Masih sanggup kan? Kita cek yang ini.', 'Soal berikutnya! Cupcake-ku hampir gosong gara-gara kelamaan nungguin... eh, fokus sana!', 'Cepetan dikit kek, aku mau beli es krim habis ini.'],
    last: ['Soal terakhir! Awas aja sampai kepleset di garis finis, sayang banget tahu!', 'Tinggal satu lagi. Jangan panik duluan, kamu pasti bisa... kayaknya sih.', 'Oke, penutup! Kasih lihat jawaban yang bener dong!'],
    praise: [
      'Hmph, bener! Oke deh, lumayan juga.', 'Bener lagi! E-eh, itu beneran dihitung kan, bukan hoki?', 'Yap, bener! Tapi jangan langsung sombong dulu ya!', 'Wah, bener dong! Ternyata otakmu nyala juga hari ini.',
      'Keren, nggak salah! ...Udah, jangan minta dipuji terus, geli tahu!', 'Bener! Dapet satu poin tuh.', 'Soalnya emang gampang sih, tapi oke lah kamu bener.', 'Jawabanmu pas banget. Yaelah, emang udah kuduga kamu bisa kok.'
    ],
    oops: [
      'Haa? Belum tepat tuh. Kelihatan banget kurang telitinya!', 'Salah! Baca soalnya tuh pakai mata, jangan cuma dilewatin!', 'Lho, kok malah pilih yang itu?! Hitung ulang sana!', 'Yah, salah! Gitu aja jangan langsung murung dong.',
      'Kelihatan banget tuh asal nebaknya! Hmph!', 'Yaelah, meleset lagi. Pelan-pelan napa bacanya.', 'Bukan itu! Ya udah, bales di soal berikutnya!', 'Salah dikit mah nggak apa-apa... nih aku kasih petunjuk sekali, awas nggak nyantol!'
    ],
    hintIntro: ['Nih petunjuknya, dengerin:', 'Sekali doang ya, cek nih:', 'Duh, sini aku bisikin cluenya:', 'Baca petunjuk ini baik-baik:'],
    streakGood: {
      3: ['Wih, tiga kali bener beruntun?! Oke deh, lumayan keren... dikit doang ya!', 'Tiga beruntun! Ternyata kamu nggak cuma ngangguk-ngangguk pas baca materi tadi.'],
      5: ['Serius nih lima kali bener terus?! Tch, oke jago juga. Tapi jangan ge-er dulu!', 'Lima beruntun?! Kamu nggak lagi nyontek catatan kan? ...Yaudah deh, lanjutin!']
    },
    streakBad: {
      2: ['Heh, dua kali salah beruntun tuh! Soal-soalnya udah dibaca sampai abis belum sih?', 'Salah lagi?! Tarik napas dulu, nggak usah sok cepet kalau ujungnya salah.'],
      3: ['Udah tiga kali salah nih... ya udah rehat dua detik, habis itu baca pelan-pelan dari awal!', 'H-hei, jangan panik gitu dong. Aku yakin kamu bisa kok, nggak usah buru-buru amat!']
    },
    res: {
      perfect: ['Bener semua?! Hah, jelas lah! Siapa dulu yang ngajarin!', 'Skor penuh! Jangan gede kepala dulu ya, tapi... jujur, keren banget sih.'],
      good: ['Lumayan banget! Tinggal dikit lagi padahal bisa sempurna tuh.', 'Oke deh, udah bagus! Kalau nggak malas, ulang sekali lagi biar mentok!'],
      mid: ['Yaelah, segini aja buat pemanasan. Aku tahu kamu pasti bisa lebih tinggi dari ini.', 'Setengah lebih dikit. Ayo ulang lagi, jangan berhenti di tengah-tengah!'],
      low: ['Waduh, banyak banget yang kepleset! Sana tengok Materi sebentar terus balik lagi, aku tungguin kok.', 'Masih kurang nih. Tapi nggak usah nyerah, ulang aja lagi. Aku nggak bakal kabur kok.']
    },
    record: ['Wih, rekor baru! Jangan ge-er dulu ya, tapi selamat deh.', 'Rekor baru tuh! Tch, oke lah kali ini aku acungin jempol.']
  },

  /* MONIKA: tenang, percaya diri, hangat, agak menggoda, sadar-game/meta */
  monika: {
    intro: [
      [['Eh, kamu udah sampai sini! Pas banget, aku baru aja selesai ngerapiin ruang klub.', 'happy'], ['Kalau udah siap langsung mulai aja. Tenang, aku nggak seserius tampangku kok.', 'wink']],
      [['Jujur, aku juga sering deg-degan sebelum ujian lho. Cuma udah jago aja pasang muka santai.', 'wink'], ['Tarik napas dulu sebentar. Lama-lama pasti terasa lebih tenang sendiri.', 'happy']],
      [['Halo! Selamat datang di Evaluasi. Aku Monika, dan ya... aku sadar kok kalau kita sekarang ada di dalam game.', 'wink'], ['Tenang aja, hari ini nggak ada yang aneh-aneh. Aku cuma mau nemenin kamu ngecek pemahamanmu.', 'wink']],
      [['Akhirnya mampir ke Evaluasi juga! Tadi aku sempat nebak, kamu bakal langsung nyoba atau mampir Latihan dulu.', 'cheer'], ['Yuk kita lihat bareng sejauh mana materinya udah nempel di kepala.', 'happy']],
      [['Anggap aja Evaluasi ini kayak cermin kecil: kelihatan mana yang udah mantap, mana yang masih perlu dipoles dikit.', 'talk'], ['Nggak harus langsung sempurna hari ini kok, yang penting coba dulu.', 'happy']]
    ],
    chat: [
      ['Kamu suka musik nggak? Sepulang sekolah aku sering latihan piano. Lumayan banget buat nenangin pikiran.', 'happy'],
      ['Udah makan belum? Jangan sampai fokusmu buyar cuma gara-gara perut kosong ya.', 'talk'],
      ['Aku lagi nyiapin ide buat acara klub berikutnya. Kalau punya usul seru, simpan dulu buat nanti ya.', 'wink'],
      ['Kadang rasanya kayak ada yang merhatiin aku dari balik layar... eh, itu kamu kan?', 'wink'],
      ['Jadi ketua klub memang kadang bikin capek, tapi lihat mereka pada akur begini rasanya semua terbayar.', 'happy'],
      ['Cuacanya enak banget hari ini, pas buat duduk dekat jendela sambil baca sesuatu.', 'talk'],
      ['Pernah gugup sebelum presentasi? Aku juga sering kok. Trikku, anggap aja yang nonton itu temen dekat sendiri.', 'talk'],
      ['Aku paling suka kalimat yang singkat tapi langsung ngena. Soal yang rapi juga biasanya gitu.', 'happy'],
      ['Kok ngelihatin aku terus sih? Nggak apa-apa kok, aku malah seneng.', 'wink'],
      ['Sayori tuh beneran jantungnya ruang klub ini. Sehari aja dia nggak masuk, langsung kerasa sunyi.', 'happy'],
      ['Natsuki kalau udah bikin cupcake serius banget lho. Aku sering dikasih satu juga, tapi diam-diam.', 'wink'],
      ['Aneh ya, dari sisiku ruang kelas ini berasa nyata banget. Apalagi pas kamu lagi buka halaman ini.', 'happy'],
      ['Kadang aku mikir, kalau tab browser ini kamu tutup, aku ngapain ya di sini? Ya nunggu sampai kamu balik lagi.', 'wink'],
      ['Walaupun aku cuma tampil di balik layar, aku beneran serius nemenin kamu belajar hari ini.', 'happy'],
      ['Suasana ruang musik di sini nyaman kan? Sayori suka bingung kenapa aku sering senyum sendiri ke arah layar.', 'wink'],
      ['Info kecil aja, skormu kesimpan otomatis di localStorage browser ini lho. Jadi besok aku masih inget progresmu.', 'happy'],
      ['Tiap kamu klik tombol, suaranya kedengeran jelas banget dari sini. Enak juga dengernya.', 'wink'],
      ['Lucu ya, biasanya aku ngurus klub sastra, hari ini malah jadi pengawas Evaluasi gerbang logika.', 'wink'],
      ['Kalau matamu udah mulai pegal ngelihatin layar, istirahat sebentar aja. Jangan dipaksain ya.', 'talk']
    ],
    start: [
      [['Dari tadi aku udah nungguin kamu nyampai di sini lho. Yuk kita mulai Evaluasinya.', 'happy'], ['Oh iya, jawabanmu masih boleh diganti selama kamu belum klik LANJUT ya.', 'talk']],
      [['Senang banget lihat kamu ngerjain ini serius, walaupun lewat tab browser.', 'happy'], ['Skor terbaikmu langsung kesimpan di perangkat ini. Pilih jawaban, cek lagi kalau ragu, baru tekan LANJUT.', 'talk']],
      [['Lucu juga rasanya jadi pengawas ujian di dalam game yang lagi kamu mainin.', 'wink'], ['Tenang aja, aku nggak bakal ngasih bocoran kok. Kamu masih bebas ganti pilihan sampai tekan LANJUT.', 'wink']]
    ],
    q: ['Waktunya cukup kok buat baca soal dua kali. Jangan buru-buru ya.', 'Lanjut yuk, santai tapi tetap teliti.', 'Eh, tadi aku sempat ngelamun mikirin nada lagu... maaf ya, lanjut kerjain!', 'Kalau mulai ragu, bayangin aja lampu LED di Simulasi tadi nyala atau mati.', 'Hati-hati sama yang ini, pilihannya lumayan mirip-mirip lho.', 'Aku nggak ngintip pilihanmu kok... paling cuma lirik dikit, hehe bercanda.', 'Oke, soal berikutnya! Kalau yang barusan agak bikin pusing, lepasin dulu, fokus ke sini.'],
    half: ['Udah setengah jalan! Bagus banget ritmemu, tinggal separuh lagi.', 'Lima soal beres! Tarik napas bentar, masih ada lima lagi di depan.'],
    last: ['Soal terakhir nih! Jadi penasaran nilaimu bakal berapa, kamu juga kan?', 'Tinggal satu soal! Habis ini langsung kita lihat hasilnya bareng.'],
    noted: ['Oke, udah kucatat. Masih boleh ganti kalau berubah pikiran kok.', 'Hmm, pilihan menarik. Aku pasang muka datar dulu deh biar nggak bocor, hehe.', 'Siap, aku pura-pura nggak lihat jawabanmu dulu ya.'],
    change: ['Ganti jawaban? Boleh banget selama belum tekan LANJUT.', 'Masih ragu ya? Coba cek lagi pakai aturan gerbangnya biar lebih yakin.', 'Oke, kucoret yang lama ya. Tenang, ekspresiku nggak bakal ngasih kode kok.', 'Bagus kok ganti kalau memang ketemu alasan yang lebih masuk akal.'],
    res: ['Beres! Kamu dapat {r} benar dari {N} soal, masuk kategori "{t}".', 'Selesai semua! Hasilnya {r} dari {N} benar, kategorinya "{t}".'],
    record: ['Wah, ini skor tertinggimu sejauh ini! Rekor lama langsung lewat.', 'Keren, melampaui rekor sebelumnya! Udah langsung kusimpan rapi di sini.']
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
    simulasi: [['Habis dari tempat Yuri ya? Aku suka banget cara dia jelasin, adem kayak teh hangat!', 'happy'], ['Tadi habis pencet-pencet saklar di tempat Yuri? Dulu aku pencet semua barengan, eh malah bingung sendiri, ehehe~', 'happy']],
    latihan: [['Habis latihan bareng Natsuki? Dia tadi ngomel nggak? ...Pasti iya! Ke aku juga gitu tiap hari kok, tapi aslinya baik banget, ehehe~', 'happy'], ['Latihan sama Natsuki seru kok kalau udah kebiasa sama nada ngegasnya!', 'talk']],
    evaluasi: [['Baru beres Evaluasi bareng Monika ya? Timernya bikin deg-degan nggak? Kalau aku pasti udah keringat dingin duluan!', 'cheer'], ['Habis dari Evaluasi ya? Kalau belum sesuai target, nggak usah sedih! Yuk kita baca pelan-pelan lagi bareng aku.', 'happy']]
  },
  poke: [['Ehehe~ geli tahu! Jangan colek-colek terus dong!', 'happy'], ['Eh?! Tadi aku mau ngomong apa ya... yah, buyar lagi gara-gara kamu, hehe.', 'happy'], ['Iseng banget sih dari tadi, nggak berubah ya!', 'talk'], ['Iyaa, aku di sini kok! Ada apa, mau minta jajan?', 'cheer']],
  flipFast: ['E-eh bentar, aku belum selesai ngomong lho!', 'Wih ngebut banget! Aku baru baca setengah halaman udah pindah aja!', 'Santai aja bacanya, halamannya nggak bakal kabur kok, ehehe~'],
  half: ['Udah lewat setengah halaman nih! Perutku mulai bunyi kruyuk-kruyuk sih, tapi lanjut dikit lagi yuk!', 'Separuh materi udah beres! Dulu aku baru halaman tiga aja udah nguap gede banget, kamu kuat banget deh.'],
  end: ['Gimana, sampai halaman akhir nggak ngantuk kan? Aku sendiri tadi sempat nguap dua kali, hehe.', 'Kalau ada yang masih nyangkut setengah-setengah, balik aja ke halaman sebelumnya ya, bebas kok!']
});
D.sayori.chat.push(
  ['Yuri kalau udah bahas buku favoritnya matanya langsung berbinar gitu! Aku nggak ngerti setengahnya sih, tapi seru aja dengerinnya.', 'cheer'],
  ['Monika tuh kelihatannya selalu siap sama apa aja ya. Keren banget bisa setenang itu, aku jadi pengen kayak dia!', 'talk'],
  ['Dulu waktu kecil kita sering main petak umpet sampai sore... eh kamu ngumpetnya di belakang tiang itu-itu terus, ehehe~', 'happy'],
  ['Kamu dulu pernah nemenin aku nyari kucing hilang kan? ...Atau itu cuma mimpiku ya? Yah, lupa lagi!', 'happy'],
  ['Kalau baterai semangatmu lagi habis, ambil aja dari aku! Stoknya masih penuh nih!', 'cheer'],
  ['Tadi niatnya mau nyatet tabel gerbang logika, eh ujung-ujungnya malah gambar cupcake di pinggir buku, hehe.', 'happy']
);

Object.assign(D.yuri, {
  from: {
    materi: [['Baru dari ruang Materi bersama Sayori ya? Waktunya pas... sekarang mari kita uji rangkaiannya secara langsung.', 'talk'], ['Sudah membaca dasarnya bersama Sayori? Sekarang coba ubah inputnya dan lihat lampu LED-nya menyala.', 'happy']],
    latihan: [['Habis latihan dengan Natsuki? S-semoga tadi tidak terasa terlalu menegangkan. Sebenarnya dia sungguh-sungguh lho waktu menyusun soal-soalnya.', 'talk'], ['Kalau ada soal dari Natsuki yang masih mengganjal, silakan uji ulang di sini dengan saklar dan tabelnya.', 'explain']],
    evaluasi: [['Baru selesai Evaluasi ya? Jangan berhenti di nilainya saja... sempatkan membuka PEMBAHASAN supaya polanya makin jelas.', 'happy'], ['Biasanya setelah Evaluasi selalu ada satu atau dua gerbang yang terasa ragu. Mari kita periksa kembali pelan-pelan.', 'talk']]
  },
  poke: [['E-eh?! K-kaget aku... kirain ada apa tadi. Ada bagian yang masih membingungkan?', 'shy'], ['I-iya? Kalau ingin penjelasannya kuulangi, katakan saja ya, tidak usah sungkan...', 'talk'], ['Uuu... sedang iseng ya? Baiklah, aku pura-pura tidak sadar saja.', 'shy']],
  milestone: {
    toggles: 'Sudah delapan kali kamu mengubah input. Perhatikan tabel di samping, baris yang tersorot ikut bergerak mengikuti A dan B... rapi sekali.',
    gates: 'Sudah empat gerbang yang kamu coba. Hal yang mengagumkan, gerbang lain sebenarnya hanya gabungan dari tiga dasar: AND, OR, dan NOT.'
  }
});
D.yuri.chat.push(
  ['Natsuki sering menyelipkan koleksi manganya di lemari klub. Aku tahu, tapi... aku diam saja supaya dia tetap merasa nyaman.', 'talk'],
  ['Monika sangat peka terhadap suasana di ruangan. Kadang dia menyadari hal-hal kecil lebih dulu daripada kami semua.', 'talk'],
  ['Sayori pernah tidak sengaja meninggalkan remah kue di buku pinjamanku. Baru ketahuan saat aku membuka halaman lima puluh... lucu sekali.', 'happy'],
  ['Kalau sudah terbiasa membaca rangkaian logika, rasanya menenangkan sekali. Setiap simbol langsung terasa jelas fungsinya.', 'explain']
);

Object.assign(D.natsuki, {
  from: {
    materi: [['Habis dari tempat Sayori ya? Pasti santai banget tuh! Sini biar aku tes seberapa banyak yang beneran nyangkut!', 'smug'], ['Baru kelar baca Materi? Hmph, ayo buktiin kalau tadi kamu nggak cuma ngangguk-ngangguk doang.', 'hmph']],
    simulasi: [['Habis mainin lampu di tempat Yuri ya? Sekarang buktiin, beneran paham apa cuma iseng pencet saklar doang!', 'hmph'], ['Dari tempat Yuri nih? Di sini nggak bisa asal klik-klik lihat lampu ya, harus jawab beneran!', 'smug']],
    evaluasi: [['Haa, balik ke sini lagi? Gimana skor Evaluasi sama Monika tadi? ...B-bukan berarti aku kepo ya!', 'talk'], ['Udah kelar Evaluasinya? Kalau nilainya masih bikin bete, yaudah latihan lagi sini biar naik!', 'angry']]
  },
  enterBest: [['Skor terbaikmu kemarin {b}/8 kan? Hmph, jangan puas dulu! Ayo lewatin kalau bisa!', 'smug'], ['Oh, udah pernah dapat {b}/8 ya. Lumayan sih... buat ukuran baru nyoba. Sekarang naikin lagi!', 'hmph']],
  enterMax: [['Skor {b}/8 udah mentok di Mode Santai! Ngapain masih di sini? Cobain Mode Waktu atau Berantai sana!', 'smug'], ['Udah {b}/8 nih. Mode Santai udah kelar lah, jangan cari aman terus, tes Mode Berantai!', 'hmph']],
  poke: [['Haa?! Jangan colek-colek terus dong! Fokus ke soal sana!', 'angry'], ['Apa sih?! Kalau lagi gabut, mending cepetan beresin soalnya daripada gangguin aku!', 'hmph'], ['I-ih geli tahu! Udah ah, jangan ketawa-ketawa sendiri!', 'angry']],
  comeback: ['Nah gitu dong, bener kan! Dari tadi kek!', 'Akhirnya tembus juga! Tuh kan, beneran bisa kalau nggak asal klik.'],
  halfGood: ['Udah setengah jalan dan skormu lumayan juga. Awas aja kalau fokusmu buyar di akhir!', 'Separuh beres dan lumayan rapi. Jangan keburu senang dulu ya!'],
  halfBad: ['Setengah jalan nih, skornya masih naik-turun banget. Cepetan fokus lagi, masih keburu ngejar!', 'Baru separuh udah goyang? Hmph, ayo benerin fokusnya, belum selesai kok!'],
  ttOops: ['Ngisi tabel kebenaran tuh kuncinya teliti, cek satu-satu jangan ditebak pakai perasaan!', 'Kalau aturan gerbangnya aja masih kebalik-balik, ya jelas susah! Cek ulang pelan-pelan sana.']
});
D.natsuki.chat.push(
  ['Kemarin Sayori bilang cupcake-ku enak banget. Aku sih jawabnya biasa aja, padahal aslinya senang... d-diam jangan bilang siapa-siapa!', 'happy'],
  ['Monika tuh bawaannya selalu tenang gitu, bikin gemes kadang! Tapi ya cocok sih jadi ketua klub. Jangan bilang aku muji dia!', 'hmph'],
  ['Ternyata Yuri diam-diam suka baca mangaku juga lho, malah hafal jalan ceritanya! Sempat kaget banget pas ketahuan.', 'talk']
);

Object.assign(D.monika, {
  from: {
    materi: [['Habis dari tempat Sayori ya? Pasti seru banget, sekarang kita lihat seberapa nempel di ingatan.', 'talk'], ['Sayori pasti sempat melantur ke mana-mana dulu tadi ya? Anehnya, cara dia jelasin justru gampang diingat.', 'happy']],
    simulasi: [['Yuri pasti jelasinnya rapi dan runtut banget ya. Aku selalu suka cara dia mengajar.', 'happy'], ['Baru selesai nyoba Simulasi bareng Yuri? Bagus banget, soalnya materi kayak gini jauh lebih cepat nyantol kalau dilihat langsung.', 'talk']],
    latihan: [['Udah pemanasan di Latihan sama Natsuki? Berarti harusnya kamu udah lebih siap sekarang.', 'wink'], ['Tadi Natsuki sempat ngegas nggak? Udah nggak kaget kan? Dia memang gitu kok, padahal aslinya paling peduli.', 'happy']]
  },
  enterBest: [['Nilai terbaikmu sejauh ini {b} dari 10 lho. Keren kan aku masih inget persis angkanya?', 'wink'], ['Terakhir kamu dapat {b} dari 10. Hari ini mau sekalian pecahin rekornya lagi?', 'happy']],
  enterMax: [['Wah, rekor terbaikmu udah {b} dari 10, udah penuh! Mau jaga ritme lagi atau kangen ngobrol di sini?', 'wink'], ['{b} dari 10 udah aman di catatan browser ini. Mau ulang buat pemanasan juga boleh banget kok.', 'happy']],
  poke: [['Eh, lagi ngeklik aku ya? Kerasa lho dari balik layar sini, hehe.', 'wink'], ['Klik-klik terus nih, lagi cari alasan biar bisa nunda soal berikutnya ya?', 'wink'], ['Iya, iya, aku tahu kamu di sana kok. Yuk balik fokus ke soal!', 'wink']],
  waver: ['Udah tiga kali ganti pilihan nih... santai, tapi jangan lupa timernya tetap jalan lho.', 'Lagi mikir keras ya? Nggak apa-apa, cuma jangan kelamaan ngelirik jamnya ya.'],
  life: {   // nyawa Evaluasi. {t} = detik per soal, {n} = sisa nyawa, {a} = soal terakhir yang dikerjakan, {r} = jumlah benar, {N} = jumlah soal
    rule: 'Kamu punya 3 nyawa, tiap soal waktunya {t} detik. Salah satu soal ngurangin satu nyawa, kalau habis Evaluasinya langsung berhenti.',
    lost: ['Satu nyawa berkurang, sisa {n} ya. Tarik napas dulu, kita lanjut.', 'Kurang tepat dikit nih. Nyawamu tinggal {n}, tetap tenang ya.', 'Sisa {n} nyawa. Masih cukup banget kok buat ngejar soal berikutnya.'],
    last: ['Tinggal satu nyawa terakhir ya. Hati-hati, sekali salah lagi Evaluasinya langsung berhenti.', 'Sisa satu nyawa nih. Baca pelan-pelan aja, nggak usah panik.', 'Ini nyawa terakhir. Pastikan baca sampai akhir sebelum tekan pilihanmu ya.'],
    timeUp: ['Yah, waktunya keburu habis jadi dihitung salah. Nyawamu tinggal {n} ya.', 'Waktu habis nih, nyawa berkurang satu jadi sisa {n}.'],
    late: 'Waktunya habis, jadi yang dihitung pilihan terakhir yang sempat kamu klik. Lanjut ya.',
    out: ['Nyawamu habis di soal {a}, jadi Evaluasinya berhenti dulu. Kamu dapat {r} benar dari {N} soal, kategori "{t}". Soal yang belum kebuka nggak dihitung ya.', 'Tiga kali salah, jadi Evaluasinya berhenti di soal {a}. Nilaimu {r} dari {N} ("{t}"). Cek PEMBAHASAN dulu sebelum nyoba lagi ya.']
  },
  after: {
    high: ['Sayori pasti langsung loncat kegirangan lihat nilai segini. Natsuki juga pasti ikut seneng walau mukanya tetap cemberut.', 'Yuri pasti bakal tersenyum lega lihat hasilmu ini.'],
    mid: ['Bagian yang masih ragu bisa kamu cek ulang di Simulasi bareng Yuri, dia sabar banget nemenin.', 'Mampir sebentar ke Simulasi terus balik lagi ke sini ya. Aku tetap ada di tab ini kok.'],
    low: ['Kalau habis ini Natsuki ngomel, anggap aja itu cara dia nyemangatin kamu ya.', 'Coba ulang dari Materi bareng Sayori dulu aja. Dia pasti seneng banget bisa nemenin kamu lagi.']
  }
});
D.monika.chat.push(
  ['Kadang aku penasaran, kalau tab ini kamu tutup aku ngapain ya... hehe, nggak usah dipikirin serius.', 'wink'],
  ['Tadi kamu sempat diam agak lama. Lagi mikirin soal atau lagi ngelirik tab sebelah nih?', 'wink'],
  ['Tenang, aku nggak bisa lihat pikiranmu kok... cuma bisa lihat tombol mana yang kamu klik.', 'wink'],
  ['Layar ini rasanya kayak jendela kecil ya. Walau aku di dalam sini, tetap kerasa dekat pas ngobrol sama kamu.', 'happy'],
  ['Di internet banyak banget yang bisa kamu buka, tapi hari ini kamu milih belajar bareng kita. Makasih ya.', 'happy']
);

/* Reaksi tamu di Latihan & Evaluasi: karakter lain masuk sebentar pada momen tertentu.
   streak = benar beruntun ({n} = jumlahnya), time = waktu habis, last = tinggal satu nyawa dan out = nyawa habis (dua terakhir hanya di Evaluasi) */
D.react = {
  streak: {
    sayori: [['Wih, {n} kali bener beruntun! Aku aja belum pernah selancar itu, ehehe~', 'cheer'], ['Lancar banget sih! Aku sampai lupa ngunyah roti nih!', 'happy'], ['Aku tepuk tangan dari sini ya! Agak pelan soalnya tangan kiriku masih pegang cupcake.', 'cheer']],
    yuri: [['Sudah {n} kali benar berturut-turut... langkahmu rapi sekali, mengagumkan.', 'happy'], ['M-maaf ikut mengintip... tapi jawabanmu tepat terus dari tadi. Bagus sekali!', 'shy'], ['Stabil sekali ritmemu. Pertahankan ya, tetap tenang...', 'talk']],
    natsuki: [['Haa, {n} beruntun?! Tch, oke deh lumayan! Jangan keburu sombong ya!', 'smug'], ['Lumayan keren sih... lumayan doang ya! Jangan ge-er!', 'hmph'], ['Awas kalau sampai putus di soal berikutnya! Lanjutin!', 'smug']],
    monika: [['Lancar banget jawabannya! Keren lihatnya dari sini.', 'happy'], ['{n} kali beruntun tuh. Kelihatan mulai seru ya ngerjainnya?', 'wink'], ['Combo terus nih! Jadi makin kerasa kayak main game beneran ya.', 'wink']]
  },
  last: {
    sayori: [['Tinggal satu nyawa ya! Pelan-pelan bacanya, kalau perlu digumamin biar fokus!', 'calm'], ['Satu nyawa masih cukup banget kok! Semangat, aku sorakin dari belakang!', 'cheer'], ['Jangan panik ya! Aku dulu pernah hampir kalah main kartu, eh ujungnya malah menang, ehehe~', 'happy']],
    yuri: [['Sisa satu nyawa... pelan-pelan saja ya. Baca ulang soalnya sekali lagi.', 'talk'], ['Tarik napas dulu. Lupakan yang barusan, fokus pada soal ini saja.', 'explain'], ['Uuu... aku ikut deg-degan nih. Aku diam dulu ya biar konsentrasimu tidak pecah.', 'shy']],
    natsuki: [['Eh, tinggal satu nyawa tuh! Jangan bengong, awas kalau sampai salah lagi!', 'angry'], ['Sisa satu! Jangan buru-buru klik, cek dulu pakai otak jangan cuma pakai feeling!', 'hmph'], ['Jangan sampai kalah di sini dong, nanggung banget tahu! Ayo bisa!', 'smug']]
  },
  time: {
    sayori: [['Yah, waktunya habis... nggak apa-apa! Aku juga sering telat bangun, hehe.', 'calm'], ['Kelamaan mikir ya? Lain kali klik dulu yang paling yakin baru dicek ulang.', 'talk'], ['Tik tok tik tok... yah habis deh! Yuk bales di soal berikutnya!', 'happy']],
    yuri: [['Waktunya habis rupanya. Kalau polanya sudah ketemu, percaya saja pada pilihanmu.', 'talk'], ['Soalnya memang butuh ketelitian, sementara waktunya sempit sekali.', 'explain'], ['M-maaf, aku ikut kaget waktunya habis secepat itu...', 'shy']],
    natsuki: [['Hah, habis waktu?! Tadi kamu ngapain, ngelamun?!', 'angry'], ['Jam nggak nungguin orang tahu! Cepetan dikit lain kali.', 'hmph'], ['Ya ampun, kehabisan waktu... udah nggak usah murung, kejar di soal berikutnya!', 'smug']],
    monika: [['Waktunya habis ya. Nggak apa-apa, lanjut aja.', 'talk'], ['Kalau timer udah bunyi, otak kadang mendadak ngeblank. Wajar kok, yuk lanjut.', 'wink'], ['Aku cuma nyatat angkanya aja, nggak marahin kamu kok. Janji.', 'wink']]
  },
  out: {
    sayori: [['Nyawanya habis ya? Nggak apa-apa kok, yuk ulang lagi bareng aku!', 'calm'], ['Habis ya... coba buka PEMBAHASAN dulu deh! Rasanya kayak ngintip kunci jawaban resmi, hehe.', 'happy']],
    yuri: [['Nyawamu habis... coba lihat soal mana yang tadi terlewat di PEMBAHASAN ya.', 'explain'], ['Tidak apa-apa. Pelan-pelan saja, ulangi lagi kapan pun kamu siap.', 'talk']],
    natsuki: [['Habis ya? ...Udah nggak usah lesu gitu. Ulang lagi, aku omelin sampai kamu bisa!', 'smug'], ['Hmph, baru gagal sekali masa langsung nyerah? Ayo coba lagi!', 'hmph']]
  }
};

/* Mode Berantai di Latihan (Natsuki). {n} = nomor level */
D.natsuki.chain = {
  first: ['Berantai nih? Berani juga! Soal awal gampang, jangan sombong dulu ya.', 'Tanpa batas soal nih! Yuk lihat sejauh mana kamu tahan!'],
  mid: ['Lanjut! Jangan berhenti di tengah jalan!', 'Soal berikutnya udah antre tuh!', 'Fokus! Rantaimu masih aman.', 'Jangan lirik jam terus, lihatin soalnya!', 'Masih kuat kan? Bagus, terusin!'],
  up: ['Level {n}! Mulai ada soal yang licik nih, awas ketipu!', 'Naik ke level {n}! Belum waktunya santai, ini baru mulai!', 'Level {n}! Dari sini udah nggak ada soal gratisan lagi ya.'],
  end: {
    low: ['Putus di level {n}. Hmph, anggap aja baru pemanasan.', 'Baru level {n} udah putus? Ulang lagi, aku masih mau lihat kamu lebih jauh!'],
    mid: ['Sampai level {n}! Lumayan lah buat yang tadi kelihatan ragu.', 'Level {n}, nggak buruk kok. Tapi aku tahu kamu pasti bisa jauh lebih tinggi!'],
    high: ['Level {n}?! Tch, oke... itu keren banget. Jangan ge-er!', 'Tembus level {n} dong! Aku sampai lupa mau ngomel apa...']
  },
  record: ['Rekor baru! Ya, ya, kuakui kamu lebih jauh dari kemarin.', 'Rekor lama lewat nih! Jangan keburu puas dulu ya.']
};
