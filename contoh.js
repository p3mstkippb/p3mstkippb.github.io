// Isi contoh, hanya tampil selama ALAMAT_API di pengaturan.js masih kosong.
const CONTOH = {
  format: {},
  hibahInternal: { nama: 'Hibah Internal P3M (contoh)', periode: '2027', proposal: { buka: true, batas: '2027-02-26' }, kemajuan: { buka: true, batas: '' }, akhir: { buka: false, batas: '' } },
  pengumuman: [
    { Sematkan: true, Tanggal: '2026-12-21', Judul: 'Pengajuan surat permohonan izin penelitian kini lewat website', Kategori: 'Layanan', Isi: 'Mahasiswa cukup mengisi formulir dan mengunggah surat pengantar ketua program studi jika ada, beserta proposal.\n\nSetelah terkirim, simpan nomor pendaftaran untuk memeriksa status permohonan.', Tautan: '' },
    { Sematkan: false, Tanggal: '2026-12-18', Judul: 'Pengumpulan berkas skripsi semester ganjil', Kategori: 'Skripsi', Isi: 'Berkas yang dikumpulkan adalah skripsi PDF, artikel IMRAD, dan lembar pengesahan.', Tautan: '' },
    { Sematkan: false, Tanggal: '2026-12-15', Judul: 'Pendataan luaran publikasi dosen', Kategori: 'Publikasi', Isi: 'Dosen dapat mengajukan klaim artikel jurnal, HKI, buku, dan prosiding melalui halaman layanan dosen.', Tautan: '' },
    { Sematkan: false, Tanggal: '2026-12-10', Judul: 'Lokakarya penulisan proposal pengabdian', Kategori: 'Kegiatan', Isi: 'Lokakarya terbuka untuk dosen dan mahasiswa. Jadwal dan ruang akan diumumkan kemudian.', Tautan: '' },
  ],
  jurnal: { penelitian: { Reviewer: true, Editor: true, batas: '2027-01-31' }, pkm: { Reviewer: false, Editor: false, batas: '' } },
  survei: {
    jumlah: 24, rata: { sikap: 3.71, kemampuan: 3.5, penampilan: 3.42, perhatian: 3.58, tindakan: 3.21, tanggung_jawab: 3.46 },
    saran: [{ waktu: '2026-12-22 10:15', responden: 'Mahasiswa', isi: 'Contoh saran dari pemohon.' }],
  },
  permohonan: [
    { nomor: 'HCP-2612-JK5MN', layanan: 'Hak cipta', untuk: 'ki', ki: ['Pemegang hak', 'Penanggung biaya', 'Nomor permohonan DJKI', 'Tanggal permohonan DJKI'].map(label => ({ label, nilai: '' })), bersurat: false, waktu: '2026-12-23 10:20', status: 'Masuk', catatan: '', nomorSurat: '', isian: [
      { label: 'Nama lengkap', nilai: 'Dosen Contoh, M.Pd.' }, { label: 'Anda sebagai', nilai: 'Dosen' }, { label: 'NIM, NIDN, atau NUPTK', nilai: '0000000003' }, { label: 'Judul ciptaan', nilai: 'Judul modul contoh' }, { label: 'Jenis ciptaan', nilai: 'Buku atau modul' },
      { label: 'Usulan pemegang hak', nilai: 'STKIP Paris Barantai' }, { label: 'Contoh ciptaan', nilai: 'Berkas contoh' }, { label: 'Surat pernyataan kepemilikan', nilai: 'Berkas contoh' }, { label: 'Surat pengalihan hak', nilai: 'Berkas contoh' }] },
    { nomor: 'PZN-2612-AB3CD', layanan: 'Surat permohonan izin penelitian', untuk: 'mahasiswa', bersurat: true, waktu: '2026-12-22 09:10', status: 'Masuk', catatan: '', nomorSurat: '', isian: [
      { label: 'Nama lengkap', nilai: 'Mahasiswa Contoh' }, { label: 'NIM', nilai: '0000000001' }, { label: 'Program studi', nilai: 'Pendidikan Matematika' }, { label: 'Keperluan penelitian', nilai: 'Tugas akhir (skripsi)' },
      { label: 'Judul penelitian', nilai: 'Judul penelitian contoh' }, { label: 'Tempat penelitian', nilai: 'Sekolah Contoh' }, { label: 'Surat pengantar ketua program studi', nilai: 'Berkas contoh' }, { label: 'Proposal penelitian', nilai: 'Berkas contoh' }] },
    { nomor: 'KAR-2612-EF4GH', layanan: 'Artikel jurnal', untuk: 'dosen', klaim: ['Insentif (Rp)', 'Cara pembayaran', 'Nama bank', 'Nomor rekening', 'Nama pemilik rekening', 'Disetujui oleh'].map(label => ({ label, nilai: '' })), bersurat: false, waktu: '2026-12-21 14:45', status: 'Masuk', catatan: '', nomorSurat: '', isian: [
      { label: 'Nama lengkap dan gelar', nilai: 'Dosen Contoh, M.Pd.' }, { label: 'NIDN atau NUPTK', nilai: '0000000002' }, { label: 'Judul artikel', nilai: 'Judul artikel contoh' }, { label: 'Peringkat jurnal', nilai: 'Sinta 3' }, { label: 'Artikel terbit', nilai: 'Berkas contoh' }] },
  ],
  hibah: [
    { Jenis: 'Internal', Tanggal: '2026-12-22', Judul: 'Penjaringan proposal hibah internal', Penyelenggara: 'P3M (contoh)', Untuk: 'Dosen', 'Batas waktu': '2027-02-26', Isi: 'Ringkasan syarat dan jadwal hibah internal ditulis di sini.', Tautan: '' },
    { Jenis: 'Eksternal', Tanggal: '2026-12-20', Judul: 'Sosialisasi hibah penelitian dan pengabdian', Penyelenggara: 'Kementerian (contoh)', Untuk: 'Dosen', 'Batas waktu': '2027-01-29', Isi: 'Ringkasan syarat, skema, dan jadwal dari kementerian ditulis di sini.', Tautan: '', Sumber: 'https://bima.kemdiktisaintek.go.id/', 'Judul sumber': 'Login BIMA' },
    { Jenis: 'Eksternal', Tanggal: '2026-12-05', Judul: 'Program kreativitas dan riset mahasiswa', Penyelenggara: 'Kementerian (contoh)', Untuk: 'Mahasiswa', 'Batas waktu': '2027-02-15', Isi: 'Ringkasan ketentuan program ditulis di sini.', Tautan: '' },
    { Jenis: 'Eksternal', Tanggal: '2026-10-12', Judul: 'Bantuan publikasi ilmiah', Penyelenggara: 'Kementerian (contoh)', Untuk: 'Dosen', 'Batas waktu': '2026-11-30', Isi: 'Contoh info yang batas waktunya sudah lewat.', Tautan: '' },
  ],
};

