// Halaman admin: memeriksa permohonan, serta menambah, mengubah, menyembunyikan, dan menghapus pengumuman serta info hibah.

const BAGIAN_ADMIN = {
  pengumuman: { lembar: 'Pengumuman', nama: 'Pengumuman', baru: 'Tambah pengumuman' },
  hibah: { lembar: 'Hibah Kementerian', nama: 'Info hibah', baru: 'Tambah info hibah' },
};
const LAMPIRAN = '.pdf,.doc,.docx,.jpg,.jpeg,.png';
const KATEGORI = ['Panduan', 'SOP', 'Layanan', 'Skripsi', 'Publikasi', 'Kegiatan'];
const admin = { token: null, data: null, bagian: 'permohonan', draf: null };
try { admin.token = sessionStorage.getItem('p3m-admin'); } catch {}

function simpanToken(token) {
  admin.token = token;
  try { token ? sessionStorage.setItem('p3m-admin', token) : sessionStorage.removeItem('p3m-admin'); } catch {}
}

const kirimAdmin = data => CONTOH_AKTIF ? contohAdmin(data) : kirim({ ...data, token: admin.token });

// Pengganti server selama website masih contoh. Perubahan hilang saat halaman dimuat ulang.
async function contohAdmin(d) {
  if (d.aksi === 'admin-masuk') return { token: 'contoh' };
  if (d.aksi === 'admin-survei') return CONTOH.survei;
  if (/permohonan|buka|proses/.test(d.aksi)) return contohPermohonan(d);
  const kunci = Object.keys(BAGIAN_ADMIN).find(k => BAGIAN_ADMIN[k].lembar === d.lembar);
  if (d.aksi === 'admin-simpan') d.baris ? CONTOH[kunci][d.baris - 1] = d.isi : CONTOH[kunci].push(d.isi);
  if (d.aksi === 'admin-hapus') CONTOH[kunci].splice(d.baris - 1, 1);
  const semua = k => CONTOH[k].map((x, i) => ({ Tampil: true, ...x, baris: i + 1 }));
  return { pengumuman: semua('pengumuman'), hibah: semua('hibah') };
}

function contohPermohonan(d) {
  const daftar = CONTOH.permohonan;
  if (d.aksi === 'admin-permohonan') return { permohonan: daftar.map(x => ({ ...x, nama: x.isian[0].nilai })) };
  const p = daftar.find(x => x.nomor === d.nomor);
  if (d.aksi === 'admin-buka') return { rincian: { ...p } };
  if (d.tindakan === 'terima') Object.assign(p, { status: 'Diproses', catatan: '', nomorSurat: p.bersurat ? d.nomorSurat + '.04/STKIP-PB/XII/2026' : '' });
  else Object.assign(p, { status: { perbaikan: 'Perlu perbaikan', tolak: 'Ditolak', selesai: 'Selesai' }[d.tindakan], catatan: d.catatan });
  return { rincian: { ...p } };
}

function halamanAdmin() {
  const wadah = h('section', { class: 'pita sempit' });
  if (!admin.token) tampilMasuk(wadah);
  else lanjutAdmin(wadah);
  return [wadah];
}

function ganti(wadah, ...anak) {
  wadah.replaceChildren(...anak.flat(Infinity).filter(Boolean));
  const judul = wadah.querySelector('h1');
  if (judul && wadah.isConnected) { scrollTo(0, 0); judul.focus({ preventScroll: true }); }
}

const kotakGalat = g => h('div', { class: 'kotak galat', role: 'alert' }, h('p', {}, pesanGalat(g)));

function tampilMasuk(wadah, pesan) {
  const sandi = h('input', { id: 'sandi', type: 'password', autocomplete: 'current-password', required: !CONTOH_AKTIF });
  const tombol = h('button', {}, 'Masuk');
  const kabar = h('div', {}, pesan && kotakGalat({ pesan }));
  ganti(wadah, kepala('Masuk admin', CONTOH_AKTIF ? 'Ini contoh. Tekan Masuk tanpa kata sandi untuk mencobanya.' : 'Halaman ini untuk pengelola P3M.'),
    h('form', { onsubmit: async e => {
      e.preventDefault();
      tombol.disabled = true; kabar.replaceChildren(h('p', { role: 'status', style: 'margin-top:16px' }, 'Memeriksa…'));
      try {
        simpanToken((await kirimAdmin({ aksi: 'admin-masuk', sandi: sandi.value })).token);
        await lanjutAdmin(wadah);
      } catch (g) { kabar.replaceChildren(kotakGalat(g)); tombol.disabled = false; }
    } }, h('div', { class: 'isian' }, h('label', { for: 'sandi' }, 'Kata sandi'), sandi), tombol), kabar);
}

