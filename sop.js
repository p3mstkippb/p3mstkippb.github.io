// SOP layanan P3M dan diagram alurnya. Isinya mengikuti dokumen SOP-P3M-01 sampai SOP-P3M-06.
// ke: nomor urut langkah yang dituju jika jawabannya tidak. sisi: garis kembali digambar di kiri atau kanan.

const MULAI = teks => ({ jenis: 'langkah', siapa: 'Pemohon', teks, waktu: '15 menit' });
const PERIKSA_BERKAS = [
  { jenis: 'langkah', siapa: 'Admin', teks: 'Memeriksa data dan berkas.', waktu: '1 hari kerja' },
  { jenis: 'putusan', siapa: 'Admin', teks: 'Berkas sesuai?', ke: 1, sisi: 'kanan', tidak: 'Diperbaiki pemohon' },
];
const alurSurat = (mulai, cetak, akhir, surat = 'surat') => [
  mulai, ...PERIKSA_BERKAS,
  { jenis: 'langkah', siapa: 'Pemohon', teks: cetak },
  { jenis: 'langkah', siapa: 'Admin', teks: `Memeriksa cetakan dan menulis nomor ${surat}.`, waktu: 'Hari yang sama' },
  { jenis: 'putusan', siapa: 'Ketua P3M', teks: `${surat[0].toUpperCase() + surat.slice(1)} sesuai?`, ke: 2, sisi: 'kiri', tidak: 'Diperiksa lagi' },
  { jenis: 'langkah', siapa: 'Ketua P3M', teks: `Menandatangani ${surat}.`, waktu: '1 hari kerja' },
  { jenis: 'langkah', siapa: 'Admin', teks: `Memberi stempel, mencatat nomor ${surat}, lalu menandai Selesai.`, waktu: 'Hari yang sama' },
  { jenis: 'akhir', teks: akhir },
];

