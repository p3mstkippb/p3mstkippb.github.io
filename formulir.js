// Daftar layanan P3M. Isi berkas ini harus SAMA dengan Formulir.gs di Google Apps Script:
// website memakainya untuk menampilkan formulir, Apps Script memakainya untuk memeriksa kiriman.
// Jenis isian: teks, email, hp, tanggal, persen, pilih, panjang, anggota, berkas.

const PRODI = ['Pendidikan Matematika', 'Pendidikan Bahasa dan Sastra Indonesia', 'Pendidikan Jasmani, Kesehatan, dan Rekreasi'];
const PDF = '.pdf', NASKAH = '.pdf,.doc,.docx', BUKTI = '.pdf,.jpg,.jpeg,.png';

const IDENTITAS = {
  mahasiswa: [
    { id: 'nama', label: 'Nama lengkap', jenis: 'teks' },
    { id: 'nomor_induk', label: 'NIM', jenis: 'teks' },
    { id: 'prodi', label: 'Program studi', jenis: 'pilih', pilihan: PRODI },
    { id: 'semester', label: 'Semester', jenis: 'pilih', pilihan: ['1', '2', '3', '4', '5', '6', '7', '8', 'Di atas 8'] },
    { id: 'email', label: 'Email', jenis: 'email' },
    { id: 'hp', label: 'Nomor WhatsApp', jenis: 'hp' },
  ],
  dosen: [
    { id: 'nama', label: 'Nama lengkap dan gelar', jenis: 'teks' },
    { id: 'nomor_induk', label: 'NIDN atau NUPTK', jenis: 'teks' },
    { id: 'prodi', label: 'Program studi', jenis: 'pilih', pilihan: PRODI },
    { id: 'email', label: 'Email', jenis: 'email' },
    { id: 'hp', label: 'Nomor WhatsApp', jenis: 'hp' },
  ],
  jurnal: [
    { id: 'nama', label: 'Nama lengkap dan gelar', jenis: 'teks' },
    { id: 'nomor_induk', label: 'NIDN, NUPTK, atau NIP', jenis: 'teks' },
    { id: 'instansi', label: 'Asal instansi', jenis: 'teks' },
    { id: 'email', label: 'Email', jenis: 'email' },
    { id: 'hp', label: 'Nomor WhatsApp', jenis: 'hp' },
  ],
};

IDENTITAS.ki = [
  { id: 'nama', label: 'Nama lengkap', jenis: 'teks' },
  { id: 'status_pemohon', label: 'Anda sebagai', jenis: 'pilih', pilihan: ['Dosen', 'Mahasiswa'] },
  { id: 'nomor_induk', label: 'NIM, NIDN, atau NUPTK', jenis: 'teks' },
  { id: 'prodi', label: 'Program studi', jenis: 'pilih', pilihan: PRODI },
  { id: 'email', label: 'Email', jenis: 'email' },
  { id: 'hp', label: 'Nomor WhatsApp', jenis: 'hp' },
];

IDENTITAS.umum = [
  { id: 'nama', label: 'Nama lengkap', jenis: 'teks' },
  { id: 'status_pemohon', label: 'Anda sebagai', jenis: 'pilih', pilihan: ['Mahasiswa STKIP Paris Barantai', 'Dosen STKIP Paris Barantai', 'Pihak luar'] },
  { id: 'nomor_induk', label: 'Nomor identitas', jenis: 'teks', bantuan: 'NIM, NIDN, NUPTK, atau NIP. Nomor ini dicetak di surat dan dipakai untuk mengecek status.' },
  { id: 'instansi', label: 'Program studi atau asal instansi', jenis: 'teks', bantuan: 'Pihak luar menulis nama kampus, sekolah, atau lembaganya.' },
  { id: 'email', label: 'Email', jenis: 'email' },
  { id: 'hp', label: 'Nomor WhatsApp', jenis: 'hp' },
];

// Pendaftaran reviewer dan editor dibuka atau ditutup admin lewat halaman admin website.
const JURNAL = [
  { id: 'penelitian', nama: 'Jurnal penelitian', ringkas: 'Cendekia: Jurnal Ilmiah Pendidikan. Terbit setiap Maret dan September.', alamat: 'https://ejurnal.stkip-pb.ac.id/index.php/cendekia' },
  { id: 'pkm', nama: 'Jurnal PkM', ringkas: 'Jurnal untuk hasil pengabdian kepada masyarakat.', alamat: 'http://bamegajournal.stkippb.com/jpkm/index' },
];
const PERAN_JURNAL = ['Reviewer', 'Editor'];
const PERAN = { id: 'peran', label: 'Mendaftar sebagai', jenis: 'pilih', pilihan: PERAN_JURNAL };
const AKUN_ILMIAH = [
  { id: 'sinta', label: 'Akun SINTA', jenis: 'teks', bantuan: 'Tautan profil atau ID SINTA.' },
  { id: 'scholar', label: 'Akun Google Scholar', jenis: 'teks', bantuan: 'Tautan profil Google Scholar.' },
  { id: 'scopus', label: 'ID Scopus', jenis: 'teks', opsional: true },
  { id: 'orcid', label: 'ORCID', jenis: 'teks', opsional: true, bantuan: 'Misalnya 0000-0000-0000-0000.' },
];

