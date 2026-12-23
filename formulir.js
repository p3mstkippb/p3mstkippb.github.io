// Daftar layanan P3M. Isi berkas ini harus SAMA dengan Formulir.gs di Google Apps Script:
// website memakainya untuk menampilkan formulir, Apps Script memakainya untuk memeriksa kiriman.
// Jenis isian: teks, email, hp, tanggal, persen, pilih, panjang, berkas.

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

const KEGIATAN = [
  { id: 'judul', label: 'Judul kegiatan', jenis: 'panjang' },
  { id: 'lokasi', label: 'Lokasi atau mitra', jenis: 'teks' },
  { id: 'mulai', label: 'Tanggal mulai', jenis: 'tanggal' },
  { id: 'selesai', label: 'Tanggal selesai', jenis: 'tanggal' },
  { id: 'anggota', label: 'Anggota tim', jenis: 'panjang', opsional: true, bantuan: 'Satu nama per baris, beserta NIM atau NIDN.' },
];

const KEPERLUAN_PENELITIAN = { id: 'keperluan', label: 'Keperluan penelitian', jenis: 'pilih', pilihan: ['Tugas akhir/skripsi', 'Proyek mata kuliah', 'Mini riset', 'Joint research', 'Hibah kompetitif nasional'] };
const KEPERLUAN_KEGIATAN = { id: 'keperluan', label: 'Keperluan kegiatan', jenis: 'pilih', pilihan: ['Proyek mata kuliah', 'Volunteer', 'Hibah kompetitif'] };

const PENULIS = [
  { id: 'peran', label: 'Peran Anda', jenis: 'pilih', pilihan: ['Penulis pertama', 'Penulis korespondensi', 'Penulis pertama dan korespondensi', 'Penulis anggota'] },
  { id: 'penulis', label: 'Semua penulis', jenis: 'panjang', bantuan: 'Tulis sesuai urutan pada publikasi, satu nama per baris.' },
];