function sesiHabis(wadah, g) {
  if (g.kode !== 'sesi') return false;
  simpanToken(null);
  tampilMasuk(wadah, g.pesan);
  return true;
}

// Setelah masuk, kembali ke isian yang belum tersimpan atau ke bagian terakhir.
function lanjutAdmin(wadah) {
  if (admin.draf) return tampilIsian(wadah, admin.draf);
  return admin.bagian === 'permohonan' ? muatPermohonan(wadah) : admin.bagian === 'survei' ? muatSurvei(wadah) : muatAdmin(wadah);
}

const gagalMuat = (wadah, g, ulang) => ganti(wadah, kepala('Halaman admin'), kotakGalat(g),
  h('button', { type: 'button', style: 'margin-top:16px', onclick: ulang }, 'Coba lagi'));

function tabAdmin(wadah) {
  const nama = { permohonan: 'Permohonan', ...Object.fromEntries(Object.entries(BAGIAN_ADMIN).map(([k, v]) => [k, v.nama])), survei: 'Survei' };
  return h('div', { class: 'tab' }, Object.entries(nama).map(([k, v]) => h('button', { type: 'button', class: k === admin.bagian ? '' : 'kedua', 'aria-pressed': String(k === admin.bagian),
    onclick: () => { admin.bagian = k; BAGIAN_ADMIN[k] && admin.data ? tampilDaftar(wadah) : lanjutAdmin(wadah); } }, v)));
}

const tombolKeluar = wadah => h('div', { class: 'jajar', style: 'margin-top:32px' }, h('button', { type: 'button', class: 'kedua', onclick: async () => {
  try { await kirimAdmin({ aksi: 'admin-keluar' }); } catch (g) { console.error(g); }
  simpanToken(null); admin.draf = admin.data = null; tampilMasuk(wadah);
} }, 'Keluar'));

async function muatAdmin(wadah) {
  wadah.replaceChildren(h('p', { role: 'status' }, 'Memuat data…'));
  try {
    admin.data = await kirimAdmin({ aksi: 'admin-daftar' });
    tampilDaftar(wadah);
  } catch (g) {
    if (!sesiHabis(wadah, g)) gagalMuat(wadah, g, () => muatAdmin(wadah));
  }
}

function tampilDaftar(wadah, pesan) {
  const b = BAGIAN_ADMIN[admin.bagian];
  const daftar = [...admin.data[admin.bagian]].sort((x, y) => y.Tanggal.localeCompare(x.Tanggal));
  const buka = x => tampilIsian(wadah, { bagian: admin.bagian, baris: x?.baris, judulLama: x?.Judul, isi: x ? { ...x, Jenis: x.Jenis || 'Eksternal' } : { Tampil: true } });
  ganti(wadah, kepala('Halaman admin'),
    pesan && h('div', { class: 'kotak', role: 'status' }, h('p', {}, pesan)),
    tabAdmin(wadah),
    h('div', { class: 'jajar', style: 'margin-bottom:24px' }, h('button', { type: 'button', onclick: () => buka() }, b.baru)),
    daftar.length ? h('ul', { class: 'daftar kelola' }, daftar.map(x => h('li', {},
      h('div', {}, h('h3', {}, x.Judul), h('small', {}, [x.Tanggal && tanggal(x.Tanggal), admin.bagian === 'hibah' && (x.Jenis || 'Eksternal'), x.Tampil ? 'Tampil' : 'Disembunyikan', x.Sematkan && 'Disematkan'].filter(Boolean).join(', '))),
      h('button', { type: 'button', class: 'kedua', 'aria-label': 'Ubah ' + x.Judul, onclick: () => buka(x) }, 'Ubah')))) : h('p', {}, 'Belum ada isi.'),
    tombolKeluar(wadah));
}

