// Halaman admin: memeriksa permohonan, serta menambah, mengubah, menyembunyikan, dan menghapus pengumuman serta info hibah.

const BAGIAN_ADMIN = {
  pengumuman: { lembar: 'Pengumuman', nama: 'Pengumuman', baru: 'Tambah pengumuman' },
  hibah: { lembar: 'Hibah Kementerian', nama: 'Info hibah', baru: 'Tambah info hibah' },
};
const LAMPIRAN = '.pdf,.doc,.docx,.jpg,.jpeg,.png';
const FOTO = 'image/jpeg,image/png,image/webp';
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
  if (/^admin-hibah/.test(d.aksi)) return contohHibah(d);
  if (d.aksi === 'admin-masuk') return { token: 'contoh' };
  if (d.aksi === 'admin-survei') return CONTOH.survei;
  if (d.aksi === 'admin-jurnal') { CONTOH.jurnal = d.jurnal || CONTOH.jurnal; return { jurnal: CONTOH.jurnal, dibuka: CONTOH.jurnal }; }
  if (d.aksi === 'admin-format') { if (d.id) { if (d.lampiran) CONTOH.format[d.id] = { nama: d.lampiran.nama, alamat: '' }; else delete CONTOH.format[d.id]; } return { format: { ...CONTOH.format } }; }
  if (/permohonan|buka|proses/.test(d.aksi)) return contohPermohonan(d);
  const kunci = Object.keys(BAGIAN_ADMIN).find(k => BAGIAN_ADMIN[k].lembar === d.lembar);
  if (d.foto) d.isi.Foto = 'data:image/jpeg;base64,' + d.foto.data;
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
  if (d.tindakan === 'terima' && p.ki) { p.status = p.ki[2].nilai ? 'Diajukan ke DJKI' : 'Diproses'; p.ki[0].nilai = d.pemegang; p.ki[1].nilai = d.biaya; }
  else if (d.tindakan === 'ajukan') { p.status = 'Diajukan ke DJKI'; p.ki[2].nilai = d.nomorDjki; p.ki[3].nilai = d.tanggalDjki; }
  else if (d.tindakan === 'terima') Object.assign(p, { status: 'Diproses', catatan: '', nomorSurat: p.bersurat ? '______.04/STKIP-PB/XII/2026' : '' });
  else if (d.tindakan === 'teruskan') p.status = 'Menunggu pimpinan';
  else if (d.tindakan === 'setujui') { p.status = 'Disetujui'; p.klaim[5].nilai = d.pimpinan; [d.insentif, d.cara, ...(d.cara === 'Transfer' ? ['Bank Contoh', '0000001234', 'Dosen Contoh'] : [])].forEach((v, i) => { p.klaim[i].nilai = v; }); }
  else Object.assign(p, { status: { perbaikan: 'Perlu perbaikan', tolak: 'Ditolak', selesai: 'Selesai' }[d.tindakan], catatan: d.catatan });
  if (d.tindakan === 'selesai' && p.bersurat) p.nomorSurat = d.nomorSurat + p.nomorSurat.slice(p.nomorSurat.indexOf('.'));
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
  aturBalik(wadah);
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
  return admin.bagian === 'permohonan' ? muatPermohonan(wadah) : admin.bagian === 'survei' ? muatSurvei(wadah) : admin.bagian === 'jurnal' ? muatJurnal(wadah) : admin.bagian === 'format' ? muatFormat(wadah) : admin.bagian === 'hibahInternal' ? muatKelolaHibah(wadah) : muatAdmin(wadah);
}

const gagalMuat = (wadah, g, ulang) => ganti(wadah, kepala('Halaman admin'), kotakGalat(g),
  h('button', { type: 'button', style: 'margin-top:16px', onclick: ulang }, 'Coba lagi'));