// Keperluan sama untuk mahasiswa dan dosen. kalimat: lanjutan kata "Dalam rangka" di surat.
// Jika memilih Lainnya, yang dicetak di surat adalah isian "Keperluan lainnya".
const keperluan = (jenis, label) => [
  { id: 'keperluan', label, jenis: 'pilih', pilihan: ['Tugas akhir (skripsi)', 'Proyek mata kuliah', 'Joint research atau kolaborasi', 'Lainnya'],
    kalimat: { 'Tugas akhir (skripsi)': 'penyelesaian tugas akhir (skripsi)', 'Proyek mata kuliah': 'pelaksanaan proyek mata kuliah', 'Joint research atau kolaborasi': 'pelaksanaan joint research atau kolaborasi' } },
  { id: 'keperluan_lain', label: 'Keperluan lainnya', jenis: 'teks', opsional: true, bantuan: `Tulis sendiri, misalnya karena mendapat pendanaan dari luar. Contoh: ${jenis} yang didanai Dinas Pendidikan. Tulisan ini dicetak di surat.`,
    wajibJika: { id: 'keperluan', nilai: 'Lainnya', teks: 'wajib jika memilih Lainnya', sembunyikan: true } },
];
const KEPERLUAN_PENELITIAN = keperluan('penelitian', 'Keperluan penelitian');
const KEPERLUAN_KEGIATAN = keperluan('pengabdian', 'Keperluan kegiatan');

// Anggota diisi satu per satu, lalu disimpan satu baris per orang: "Nama (NIM 123)".
const BATAS_ANGGOTA = 5; // belum termasuk ketua, yaitu pemohon
const NOMOR_ANGGOTA = { Dosen: 'NIDN/NUPTK', Mahasiswa: 'NIM' };
const anggotaTim = status => ({ id: 'anggota', label: 'Anggota tim', jenis: 'anggota', opsional: true, status,
  bantuan: `Anda tercatat sebagai ketua, jadi tidak perlu ditulis lagi. Paling banyak ${BATAS_ANGGOTA} anggota.` });

// Data lama ditulis bebas, jadi nomor dan jenisnya dicari sebisanya.
function bacaAnggota(teks) {
  return String(teks || '').split('\n').map(b => b.trim()).filter(b => b && b !== '-').map(b => {
    const rapi = /^(.*\S)\s*\((NIDN\/NUPTK|NIDN|NUPTK|NIM)\s+([^()]+)\)$/.exec(b);
    if (rapi) return { nama: rapi[1], jenis: rapi[2], nomor: rapi[3].trim() };
    const bebas = /^(?:\d{1,2}[.)]\s+)?(.*?)[\s,;:(\-]*(?:(NIDN\/NUPTK|NIDN|NUPTK|NIM)[.:]?)?[\s:]*(\d{5,})\)?$/i.exec(b);
    return bebas && bebas[1] ? { nama: bebas[1], jenis: (bebas[2] || '').toUpperCase(), nomor: bebas[3] } : { nama: b.replace(/^\d{1,2}[.)]\s+/, ''), jenis: '', nomor: '' };
  });
}

const WAKTU = [
  { id: 'mulai', label: 'Tanggal mulai', jenis: 'tanggal' },
  { id: 'selesai', label: 'Tanggal selesai', jenis: 'tanggal' },
];
const kegiatan = status => [
  { id: 'judul', label: 'Judul kegiatan', jenis: 'panjang' },
  { id: 'lokasi', label: 'Lokasi atau mitra', jenis: 'teks' },
  ...WAKTU, anggotaTim(status),
];
const IZIN_PENELITIAN = [
  { id: 'judul', label: 'Judul penelitian', jenis: 'panjang' },
  { id: 'lokasi', label: 'Tempat penelitian', jenis: 'teks', bantuan: 'Nama sekolah atau lembaga.' },
  { id: 'tujuan', label: 'Surat ditujukan kepada', jenis: 'teks', bantuan: 'Jabatan penerima surat, misalnya Kepala SMP Negeri 1 Kotabaru.' },
  ...WAKTU,
];
const IZIN_PKM = [
  { id: 'judul', label: 'Judul kegiatan', jenis: 'panjang' },
  { id: 'lokasi', label: 'Lokasi atau mitra', jenis: 'teks', bantuan: 'Nama sekolah, desa, atau lembaga mitra.' },
  { id: 'tujuan', label: 'Surat ditujukan kepada', jenis: 'teks', bantuan: 'Jabatan penerima surat, misalnya Kepala Desa.' },
  ...WAKTU,
];

const PENULIS = [
  { id: 'peran', label: 'Peran Anda', jenis: 'pilih', pilihan: ['Penulis pertama', 'Penulis korespondensi', 'Penulis pertama dan korespondensi', 'Penulis anggota'] },
  { id: 'penulis', label: 'Semua penulis', jenis: 'panjang', bantuan: 'Tulis sesuai urutan pada publikasi, satu nama per baris.' },
];