function tampilIsian(wadah, draf) {
  const b = BAGIAN_ADMIN[draf.bagian], isi = draf.isi, hibah = draf.bagian === 'hibah';
  const kontrol = {};
  const kini = new Date(), hariIni = [kini.getFullYear(), kini.getMonth() + 1, kini.getDate()].map(n => String(n).padStart(2, '0')).join('-');
  const baris = (kunci, label, el, bantuan) => {
    const id = 'a-' + kunci.toLowerCase().replace(' ', '-');
    el.id = id; kontrol[kunci] = el;
    if (el.type === 'checkbox') { el.checked = isi[kunci] === true; return h('div', { class: 'isian' }, h('label', { class: 'centang' }, el, label)); }
    if (el.type !== 'file') el.value = isi[kunci] || '';
    return h('div', { class: 'isian' }, h('label', { for: id }, label), bantuan && h('p', { class: 'bantuan' }, bantuan), el);
  };
  const isian = [
    baris('Judul', 'Judul', h('input', { required: true, maxlength: 300 })),
    baris('Tanggal', 'Tanggal', h('input', { type: 'date', required: true })),
    hibah ? [
      baris('Jenis', 'Jenis hibah', h('select', { required: true }, ['', 'Internal', 'Eksternal'].map(x => h('option', { value: x }, x || 'Pilih')))),
      baris('Penyelenggara', 'Penyelenggara', h('input', { maxlength: 300 })),
      baris('Untuk', 'Untuk', h('select', {}, ['', 'Dosen', 'Mahasiswa', 'Dosen dan mahasiswa'].map(x => h('option', { value: x }, x || 'Pilih')))),
      baris('Batas waktu', 'Batas waktu', h('input', { type: 'date' }), 'Boleh kosong.'),
    ] : [
      baris('Kategori', 'Kategori', h('input', { list: 'pilihan-kategori', maxlength: 60 }), 'Pilih atau tulis sendiri, misalnya Panduan atau SOP.'),
      h('datalist', { id: 'pilihan-kategori' }, KATEGORI.map(k => h('option', { value: k }))),
    ],
    baris('Isi', 'Isi', h('textarea', { rows: 8, maxlength: 20000 })),
    baris('Lampiran', 'Lampiran', h('input', { type: 'file', accept: LAMPIRAN }), `PDF, Word, JPG, atau PNG, paling besar ${BATAS_MB} MB. Lampiran dapat dibuka siapa saja.`),
    baris('Tautan', 'Atau tautan', h('input', { type: 'url', maxlength: 500, placeholder: 'https://' }), 'Kalau lampiran dipilih, tautan ini diganti otomatis.'),
    baris('Tampil', 'Tampilkan di website', h('input', { type: 'checkbox' })),
    !hibah && baris('Sematkan', 'Sematkan di urutan teratas', h('input', { type: 'checkbox' })),
  ];
  if (!kontrol.Tanggal.value) kontrol.Tanggal.value = hariIni;

  const kabar = h('div', { 'aria-live': 'polite' });
  const simpan = h('button', {}, 'Simpan');
  const batal = h('button', { type: 'button', class: 'kedua', onclick: () => { selesaiEdit(); tampilDaftarAtauMuat(); } }, 'Batal');
  const hapus = draf.baris && h('button', { type: 'button', class: 'kedua bahaya', onclick: () => {
    kabar.replaceChildren(h('div', { class: 'kotak galat' }, h('p', {}, 'Hapus dari website dan Sheets? Kalau hanya ingin menurunkannya, hilangkan centang "Tampilkan di website".'),
      h('div', { class: 'jajar', style: 'margin-top:16px' }, h('button', { type: 'button', class: 'bahaya', onclick: () => jalankan({ aksi: 'admin-hapus' }, 'Sudah dihapus.') }, 'Ya, hapus'),
        h('button', { type: 'button', class: 'kedua', onclick: () => kabar.replaceChildren() }, 'Tidak'))));
  } }, 'Hapus');

  function selesaiEdit() { admin.draf = null; adaIsian = false; }
  function tampilDaftarAtauMuat(pesan) { admin.data ? tampilDaftar(wadah, pesan) : muatAdmin(wadah); }
  function bacaIsian() {
    return Object.fromEntries(Object.entries(kontrol).filter(([k]) => k !== 'Lampiran').map(([k, el]) => [k, el.type === 'checkbox' ? el.checked : el.value.trim()]));
  }

  async function jalankan(data, pesan) {
    const tombol = [simpan, batal, hapus].filter(Boolean);
    tombol.forEach(t => { t.disabled = true; });
    kabar.replaceChildren(h('p', { style: 'margin-top:16px' }, 'Menyimpan. Jangan tutup halaman ini.'));
    draf.isi = bacaIsian();
    try {
      const file = data.aksi === 'admin-simpan' && kontrol.Lampiran.files[0];
      const lampiran = file ? { nama: file.name, data: await keBase64(file) } : undefined;
      admin.data = await kirimAdmin({ ...data, lembar: b.lembar, baris: draf.baris, judulLama: draf.judulLama, isi: draf.isi, lampiran });
      selesaiEdit();
      admin.bagian = draf.bagian;
      const tampil = k => admin.data[k].filter(x => x.Tampil);
      terimaInfo({ pengumuman: tampil('pengumuman'), hibah: tampil('hibah') });
      tampilDaftar(wadah, pesan + (CONTOH_AKTIF && file ? ' Lampiran tidak diunggah karena ini contoh.' : ''));
    } catch (g) {
      admin.draf = draf;
      if (sesiHabis(wadah, g)) return;
      kabar.replaceChildren(kotakGalat(g));
      tombol.forEach(t => { t.disabled = false; });
    }
  }

  ganti(wadah, kepala(draf.baris ? 'Ubah ' + b.nama.toLowerCase() : b.baru),
    h('form', { oninput: () => { adaIsian = true; }, onsubmit: e => {
      e.preventDefault();
      const file = kontrol.Lampiran.files[0];
      const salah = file && (!LAMPIRAN.split(',').some(a => file.name.toLowerCase().endsWith(a)) ? 'Lampiran harus PDF, Word, JPG, atau PNG.'
        : !file.size ? 'Lampiran ini kosong.' : file.size > BATAS_MB * MB && `Lampiran lebih besar dari ${BATAS_MB} MB.`);
      if (salah) { kabar.replaceChildren(kotakGalat({ pesan: salah })); return; }
      jalankan({ aksi: 'admin-simpan' }, kontrol.Tampil.checked ? 'Sudah disimpan dan tampil di website.' : 'Sudah disimpan, tetapi belum ditampilkan di website.');
    } }, isian, h('div', { class: 'jajar' }, simpan, batal, hapus)), kabar);
}