function tabAdmin(wadah) {
  const nama = { permohonan: 'Permohonan', ...Object.fromEntries(Object.entries(BAGIAN_ADMIN).map(([k, v]) => [k, v.nama])), hibahInternal: 'Hibah internal', jurnal: 'Jurnal', format: 'Formulir', survei: 'Survei' };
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

// Foto dikecilkan di peramban sebelum diunggah. Data lokasi dari kamera ikut hilang.
async function kecilkanFoto(file) {
  let gambar;
  try { gambar = await createImageBitmap(file, { imageOrientation: 'from-image' }); }
  catch { throw { pesan: 'Foto tidak dapat dibaca. Pakai foto JPG, PNG, atau WebP.' }; }
  const skala = Math.min(1, 1600 / Math.max(gambar.width, gambar.height));
  const kanvas = h('canvas', { width: Math.round(gambar.width * skala), height: Math.round(gambar.height * skala) });
  const kuas = kanvas.getContext('2d');
  kuas.fillStyle = '#fff'; kuas.fillRect(0, 0, kanvas.width, kanvas.height);
  kuas.drawImage(gambar, 0, 0, kanvas.width, kanvas.height);
  gambar.close();
  return { nama: 'Foto ' + file.name.replace(/\.[^.]*$/, '').slice(0, 100) + '.jpg', data: kanvas.toDataURL('image/jpeg', 0.82).split(',')[1] };
}

// Pilihan foto dengan pratinjau. Foto lama tetap dipakai sampai diganti atau dihapus.
function isianFoto(draf) {
  const pilih = h('input', { type: 'file', accept: FOTO, id: 'a-foto', onchange: pratinjau });
  const tampil = h('div', { class: 'pratinjau' });
  const hapus = h('button', { type: 'button', class: 'polos', onclick: () => { pilih.value = ''; draf.isi.Foto = ''; adaIsian = true; pratinjau(); } }, 'Hapus foto');
  let sementara;
  function pratinjau() {
    if (sementara) URL.revokeObjectURL(sementara);
    sementara = pilih.files[0] && URL.createObjectURL(pilih.files[0]);
    const alamat = sementara || alamatFoto(draf.isi, 800);
    tampil.replaceChildren(...(alamat ? [h('img', { src: alamat, alt: 'Pratinjau foto' }), hapus] : []));
  }
  pratinjau();
  return [pilih, h('div', { class: 'isian' }, h('label', { for: 'a-foto' }, 'Foto', h('span', {}, ' (boleh kosong)')),
    h('p', { class: 'bantuan' }, 'JPG, PNG, atau WebP. Ukurannya dikecilkan otomatis. Tanpa foto, yang tampil gambar gunung, pantai, dan kampus. Foto dapat dilihat siapa saja, jadi pastikan orang di dalamnya setuju.'), pilih, tampil)];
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
  // Alamat yang disalin tanpa https:// dilengkapi sendiri.
  const isianAlamat = () => h('input', { type: 'url', maxlength: 500, placeholder: 'https://', onchange: e => {
    const t = e.target.value.trim();
    if (t && !/^[a-z][a-z\d+.-]*:/i.test(t)) e.target.value = 'https://' + t;
  } });
  const [pilihFoto, bagianFoto] = hibah ? [] : isianFoto(draf);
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
    bagianFoto,
    baris('Lampiran', 'Lampiran', h('input', { type: 'file', accept: LAMPIRAN }), `PDF, Word, JPG, atau PNG, paling besar ${BATAS_MB} MB. Lampiran dapat dibuka siapa saja.`),
    baris('Tautan', 'Atau tautan lampiran', isianAlamat(), 'Misalnya berkas di Google Drive. Kalau lampiran dipilih, tautan ini diganti otomatis.'),
    baris('Judul lampiran', 'Judul tombol lampiran (boleh kosong)', h('input', { maxlength: 60, placeholder: 'Buka lampiran' }), 'Misalnya: Panduan Penelitian.'),
    baris('Sumber', 'Tautan website sumber (boleh kosong)', isianAlamat(), 'Halaman asli tempat informasi ini berasal, misalnya laman kementerian.'),
    baris('Judul sumber', 'Judul tombol website sumber (boleh kosong)', h('input', { maxlength: 60, placeholder: 'Buka website sumber' }), 'Misalnya: Login BIMA.'),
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
    return Object.fromEntries([!hibah && ['Foto', isi.Foto || '']].filter(Boolean).concat(Object.entries(kontrol).filter(([k]) => k !== 'Lampiran').map(([k, el]) => [k, el.type === 'checkbox' ? el.checked : el.value.trim()])));
  }

  async function jalankan(data, pesan) {
    const tombol = [simpan, batal, hapus].filter(Boolean);
    tombol.forEach(t => { t.disabled = true; });
    kabar.replaceChildren(h('p', { style: 'margin-top:16px' }, 'Menyimpan. Jangan tutup halaman ini.'));
    Object.assign(isi, bacaIsian());
    try {
      const file = data.aksi === 'admin-simpan' && kontrol.Lampiran.files[0];
      const foto = data.aksi === 'admin-simpan' && pilihFoto?.files[0] ? await kecilkanFoto(pilihFoto.files[0]) : undefined;
      const lampiran = file ? { nama: file.name, data: await keBase64(file) } : undefined;
      admin.data = await kirimAdmin({ ...data, lembar: b.lembar, baris: draf.baris, judulLama: draf.judulLama, isi: bacaIsian(), lampiran, foto });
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
  aturBalik(wadah, 'Kembali ke daftar ' + b.nama.toLowerCase(), () => { selesaiEdit(); admin.bagian = draf.bagian; tampilDaftarAtauMuat(); });
}

// ---------- Permohonan ----------

const SARING_STATUS = { 'Perlu diperiksa': ['Masuk'], 'Diproses': ['Diproses'], 'Menunggu pimpinan': ['Menunggu pimpinan'], 'Menunggu pembayaran': ['Disetujui'], 'Diajukan ke DJKI': ['Diajukan ke DJKI'], 'Menunggu pemohon': ['Perlu perbaikan', 'Belum lengkap'], 'Selesai dan ditolak': ['Selesai', 'Ditolak'] };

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
      h('div', {}, h('h3', {}, x.nama), h('small', {}, `${x.layanan}, ${x.untuk === 'ki' ? 'Sentra KI' : x.untuk}`, h('br'), `${x.nomor}, ${x.waktu}, ${x.status}`)),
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

// Membuka WhatsApp dengan pesan siap kirim. Isinya sengaja umum, tanpa hasil atau nominal.
function tombolWa(r, emailTerkirim) {
  const dikabari = ['Perlu perbaikan', 'Disetujui', 'Diajukan ke DJKI', 'Selesai', 'Ditolak'].includes(r.status) || (r.status === 'Diproses' && (r.bersurat || r.ki));
  const isi = label => (r.isian.find(x => x.label === label) || {}).nilai || '';
  const nomor = isi('Nomor WhatsApp').replace(/\D/g, '').replace(/^0/, '62');
  if (!dikabari || !/^62\d{8,13}$/.test(nomor)) return null;
  const pesan = `Yth. ${r.isian[0].nilai}, ada kabar terbaru untuk ${r.layanan} nomor ${r.nomor}. `
    + (emailTerkirim === false ? 'Silakan buka menu Cek status' : 'Silakan periksa email Anda, termasuk folder spam, atau buka menu Cek status') + ` di ${location.origin}${location.pathname}#status. Terima kasih. P3M STKIP Paris Barantai`;
  return h('p', { style: 'margin-top:16px' }, h('a', { class: 'tombol kedua', href: `https://wa.me/${nomor}?text=${encodeURIComponent(pesan)}`, target: '_blank', rel: 'noopener' }, 'Kabari lewat WhatsApp'));
}

function tampilRincian(wadah, r, pesan, emailTerkirim) {
  const kabar = h('div', { 'aria-live': 'polite' });
  const jurnal = r.untuk === 'jurnal';
  const boleh = r.klaim ? {
    'Masuk': ['terima', 'perbaikan', 'tolak'], 'Perlu perbaikan': ['terima', 'tolak'], 'Diproses': ['teruskan', 'perbaikan', 'tolak'], 'Menunggu pimpinan': ['setujui', 'perbaikan', 'tolak'], 'Disetujui': ['selesai', 'setujui'], 'Selesai': ['selesai'],
  }[r.status] || [] : r.ki ? {
    'Masuk': ['terima', 'perbaikan', 'tolak'], 'Perlu perbaikan': ['terima', 'tolak'], 'Diproses': ['ajukan', 'perbaikan', 'tolak'], 'Diajukan ke DJKI': ['selesai', 'perbaikan', 'tolak', 'ajukan'], 'Selesai': ['selesai'],
  }[r.status] || [] : {
    'Masuk': jurnal ? ['selesai', 'perbaikan', 'tolak'] : ['terima', 'perbaikan', 'tolak'], 'Perlu perbaikan': [jurnal ? 'selesai' : 'terima', 'tolak'],
    'Diproses': r.bersurat ? ['selesai', 'terima', 'perbaikan', 'tolak'] : ['selesai', 'perbaikan', 'tolak'], 'Selesai': jurnal ? [] : ['selesai'],
  }[r.status] || [];

  const nilaiKlaim = Object.fromEntries((r.klaim || []).map(x => [x.label, x.nilai]));
  const nilaiKi = Object.fromEntries((r.ki || []).map(x => [x.label, x.nilai]));
  const pilihan = (id, label, daftar, awal) => {
    const el = h('select', { id, required: true }, ['', ...daftar].map(x => h('option', { value: x }, x || 'Pilih')));
    el.value = awal || '';
    return [el, h('label', { for: id, style: 'margin-top:16px' }, label)];
  };
  const terimaKi = () => {
    const usulan = (r.isian.find(x => x.label === 'Usulan pemegang hak') || {}).nilai;
    const [pemegang, labelPemegang] = pilihan('pemegang', 'Pemegang hak', PEMEGANG_HAK, nilaiKi['Pemegang hak'] || usulan);
    const [biaya, labelBiaya] = pilihan('biaya', 'Penanggung biaya DJKI', PENANGGUNG_BIAYA, nilaiKi['Penanggung biaya']);
    return kotak('Berkas lengkap dan layak diajukan', [h('p', {}, 'Pilih ini setelah berkasnya lengkap dan ditelaah Ketua P3M. Pemohon menerima email berisi langkah berikutnya.'), labelPemegang, pemegang, labelBiaya, biaya],
      'Terima berkas', () => ({ tindakan: 'terima', pemegang: pemegang.value, biaya: biaya.value }), 'Berkas diterima.');
  };
  const bagian = {
    ajukan: () => {
      const nomor = h('input', { id: 'nomor-djki', required: true, maxlength: 60, autocomplete: 'off', value: nilaiKi['Nomor permohonan DJKI'] || null });
      const tgl = h('input', { id: 'tanggal-djki', type: 'date', required: true, value: nilaiKi['Tanggal permohonan DJKI'] || null });
      return kotak(r.status === 'Diproses' ? 'Sudah diajukan ke DJKI' : 'Ubah nomor permohonan DJKI', [r.status === 'Diproses' && nilaiKi['Pemegang hak'] === PEMEGANG_HAK[0] && h('p', {}, 'Unduh surat pengalihan hak dari permohonan ini, lalu pastikan pimpinan sudah menandatanganinya sebelum diajukan.'),
        h('label', { for: 'nomor-djki', style: 'margin-top:16px' }, 'Nomor permohonan DJKI'), nomor, h('label', { for: 'tanggal-djki', style: 'margin-top:16px' }, 'Tanggal permohonan'), tgl].filter(Boolean),
      'Simpan dan kabari pemohon', () => ({ tindakan: 'ajukan', nomorDjki: nomor.value, tanggalDjki: tgl.value }), 'Nomor permohonan DJKI sudah dicatat.');
    },
    teruskan: () => kotak('Klaim valid menurut P3M', [h('p', {}, 'Klaim dilanjutkan ke pimpinan STKIP Paris Barantai, yaitu Ketua atau Wakil Ketua I, untuk direviu dan disetujui. Sampaikan klaimnya langsung kepada pimpinan, karena website tidak mengirim email ke pimpinan.')],
      'Teruskan ke pimpinan', () => ({ tindakan: 'teruskan' }), 'Klaim menunggu persetujuan pimpinan.'),
    setujui: () => {
      const pimpinan = h('select', { id: 'pimpinan', required: true }, ['', 'Ketua STKIP Paris Barantai', 'Wakil Ketua I STKIP Paris Barantai'].map(x => h('option', { value: x }, x || 'Pilih')));
      pimpinan.value = nilaiKlaim['Disetujui oleh'] || '';
      const insentif = h('input', { id: 'insentif', inputmode: 'numeric', pattern: '[0-9. ]{1,12}', required: true, maxlength: 12, title: 'Angka saja, misalnya 1500000', value: nilaiKlaim['Insentif (Rp)'] || null });
      const cara = h('select', { id: 'cara', required: true }, ['', 'Transfer', 'Tunai'].map(x => h('option', { value: x }, x || 'Pilih')));
      cara.value = nilaiKlaim['Cara pembayaran'] || '';
      return kotak(r.status === 'Disetujui' ? 'Ubah insentif' : 'Klaim disetujui pimpinan', [h('label', { for: 'pimpinan' }, 'Disetujui oleh'), pimpinan,
        h('label', { for: 'insentif', style: 'margin-top:16px' }, 'Besaran insentif (Rp)'), h('p', { class: 'bantuan' }, 'Angka saja, misalnya 1500000.'), insentif,
        h('label', { for: 'cara', style: 'margin-top:16px' }, 'Cara pembayaran'), h('p', { class: 'bantuan' }, 'Transfer: dosen diminta mengirim nomor rekening. Tunai: dosen diminta datang ke P3M.'), cara],
      'Umumkan ke dosen', () => ({ tindakan: 'setujui', insentif: insentif.value, cara: cara.value, pimpinan: pimpinan.value }), 'Klaim disetujui.');
    },
    terima: () => r.ki ? terimaKi() : kotak(r.status === 'Diproses' ? 'Buat ulang surat' : 'Berkas sudah benar',
      h('p', {}, r.klaim ? 'Setelah diterima, klaim dilanjutkan ke validasi P3M.' : !r.bersurat ? 'Pastikan semua berkas sudah dibuka dan diperiksa.'
        : r.status === 'Diproses' ? 'Surat dibuat lagi dari template dengan tanggal hari ini. Perubahan yang diketik di draf akan hilang.'
        : 'Periksa berkas dan buka draf suratnya. Setelah diterima, pemohon dapat mencetak surat ini dengan nomor, tanda tangan, dan stempel yang masih kosong.'),
      r.status === 'Diproses' ? 'Buat ulang surat' : 'Terima berkas', () => ({ tindakan: 'terima' }), r.bersurat ? 'Surat siap dicetak oleh pemohon.' : 'Berkas diterima.'),
    perbaikan: () => denganCatatan('perbaikan', r.status === 'Diajukan ke DJKI' ? 'DJKI meminta perbaikan' : jurnal ? 'Data perlu diperbaiki' : 'Berkas perlu diperbaiki', 'Kembalikan ke pemohon', 'Sudah dikembalikan ke pemohon.'),
    tolak: () => r.klaim ? denganCatatan('tolak', 'Klaim ditolak', 'Tolak klaim', 'Klaim ditolak.', 'Alasan penolakan') : denganCatatan('tolak', jurnal ? 'Pendaftaran tidak diterima' : 'Permohonan tidak dapat diproses', jurnal ? 'Tolak pendaftaran' : 'Tolak permohonan', jurnal ? 'Pendaftaran ditolak.' : 'Permohonan ditolak.'),
    selesai: () => {
      if (jurnal) return kotak('Terima pendaftaran', h('p', {}, 'Pendaftar menerima email bahwa pendaftarannya diterima dan pengelola jurnal akan menghubunginya.'), 'Terima pendaftaran', () => ({ tindakan: 'selesai' }), 'Pendaftaran diterima.');
      const file = h('input', { id: 'surat-terbit', type: 'file', accept: '.pdf', required: !!r.ki && !r.surat });
      const angka = /^\d+(?=\.)/.exec(r.nomorSurat || '');
      const nomor = r.bersurat && h('input', { id: 'nomor-surat', inputmode: 'numeric', pattern: '[0-9]{1,5}', required: true, maxlength: 5, title: 'Angka saja, misalnya 12', value: angka ? angka[0] : null });
      return kotak(r.status === 'Selesai' ? 'Ubah hasil akhir' : r.bersurat ? 'Surat sudah ditandatangani' : r.ki ? 'Sertifikat sudah terbit' : r.klaim ? 'Insentif sudah dibayar' : 'Selesaikan permohonan',
        [nomor && [h('label', { for: 'nomor-surat' }, 'Nomor surat'), h('p', { class: 'bantuan' }, 'Angka yang ditulis di surat, misalnya 12.'), nomor],
          h('label', { for: 'surat-terbit', style: nomor ? 'margin-top:16px' : null }, r.bersurat ? 'Pindaian surat (PDF)' : r.klaim ? 'Bukti pembayaran (PDF)' : r.ki ? 'Surat pencatatan atau sertifikat (PDF)' : 'Bukti untuk pemohon (PDF)', !(r.ki && !r.surat) && h('span', {}, ' (boleh kosong)')), file],
        'Tandai selesai', async () => {
          const f = file.files[0];
          if (f && !f.name.toLowerCase().endsWith('.pdf')) throw { pesan: 'Dokumen harus PDF.' };
          if (f && (!f.size || f.size > BATAS_MB * MB)) throw { pesan: `Dokumen kosong atau lebih besar dari ${BATAS_MB} MB.` };
          return { tindakan: 'selesai', catatan: '', nomorSurat: nomor ? nomor.value : '', lampiran: f ? { nama: f.name, data: await keBase64(f) } : undefined };
        }, 'Permohonan selesai.');
    },
  };

  function denganCatatan(tindakan, judul, tombol, berhasil, label = 'Catatan untuk pemohon') {
    const id = 'catatan-' + tindakan;
    const catatan = h('textarea', { id, required: true, maxlength: 2000 });
    return kotak(judul, [h('label', { for: id }, label), h('p', { class: 'bantuan' }, 'Dikirim lewat email dan tampil di Cek status.'), catatan], tombol, () => ({ tindakan, catatan: catatan.value }), berhasil);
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
        tampilRincian(wadah, d.rincian, berhasil + email, d.emailTerkirim);
      } catch (g) {
        if (sesiHabis(wadah, g)) return;
        kabar.replaceChildren(kotakGalat(g));
        semua.forEach(t => { t.disabled = false; });
      }
    } }, h('div', { class: 'isian' }, isian), h('button', {}, tombol)));
  }

  ganti(wadah, kepala(r.layanan, `${r.nomor}, dikirim ${r.waktu} WITA`),
    pesan && h('div', { class: 'kotak', role: 'status' }, h('p', {}, pesan)),
    tombolWa(r, emailTerkirim),
    h('dl', {}, [['Status', r.status], r.catatan && ['Catatan untuk pemohon', r.catatan], r.nomorSurat && ['Nomor surat', r.nomorSurat],
      ...(r.ki || []).filter(x => x.nilai).map(x => [x.label, x.label.startsWith('Tanggal') ? tanggal(x.nilai) : x.nilai]),
      ...(r.klaim || []).filter(x => x.nilai).map(x => x.label === 'Insentif (Rp)' ? ['Insentif', rupiah(x.nilai)] : [x.label, x.nilai]),
      r.draf && ['Draf surat', tautanAman(r.draf, 'Buka draf')], r.surat && ['Dokumen terbit', tautanAman(r.surat, 'Buka dokumen')],
      ...r.isian.map(x => [x.label, x.nilai ? (x.berkas ? tautanAman(x.nilai, 'Buka berkas') : x.nilai) : '-'])].filter(Boolean).map(([k, v]) => h('div', {}, h('dt', {}, k), h('dd', {}, v)))),
    r.isian.some(x => x.berkas) && h('p', { class: 'bantuan' }, 'Berkas dan draf hanya terbuka jika peramban ini masuk dengan akun Google P3M.'),
    boleh.length && h('h2', { style: 'margin:32px auto 14px' }, 'Tindakan'), boleh.map(k => bagian[k]()), kabar);
  aturBalik(wadah, 'Kembali ke daftar permohonan', () => muatPermohonan(wadah));
}