// Sentra KI. wajibJika: isian yang boleh kosong menjadi wajib kalau isian lain bernilai tertentu.
const PEMEGANG_HAK = ['STKIP Paris Barantai', 'Pencipta, pendesain, atau inventor'];
const PENANGGUNG_BIAYA = ['Tanpa biaya', 'STKIP Paris Barantai', 'Pemohon'];
const UMUM_KI = [
  { id: 'uraian', label: 'Uraian singkat', jenis: 'panjang' },
  { id: 'asal', label: 'Asal karya', jenis: 'pilih', pilihan: ['Penelitian', 'PkM', 'Skripsi', 'Pembelajaran', 'Lainnya'] },
  { id: 'dana', label: 'Sumber dana', jenis: 'pilih', pilihan: ['Mandiri', 'STKIP Paris Barantai', 'Hibah'] },
  { id: 'publikasi', label: 'Sudah dipublikasikan?', jenis: 'pilih', pilihan: ['Belum', 'Sudah'], bantuan: 'Termasuk diunggah ke internet, diseminarkan, atau disampaikan saat ujian skripsi.' },
  { id: 'rincian_publikasi', label: 'Tanggal dan tempat publikasi', jenis: 'panjang', opsional: true, bantuan: 'Sertakan tautannya jika ada.', wajibJika: { id: 'publikasi', nilai: 'Sudah', teks: 'wajib jika sudah dipublikasikan' } },
  { id: 'pemegang', label: 'Usulan pemegang hak', jenis: 'pilih', pilihan: PEMEGANG_HAK, bantuan: 'P3M menetapkannya setelah berkas ditelaah.' },
  { id: 'anggota', label: 'Semua pencipta, pendesain, atau inventor', jenis: 'panjang', bantuan: 'Termasuk Anda, sesuai urutan. Tulis nama sesuai KTP, NIM/NIDN/NUPTK, alamat dan kode pos, email, serta nomor HP.' },
];
const KTP_KI = { id: 'ktp', label: 'KTP semua pencipta, pendesain, atau inventor', jenis: 'berkas', terima: PDF, bantuan: 'Gabungkan dalam satu PDF, paling besar 20 MB. Hanya dipakai untuk permohonan ke DJKI.' };
const PENGALIHAN_KI = { id: 'pengalihan', label: 'Surat pengalihan hak', jenis: 'berkas', terima: PDF, bantuan: 'Pindaian PDF yang sudah ditandatangani dan bermeterai, paling besar 20 MB.', opsional: true, wajibJika: { id: 'pemegang', nilai: 'STKIP Paris Barantai', teks: 'wajib jika pemegang hak STKIP' } };

// Formulir kosong untuk diunduh. Admin dapat menggantinya di halaman admin tanpa mengubah berkas di GitHub.
const FORMAT_BERKAS = [
  // Format hibah tidak punya berkas bawaan: tautannya baru tampil setelah admin mengunggahnya.
  { id: 'hibah-penelitian', untuk: 'hibah-internal', skema: 'penelitian', tahap: 'proposal', nama: 'Format proposal penelitian', tanpaBawaan: true },
  { id: 'hibah-pkm', untuk: 'hibah-internal', skema: 'pkm', tahap: 'proposal', nama: 'Format proposal pengabdian kepada masyarakat', tanpaBawaan: true },
  { id: 'hibah-penelitian-kemajuan', untuk: 'hibah-internal', skema: 'penelitian', tahap: 'kemajuan', nama: 'Format laporan kemajuan penelitian', tanpaBawaan: true },
  { id: 'hibah-pkm-kemajuan', untuk: 'hibah-internal', skema: 'pkm', tahap: 'kemajuan', nama: 'Format laporan kemajuan pengabdian kepada masyarakat', tanpaBawaan: true },
  { id: 'hibah-penelitian-akhir', untuk: 'hibah-internal', skema: 'penelitian', tahap: 'akhir', nama: 'Format laporan akhir penelitian', tanpaBawaan: true },
  { id: 'hibah-pkm-akhir', untuk: 'hibah-internal', skema: 'pkm', tahap: 'akhir', nama: 'Format laporan akhir pengabdian kepada masyarakat', tanpaBawaan: true },
  { id: 'ki-pernyataan-ciptaan', untuk: 'ki-hak-cipta', nama: 'Surat pernyataan kepemilikan ciptaan' },
  { id: 'ki-pengalihan-ciptaan', untuk: 'ki-hak-cipta', nama: 'Surat pengalihan hak cipta' },
  { id: 'ki-uraian-desain', untuk: 'ki-desain-industri', nama: 'Uraian dan gambar desain industri' },
  { id: 'ki-pernyataan-desain', untuk: 'ki-desain-industri', nama: 'Surat pernyataan kepemilikan desain industri' },
  { id: 'ki-pengalihan-desain', untuk: 'ki-desain-industri', nama: 'Surat pengalihan hak desain industri' },
  { id: 'ki-deskripsi-paten', untuk: 'ki-paten', nama: 'Deskripsi, klaim, dan abstrak paten' },
  { id: 'ki-pernyataan-invensi', untuk: 'ki-paten', nama: 'Surat pernyataan kepemilikan invensi' },
  { id: 'ki-pengalihan-paten', untuk: 'ki-paten', nama: 'Surat pengalihan hak atas invensi' },
];