// ---------- Permohonan ----------

const SARING_STATUS = { 'Perlu diperiksa': ['Masuk'], 'Diproses': ['Diproses'], 'Menunggu pemohon': ['Perlu perbaikan', 'Belum lengkap'], 'Selesai dan ditolak': ['Selesai', 'Ditolak'] };

async function muatPermohonan(wadah) {
  wadah.replaceChildren(h('p', { role: 'status' }, 'Memuat permohonan…'));
  try { tampilPermohonan(wadah, (await kirimAdmin({ aksi: 'admin-permohonan' })).permohonan); }
  catch (g) { if (!sesiHabis(wadah, g)) gagalMuat(wadah, g, () => muatPermohonan(wadah)); }
}

function tampilPermohonan(wadah, semua) {
  const hasil = h('div', { 'aria-live': 'polite' });
  const jumlah = k => semua.filter(x => SARING_STATUS[k].includes(x.status)).length;
  const pilih = h('select', { id: 'saring-status', onchange: saring }, Object.keys(SARING_STATUS).map(k => h('option', { value: k }, `${k} (${jumlah(k)})`)));
  const kata = h('input', { id: 'kata-permohonan', type: 'search', oninput: saring });
  pilih.value = admin.saring || 'Perlu diperiksa';
  function saring() {
    admin.saring = pilih.value;
    const q = kata.value.trim().toLowerCase();
    // Pencarian mencakup semua status, supaya permohonan mudah ditemukan dari nomor atau nama.
    const daftar = semua.filter(x => q ? `${x.nama} ${x.nomor} ${x.layanan}`.toLowerCase().includes(q) : SARING_STATUS[pilih.value].includes(x.status));
    hasil.replaceChildren(daftar.length ? h('ul', { class: 'daftar kelola' }, daftar.map(x => h('li', {},
      h('div', {}, h('h3', {}, x.nama), h('small', {}, `${x.layanan}, ${x.untuk}`, h('br'), `${x.nomor}, ${x.waktu}, ${x.status}`)),
      h('button', { type: 'button', class: 'kedua', 'aria-label': `Buka ${x.nomor} ${x.nama}`, onclick: () => bukaPermohonan(wadah, x.nomor) }, 'Buka')))) : h('p', {}, 'Tidak ada permohonan di sini.'));
  }
  saring();
  ganti(wadah, kepala('Halaman admin'), tabAdmin(wadah),
    h('div', { class: 'cari' }, h('div', {}, h('label', { for: 'kata-permohonan' }, 'Cari nama atau nomor'), kata), h('div', {}, h('label', { for: 'saring-status' }, 'Status'), pilih)),
    hasil, tombolKeluar(wadah));
}

