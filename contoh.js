// Isi contoh, hanya tampil selama ALAMAT_API di pengaturan.js masih kosong.
const CONTOH = {
  pengumuman: [
    { Sematkan: true, Tanggal: '2026-12-21', Judul: 'Pengajuan surat izin penelitian kini lewat website', Kategori: 'Layanan', Isi: 'Mahasiswa cukup mengisi formulir dan mengunggah surat pengantar ketua program studi jika ada, beserta proposal.\n\nSetelah terkirim, simpan nomor pendaftaran untuk memeriksa status permohonan.', Tautan: '' },
    { Sematkan: false, Tanggal: '2026-12-18', Judul: 'Pengumpulan berkas skripsi semester ganjil', Kategori: 'Skripsi', Isi: 'Berkas yang dikumpulkan adalah skripsi PDF dan Word, artikel IMRAD, dan lembar pengesahan.', Tautan: '' },
    { Sematkan: false, Tanggal: '2026-12-15', Judul: 'Pendataan luaran publikasi dosen', Kategori: 'Publikasi', Isi: 'Dosen dapat mengajukan klaim artikel jurnal, HKI, buku, dan prosiding melalui halaman layanan dosen.', Tautan: '' },
    { Sematkan: false, Tanggal: '2026-12-10', Judul: 'Lokakarya penulisan proposal pengabdian', Kategori: 'Kegiatan', Isi: 'Lokakarya terbuka untuk dosen dan mahasiswa. Jadwal dan ruang akan diumumkan kemudian.', Tautan: '' },
  ],
  jurnal: { penelitian: { Reviewer: true, Editor: true, batas: '2027-01-31' }, pkm: { Reviewer: false, Editor: false, batas: '' } },
  survei: {
    jumlah: 24, rata: { sikap: 3.71, kemampuan: 3.5, penampilan: 3.42, perhatian: 3.58, tindakan: 3.21, tanggung_jawab: 3.46 },
    saran: [{ waktu: '2026-12-22 10:15', responden: 'Mahasiswa', isi: 'Contoh saran dari pemohon.' }],
  },
  permohonan: [
    { nomor: 'IZN-2612-AB3CD', layanan: 'Surat izin penelitian', untuk: 'mahasiswa', bersurat: true, waktu: '2026-12-22 09:10', status: 'Masuk', catatan: '', nomorSurat: '', isian: [
      { label: 'Nama lengkap', nilai: 'Mahasiswa Contoh' }, { label: 'NIM', nilai: '0000000001' }, { label: 'Program studi', nilai: 'Pendidikan Matematika' }, { label: 'Keperluan penelitian', nilai: 'Tugas akhir/skripsi' },
      { label: 'Judul penelitian', nilai: 'Judul penelitian contoh' }, { label: 'Tempat penelitian', nilai: 'Sekolah Contoh' }, { label: 'Surat pengantar ketua program studi', nilai: 'Berkas contoh' }, { label: 'Proposal penelitian', nilai: 'Berkas contoh' }] },
    { nomor: 'KAR-2612-EF4GH', layanan: 'Artikel jurnal', untuk: 'dosen', klaim: ['Insentif (Rp)', 'Cara pembayaran', 'Nama bank', 'Nomor rekening', 'Nama pemilik rekening', 'Disetujui oleh'].map(label => ({ label, nilai: '' })), bersurat: false, waktu: '2026-12-21 14:45', status: 'Masuk', catatan: '', nomorSurat: '', isian: [
      { label: 'Nama lengkap dan gelar', nilai: 'Dosen Contoh, M.Pd.' }, { label: 'NIDN atau NUPTK', nilai: '0000000002' }, { label: 'Judul artikel', nilai: 'Judul artikel contoh' }, { label: 'Peringkat jurnal', nilai: 'Sinta 3' }, { label: 'Artikel terbit', nilai: 'Berkas contoh' }] },
  ],
  hibah: [
    { Jenis: 'Internal', Tanggal: '2026-12-22', Judul: 'Penjaringan proposal hibah internal', Penyelenggara: 'P3M (contoh)', Untuk: 'Dosen', 'Batas waktu': '2027-02-26', Isi: 'Ringkasan syarat dan jadwal hibah internal ditulis di sini.', Tautan: '' },
    { Jenis: 'Eksternal', Tanggal: '2026-12-20', Judul: 'Sosialisasi hibah penelitian dan pengabdian', Penyelenggara: 'Kementerian (contoh)', Untuk: 'Dosen', 'Batas waktu': '2027-01-29', Isi: 'Ringkasan syarat, skema, dan jadwal dari kementerian ditulis di sini.', Tautan: '' },
    { Jenis: 'Eksternal', Tanggal: '2026-12-05', Judul: 'Program kreativitas dan riset mahasiswa', Penyelenggara: 'Kementerian (contoh)', Untuk: 'Mahasiswa', 'Batas waktu': '2027-02-15', Isi: 'Ringkasan ketentuan program ditulis di sini.', Tautan: '' },
    { Jenis: 'Eksternal', Tanggal: '2026-10-12', Judul: 'Bantuan publikasi ilmiah', Penyelenggara: 'Kementerian (contoh)', Untuk: 'Dosen', 'Batas waktu': '2026-11-30', Isi: 'Contoh info yang batas waktunya sudah lewat.', Tautan: '' },
  ],
};