// juga: halaman layanan lain yang ikut menampilkan formulir ini.
// ganti: layanan ini sudah ditutup dan alamatnya dialihkan ke formulir pengganti. Permohonan lamanya tetap bisa diproses admin.
const FORMULIR = [
  {
    id: 'ki-hak-cipta', kode: 'HCP', untuk: 'ki', kelompok: 'Sentra KI', nama: 'Hak cipta',
    ringkas: 'Untuk buku, modul, karya tulis, video, program komputer, dan ciptaan lain.',
    biaya: 'Rp0, kecuali lagu dan musik.',
    siapkan: 'KTP semua pencipta, contoh ciptaan, dan surat pernyataan kepemilikan. Surat pengalihan hak diperlukan jika pemegang haknya STKIP.',
    isian: [
      { id: 'judul', label: 'Judul ciptaan', jenis: 'panjang' },
      { id: 'jenis', label: 'Jenis ciptaan', jenis: 'pilih', pilihan: ['Buku atau modul', 'Karya tulis', 'Video', 'Program komputer', 'Lagu atau musik', 'Lainnya'] },
      ...UMUM_KI,
      { id: 'contoh', label: 'Contoh ciptaan', jenis: 'berkas', terima: BUKTI, bantuan: 'PDF, JPG, atau PNG, paling besar 20 MB. Untuk video, lagu, atau program, unggah PDF berisi tangkapan layar dan tautannya.' },
      { id: 'pernyataan', label: 'Surat pernyataan kepemilikan', jenis: 'berkas', terima: PDF, bantuan: 'Pindaian PDF yang sudah ditandatangani dan bermeterai, paling besar 20 MB.' }, PENGALIHAN_KI, KTP_KI,
    ],
  },
  {
    id: 'ki-desain-industri', kode: 'DIN', untuk: 'ki', kelompok: 'Sentra KI', nama: 'Desain industri',
    ringkas: 'Untuk bentuk, konfigurasi, atau komposisi garis dan warna suatu produk.',
    biaya: 'Satu desain Rp250.000, satu set Rp550.000.',
    siapkan: 'KTP semua pendesain, uraian dan gambar desain, serta surat pernyataan kepemilikan. Surat pengalihan hak diperlukan jika pemegang haknya STKIP.',
    isian: [
      { id: 'judul', label: 'Judul desain', jenis: 'teks', bantuan: 'Nama produknya saja, misalnya meja atau botol. Harus sama di semua berkas.' },
      { id: 'jumlah', label: 'Jumlah desain', jenis: 'pilih', pilihan: ['Satu desain', 'Satu set'] },
      ...UMUM_KI,
      { id: 'uraian_gambar', label: 'Uraian dan gambar desain', jenis: 'berkas', terima: NASKAH },
      { id: 'pernyataan', label: 'Surat pernyataan kepemilikan', jenis: 'berkas', terima: PDF, bantuan: 'Pindaian PDF yang sudah ditandatangani dan bermeterai, paling besar 20 MB.' }, PENGALIHAN_KI, KTP_KI,
    ],
  },
  {
    id: 'ki-paten', kode: 'PTN', untuk: 'ki', kelompok: 'Sentra KI', nama: 'Paten dan paten sederhana',
    ringkas: 'Untuk invensi baru di bidang teknologi, berupa produk atau proses.',
    biaya: 'Paten Rp350.000 dan pemeriksaan Rp3.500.000. Paten sederhana Rp200.000 dan pemeriksaan Rp500.000.',
    siapkan: 'KTP semua inventor, deskripsi, klaim, dan abstrak, serta surat pernyataan kepemilikan invensi. Surat pengalihan hak diperlukan jika pemegang haknya STKIP.',
    isian: [
      { id: 'judul', label: 'Judul invensi', jenis: 'panjang' },
      { id: 'jenis', label: 'Jenis paten', jenis: 'pilih', pilihan: ['Paten', 'Paten sederhana'] },
      ...UMUM_KI,
      { id: 'deskripsi', label: 'Deskripsi, klaim, dan abstrak', jenis: 'berkas', terima: NASKAH },
      { id: 'gambar', label: 'Gambar invensi', jenis: 'berkas', terima: PDF, opsional: true },
      { id: 'pernyataan', label: 'Surat pernyataan kepemilikan invensi', jenis: 'berkas', terima: PDF, bantuan: 'Pindaian PDF yang sudah ditandatangani semua inventor dan bermeterai, paling besar 20 MB.' }, PENGALIHAN_KI, KTP_KI,
    ],
  },
  {
    id: 'permohonan-izin-penelitian', kode: 'PZN', untuk: 'mahasiswa', kelompok: 'Surat permohonan izin', nama: 'Surat permohonan izin penelitian',
    ringkas: 'Untuk meminta izin kepada sekolah atau lembaga tempat Anda meneliti.',
    siapkan: 'Proposal penelitian dalam PDF. Surat pengantar ketua program studi dilampirkan jika ada.',
    surat: 'Surat Permohonan Izin Penelitian',
    isian: [
      ...KEPERLUAN_PENELITIAN, ...IZIN_PENELITIAN,
      { id: 'pembimbing', label: 'Dosen pembimbing atau pengampu', jenis: 'panjang' },
      anggotaTim('Mahasiswa'),
      { id: 'pengantar', label: 'Surat pengantar ketua program studi', jenis: 'berkas', terima: PDF, opsional: true },
      { id: 'proposal', label: 'Proposal penelitian', jenis: 'berkas', terima: PDF },
    ],
  },
  {
    id: 'permohonan-izin-pkm', kode: 'PPM', untuk: 'mahasiswa', kelompok: 'Surat permohonan izin', nama: 'Surat permohonan izin PkM',
    ringkas: 'Untuk meminta izin kepada mitra tempat pengabdian kepada masyarakat dilaksanakan.',
    siapkan: 'Proposal kegiatan dalam PDF. Surat pengantar ketua program studi dilampirkan jika ada.',
    surat: 'Surat Permohonan Izin PkM',
    isian: [
      ...KEPERLUAN_KEGIATAN, ...IZIN_PKM,
      { id: 'pembimbing', label: 'Dosen pendamping', jenis: 'teks' },
      anggotaTim('Mahasiswa'),
      { id: 'pengantar', label: 'Surat pengantar ketua program studi', jenis: 'berkas', terima: PDF, opsional: true },
      { id: 'proposal', label: 'Proposal kegiatan', jenis: 'berkas', terima: PDF },
    ],
  },
  {
    id: 'permohonan-izin-penelitian-dosen', kode: 'PZD', untuk: 'dosen', kelompok: 'Surat permohonan izin', nama: 'Surat permohonan izin penelitian',
    ringkas: 'Untuk meminta izin kepada sekolah atau lembaga tempat Anda meneliti.',
    siapkan: 'Proposal penelitian dalam PDF, jika ada.',
    surat: 'Surat Permohonan Izin Penelitian',
    isian: [
      ...KEPERLUAN_PENELITIAN, ...IZIN_PENELITIAN,
      anggotaTim('Dosen'),
      { id: 'proposal', label: 'Proposal penelitian', jenis: 'berkas', terima: PDF, opsional: true },
    ],
  },
  {
    id: 'permohonan-izin-pkm-dosen', kode: 'PPD', untuk: 'dosen', kelompok: 'Surat permohonan izin', nama: 'Surat permohonan izin PkM',
    ringkas: 'Untuk meminta izin kepada mitra tempat pengabdian kepada masyarakat dilaksanakan.',
    siapkan: 'Proposal kegiatan dalam PDF, jika ada.',
    surat: 'Surat Permohonan Izin PkM',
    isian: [
      ...KEPERLUAN_KEGIATAN, ...IZIN_PKM,
      anggotaTim('Dosen'),
      { id: 'proposal', label: 'Proposal kegiatan', jenis: 'berkas', terima: PDF, opsional: true },
    ],
  },
  {
    id: 'izin-penelitian', ganti: 'permohonan-izin-penelitian', kode: 'IZN', untuk: 'mahasiswa', kelompok: 'Surat izin', nama: 'Surat izin penelitian',
    ringkas: 'Izin dari P3M untuk melaksanakan penelitian.',
    siapkan: 'Proposal penelitian dalam PDF. Surat pengantar ketua program studi dilampirkan jika ada.',
    surat: 'Surat Izin Penelitian',
    isian: [
      ...KEPERLUAN_PENELITIAN, ...IZIN_PENELITIAN,
      { id: 'pembimbing', label: 'Dosen pembimbing atau pengampu', jenis: 'panjang' },
      anggotaTim('Mahasiswa'),
      { id: 'pengantar', label: 'Surat pengantar ketua program studi', jenis: 'berkas', terima: PDF, opsional: true },
      { id: 'proposal', label: 'Proposal penelitian', jenis: 'berkas', terima: PDF },
    ],
  },
  {
    id: 'izin-pkm', ganti: 'permohonan-izin-pkm', kode: 'IPM', untuk: 'mahasiswa', kelompok: 'Surat izin', nama: 'Surat izin PkM',
    ringkas: 'Izin dari P3M untuk melaksanakan pengabdian kepada masyarakat.',
    siapkan: 'Proposal kegiatan dalam PDF. Surat pengantar ketua program studi dilampirkan jika ada.',
    surat: 'Surat Izin PkM',
    isian: [
      ...KEPERLUAN_KEGIATAN, ...IZIN_PKM,
      { id: 'pembimbing', label: 'Dosen pendamping', jenis: 'teks' },
      anggotaTim('Mahasiswa'),
      { id: 'pengantar', label: 'Surat pengantar ketua program studi', jenis: 'berkas', terima: PDF, opsional: true },
      { id: 'proposal', label: 'Proposal kegiatan', jenis: 'berkas', terima: PDF },
    ],
  },
  {
    id: 'izin-kampus', kode: 'IZK', untuk: 'umum', juga: ['mahasiswa', 'dosen'], kelompok: 'Surat izin', nama: 'Surat izin penelitian di STKIP Paris Barantai',
    ringkas: 'Untuk mahasiswa, dosen, atau pihak luar yang meneliti di kampus STKIP Paris Barantai.',
    siapkan: 'Proposal penelitian dalam PDF. Pihak luar juga menyiapkan surat pengantar dari instansinya.',
    surat: 'Surat Izin Penelitian',
    isian: [
      ...KEPERLUAN_PENELITIAN,
      { id: 'judul', label: 'Judul penelitian', jenis: 'panjang' },
      { id: 'lokasi', label: 'Bagian kampus yang diteliti', jenis: 'teks', bantuan: 'Misalnya Program Studi Pendidikan Matematika atau perpustakaan.' },
      ...WAKTU, anggotaTim('Mahasiswa'),
      { id: 'pengantar', label: 'Surat pengantar instansi', jenis: 'berkas', terima: PDF, opsional: true, wajibJika: { id: 'status_pemohon', nilai: 'Pihak luar', teks: 'wajib untuk pihak luar', sembunyikan: true } },
      { id: 'proposal', label: 'Proposal penelitian', jenis: 'berkas', terima: PDF },
    ],
  },
  {
    id: 'tugas-penelitian-mahasiswa', kode: 'TPN', untuk: 'mahasiswa', kelompok: 'Surat tugas', nama: 'Surat tugas penelitian',
    ringkas: 'Diajukan setelah mendapat izin dari tempat penelitian.',
    siapkan: 'Proposal penelitian, jika ada.',
    surat: 'Surat Tugas Penelitian',
    isian: [...KEPERLUAN_PENELITIAN, ...kegiatan('Mahasiswa'),
      { id: 'pembimbing', label: 'Dosen pembimbing atau pengampu', jenis: 'panjang' },
      { id: 'proposal', label: 'Proposal penelitian', jenis: 'berkas', terima: PDF, opsional: true }],
  },
  {
    id: 'tugas-pkm-mahasiswa', kode: 'TPM', untuk: 'mahasiswa', kelompok: 'Surat tugas', nama: 'Surat tugas PkM',
    ringkas: 'Diajukan setelah mendapat izin dari mitra.',
    siapkan: 'Proposal atau undangan kegiatan, jika ada.',
    surat: 'Surat Tugas PkM',
    isian: [...KEPERLUAN_KEGIATAN, ...kegiatan('Mahasiswa'),
      { id: 'pembimbing', label: 'Dosen pendamping', jenis: 'teks' },
      { id: 'proposal', label: 'Proposal atau undangan kegiatan', jenis: 'berkas', terima: BUKTI, opsional: true }],
  },
  {
    id: 'bebas-plagiasi', kode: 'PLG', untuk: 'mahasiswa', kelompok: 'Skripsi', nama: 'Surat bebas plagiasi',
    ringkas: 'Surat keterangan sebelum ujian skripsi, berdasarkan hasil uji kemiripan.',
    siapkan: 'Naskah skripsi (Word atau PDF) dan hasil uji kemiripan (PDF). Batas kemiripan 30%.',
    surat: 'Surat Keterangan Bebas Plagiasi',
    isian: [
      { id: 'judul', label: 'Judul skripsi', jenis: 'panjang' },
      { id: 'pembimbing', label: 'Pembimbing I dan II', jenis: 'panjang' },
      { id: 'perangkat', label: 'Perangkat uji', jenis: 'teks', bantuan: 'Nama aplikasi pemeriksa kemiripan, misalnya Turnitin.' },
      { id: 'tanggal_uji', label: 'Tanggal uji', jenis: 'tanggal' },
      { id: 'persentase', label: 'Persentase kemiripan', jenis: 'persen', bantuan: 'Angka saja, sesuai hasil uji, misalnya 18.' },
      { id: 'naskah', label: 'Naskah skripsi', jenis: 'berkas', terima: NASKAH },
      { id: 'hasil_uji', label: 'Hasil uji kemiripan', jenis: 'berkas', terima: PDF },
    ],
  },
  {
    id: 'berkas-skripsi', kode: 'SKR', untuk: 'mahasiswa', kelompok: 'Skripsi', nama: 'Pengumpulan berkas skripsi',
    ringkas: 'Penyerahan berkas lengkap setelah skripsi disahkan.',
    siapkan: 'Skripsi PDF, artikel IMRAD, dan lembar pengesahan. Skripsi Word dan Deklarasi Penggunaan AI dilampirkan jika ada. Skripsi cetak tidak dikumpulkan.',
    surat: 'Bukti Pengumpulan Berkas Skripsi',
    isian: [
      { id: 'judul', label: 'Judul skripsi', jenis: 'panjang' },
      { id: 'pembimbing', label: 'Pembimbing I dan II', jenis: 'panjang' },
      { id: 'tanggal_ujian', label: 'Tanggal ujian skripsi', jenis: 'tanggal' },
      { id: 'skripsi_pdf', label: 'Skripsi lengkap (PDF)', jenis: 'berkas', terima: PDF },
      { id: 'skripsi_word', label: 'Skripsi lengkap (Word)', jenis: 'berkas', terima: '.doc,.docx', opsional: true },
      { id: 'pengesahan', label: 'Lembar pengesahan bertanda tangan', jenis: 'berkas', terima: BUKTI },
      { id: 'artikel', label: 'Artikel IMRAD', jenis: 'berkas', terima: NASKAH },
      { id: 'deklarasi_ai', label: 'Deklarasi Penggunaan AI', jenis: 'berkas', terima: BUKTI, opsional: true },
    ],
  },
  {
    id: 'tugas-penelitian-dosen', kode: 'TPD', untuk: 'dosen', kelompok: 'Surat tugas', nama: 'Surat tugas penelitian',
    ringkas: 'Diajukan setelah mendapat izin dari tempat penelitian.',
    siapkan: 'Proposal penelitian, jika ada.',
    surat: 'Surat Tugas Penelitian',
    isian: [...kegiatan('Dosen'),
      { id: 'dana', label: 'Sumber dana', jenis: 'pilih', pilihan: ['Mandiri', 'Internal kampus', 'Hibah kementerian', 'Mitra atau lembaga lain'] },
      { id: 'proposal', label: 'Proposal penelitian', jenis: 'berkas', terima: PDF, opsional: true }],
  },
  {
    id: 'tugas-pkm-dosen', kode: 'TKD', untuk: 'dosen', kelompok: 'Surat tugas', nama: 'Surat tugas PkM',
    ringkas: 'Diajukan setelah mendapat izin dari mitra.',
    siapkan: 'Proposal atau undangan mitra, jika ada.',
    surat: 'Surat Tugas PkM',
    isian: [...kegiatan('Dosen'),
      { id: 'dana', label: 'Sumber dana', jenis: 'pilih', pilihan: ['Mandiri', 'Internal kampus', 'Hibah kementerian', 'Mitra atau lembaga lain'] },
      { id: 'proposal', label: 'Proposal atau undangan mitra', jenis: 'berkas', terima: BUKTI, opsional: true }],
  },
  {
    id: 'klaim-artikel', kode: 'KAR', untuk: 'dosen', kelompok: 'Klaim publikasi', nama: 'Artikel jurnal',
    ringkas: 'Jurnal nasional terakreditasi dan jurnal internasional.',
    siapkan: 'Artikel PDF dan tautan terbitan.',
    isian: [
      { id: 'judul', label: 'Judul artikel', jenis: 'panjang' },
      { id: 'jurnal', label: 'Nama jurnal', jenis: 'teks' },
      { id: 'peringkat', label: 'Peringkat jurnal', jenis: 'pilih', pilihan: ['Sinta 1', 'Sinta 2', 'Sinta 3', 'Sinta 4', 'Sinta 5', 'Sinta 6', 'Internasional', 'Internasional bereputasi Q1', 'Internasional bereputasi Q2', 'Internasional bereputasi Q3', 'Internasional bereputasi Q4'] },
      { id: 'terbitan', label: 'Volume, nomor, dan tahun', jenis: 'teks' },
      { id: 'tautan', label: 'DOI atau tautan artikel', jenis: 'teks' },
      ...PENULIS,
      { id: 'artikel', label: 'Artikel terbit', jenis: 'berkas', terima: PDF },
      { id: 'bukti', label: 'Bukti peringkat atau indeksasi', jenis: 'berkas', terima: BUKTI, opsional: true },
    ],
  },
  {
    id: 'klaim-hki', kode: 'KHK', untuk: 'dosen', kelompok: 'Klaim publikasi', nama: 'HKI dan paten',
    ringkas: 'Hak cipta, paten, paten sederhana, merek, dan desain industri.',
    siapkan: 'Sertifikat atau surat pencatatan.',
    isian: [
      { id: 'judul', label: 'Judul ciptaan atau invensi', jenis: 'panjang' },
      { id: 'jenis', label: 'Jenis HKI', jenis: 'pilih', pilihan: ['Hak cipta', 'Paten', 'Paten sederhana', 'Merek', 'Desain industri'] },
      { id: 'nomor', label: 'Nomor pencatatan atau pendaftaran', jenis: 'teks' },
      { id: 'tanggal_terbit', label: 'Tanggal terbit', jenis: 'tanggal' },
      { id: 'penulis', label: 'Semua pencipta atau inventor', jenis: 'panjang', bantuan: 'Satu nama per baris.' },
      { id: 'bukti', label: 'Sertifikat', jenis: 'berkas', terima: BUKTI },
    ],
  },
  {
    id: 'klaim-buku', kode: 'KBK', untuk: 'dosen', kelompok: 'Klaim publikasi', nama: 'Penerbitan buku',
    ringkas: 'Buku ajar, buku referensi, monograf, dan bab buku.',
    siapkan: 'Sampul, halaman hak cipta, dan daftar isi dalam satu PDF.',
    isian: [
      { id: 'judul', label: 'Judul buku', jenis: 'panjang' },
      { id: 'jenis', label: 'Jenis buku', jenis: 'pilih', pilihan: ['Buku ajar', 'Buku referensi', 'Monograf', 'Bab buku', 'Lainnya'] },
      { id: 'penerbit', label: 'Penerbit dan tahun', jenis: 'teks' },
      { id: 'nomor', label: 'ISBN', jenis: 'teks' },
      ...PENULIS,
      { id: 'bukti', label: 'Sampul, halaman hak cipta, dan daftar isi', jenis: 'berkas', terima: PDF },
    ],
  },
  {
    id: 'klaim-prosiding', kode: 'KPR', untuk: 'dosen', kelompok: 'Klaim publikasi', nama: 'Prosiding seminar',
    ringkas: 'Makalah yang terbit dalam prosiding nasional atau internasional.',
    siapkan: 'Makalah PDF, tautan prosiding, dan sertifikat pemakalah.',
    isian: [
      { id: 'judul', label: 'Judul makalah', jenis: 'panjang' },
      { id: 'seminar', label: 'Nama seminar dan penyelenggara', jenis: 'teks' },
      { id: 'tingkat', label: 'Tingkat', jenis: 'pilih', pilihan: ['Nasional', 'Internasional', 'Internasional terindeks'] },
      { id: 'tanggal_seminar', label: 'Tanggal seminar', jenis: 'tanggal' },
      { id: 'tautan', label: 'Tautan prosiding', jenis: 'teks' },
      ...PENULIS,
      { id: 'artikel', label: 'Makalah terbit', jenis: 'berkas', terima: PDF },
      { id: 'bukti', label: 'Sertifikat pemakalah', jenis: 'berkas', terima: BUKTI },
    ],
  },
  {
    id: 'klaim-lain', kode: 'KLL', untuk: 'dosen', kelompok: 'Klaim publikasi', nama: 'Luaran lain',
    ringkas: 'Artikel media massa, teknologi tepat guna, karya seni, dan luaran lainnya.',
    siapkan: 'Bukti luaran dalam PDF atau gambar.',
    isian: [
      { id: 'judul', label: 'Judul atau nama luaran', jenis: 'panjang' },
      { id: 'jenis', label: 'Jenis luaran', jenis: 'teks' },
      { id: 'tanggal_terbit', label: 'Tanggal terbit', jenis: 'tanggal' },
      { id: 'tautan', label: 'Tautan', jenis: 'teks', opsional: true },
      { id: 'uraian', label: 'Uraian singkat', jenis: 'panjang' },
      { id: 'bukti', label: 'Bukti luaran', jenis: 'berkas', terima: BUKTI },
    ],
  },
  {
    id: 'daftar-penelitian', kode: 'JCN', untuk: 'jurnal', jurnal: 'penelitian', kelompok: 'Pendaftaran', nama: 'Reviewer dan editor Cendekia',
    ringkas: 'Pendaftaran untuk Cendekia: Jurnal Ilmiah Pendidikan.',
    siapkan: 'Akun SINTA dan Google Scholar. ID Scopus dan ORCID diisi jika ada.',
    isian: [
      PERAN,
      { id: 'kepakaran', label: 'Bidang kepakaran', jenis: 'pilih', pilihan: ['Inovasi pembelajaran', 'Pedagogik dan ilmu pendidikan', 'Pengembangan kurikulum', 'Kebijakan dan manajemen pendidikan', 'Evaluasi pendidikan', 'Teknologi pendidikan', 'Pendidikan matematika', 'Pendidikan bahasa dan sastra Indonesia', 'Pendidikan bahasa Inggris', 'Pendidikan jasmani dan olahraga', 'Pendidikan IPA', 'Pendidikan IPS', 'Pendidikan dasar dan anak usia dini', 'Bidang pendidikan lain'] },
      { id: 'rincian', label: 'Rincian kepakaran', jenis: 'teks', opsional: true, bantuan: 'Misalnya literasi numerasi, asesmen, atau English for Specific Purposes.' },
    ].concat(AKUN_ILMIAH),
  },
  {
    id: 'daftar-pkm', kode: 'JPK', untuk: 'jurnal', jurnal: 'pkm', kelompok: 'Pendaftaran', nama: 'Reviewer dan editor Jurnal PkM',
    ringkas: 'Pendaftaran untuk jurnal pengabdian kepada masyarakat.',
    siapkan: 'Akun SINTA dan Google Scholar. ID Scopus dan ORCID diisi jika ada.',
    isian: [
      PERAN,
      { id: 'kepakaran', label: 'Bidang kepakaran', jenis: 'teks' },
    ].concat(AKUN_ILMIAH),
  },
];