async function bukaPermohonan(wadah, nomor) {
  wadah.replaceChildren(h('p', { role: 'status' }, 'Membuka permohonan…'));
  try { tampilRincian(wadah, (await kirimAdmin({ aksi: 'admin-buka', nomor })).rincian); }
  catch (g) { if (!sesiHabis(wadah, g)) gagalMuat(wadah, g, () => muatPermohonan(wadah)); }
}

const tautanAman = (alamat, teks) => /^https:\/\//.test(alamat) ? h('a', { href: alamat, target: '_blank', rel: 'noopener' }, teks) : teks;

function tampilRincian(wadah, r, pesan) {
  const kabar = h('div', { 'aria-live': 'polite' });
  const boleh = {
    'Masuk': ['terima', 'perbaikan', 'tolak'], 'Perlu perbaikan': ['terima', 'tolak'],
    'Diproses': r.bersurat ? ['selesai', 'terima', 'perbaikan', 'tolak'] : ['selesai', 'perbaikan', 'tolak'], 'Selesai': ['selesai'],
  }[r.status] || [];

  const bagian = {
    terima: () => {
      const nomor = r.bersurat && h('input', { id: 'nomor-surat', inputmode: 'numeric', pattern: '[0-9]{1,5}', required: true, maxlength: 5, title: 'Angka saja, misalnya 12' });
      return kotak(r.nomorSurat ? 'Ganti nomor surat' : 'Berkas sudah benar', nomor && [h('label', { for: 'nomor-surat' }, 'Nomor surat'),
        h('p', { class: 'bantuan' }, 'Angka saja, misalnya 12. Kode, bulan, dan tahun ditambahkan otomatis.' + (r.nomorSurat ? ' Draf surat akan dibuat ulang.' : '')), nomor],
      r.bersurat ? 'Simpan nomor surat' : 'Terima berkas', () => ({ tindakan: 'terima', nomorSurat: nomor ? nomor.value : '' }), r.bersurat ? 'Nomor surat sudah diisi pada draf. Cetak, tanda tangani, lalu pindai suratnya.' : 'Berkas diterima.');
    },
    perbaikan: () => denganCatatan('perbaikan', 'Berkas perlu diperbaiki', 'Kembalikan ke pemohon', 'Sudah dikembalikan ke pemohon.'),
    tolak: () => denganCatatan('tolak', 'Permohonan tidak dapat diproses', 'Tolak permohonan', 'Permohonan ditolak.'),
    selesai: () => {
      const file = h('input', { id: 'surat-terbit', type: 'file', accept: '.pdf', required: r.bersurat });
      return kotak(r.status === 'Selesai' ? 'Ganti dokumen' : r.bersurat ? 'Surat sudah ditandatangani' : 'Selesaikan permohonan',
        [h('label', { for: 'surat-terbit' }, r.bersurat ? 'Pindaian surat (PDF)' : 'Bukti untuk pemohon (PDF)', !r.bersurat && h('span', {}, ' (boleh kosong)')), file],
        r.bersurat ? 'Kirim surat ke pemohon' : 'Tandai selesai', async () => {
          const f = file.files[0];
          if (f && !f.name.toLowerCase().endsWith('.pdf')) throw { pesan: 'Dokumen harus PDF.' };
          if (f && (!f.size || f.size > BATAS_MB * MB)) throw { pesan: `Dokumen kosong atau lebih besar dari ${BATAS_MB} MB.` };
          return { tindakan: 'selesai', catatan: '', lampiran: f ? { nama: f.name, data: await keBase64(f) } : undefined };
        }, 'Permohonan selesai.');
    },
  };

  function denganCatatan(tindakan, judul, tombol, berhasil) {
    const id = 'catatan-' + tindakan;
    const catatan = h('textarea', { id, required: true, maxlength: 2000 });
    return kotak(judul, [h('label', { for: id }, 'Catatan untuk pemohon'), h('p', { class: 'bantuan' }, 'Dikirim lewat email dan tampil di Cek status.'), catatan], tombol, () => ({ tindakan, catatan: catatan.value }), berhasil);
  }

  function kotak(judul, isian, tombol, data, berhasil) {
    return h('details', {}, h('summary', {}, judul), h('form', { onsubmit: async e => {
      e.preventDefault();
      const semua = wadah.querySelectorAll('button');
      semua.forEach(t => { t.disabled = true; });
      kabar.replaceChildren(h('p', { style: 'margin-top:16px' }, 'Menyimpan. Jangan tutup halaman ini.'));
      try {
        const d = await kirimAdmin({ aksi: 'admin-proses', nomor: r.nomor, status: r.status, ...await data() });
        const email = CONTOH_AKTIF ? ' Ini contoh, jadi tidak ada email yang dikirim.' : d.emailTerkirim === true ? ' Email sudah dikirim ke pemohon.' : d.emailTerkirim === false ? ' Email ke pemohon gagal dikirim, jadi kabari lewat WhatsApp.' : '';
        tampilRincian(wadah, d.rincian, berhasil + email);
      } catch (g) {
        if (sesiHabis(wadah, g)) return;
        kabar.replaceChildren(kotakGalat(g));
        semua.forEach(t => { t.disabled = false; });
      }
    } }, h('div', { class: 'isian' }, isian || h('p', {}, 'Pastikan semua berkas sudah dibuka dan diperiksa.')), h('button', {}, tombol)));
  }

  ganti(wadah, h('p', { class: 'meta' }, h('button', { type: 'button', class: 'polos', onclick: () => muatPermohonan(wadah) }, 'Kembali ke daftar')),
    kepala(r.layanan, `${r.nomor}, dikirim ${r.waktu} WITA`),
    pesan && h('div', { class: 'kotak', role: 'status' }, h('p', {}, pesan)),
    h('dl', {}, [['Status', r.status], r.catatan && ['Catatan untuk pemohon', r.catatan], r.nomorSurat && ['Nomor surat', r.nomorSurat],
      r.draf && ['Draf surat', tautanAman(r.draf, 'Buka draf')], r.surat && ['Dokumen terbit', tautanAman(r.surat, 'Buka dokumen')],
      ...r.isian.map(x => [x.label, x.nilai ? (x.berkas ? tautanAman(x.nilai, 'Buka berkas') : x.nilai) : '-'])].filter(Boolean).map(([k, v]) => h('div', {}, h('dt', {}, k), h('dd', {}, v)))),
    r.isian.some(x => x.berkas) && h('p', { class: 'bantuan' }, 'Berkas dan draf hanya terbuka jika peramban ini masuk dengan akun Google P3M.'),
    boleh.length && h('h2', { style: 'margin:32px auto 14px' }, 'Tindakan'), boleh.map(k => bagian[k]()), kabar);
}