const SOP = [
  {
    id: 'sop-izin', kode: 'SOP-P3M-01', nama: 'Surat permohonan izin dan surat izin', formulir: ['permohonan-izin-penelitian', 'permohonan-izin-pkm', 'permohonan-izin-penelitian-dosen', 'permohonan-izin-pkm-dosen', 'izin-kampus'],
    syarat: ['Mahasiswa: proposal penelitian atau PkM (PDF) dan surat pengantar ketua program studi (PDF), jika ada', 'Dosen: proposal penelitian atau PkM (PDF), jika ada', 'Meneliti di STKIP Paris Barantai: proposal penelitian (PDF) dan, untuk pihak luar, surat pengantar instansi (PDF)', 'Nama anggota tim beserta NIM, NIDN, atau NUPTK, jika ada'],
    alur: alurSurat(MULAI('Mengisi formulir di website dan mengunggah berkas.'), 'Mengunduh surat dari Cek status, mencetaknya, lalu membawanya ke P3M.', 'Surat permohonan izin diserahkan kepada lembaga tujuan atau mitra, lalu pemohon mengajukan surat tugas setelah diizinkan. Surat izin dipakai selama meneliti di STKIP Paris Barantai.'),
  },
  {
    id: 'sop-plagiasi', kode: 'SOP-P3M-02', nama: 'Surat bebas plagiasi', formulir: ['bebas-plagiasi'],
    syarat: ['Naskah skripsi lengkap (Word atau PDF)', 'Hasil uji kemiripan (PDF), paling tinggi 30%'],
    alur: alurSurat({ ...MULAI('Menguji kemiripan naskah, mengisi formulir, lalu mengunggah naskah dan hasil ujinya.'), waktu: 'Sebelum mendaftar ujian' }, 'Mengunduh surat dari Cek status, mencetaknya, lalu membawanya ke P3M.', 'Surat dilampirkan pada berkas pendaftaran ujian skripsi.'),
  },
  {
    id: 'sop-skripsi', kode: 'SOP-P3M-03', nama: 'Pengumpulan berkas skripsi', formulir: ['berkas-skripsi'],
    syarat: ['Skripsi lengkap (PDF)', 'Lembar pengesahan bertanda tangan', 'Artikel IMRAD', 'Skripsi Word dan Deklarasi Penggunaan AI, jika ada'],
    alur: alurSurat(MULAI('Mengisi formulir di website dan mengunggah semua berkas.'), 'Mengunduh bukti dari Cek status, mencetaknya, lalu membawanya ke P3M.', 'Bukti dipakai untuk mendaftar yudisium dan wisuda.', 'bukti'),
  },
  {
    id: 'sop-tugas', kode: 'SOP-P3M-04', nama: 'Surat tugas penelitian dan PkM', formulir: ['tugas-penelitian-mahasiswa', 'tugas-pkm-mahasiswa', 'tugas-penelitian-dosen', 'tugas-pkm-dosen'],
    syarat: ['Sudah mendapat izin dari tempat penelitian atau mitra', 'Daftar anggota tim beserta NIM, NIDN, atau NUPTK', 'Proposal atau undangan mitra, jika ada'],
    alur: alurSurat(MULAI('Mengisi formulir di website dan mengunggah berkas.'), 'Mengunduh surat dari Cek status, mencetaknya, lalu membawanya ke P3M.', 'Kegiatan dilaksanakan dan hasilnya dilaporkan ke P3M.'),
  },
  {
    id: 'sop-klaim', kode: 'SOP-P3M-05', nama: 'Klaim publikasi dosen', formulir: ['klaim-artikel', 'klaim-hki', 'klaim-buku', 'klaim-prosiding', 'klaim-lain'],
    syarat: ['Bukti luaran, misalnya artikel terbit, sertifikat HKI, atau halaman hak cipta buku', 'Tautan terbitan, wajib untuk artikel dan prosiding'],
    alur: [
      { jenis: 'langkah', siapa: 'Dosen', teks: 'Mengisi formulir klaim dan mengunggah bukti luaran.', waktu: '15 menit' },
      { jenis: 'langkah', siapa: 'Admin', teks: 'Memeriksa bukti, tautan, penulis, dan peringkat jurnal.', waktu: '2 hari kerja' },
      { jenis: 'putusan', siapa: 'Admin', teks: 'Berkas sesuai?', ke: 1, sisi: 'kanan', tidak: 'Diperbaiki dosen' },
      { jenis: 'langkah', siapa: 'Ketua P3M', teks: 'Memvalidasi klaim.', waktu: '1 hari kerja' },
      { jenis: 'putusan', siapa: 'Ketua P3M', teks: 'Klaim valid?', tidak: 'Admin mengirim alasannya lewat email.' },
      { jenis: 'langkah', siapa: 'Pimpinan STKIP', teks: 'Ketua atau Wakil Ketua I mereviu klaim yang diterima P3M.', waktu: 'Sesuai jadwal pimpinan' },
      { jenis: 'putusan', siapa: 'Pimpinan STKIP', teks: 'Klaim disetujui?', tidak: 'Admin mengirim alasannya lewat email.' },
      { jenis: 'langkah', siapa: 'Admin', teks: 'Mengisi besaran insentif dan cara pembayaran. Dosen menerima pemberitahuan lewat email.' },
      { jenis: 'putusan', siapa: 'Admin', teks: 'Transfer atau tunai?', cabang: true },
      { jenis: 'cabang', isi: [
        { siapa: 'Dosen', judul: 'Transfer', teks: 'Mengirim nomor rekening lewat Cek status.' },
        { siapa: 'Dosen', judul: 'Tunai', teks: 'Datang ke P3M pada jam pelayanan.' }] },
      { jenis: 'langkah', siapa: 'Admin', teks: 'Menyalurkan insentif, mencatat pembayarannya, lalu menandai Selesai.' },
      { jenis: 'akhir', teks: 'Insentif diterima dosen dan luaran tercatat di P3M.' },
    ],
  },
  {
    id: 'sop-ki', kode: 'SOP-P3M-06', nama: 'Sentra kekayaan intelektual', formulir: ['ki-hak-cipta', 'ki-desain-industri', 'ki-paten'],
    syarat: ['KTP semua pencipta, pendesain, atau inventor', 'Hak cipta: contoh ciptaan dan surat pernyataan kepemilikan', 'Desain industri: uraian, gambar, dan surat pernyataan kepemilikan', 'Paten: deskripsi, klaim, abstrak, gambar jika ada, dan surat pernyataan kepemilikan invensi', 'Surat pengalihan hak, jika pemegang haknya STKIP Paris Barantai'],
    catatan: ['Pemegang hak pencipta sendiri? ', 'Langkah 4 dilewati.'],
    alur: [
      { jenis: 'langkah', siapa: 'Pemohon', teks: 'Mengisi template, menandatangani surat bermeterai, memindainya, lalu mengunggah semua berkas lewat formulir di website.', waktu: 'Sesuai kesiapan pemohon' },
      { jenis: 'langkah', siapa: 'Admin', teks: 'Memeriksa kelengkapan berkas.', waktu: '2 hari kerja' },
      { jenis: 'putusan', siapa: 'Admin', teks: 'Berkas lengkap?', ke: 1, sisi: 'kanan', tidak: 'Diperbaiki pemohon' },
      { jenis: 'langkah', siapa: 'Ketua P3M', teks: 'Menelaah jenis KI, pemegang hak, dan riwayat publikasi.', waktu: '3 hari kerja' },
      { jenis: 'putusan', siapa: 'Ketua P3M', teks: 'Layak diajukan?', tidak: 'Admin mengirim alasannya lewat email.' },
      { jenis: 'langkah', siapa: 'Pimpinan STKIP', teks: 'Menandatangani surat pengalihan hak yang dicetak admin dari unggahan pemohon.', waktu: 'Sesuai jadwal pimpinan' },
      { jenis: 'langkah', siapa: 'Admin', teks: 'Memindai surat, mengajukan permohonan ke DJKI, lalu mencatat nomor dan tanggalnya.', waktu: '2 hari kerja setelah surat lengkap' },
      { jenis: 'langkah', siapa: 'Admin', teks: 'Memantau pemeriksaan dan meneruskan permintaan perbaikan dari DJKI.', waktu: 'Mengikuti DJKI' },
      { jenis: 'putusan', siapa: 'DJKI', teks: 'Permohonan diterima?', tidak: 'Admin mengirim alasannya lewat email.' },
      { jenis: 'langkah', siapa: 'Admin', teks: 'Mengunggah file sertifikat atau surat pencatatan di website. File itu terkirim ke email pemohon.', waktu: '1 hari kerja setelah terbit' },
      { jenis: 'akhir', teks: 'KI terdaftar.' },
    ],
  },
];