// Survei kepuasan: satu butir untuk tiap unsur pelayanan prima.
const SURVEI = {
  skala: ['Tidak puas', 'Kurang puas', 'Puas', 'Sangat puas'],
  butir: [
    { id: 'sikap', unsur: 'Sikap', tanya: 'Keramahan dan kesopanan petugas' },
    { id: 'kemampuan', unsur: 'Kemampuan', tanya: 'Kemampuan petugas menjelaskan syarat dan menjawab pertanyaan' },
    { id: 'penampilan', unsur: 'Penampilan', tanya: 'Kerapian petugas dan kemudahan memakai website' },
    { id: 'perhatian', unsur: 'Perhatian', tanya: 'Perhatian petugas terhadap kebutuhan Anda' },
    { id: 'tindakan', unsur: 'Tindakan', tanya: 'Kecepatan dan ketepatan pelayanan' },
    { id: 'tanggung_jawab', unsur: 'Tanggung jawab', tanya: 'Penyelesaian permohonan atau kendala sampai tuntas' },
  ],
  responden: ['Mahasiswa', 'Dosen', 'Mitra atau umum'],
};

// ---------- Hibah internal ----------

// Label isian menjadi judul kolom di lembar "Hibah Internal". Isian dengan "samar" boleh dilihat reviewer.
// Bobot aspek penilaian berjumlah 100 untuk tiap skema. Skor 1 sampai 5 diubah menjadi nilai 20 sampai 100.
// Aspek di bawah ini hanya nilai awal. Admin dapat mengubahnya di halaman admin, bagian Hibah internal > Kriteria.
const HIBAH_INTERNAL = {
  skema: [
    { id: 'penelitian', kode: 'HPN', nama: 'Penelitian', aspek: [
      { id: 'masalah', nama: 'Rumusan masalah, tujuan, dan kebaruan', bobot: 25 },
      { id: 'metode', nama: 'Ketepatan metode penelitian', bobot: 25 },
      { id: 'pustaka', nama: 'Kajian pustaka dan kemutakhiran referensi', bobot: 15 },
      { id: 'luaran', nama: 'Luaran dan manfaat', bobot: 20 },
      { id: 'kelayakan', nama: 'Kelayakan jadwal dan anggaran', bobot: 15 }] },
    { id: 'pkm', kode: 'HPM', nama: 'Pengabdian kepada masyarakat', aspek: [
      { id: 'masalah', nama: 'Analisis situasi dan masalah mitra', bobot: 25 },
      { id: 'metode', nama: 'Ketepatan solusi yang ditawarkan', bobot: 25 },
      { id: 'pustaka', nama: 'Metode pelaksanaan dan partisipasi mitra', bobot: 20 },
      { id: 'luaran', nama: 'Luaran dan dampak bagi mitra', bobot: 20 },
      { id: 'kelayakan', nama: 'Kelayakan jadwal dan anggaran', bobot: 10 }] },
  ],
  isian: [
    { id: 'judul', label: 'Judul', jenis: 'teks', samar: true },
    { id: 'bidang', label: 'Bidang ilmu', jenis: 'teks', samar: true },
    { id: 'ringkasan', label: 'Ringkasan', jenis: 'panjang', samar: true, bantuan: 'Paling banyak 300 kata. Jangan menulis nama pengusul, karena ringkasan dibaca reviewer.' },
    { id: 'mitra', label: 'Mitra', jenis: 'teks', samar: true, skema: 'pkm', bantuan: 'Nama kelompok atau lembaga mitra dan lokasinya.' },
    { id: 'anggota', label: 'Anggota dosen', jenis: 'panjang', opsional: true, bantuan: 'Nama dan NIDN atau NUPTK, satu orang per baris.' },
    { id: 'mahasiswa', label: 'Anggota mahasiswa', jenis: 'panjang', opsional: true, bantuan: 'Nama dan NIM, satu orang per baris.' },
    { id: 'lama', label: 'Lama kegiatan (bulan)', jenis: 'angka', samar: true },
    { id: 'anggaran', label: 'Anggaran yang diajukan (Rp)', jenis: 'angka', samar: true, bantuan: 'Angka saja, misalnya 5000000.' },
    { id: 'proposal', label: 'Proposal tanpa identitas', jenis: 'berkas', terima: '.pdf', samar: true, bantuan: 'PDF, paling besar 10 MB. Hapus nama, NIDN, dan logo prodi dari semua halaman, karena berkas ini dibaca reviewer.' },
    { id: 'pengesahan', label: 'Halaman pengesahan', jenis: 'berkas', terima: '.pdf', bantuan: 'PDF, paling besar 10 MB. Berisi identitas pengusul dan tanda tangan. Hanya dilihat P3M.' },
  ],
  skala: ['Sangat kurang', 'Kurang', 'Cukup', 'Baik', 'Sangat baik'],
  rekomendasi: ['Layak didanai', 'Layak dengan perbaikan', 'Tidak layak'],
  tahap: [
    { id: 'proposal', nama: 'Pengajuan proposal' },
    { id: 'kemajuan', nama: 'Laporan kemajuan' },
    { id: 'akhir', nama: 'Laporan akhir' },
  ],
  batasMB: 10,
};