const FORMULIR = [
  {
    id: 'izin-penelitian', kode: 'IZN', untuk: 'mahasiswa', kelompok: 'Surat izin', nama: 'Surat izin penelitian',
    ringkas: 'Untuk skripsi, proyek mata kuliah, mini riset, joint research, dan hibah kompetitif nasional.',
    siapkan: 'Proposal penelitian dalam PDF. Surat pengantar ketua program studi dilampirkan jika ada.',
    surat: 'Surat Izin Penelitian',
    isian: [
      KEPERLUAN_PENELITIAN,
      { id: 'judul', label: 'Judul penelitian', jenis: 'panjang' },
      { id: 'lokasi', label: 'Tempat penelitian', jenis: 'teks', bantuan: 'Nama sekolah atau lembaga.' },
      { id: 'tujuan', label: 'Surat ditujukan kepada', jenis: 'teks', bantuan: 'Jabatan penerima surat, misalnya Kepala SMP Negeri 1 Kotabaru.' },
      { id: 'mulai', label: 'Tanggal mulai', jenis: 'tanggal' },
      { id: 'selesai', label: 'Tanggal selesai', jenis: 'tanggal' },
      { id: 'pembimbing', label: 'Dosen pembimbing atau pengampu', jenis: 'panjang' },
      { id: 'anggota', label: 'Anggota tim', jenis: 'panjang', opsional: true, bantuan: 'Satu nama per baris, beserta NIM.' },
      { id: 'pengantar', label: 'Surat pengantar ketua program studi', jenis: 'berkas', terima: PDF, opsional: true },
      { id: 'proposal', label: 'Proposal penelitian', jenis: 'berkas', terima: PDF },
    ],
  },
  {
    id: 'izin-pkm', kode: 'IPM', untuk: 'mahasiswa', kelompok: 'Surat izin', nama: 'Surat izin PkM',
    ringkas: 'Untuk meminta persetujuan mitra sebelum pengabdian kepada masyarakat dilaksanakan.',
    siapkan: 'Proposal kegiatan dalam PDF. Surat pengantar ketua program studi dilampirkan jika ada.',
    surat: 'Surat Izin PkM',
    isian: [
      KEPERLUAN_KEGIATAN,
      { id: 'judul', label: 'Judul kegiatan', jenis: 'panjang' },
      { id: 'lokasi', label: 'Lokasi atau mitra', jenis: 'teks', bantuan: 'Nama sekolah, desa, atau lembaga mitra.' },
      { id: 'tujuan', label: 'Surat ditujukan kepada', jenis: 'teks', bantuan: 'Jabatan penerima surat, misalnya Kepala Desa.' },
      { id: 'mulai', label: 'Tanggal mulai', jenis: 'tanggal' },
      { id: 'selesai', label: 'Tanggal selesai', jenis: 'tanggal' },
      { id: 'pembimbing', label: 'Dosen pendamping', jenis: 'teks' },
      { id: 'anggota', label: 'Anggota tim', jenis: 'panjang', opsional: true, bantuan: 'Satu nama per baris, beserta NIM.' },
      { id: 'pengantar', label: 'Surat pengantar ketua program studi', jenis: 'berkas', terima: PDF, opsional: true },
      { id: 'proposal', label: 'Proposal kegiatan', jenis: 'berkas', terima: PDF },
    ],
  },
  {
    id: 'tugas-penelitian-mahasiswa', kode: 'TPN', untuk: 'mahasiswa', kelompok: 'Surat tugas', nama: 'Surat tugas penelitian',
    ringkas: 'Untuk skripsi, proyek mata kuliah, mini riset, joint research, dan hibah kompetitif nasional.',
    siapkan: 'Proposal penelitian, jika ada.',
    surat: 'Surat Tugas Penelitian',
    isian: [KEPERLUAN_PENELITIAN, ...KEGIATAN,
      { id: 'pembimbing', label: 'Dosen pembimbing atau pengampu', jenis: 'panjang' },
      { id: 'proposal', label: 'Proposal penelitian', jenis: 'berkas', terima: PDF, opsional: true }],
  },
  {
    id: 'tugas-pkm-mahasiswa', kode: 'TPM', untuk: 'mahasiswa', kelompok: 'Surat tugas', nama: 'Surat tugas PkM',
    ringkas: 'Untuk proyek mata kuliah, volunteer, dan hibah kompetitif.',
    siapkan: 'Proposal atau undangan kegiatan, jika ada.',
    surat: 'Surat Tugas PkM',
    isian: [KEPERLUAN_KEGIATAN, ...KEGIATAN,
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
    siapkan: 'Skripsi PDF dan Word, artikel IMRAD, dan lembar pengesahan. Deklarasi Penggunaan AI dilampirkan jika ada.',
    surat: 'Bukti Pengumpulan Berkas Skripsi',
    isian: [
      { id: 'judul', label: 'Judul skripsi', jenis: 'panjang' },
      { id: 'pembimbing', label: 'Pembimbing I dan II', jenis: 'panjang' },
      { id: 'tanggal_ujian', label: 'Tanggal ujian skripsi', jenis: 'tanggal' },
      { id: 'skripsi_pdf', label: 'Skripsi lengkap (PDF)', jenis: 'berkas', terima: PDF },
      { id: 'skripsi_word', label: 'Skripsi lengkap (Word)', jenis: 'berkas', terima: '.doc,.docx' },
      { id: 'pengesahan', label: 'Lembar pengesahan bertanda tangan', jenis: 'berkas', terima: BUKTI },
      { id: 'artikel', label: 'Artikel IMRAD', jenis: 'berkas', terima: NASKAH },
      { id: 'deklarasi_ai', label: 'Deklarasi Penggunaan AI', jenis: 'berkas', terima: BUKTI, opsional: true },
    ],
  },
  {
    id: 'tugas-penelitian-dosen', kode: 'TPD', untuk: 'dosen', kelompok: 'Surat tugas', nama: 'Surat tugas penelitian',
    ringkas: 'Untuk penelitian mandiri, kolaborasi, atau yang didanai hibah.',
    siapkan: 'Proposal penelitian, jika ada.',
    surat: 'Surat Tugas Penelitian',
    isian: [...KEGIATAN,
      { id: 'dana', label: 'Sumber dana', jenis: 'pilih', pilihan: ['Mandiri', 'Internal kampus', 'Hibah kementerian', 'Mitra atau lembaga lain'] },
      { id: 'proposal', label: 'Proposal penelitian', jenis: 'berkas', terima: PDF, opsional: true }],
  },
  {
    id: 'tugas-pkm-dosen', kode: 'TKD', untuk: 'dosen', kelompok: 'Surat tugas', nama: 'Surat tugas PkM',
    ringkas: 'Untuk kegiatan pengabdian kepada masyarakat.',
    siapkan: 'Proposal atau undangan mitra, jika ada.',
    surat: 'Surat Tugas PkM',
    isian: [...KEGIATAN,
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