// Hibah internal versi contoh. Aturannya lebih longgar daripada server, dan perubahannya hilang saat halaman dimuat ulang.
const CONTOH_HIBAH = {
  tahapan: { nama: 'Hibah Internal P3M (contoh)', periode: '2027', proposal: { buka: true, batas: '2027-02-26' }, kemajuan: { buka: true, batas: '' }, akhir: { buka: false, batas: '' } },
  akun: [['0000000001', 'Dosen Contoh, M.Pd.', 'Pendidikan Jasmani', true], ['0000000002', 'Reviewer Satu, M.Pd.', 'Pendidikan Matematika', true], ['0000000003', 'Reviewer Dua, M.Si.', 'Pendidikan Bahasa Inggris', true], ['0000000004', 'Dosen Lain, M.Pd.', 'Pendidikan Matematika', false]]
    .map(([id, nama, prodi, reviewer]) => ({ id, nama, prodi, email: 'nama@contoh.id', reviewer, aktif: true })),
  usulan: [
    contohUsulan('HPN-2612-AB3CD', '0000000001', 'penelitian', 'Contoh judul penelitian yang didanai', { status: 'Didanai', dana: '4500000', nilai: '84', reviewer: ['0000000002', '0000000003'] }),
    contohUsulan('HPM-2612-EF4GH', '0000000004', 'pkm', 'Contoh judul pengabdian yang sedang direview', { status: 'Direview', reviewer: ['0000000001', '0000000002'] }),
    contohUsulan('HPN-2612-JK5MN', '0000000004', 'penelitian', 'Contoh judul penelitian yang baru masuk', { status: 'Diajukan' }),
  ],
};
['0000000002', '0000000003'].forEach(id => { CONTOH_HIBAH.usulan[0].penilaian[id] = { skor: { masalah: 4, metode: 4, pustaka: 4, luaran: 5, kelayakan: 4 }, nilai: '84', rekomendasi: 'Layak didanai', komentar: 'Contoh komentar: metodenya jelas, jadwalnya perlu dirinci.', catatan: '' }; });

function contohUsulan(nomor, id, skema, judul, lain) {
  const laporan = () => ({ status: '', ringkasan: '', luaran: '', berkas: '', catatan: '' });
  return { nomor, id, skema, hibah: 'Hibah Internal P3M (contoh)', periode: '2027', waktu: '2026-12-22 09:00', status: 'Draf', catatan: '', dana: '', nilai: '', reviewer: [], penilaian: {}, berkas: ['proposal', 'pengesahan'], kemajuan: laporan(), akhir: laporan(),
    isian: { judul, bidang: 'Pendidikan', ringkasan: 'Contoh ringkasan usulan.', mitra: skema === 'pkm' ? 'Contoh kelompok mitra, Kotabaru' : '', anggota: '', mahasiswa: '', lama: '6', anggaran: '5000000' }, ...lain };
}