// ---------- Survei ----------

async function muatSurvei(wadah) {
  wadah.replaceChildren(h('p', { role: 'status' }, 'Memuat hasil survei…'));
  try {
    const d = await kirimAdmin({ aksi: 'admin-survei' });
    const maks = SURVEI.skala.length, angka = n => n.toFixed(2).replace('.', ',');
    const semua = SURVEI.butir.reduce((j, b) => j + d.rata[b.id], 0) / SURVEI.butir.length;
    ganti(wadah, kepala('Halaman admin'), tabAdmin(wadah),
      d.jumlah ? [h('p', {}, `${d.jumlah} penilaian. Rata-rata keseluruhan ${angka(semua)} dari ${maks}.`),
        h('dl', { class: 'rekap' }, SURVEI.butir.map(b => h('div', {}, h('dt', {}, b.unsur), h('dd', {}, h('span', { class: 'batang', 'aria-hidden': 'true' }, h('i', { style: `width:${d.rata[b.id] / maks * 100}%` })), angka(d.rata[b.id]))))),
        d.saran.length > 0 && [h('h2', { style: 'margin:32px auto 14px' }, 'Saran terbaru'), h('ul', { class: 'daftar kelola' }, d.saran.map(x => h('li', {}, h('div', {}, h('p', {}, x.isi), h('small', {}, `${x.responden}, ${x.waktu}`)))))]]
        : h('p', {}, 'Belum ada penilaian.'), tombolKeluar(wadah));
  } catch (g) { if (!sesiHabis(wadah, g)) gagalMuat(wadah, g, () => muatSurvei(wadah)); }
}