// ---------- Jurnal ----------

async function muatJurnal(wadah) {
  wadah.replaceChildren(h('p', { role: 'status' }, 'Memuat pengaturan jurnal…'));
  try { tampilJurnal(wadah, (await kirimAdmin({ aksi: 'admin-jurnal' })).jurnal); }
  catch (g) { if (!sesiHabis(wadah, g)) gagalMuat(wadah, g, () => muatJurnal(wadah)); }
}

function tampilJurnal(wadah, atur, pesan) {
  const kontrol = {}, kabar = h('div', { 'aria-live': 'polite' }), simpan = h('button', {}, 'Simpan');
  const bagian = JURNAL.map(j => {
    const k = kontrol[j.id] = Object.fromEntries(PERAN_JURNAL.map(p => [p, h('input', { type: 'checkbox', checked: atur[j.id][p] })]));
    k.batas = h('input', { type: 'date', id: 'batas-' + j.id, value: atur[j.id].batas });
    return h('fieldset', {}, h('legend', {}, j.nama), PERAN_JURNAL.map(p => h('div', { class: 'isian' }, h('label', { class: 'centang' }, k[p], `Buka pendaftaran ${p.toLowerCase()}`))),
      h('div', { class: 'isian' }, h('label', { for: 'batas-' + j.id }, 'Tutup otomatis setelah tanggal', h('span', {}, ' (boleh kosong)')), k.batas));
  });
  ganti(wadah, kepala('Halaman admin'), pesan && h('div', { class: 'kotak', role: 'status' }, h('p', {}, pesan)), tabAdmin(wadah),
    h('p', {}, 'Tombol daftar tampil di halaman Jurnal selama dicentang. Pendaftar yang masuk ada di bagian Permohonan.'),
    h('form', { onsubmit: async e => {
      e.preventDefault();
      simpan.disabled = true; kabar.replaceChildren(h('p', { style: 'margin-top:16px' }, 'Menyimpan…'));
      const jurnal = Object.fromEntries(Object.entries(kontrol).map(([id, k]) => [id, { ...Object.fromEntries(PERAN_JURNAL.map(p => [p, k[p].checked])), batas: k.batas.value }]));
      try {
        const d = await kirimAdmin({ aksi: 'admin-jurnal', jurnal });
        if (info) info.jurnal = d.dibuka;
        tampilJurnal(wadah, d.jurnal, 'Pengaturan jurnal sudah disimpan.');
      } catch (g) {
        if (sesiHabis(wadah, g)) return;
        kabar.replaceChildren(kotakGalat(g)); simpan.disabled = false;
      }
    } }, bagian, simpan), kabar, tombolKeluar(wadah));
}