const warnaPelaku = siapa => ({ Admin: 'admin', 'Ketua P3M': 'ketua', 'Pimpinan STKIP': 'pimpinan' }[siapa] || 'pemohon');

function diagramAlur(alur) {
  const nomor = [];
  let n = 0;
  alur.forEach(x => nomor.push(['langkah', 'cabang'].includes(x.jenis) ? ++n : null));
  const kotak = (x, i) => x.jenis === 'cabang'
    ? h('div', { class: 'alur-cabang' }, x.isi.map(c => h('div', { class: 'alur-kotak ' + warnaPelaku(c.siapa) }, h('small', {}, `${nomor[i]}. ${c.siapa}, ${c.judul.toLowerCase()}`), c.teks)))
    : x.jenis === 'putusan' ? h('div', { class: 'alur-putusan ' + warnaPelaku(x.siapa) }, h('span', {}, h('small', {}, x.siapa), x.teks))
    : x.jenis === 'akhir' ? h('div', { class: 'alur-akhir' }, h('strong', {}, 'Selesai. '), x.teks)
    : h('div', { class: 'alur-kotak ' + warnaPelaku(x.siapa) }, h('small', {}, `${nomor[i]}. ${x.siapa}`), x.teks, x.waktu && h('em', {}, x.waktu));
  const hasil = [];
  alur.forEach((x, i) => {
    const baris = i + 1, sebelum = alur[i - 1];
    const ya = sebelum?.jenis === 'putusan' && !sebelum.cabang;
    hasil.push(h('li', { class: 'alur-langkah' + (i ? x.jenis === 'cabang' ? ' bercabang' : sebelum.jenis === 'cabang' ? ' menyatu' : ' berpanah' : ''), style: `grid-row:${baris}` }, ya && h('b', { class: 'alur-ya' }, 'Ya'), kotak(x, i),
      x.tidak && h('span', { class: 'samar' }, ` Jika tidak: ${x.tidak}${x.ke ? `, kembali ke langkah ${x.ke}` : ''}.`)));
    if (x.ke) hasil.push(h('li', { class: 'alur-balik ' + x.sisi, 'aria-hidden': 'true', style: `grid-row:${x.ke} / ${baris + 1}` }, h('span', {}, h('b', {}, 'Tidak'), x.sisi === 'kanan' && x.tidak)));
    else if (x.tidak) hasil.push(h('li', { class: 'alur-tolak', 'aria-hidden': 'true', style: `grid-row:${baris}` }, h('span', {}, h('b', {}, 'Tidak'), x.tidak)));
  });
  return h('ol', { class: 'alur' }, hasil);
}

const daftarSop = () => h('div', { class: 'layanan' }, SOP.map(s => h('a', { href: '#' + s.id }, h('h3', {}, s.nama), h('p', {}, 'Lihat diagram alur dan syaratnya.'))));

function halamanSop(s) {
  const pelaku = [...new Set(s.alur.map(x => x.siapa).filter(Boolean))];
  return [h('section', { class: 'pita sempit' },
    kepala(s.nama, s.kode),
    h('h2', { class: 'judul-sop' }, 'Yang disiapkan'), h('ul', { class: 'langkah' }, s.syarat.map(t => h('li', {}, t))),
    h('h2', { class: 'judul-sop' }, 'Diagram alur'),
    h('p', { class: 'alur-kunci' }, pelaku.map(p => h('span', { class: warnaPelaku(p) }, p))),
    diagramAlur(s.alur),
    s.catatan && h('p', { style: 'margin-top:24px' }, h('strong', {}, s.catatan[0]), s.catatan[1]),
    !['sop-klaim', 'sop-ki'].includes(s.id) && h('p', { style: 'margin-top:24px' }, h('strong', {}, 'Tidak bisa datang? '), `Kabari admin lewat WhatsApp setelah berkas diterima. Admin mencetak dan melengkapinya, lalu mengirim PDF-nya lewat email.`),
    h('h2', { class: 'judul-sop' }, 'Ajukan sekarang'),
    h('div', { class: 'jajar' }, s.formulir.map(id => FORMULIR.find(f => f.id === id)).map(f =>
      h('a', { class: 'tombol kedua', href: '#' + f.id }, f.nama + (s.formulir.length > 2 && f.surat && f.untuk !== 'umum' ? ' ' + f.untuk : '')))))];
}