async function contohHibah(d) {
  const C = CONTOH_HIBAH, saya = C.akun[0], u = C.usulan.find(x => x.nomor === d.nomor), akun = id => C.akun.find(a => a.id === id);
  const beranda = () => ({ akun: saya, tahapan: C.tahapan,
    usulan: C.usulan.filter(x => x.id === saya.id).map(x => ({ ...x, komentar: ['Didanai', 'Tidak didanai', 'Selesai'].includes(x.status) ? Object.values(x.penilaian).map(p => p.komentar) : [] })),
    tugas: C.usulan.filter(x => x.status === 'Direview' && x.reviewer.includes(saya.id)).map(x => ({ nomor: x.nomor, skema: x.skema, isian: isianSkema(x.skema).filter(y => y.samar && y.jenis !== 'berkas').map(y => ({ label: y.label, nilai: x.isian[y.id] })), penilaian: x.penilaian[saya.id] || null })) });
  const kelola = () => ({ tahapan: C.tahapan, akun: C.akun, usulan: C.usulan.filter(x => x.status !== 'Draf').map(x => ({ ...x, skema: skemaHibah(x.skema).nama, nama: akun(x.id).nama, judul: x.isian.judul, penilaian: Object.keys(x.penilaian).length, kemajuan: x.kemajuan.status, akhir: x.akhir.status })) });
  const rincian = () => ({ rincian: { ...u, nama: akun(u.id).nama, prodi: akun(u.id).prodi, email: akun(u.id).email, isian: isianSkema(u.skema).map(x => ({ label: x.label, nilai: x.jenis === 'berkas' ? 'Contoh, tidak ada berkas' : u.isian[x.id], berkas: x.jenis === 'berkas', rupiah: x.id === 'anggaran' })),
    reviewer: u.reviewer.map(id => ({ id, nama: akun(id).nama, penilaian: u.penilaian[id] ? { ...u.penilaian[id], skor: aspekHibah(u.skema).map(a => ({ ...a, skor: u.penilaian[id].skor[a.id] })) } : null })), calon: C.akun.filter(a => a.reviewer && a.aktif && a.id !== u.id) } });

  if (d.aksi === 'hibah-masuk') return { token: 'contoh', akun: saya };
  if (d.aksi === 'hibah-simpan') {
    if (u) { u.isian = d.isian; return { nomor: u.nomor }; }
    C.usulan.push(contohUsulan(`${skemaHibah(d.skema).kode}-2612-BARU${C.usulan.length}`, saya.id, d.skema, '', { isian: d.isian }));
    return { nomor: C.usulan.at(-1).nomor };
  }
  if (d.aksi === 'hibah-kirim') Object.assign(u, { status: 'Diajukan', catatan: '' });
  if (d.aksi === 'hibah-laporan') u[d.tahap] = { status: 'Masuk', ringkasan: d.ringkasan, luaran: d.luaran, berkas: 'Contoh, tidak ada berkas', catatan: '' };
  if (d.aksi === 'hibah-nilai') {
    u.penilaian[saya.id] = { skor: d.skor, nilai: String(nilaiAkhir(u.skema, d.skor)), rekomendasi: d.rekomendasi, komentar: d.komentar, catatan: d.catatan };
    // Reviewer kedua ikut diisi supaya langkah admin berikutnya bisa dicoba.
    u.reviewer.filter(id => !u.penilaian[id]).forEach(id => { u.penilaian[id] = { ...u.penilaian[saya.id], komentar: 'Contoh komentar reviewer lain.' }; });
    u.nilai = u.penilaian[saya.id].nilai;
  }
  if (['hibah-unduh', 'hibah-berkas', 'hibah-keluar'].includes(d.aksi)) return {};
  if (/^hibah-/.test(d.aksi)) return beranda();

  if (d.aksi === 'admin-hibah-tahapan') C.tahapan = { ...C.tahapan, ...d.tahapan };
  if (d.aksi === 'admin-hibah-aspek') C.tahapan.aspek = Object.fromEntries(Object.entries(d.aspek).map(([k, v]) => [k, v.map((a, i) => ({ id: 'a' + (i + 1), nama: a.nama, bobot: Number(a.bobot) }))]));
  if (d.aksi === 'admin-hibah-akun') { const a = akun(d.akun.id); if (a) Object.assign(a, d.akun); else C.akun.push(d.akun); return { ...kelola(), sandi: d.baru && 'contoh-sandi' }; }
  if (d.aksi === 'admin-hibah-sandi') return { ...kelola(), sandi: 'contoh-sandi' };
  if (d.aksi === 'admin-hibah-proses') {
    if (d.tindakan === 'perbaikan') Object.assign(u, { status: 'Perlu perbaikan', catatan: d.catatan });
    if (d.tindakan === 'tugaskan') Object.assign(u, { status: 'Direview', reviewer: [d.reviewer1, d.reviewer2] });
    if (d.tindakan === 'putuskan') Object.assign(u, { status: d.didanai ? 'Didanai' : 'Tidak didanai', dana: d.didanai ? d.dana.replace(/\D/g, '') : '', catatan: d.catatan });
    if (d.tindakan === 'laporan') { Object.assign(u[d.tahap], { status: d.diterima ? 'Diterima' : 'Perlu perbaikan', catatan: d.catatan }); if (d.diterima && d.tahap === 'akhir') u.status = 'Selesai'; }
  }
  return u ? rincian() : kelola();
}