// ---------- Formulir kosong ----------

async function muatFormat(wadah, ubah, pesan) {
  wadah.replaceChildren(h('p', { role: 'status' }, ubah ? 'Menyimpan. Jangan tutup halaman ini.' : 'Memuat formulir…'));
  try {
    const { format } = await kirimAdmin({ aksi: 'admin-format', ...ubah });
    if (info) info.format = format;
    tampilFormat(wadah, format, pesan);
  } catch (g) { if (!sesiHabis(wadah, g)) gagalMuat(wadah, g, () => muatFormat(wadah)); }
}

function tampilFormat(wadah, format, pesan) {
  const kabar = h('div', { 'aria-live': 'polite' });
  const baris = x => {
    const file = h('input', { type: 'file', accept: LAMPIRAN, 'aria-label': 'Ganti ' + x.nama, onchange: async () => {
      const f = file.files[0];
      if (!f) return;
      const salah = !LAMPIRAN.split(',').some(a => f.name.toLowerCase().endsWith(a)) ? 'Berkas harus Word, PDF, JPG, atau PNG.' : !f.size ? 'Berkas ini kosong.' : f.size > BATAS_MB * MB && `Berkas lebih besar dari ${BATAS_MB} MB.`;
      if (salah) { kabar.replaceChildren(kotakGalat({ pesan: salah })); file.value = ''; return; }
      muatFormat(wadah, { id: x.id, lampiran: { nama: f.name, data: await keBase64(f) } }, `${x.nama} sudah diganti.`);
    } });
    return h('div', { class: 'isian' }, h('h3', {}, x.nama),
      h('p', { class: 'bantuan' }, format[x.id] ? 'Dipakai sekarang: ' + format[x.id].nama : x.tanpaBawaan ? 'Belum ada berkas.' : 'Dipakai sekarang: formulir bawaan.', (format[x.id] || !x.tanpaBawaan) && [h('br'), h('a', { href: format[x.id]?.alamat || ASAL + x.id + '.docx', target: '_blank', rel: 'noopener' }, 'Buka')]), file,
      format[x.id] && h('p', { style: 'margin-top:8px' }, h('button', { type: 'button', class: 'polos', onclick: () => muatFormat(wadah, { id: x.id }, x.tanpaBawaan ? `${x.nama} sudah diturunkan.` : `${x.nama} kembali memakai formulir bawaan.`) }, x.tanpaBawaan ? 'Turunkan dari website' : 'Kembalikan ke formulir bawaan')));
  };
  ganti(wadah, kepala('Halaman admin'), pesan && h('div', { class: 'kotak', role: 'status' }, h('p', {}, pesan)), tabAdmin(wadah),
    h('p', {}, 'Formulir kosong yang diunduh pemohon. Pilih berkas baru untuk menggantinya. Berkasnya dapat dibuka siapa saja.'), kabar,
    [{ id: 'hibah-internal', nama: 'Hibah internal' }, ...FORMULIR.filter(f => FORMAT_BERKAS.some(x => x.untuk === f.id))].map(f => h('fieldset', {}, h('legend', {}, f.nama), FORMAT_BERKAS.filter(x => x.untuk === f.id).map(baris))), tombolKeluar(wadah));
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
