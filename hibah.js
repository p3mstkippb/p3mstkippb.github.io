// Hibah internal: halaman dosen dan reviewer (#hibah-masuk), serta bagian Hibah internal di halaman admin.

const dosen = { token: null, data: null };
try { dosen.token = sessionStorage.getItem('p3m-dosen'); } catch {}

function simpanTokenDosen(token) {
  dosen.token = token;
  if (!token) dosen.data = null;
  try { token ? sessionStorage.setItem('p3m-dosen', token) : sessionStorage.removeItem('p3m-dosen'); } catch {}
}

const kirimDosen = data => CONTOH_AKTIF ? contohHibah(data) : kirim({ ...data, token: dosen.token });
const skemaHibah = id => HIBAH_INTERNAL.skema.find(s => s.id === id);
// Aspek dan bobot yang berlaku, menurut pengaturan admin.
const aspekHibah = id => (dosen.data?.tahapan || admin.hibah?.tahapan || info?.hibahInternal)?.aspek?.[id] || skemaHibah(id).aspek;
// Tanpa tahap: semua format yang sudah diunggah admin.
const formatHibah = (tahap, skema) => FORMAT_BERKAS.filter(x => x.untuk === 'hibah-internal' && info?.format[x.id] && (!tahap || x.tahap === tahap) && (!skema || x.skema === skema));
const daftarFormat = (tahap, skema) => formatHibah(tahap, skema).length > 0 && [h('p', { style: 'margin-top:16px' }, h('strong', {}, 'Unduh format:')),
  h('ul', { class: 'langkah' }, formatHibah(tahap, skema).map(x => h('li', {}, h('a', { href: alamatFormat(x), target: '_blank', rel: 'noopener' }, x.nama))))];
const isianSkema = id => HIBAH_INTERNAL.isian.filter(x => !x.skema || x.skema === id);

// ---------- Potongan bersama ----------

function medan(id, label, el, { bantuan, opsional } = {}) {
  el.id = id;
  return h('div', { class: 'isian' }, h('label', { for: id }, label, opsional && h('span', {}, ' (boleh kosong)')), bantuan && h('p', { class: 'bantuan' }, bantuan), el);
}

const pilihSatu = (daftar, nilai) => {
  const el = h('select', { required: true }, h('option', { value: '' }, 'Pilih'), daftar.map(([v, t]) => h('option', { value: v }, t)));
  el.value = nilai || '';
  return el;
};
const area = (nilai, wajib = true, maks = 3000) => { const el = h('textarea', { required: wajib, maxlength: maks }); el.value = nilai || ''; return el; };
const kotakBerhasil = pesan => pesan && h('div', { class: 'kotak', role: 'status' }, h('p', {}, pesan));
const rincianData = daftar => h('dl', {}, daftar.filter(Boolean).map(([k, v]) => h('div', {}, h('dt', {}, k), h('dd', {}, v || '-'))));

// Formulir yang mengunci tombolnya selama menyimpan. habis(g) mengurus sesi yang berakhir.
function formulirSimpan(isian, tombol, kerjakan, habis, lain) {
  const kabar = h('div', { 'aria-live': 'polite' }), kirimkan = h('button', {}, tombol);
  const lapor = teks => kabar.replaceChildren(h('p', { style: 'margin-top:16px' }, teks));
  return h('form', { oninput: () => { adaIsian = true; }, onsubmit: async e => {
    e.preventDefault();
    kirimkan.disabled = true; lapor('Menyimpan. Jangan tutup halaman ini.');
    try { await kerjakan(lapor); adaIsian = false; }
    catch (g) {
      console.error(g);
      if (habis(g)) return;
      kabar.replaceChildren(kotakGalat(g)); kirimkan.disabled = false;
    }
  } }, isian, h('div', { class: 'jajar' }, kirimkan, lain), kabar);
}

function pdfTerpilih(el, nama) {
  const file = el.files[0];
  if (!file) return null;
  if (!file.name.toLowerCase().endsWith('.pdf')) throw { pesan: nama + ' harus PDF.' };
  if (!file.size || file.size > HIBAH_INTERNAL.batasMB * MB) throw { pesan: `${nama} kosong atau lebih besar dari ${HIBAH_INTERNAL.batasMB} MB.` };
  return file;
}

const lampiranPdf = async file => ({ nama: file.name, data: await keBase64(file) });

function unduhPdf({ nama, data }) {
  const alamat = URL.createObjectURL(new Blob([Uint8Array.from(atob(data), c => c.charCodeAt(0))], { type: 'application/pdf' }));
  h('a', { href: alamat, download: nama }).click();
  setTimeout(() => URL.revokeObjectURL(alamat), 60000);
}

const teksTahap = t => t.buka ? 'Dibuka' + (t.batas ? ' sampai ' + tanggal(t.batas) : '') : 'Belum dibuka atau sudah ditutup';

function bagianHibahInternal() {
  const t = info?.hibahInternal;
  return h('div', { class: 'kelompok' }, h('h2', {}, 'Pengajuan proposal'),
    h('p', {}, 'Dosen STKIP Paris Barantai mengajukan proposal, melaporkan kemajuan, dan mengirim laporan akhir lewat akun masing-masing. Akun dibuat oleh admin P3M.'),
    t?.proposal && rincianData([t.nama && ['Nama hibah', t.nama], ['Periode', t.periode], ...HIBAH_INTERNAL.tahap.map(x => [x.nama, teksTahap(t[x.id])])]),
    daftarFormat(),
    h('div', { class: 'jajar', style: 'margin-top:20px' }, h('a', { class: 'tombol', href: '#hibah-masuk' }, 'Masuk dosen dan reviewer')));
}

// ---------- Masuk ----------

function halamanDosen() {
  const wadah = h('section', { class: 'pita sempit' });
  dosen.token ? muatBeranda(wadah) : tampilMasukDosen(wadah);
  return [wadah];
}

// Mengembalikan true jika galatnya sudah ditangani dengan pindah halaman.
function dosenHabis(wadah, g) {
  if (g.kode === 'ganti') { tampilGantiSandi(wadah, true); return true; }
  if (g.kode !== 'sesi') return false;
  simpanTokenDosen(null);
  tampilMasukDosen(wadah, g.pesan);
  return true;
}

function tampilMasukDosen(wadah, pesan) {
  const id = h('input', { autocomplete: 'username', required: !CONTOH_AKTIF, maxlength: 40 });
  const sandi = h('input', { type: 'password', autocomplete: 'current-password', required: !CONTOH_AKTIF });
  ganti(wadah, kepala('Masuk hibah internal', CONTOH_AKTIF ? 'Ini contoh. Tekan Masuk tanpa mengisi apa pun untuk mencobanya.' : 'Untuk dosen pengusul dan reviewer.'),
    pesan && kotakGalat({ pesan }),
    formulirSimpan([medan('id-dosen', 'NIDN atau NUPTK', id), medan('sandi-dosen', 'Kata sandi', sandi)], 'Masuk', async () => {
      const d = await kirimDosen({ aksi: 'hibah-masuk', id: id.value, sandi: sandi.value });
      simpanTokenDosen(d.token);
      d.harusGanti ? tampilGantiSandi(wadah, true) : await muatBeranda(wadah);
    }, () => false),
    h('p', { class: 'bantuan', style: 'margin-top:20px' }, 'Belum punya akun atau lupa kata sandi? Hubungi admin P3M lewat WhatsApp 0851-1702-8727.'));
}

function tampilGantiSandi(wadah, wajib) {
  const lama = h('input', { type: 'password', autocomplete: 'current-password', required: true });
  const baru = h('input', { type: 'password', autocomplete: 'new-password', required: true, minlength: 10 });
  const ulang = h('input', { type: 'password', autocomplete: 'new-password', required: true });
  ganti(wadah, kepala('Ganti kata sandi', wajib ? 'Kata sandi dari email hanya sementara. Buat kata sandi Anda sendiri untuk melanjutkan.' : null),
    formulirSimpan([medan('sandi-lama', wajib ? 'Kata sandi sementara' : 'Kata sandi lama', lama),
      medan('sandi-baru', 'Kata sandi baru', baru, { bantuan: 'Paling sedikit 10 karakter.' }), medan('sandi-ulang', 'Ulangi kata sandi baru', ulang)], 'Simpan kata sandi', async () => {
      if (baru.value !== ulang.value) throw { pesan: 'Kedua kata sandi baru tidak sama.' };
      dosen.data = await kirimDosen({ aksi: 'hibah-sandi', lama: lama.value, baru: baru.value });
      tampilBeranda(wadah, 'Kata sandi sudah diganti.');
    }, g => g.kode === 'sesi' && dosenHabis(wadah, g), !wajib && kembali(wadah)));
  if (!wajib) balikDosen(wadah);
}

const balikDosen = wadah => aturBalik(wadah, 'Kembali ke usulan saya', () => tampilBeranda(wadah));
const kembali = wadah => h('button', { type: 'button', class: 'kedua', onclick: () => { adaIsian = false; tampilBeranda(wadah); } }, 'Kembali');

// ---------- Beranda dosen ----------

async function muatBeranda(wadah, pesan) {
  wadah.replaceChildren(h('p', { role: 'status' }, 'Memuat data…'));
  try { dosen.data = await kirimDosen({ aksi: 'hibah-beranda' }); tampilBeranda(wadah, pesan); }
  catch (g) {
    if (dosenHabis(wadah, g)) return;
    ganti(wadah, kepala('Hibah internal'), kotakGalat(g), h('button', { type: 'button', style: 'margin-top:16px', onclick: () => muatBeranda(wadah) }, 'Coba lagi'));
  }
}

function tampilBeranda(wadah, pesan) {
  const { akun, tahapan, usulan, tugas } = dosen.data;
  const baris = (judul, kecil, teks, buka) => h('li', {}, h('div', {}, h('h3', {}, judul), h('small', {}, kecil)), h('button', { type: 'button', class: 'kedua', 'aria-label': `${teks} ${judul}`, onclick: buka }, teks));
  ganti(wadah, kepala('Hibah internal', akun.nama), kotakBerhasil(pesan),
    akun.reviewer && [h('h2', { class: 'judul-sop' }, 'Tugas review'), tugas.length ? h('ul', { class: 'daftar kelola' }, tugas.map(t =>
      baris(t.isian[0].nilai, `${t.nomor}, ${skemaHibah(t.skema).nama}, ${t.penilaian ? 'sudah dinilai: ' + t.penilaian.nilai : 'belum dinilai'}`, t.penilaian ? 'Ubah' : 'Nilai', () => tampilNilai(wadah, t)))) : h('p', {}, 'Tidak ada usulan yang perlu dinilai.')],
    h('h2', { class: 'judul-sop' }, 'Usulan saya'),
    usulan.length ? h('ul', { class: 'daftar kelola' }, usulan.map(u => baris(u.isian.judul, `${u.nomor}, ${skemaHibah(u.skema).nama}, ${u.status}`, 'Buka', () => tampilUsulan(wadah, u)))) : h('p', {}, 'Belum ada usulan.'),
    h('h2', { class: 'judul-sop' }, 'Ajukan proposal'),
    tahapan.proposal.buka ? [h('p', {}, `${tahapan.nama || 'Hibah internal'}, periode ${tahapan.periode}. ${teksTahap(tahapan.proposal)}.`), daftarFormat('proposal'),
      h('div', { class: 'jajar', style: 'margin-top:14px' }, HIBAH_INTERNAL.skema.map(s => h('button', { type: 'button', onclick: () => tampilFormUsulan(wadah, s.id) }, s.nama)))]
      : h('p', {}, 'Pengajuan proposal sedang ditutup.'),
    h('div', { class: 'jajar', style: 'margin-top:40px' }, h('button', { type: 'button', class: 'kedua', onclick: () => tampilGantiSandi(wadah) }, 'Ganti kata sandi'),
      h('button', { type: 'button', class: 'kedua', onclick: async () => {
        try { await kirimDosen({ aksi: 'hibah-keluar' }); } catch (g) { console.error(g); }
        simpanTokenDosen(null); tampilMasukDosen(wadah);
      } }, 'Keluar')));
}

// ---------- Usulan ----------

function tampilFormUsulan(wadah, skema, u) {
  const kontrol = {};
  let nomor = u?.nomor; // terisi setelah data tersimpan, supaya unggahan yang putus dapat dilanjutkan
  const sudah = new Set(u?.berkas || []), terunggah = {};
  const isian = isianSkema(skema).map(x => {
    const el = kontrol[x.id] = x.jenis === 'berkas' ? h('input', { type: 'file', accept: '.pdf', required: !sudah.has(x.id) })
      : x.jenis === 'panjang' ? area(u?.isian[x.id], !x.opsional)
      : h('input', { required: !x.opsional, maxlength: x.jenis === 'angka' ? 13 : 300, ...(x.jenis === 'angka' && { inputmode: 'numeric', pattern: '[0-9.]+', title: 'Angka saja' }), value: u?.isian[x.id] || null });
    return medan('u-' + x.id, x.label + (sudah.has(x.id) ? ' (sudah ada, pilih hanya jika diganti)' : ''), el, x);
  });
  ganti(wadah, kepala((u ? 'Ubah usulan: ' : 'Usulan baru: ') + skemaHibah(skema).nama, u ? `${u.hibah || 'Hibah internal'}, periode ${u.periode}` : `${dosen.data.tahapan.nama || 'Hibah internal'}, periode ${dosen.data.tahapan.periode}`), u?.catatan && h('div', { class: 'kotak' }, h('p', { class: 'teks' }, 'Catatan P3M: ' + u.catatan)),
    formulirSimpan(isian, 'Kirim usulan', async lapor => {
      const daftar = isianSkema(skema).filter(x => x.jenis === 'berkas').map(x => [x, pdfTerpilih(kontrol[x.id], x.label)]).filter(([, f]) => f);
      nomor = (await kirimDosen({ aksi: 'hibah-simpan', nomor, skema, isian: Object.fromEntries(isianSkema(skema).filter(x => x.jenis !== 'berkas').map(x => [x.id, kontrol[x.id].value.trim()])) })).nomor;
      for (const [x, file] of daftar) {
        if (terunggah[x.id] === file) continue;
        lapor(`Mengunggah ${x.label.toLowerCase()}. Jangan tutup halaman ini.`);
        await kirimDosen({ aksi: 'hibah-berkas', nomor, kolom: x.id, ...await lampiranPdf(file) });
        terunggah[x.id] = file;
      }
      lapor('Mengirim usulan…');
      dosen.data = await kirimDosen({ aksi: 'hibah-kirim', nomor });
      tampilBeranda(wadah, `Usulan ${nomor} sudah terkirim ke P3M.`);
    }, g => dosenHabis(wadah, g), h('button', { type: 'button', class: 'kedua', onclick: () => { adaIsian = false; muatBeranda(wadah); } }, 'Batal')));
  balikDosen(wadah);
}

function tombolUnduh(wadah, nomor, kolom, teks) {
  const kabar = h('span', { role: 'status' });
  return [h('button', { type: 'button', class: 'polos', onclick: async e => {
    e.target.disabled = true; kabar.textContent = ' Mengunduh…';
    try {
      const d = await kirimDosen({ aksi: 'hibah-unduh', nomor, kolom });
      if (d.data) unduhPdf(d);
      kabar.textContent = d.data ? '' : ' Ini contoh, jadi berkasnya tidak diunduh.';
    } catch (g) { if (!dosenHabis(wadah, g)) kabar.textContent = ' ' + pesanGalat(g); }
    e.target.disabled = false;
  } }, teks), kabar];
}

function tampilUsulan(wadah, u) {
  const { tahapan } = dosen.data;
  const bisaDiubah = u.status === 'Perlu perbaikan' || (u.status === 'Draf' && tahapan.proposal.buka);
  ganti(wadah, kepala(u.isian.judul, `${u.nomor}, ${u.hibah || 'Hibah internal'}, ${skemaHibah(u.skema).nama}, periode ${u.periode}`),
    h('div', { class: 'kotak' }, h('p', { class: 'nomor' }, u.status), u.dana && h('p', {}, 'Dana disetujui: ', h('strong', {}, rupiah(u.dana))), u.nilai && h('p', {}, 'Nilai rata-rata reviewer: ' + u.nilai),
      u.catatan && h('p', { class: 'teks' }, 'Catatan P3M: ' + u.catatan),
      bisaDiubah && h('button', { type: 'button', style: 'margin-top:16px', onclick: () => tampilFormUsulan(wadah, u.skema, u) }, u.status === 'Draf' ? 'Lanjutkan pengisian' : 'Perbaiki usulan')),
    u.komentar.length > 0 && [h('h2', { class: 'judul-sop' }, 'Komentar reviewer'), u.komentar.map((k, i) => h('p', { class: 'teks', style: 'margin-bottom:14px' }, h('strong', {}, `Reviewer ${i + 1}: `), k))],
    ['Didanai', 'Selesai'].includes(u.status) && ['kemajuan', 'akhir'].map(t => bagianLaporan(wadah, u, t)),
    h('h2', { class: 'judul-sop' }, 'Isi usulan'),
    rincianData(isianSkema(u.skema).map(x => [x.label, x.jenis === 'berkas' ? u.berkas.includes(x.id) && tombolUnduh(wadah, u.nomor, x.id, 'Unduh') : x.id === 'anggaran' ? rupiah(u.isian[x.id]) : u.isian[x.id]])));
  balikDosen(wadah);
}

function bagianLaporan(wadah, u, tahap) {
  const l = u[tahap], judul = h('h2', { class: 'judul-sop' }, 'Laporan ' + tahap);
  const bisa = u.status === 'Didanai' && (l.status === 'Perlu perbaikan' || (l.status !== 'Diterima' && dosen.data.tahapan[tahap].buka)) && (tahap === 'kemajuan' || u.kemajuan.status === 'Diterima');
  const isi = l.status && rincianData([['Status', l.status], l.catatan && ['Catatan P3M', l.catatan], ['Ringkasan', l.ringkasan], l.luaran && ['Luaran', l.luaran], l.berkas && ['Berkas', tombolUnduh(wadah, u.nomor, tahap, 'Unduh')]]);
  const format = u.status === 'Didanai' && l.status !== 'Diterima' && daftarFormat(tahap, u.skema);
  if (!bisa) return [judul, isi || h('p', {}, tahap === 'akhir' && u.kemajuan.status !== 'Diterima' ? 'Dapat dikirim setelah laporan kemajuan diterima P3M.' : 'Pengirimannya belum dibuka.'), format];
  const ringkasan = area(l.ringkasan), luaran = area(l.luaran, tahap === 'akhir'), berkas = h('input', { type: 'file', accept: '.pdf', required: !l.berkas });
  return [judul, isi, format, formulirSimpan([
    medan(`l-${tahap}-ringkasan`, 'Ringkasan', ringkasan, { bantuan: tahap === 'akhir' ? 'Hasil kegiatan secara singkat.' : 'Yang sudah dikerjakan, kendala, dan rencana berikutnya.' }),
    medan(`l-${tahap}-luaran`, 'Luaran', luaran, { opsional: tahap !== 'akhir', bantuan: 'Misalnya artikel, HKI, atau produk, beserta tautannya.' }),
    medan(`l-${tahap}-berkas`, l.berkas ? 'Berkas laporan (sudah ada, pilih hanya jika diganti)' : 'Berkas laporan', berkas, { bantuan: `PDF, paling besar ${HIBAH_INTERNAL.batasMB} MB. Sertakan laporan penggunaan dana.` }),
  ], l.status ? 'Kirim ulang laporan' : 'Kirim laporan', async () => {
    const file = pdfTerpilih(berkas, 'Berkas laporan');
    dosen.data = await kirimDosen({ aksi: 'hibah-laporan', nomor: u.nomor, tahap, ringkasan: ringkasan.value, luaran: luaran.value, lampiran: file ? await lampiranPdf(file) : undefined });
    tampilBeranda(wadah, `Laporan ${tahap} sudah terkirim ke P3M.`);
  }, g => dosenHabis(wadah, g))];
}

// ---------- Penilaian ----------

const nilaiAkhir = (skema, skor) => aspekHibah(skema).reduce((n, a) => n + (Number(skor[a.id]) || 0) * a.bobot / HIBAH_INTERNAL.skala.length, 0);

function tampilNilai(wadah, t) {
  const s = { nama: skemaHibah(t.skema).nama, aspek: aspekHibah(t.skema) }, lama = t.penilaian;
  const skor = Object.fromEntries(s.aspek.map(a => [a.id, pilihSatu(HIBAH_INTERNAL.skala.map((x, i) => [i + 1, `${i + 1}. ${x}`]), lama?.skor[a.id])]));
  const baca = () => Object.fromEntries(s.aspek.map(a => [a.id, Number(skor[a.id].value)]));
  const total = h('strong', {});
  const hitung = () => { total.textContent = s.aspek.every(a => skor[a.id].value) ? nilaiAkhir(t.skema, baca()).toLocaleString('id-ID') : 'belum lengkap'; };
  Object.values(skor).forEach(el => el.addEventListener('change', hitung)); hitung();
  const rekomendasi = pilihSatu(HIBAH_INTERNAL.rekomendasi.map(x => [x, x]), lama?.rekomendasi), komentar = area(lama?.komentar, true, 5000), catatan = area(lama?.catatan, false, 5000);
  ganti(wadah, kepala('Penilaian proposal', `${t.nomor}, ${s.nama}`),
    rincianData([...t.isian.map(x => [x.label, /Rp/.test(x.label) ? rupiah(x.nilai) : x.nilai]), ['Proposal', tombolUnduh(wadah, t.nomor, 'proposal', 'Unduh proposal')]]),
    formulirSimpan([
      s.aspek.map(a => medan('n-' + a.id, `${a.nama} (bobot ${a.bobot})`, skor[a.id])),
      h('p', { style: 'margin-bottom:18px' }, 'Nilai: ', total),
      medan('n-rekomendasi', 'Rekomendasi', rekomendasi),
      medan('n-komentar', 'Komentar untuk pengusul', komentar, { bantuan: 'Dibaca pengusul setelah hasil diumumkan, tanpa nama Anda.' }),
      medan('n-catatan', 'Catatan untuk P3M', catatan, { opsional: true, bantuan: 'Hanya dibaca P3M.' }),
    ], 'Kirim penilaian', async () => {
      dosen.data = await kirimDosen({ aksi: 'hibah-nilai', nomor: t.nomor, skor: baca(), rekomendasi: rekomendasi.value, komentar: komentar.value, catatan: catatan.value });
      tampilBeranda(wadah, 'Penilaian sudah terkirim. Anda masih dapat mengubahnya sampai hasil diputuskan.');
    }, g => dosenHabis(wadah, g), kembali(wadah)));
  balikDosen(wadah);
}

// ---------- Admin ----------

const SARING_HIBAH = { 'Perlu diperiksa': u => u.status === 'Diajukan' || [u.kemajuan, u.akhir].includes('Masuk'), 'Sedang direview': u => u.status === 'Direview', 'Menunggu pengusul': u => u.status === 'Perlu perbaikan', 'Didanai': u => u.status === 'Didanai', 'Selesai dan tidak didanai': u => ['Selesai', 'Tidak didanai'].includes(u.status) };

async function muatKelolaHibah(wadah) {
  wadah.replaceChildren(h('p', { role: 'status' }, 'Memuat hibah internal…'));
  try { admin.hibah = await kirimAdmin({ aksi: 'admin-hibah' }); tampilKelolaHibah(wadah); }
  catch (g) { if (!sesiHabis(wadah, g)) gagalMuat(wadah, g, () => muatKelolaHibah(wadah)); }
}

function tampilKelolaHibah(wadah, pesan, pilih = admin.layarHibah || 'usulan') {
  admin.layarHibah = pilih;
  const layar = { usulan: ['Usulan', kelolaUsulan], tahapan: ['Tahapan', kelolaTahapan], kriteria: ['Kriteria', kelolaKriteria], akun: ['Akun dosen', kelolaAkun] };
  ganti(wadah, kepala('Halaman admin'), kotakBerhasil(pesan), tabAdmin(wadah),
    h('div', { class: 'tab' }, Object.entries(layar).map(([k, [nama]]) => h('button', { type: 'button', class: k === pilih ? '' : 'kedua', 'aria-pressed': String(k === pilih), onclick: () => tampilKelolaHibah(wadah, null, k) }, nama))),
    layar[pilih][1](wadah), tombolKeluar(wadah));
}

function kelolaUsulan(wadah) {
  const hasil = h('div', { 'aria-live': 'polite' }), semua = admin.hibah.usulan;
  const saring = h('select', { id: 'saring-hibah', onchange: tampil }, Object.entries(SARING_HIBAH).map(([k, cocok]) => h('option', { value: k }, `${k} (${semua.filter(cocok).length})`)));
  saring.value = admin.saringHibah || 'Perlu diperiksa';
  function tampil() {
    admin.saringHibah = saring.value;
    // Nilai tertinggi di atas, supaya mudah dipakai saat menentukan yang didanai.
    const daftar = semua.filter(SARING_HIBAH[saring.value]).sort((a, b) => b.nilai - a.nilai);
    hasil.replaceChildren(daftar.length ? h('ul', { class: 'daftar kelola' }, daftar.map(u => h('li', {},
      h('div', {}, h('h3', {}, u.judul), h('small', {}, `${u.nama}, ${u.skema}, ${u.hibah || 'Hibah internal'}, periode ${u.periode}`, h('br'), `${u.nomor}, ${u.status}`,
        u.status === 'Direview' && `, ${u.penilaian} dari 2 penilaian masuk`, u.nilai && `, nilai ${u.nilai}`, u.kemajuan && `, laporan kemajuan: ${u.kemajuan.toLowerCase()}`, u.akhir && `, laporan akhir: ${u.akhir.toLowerCase()}`)),
      h('button', { type: 'button', class: 'kedua', 'aria-label': 'Buka ' + u.nomor, onclick: () => bukaUsulan(wadah, u.nomor) }, 'Buka')))) : h('p', {}, 'Tidak ada usulan di sini.'));
  }
  tampil();
  return [h('div', { class: 'isian' }, h('label', { for: 'saring-hibah' }, 'Status'), saring), hasil];
}

function kelolaTahapan(wadah) {
  const t = admin.hibah.tahapan, nama = h('input', { required: true, maxlength: 150, value: t.nama || null }), periode = h('input', { required: true, maxlength: 40, value: t.periode }), kontrol = {};
  return formulirSimpan([medan('nama-hibah', 'Nama hibah internal', nama, { bantuan: 'Tampil di website, formulir usulan, dan email ke dosen.' }), medan('periode', 'Periode', periode, { bantuan: 'Misalnya 2027 atau 2027 Gelombang 1.' }), HIBAH_INTERNAL.tahap.map(x => {
    const k = kontrol[x.id] = { buka: h('input', { type: 'checkbox', checked: t[x.id].buka }), batas: h('input', { type: 'date', value: t[x.id].batas }) };
    return h('fieldset', {}, h('legend', {}, x.nama), h('div', { class: 'isian' }, h('label', { class: 'centang' }, k.buka, 'Buka tahap ini')), medan('batas-' + x.id, 'Tutup otomatis setelah tanggal', k.batas, { opsional: true }));
  })], 'Simpan tahapan', async () => {
    admin.hibah = await kirimAdmin({ aksi: 'admin-hibah-tahapan', tahapan: { nama: nama.value.trim(), periode: periode.value.trim(), ...Object.fromEntries(Object.entries(kontrol).map(([id, k]) => [id, { buka: k.buka.checked, batas: k.batas.value }])) } });
    info.hibahInternal = admin.hibah.tahapan;
    tampilKelolaHibah(wadah, 'Tahapan sudah disimpan.');
  }, g => sesiHabis(wadah, g));
}

function kelolaKriteria(wadah) {
  const baris = {}, total = {};
  const bagian = HIBAH_INTERNAL.skema.map(s => {
    const daftar = h('div'); total[s.id] = h('strong', {}); baris[s.id] = [];
    const hitung = () => { const n = baris[s.id].reduce((j, b) => j + (Number(b.bobot.value) || 0), 0); total[s.id].textContent = n + (n === 100 ? '' : ', seharusnya 100'); };
    const tambah = a => {
      const b = { nama: h('input', { required: true, maxlength: 200, 'aria-label': 'Nama aspek', value: a?.nama || null }), bobot: h('input', { required: true, type: 'number', min: 1, max: 100, 'aria-label': 'Bobot', value: a?.bobot || null, oninput: hitung }) };
      const el = h('div', { class: 'aspek' }, b.nama, b.bobot, h('button', { type: 'button', class: 'polos', onclick: () => { baris[s.id] = baris[s.id].filter(x => x !== b); el.remove(); adaIsian = true; hitung(); } }, 'Hapus'));
      baris[s.id].push(b); daftar.append(el); hitung();
      return b;
    };
    aspekHibah(s.id).forEach(tambah);
    return h('fieldset', {}, h('legend', {}, s.nama), h('div', { class: 'aspek kepala-aspek', 'aria-hidden': 'true' }, h('span', {}, 'Aspek'), h('span', {}, 'Bobot')), daftar,
      h('p', { style: 'margin:12px 0' }, 'Jumlah bobot: ', total[s.id]), h('button', { type: 'button', class: 'kedua', onclick: () => tambah().nama.focus() }, 'Tambah aspek'));
  });
  return [h('p', {}, `Reviewer memberi skor 1 sampai ${HIBAH_INTERNAL.skala.length} untuk tiap aspek. Kriteria tidak bisa diubah selama ada usulan yang sedang direview.`),
    formulirSimpan(bagian, 'Simpan kriteria', async () => {
      admin.hibah = await kirimAdmin({ aksi: 'admin-hibah-aspek', aspek: Object.fromEntries(Object.entries(baris).map(([id, daftar]) => [id, daftar.map(b => ({ nama: b.nama.value.trim(), bobot: b.bobot.value }))])) });
      if (info) info.hibahInternal = admin.hibah.tahapan;
      tampilKelolaHibah(wadah, 'Kriteria penilaian sudah disimpan.');
    }, g => sesiHabis(wadah, g))];
}

function kelolaAkun(wadah) {
  const { akun } = admin.hibah;
  return [h('div', { class: 'jajar', style: 'margin-bottom:24px' }, h('button', { type: 'button', onclick: () => tampilFormAkun(wadah) }, 'Tambah akun')),
    akun.length ? h('ul', { class: 'daftar kelola' }, akun.map(a => h('li', {}, h('div', {}, h('h3', {}, a.nama), h('small', {}, [a.id, a.prodi, a.reviewer && 'Reviewer', !a.aktif && 'Nonaktif'].filter(Boolean).join(', '))),
      h('button', { type: 'button', class: 'kedua', 'aria-label': 'Ubah ' + a.nama, onclick: () => tampilFormAkun(wadah, a) }, 'Ubah')))) : h('p', {}, 'Belum ada akun.')];
}

function tampilFormAkun(wadah, a) {
  const teks = (nilai, lain) => h('input', { required: true, maxlength: 200, value: nilai || null, ...lain });
  const id = teks(a?.id, { maxlength: 40, disabled: !!a, autocomplete: 'off' }), nama = teks(a?.nama), prodi = teks(a?.prodi, { required: false }), email = teks(a?.email, { type: 'email' });
  const reviewer = h('input', { type: 'checkbox', checked: !!a?.reviewer }), aktif = h('input', { type: 'checkbox', checked: a ? a.aktif : true });
  const selesai = (d, pesan) => {
    admin.hibah = d;
    tampilKelolaHibah(wadah, d.sandi ? `Akun ${nama.value} siap. Kata sandi sementaranya: ${d.sandi}. ${CONTOH_AKTIF ? 'Ini contoh, jadi tidak ada email yang dikirim.' : d.emailTerkirim ? 'Sudah dikirim ke emailnya.' : 'Email gagal dikirim, jadi sampaikan langsung kepada orangnya.'}` : pesan, 'akun');
  };
  const kabar = h('div', { 'aria-live': 'polite' });
  ganti(wadah, kepala(a ? 'Ubah akun' : 'Tambah akun', a ? null : 'Kata sandi sementara dibuat otomatis dan dikirim ke email.'),
    formulirSimpan([medan('akun-id', 'NIDN atau NUPTK', id, { bantuan: a ? null : 'Untuk reviewer dari luar kampus tanpa NIDN, tulis nomor lain, misalnya NIP.' }), medan('akun-nama', 'Nama lengkap dan gelar', nama), medan('akun-prodi', 'Program studi atau asal lembaga', prodi, { opsional: true }), medan('akun-email', 'Email', email),
      h('div', { class: 'isian' }, h('label', { class: 'centang' }, reviewer, 'Dapat ditugaskan sebagai reviewer')), a && h('div', { class: 'isian' }, h('label', { class: 'centang' }, aktif, 'Akun aktif'))],
    'Simpan akun', async () => selesai(await kirimAdmin({ aksi: 'admin-hibah-akun', baru: !a, akun: { id: id.value.trim(), nama: nama.value, prodi: prodi.value, email: email.value.trim(), reviewer: reviewer.checked, aktif: aktif.checked } }), 'Akun sudah disimpan.'),
    g => sesiHabis(wadah, g),
    [h('button', { type: 'button', class: 'kedua', onclick: () => { adaIsian = false; tampilKelolaHibah(wadah); } }, 'Batal'),
      a && h('button', { type: 'button', class: 'kedua', onclick: async e => {
        e.target.disabled = true; kabar.replaceChildren(h('p', { style: 'margin-top:16px' }, 'Membuat kata sandi baru…'));
        try { selesai(await kirimAdmin({ aksi: 'admin-hibah-sandi', id: a.id })); }
        catch (g) { if (!sesiHabis(wadah, g)) { kabar.replaceChildren(kotakGalat(g)); e.target.disabled = false; } }
      } }, 'Buat kata sandi baru')]), kabar);
  aturBalik(wadah, 'Kembali ke akun dosen', () => tampilKelolaHibah(wadah));
}

async function bukaUsulan(wadah, nomor) {
  wadah.replaceChildren(h('p', { role: 'status' }, 'Membuka usulan…'));
  try { tampilKelolaUsulan(wadah, (await kirimAdmin({ aksi: 'admin-hibah-buka', nomor })).rincian); }
  catch (g) { if (!sesiHabis(wadah, g)) gagalMuat(wadah, g, () => muatKelolaHibah(wadah)); }
}

function tampilKelolaUsulan(wadah, r, pesan) {
  const lengkap = r.reviewer.length === 2 && r.reviewer.every(x => x.penilaian);
  const tindakan = (judul, isian, tombol, data, berhasil) => h('details', {}, h('summary', {}, judul), formulirSimpan(isian, tombol, async () => {
    const d = await kirimAdmin({ aksi: 'admin-hibah-proses', nomor: r.nomor, status: r.status, ...data() });
    tampilKelolaUsulan(wadah, d.rincian, berhasil + (CONTOH_AKTIF ? ' Ini contoh, jadi tidak ada email yang dikirim.' : d.emailTerkirim === true ? ' Email sudah dikirim.' : d.emailTerkirim === false ? ' Email gagal dikirim, jadi kabari langsung.' : ''));
  }, g => sesiHabis(wadah, g)));
  const denganCatatan = (id, judul, label, tombol, data, berhasil, opsional) => { const c = area('', !opsional); return tindakan(judul, medan(id, label, c, { opsional }), tombol, () => ({ ...data, catatan: c.value }), berhasil); };

  const tugaskan = () => {
    const pilih = [0, 1].map(i => pilihSatu(r.calon.map(c => [c.id, c.nama]), r.reviewer[i]?.id));
    return tindakan(r.reviewer.length ? 'Ganti reviewer' : 'Berkas lengkap, tugaskan reviewer', r.calon.length < 2 ? h('p', {}, 'Reviewer yang tersedia kurang dari dua. Tambahkan dulu di bagian Akun dosen.')
      : [h('p', { class: 'bantuan' }, 'Pengusul dan anggota timnya tidak muncul di daftar ini.'), pilih.map((el, i) => medan('reviewer-' + (i + 1), 'Reviewer ' + (i + 1), el))],
    'Tugaskan', () => ({ tindakan: 'tugaskan', reviewer1: pilih[0].value, reviewer2: pilih[1].value }), 'Reviewer sudah ditugaskan.');
  };
  const danai = () => {
    const dana = h('input', { inputmode: 'numeric', pattern: '[0-9. ]{1,13}', required: true, title: 'Angka saja, misalnya 5000000' }), c = area('', false);
    return tindakan('Didanai', [medan('dana', 'Dana disetujui (Rp)', dana, { bantuan: 'Angka saja, misalnya 5000000.' }), medan('catatan-danai', 'Catatan untuk pengusul', c, { opsional: true })],
      'Umumkan: didanai', () => ({ tindakan: 'putuskan', didanai: true, dana: dana.value, catatan: c.value }), 'Usulan didanai.');
  };
  const tidak = judul => denganCatatan('catatan-tidak', judul, 'Alasan untuk pengusul', 'Umumkan: tidak didanai', { tindakan: 'putuskan', didanai: false }, 'Usulan tidak didanai.');
  const laporan = t => r[t].status === 'Masuk' && [
    denganCatatan(`terima-${t}`, `Laporan ${t} sesuai`, 'Catatan untuk pengusul', 'Terima laporan', { tindakan: 'laporan', tahap: t, diterima: true }, 'Laporan diterima.', true),
    denganCatatan(`balik-${t}`, `Laporan ${t} perlu diperbaiki`, 'Catatan untuk pengusul', 'Kembalikan ke pengusul', { tindakan: 'laporan', tahap: t, diterima: false }, 'Laporan dikembalikan.')];
  const pilihanTindakan = {
    Diajukan: () => [tugaskan(), denganCatatan('catatan-balik', 'Berkas perlu diperbaiki', 'Catatan untuk pengusul', 'Kembalikan ke pengusul', { tindakan: 'perbaikan' }, 'Usulan dikembalikan ke pengusul.'), tidak('Tidak memenuhi syarat')],
    Direview: () => lengkap ? [danai(), tidak('Tidak didanai')] : tugaskan(),
    Didanai: () => [laporan('kemajuan'), laporan('akhir')],
  }[r.status]?.();

  ganti(wadah, kepala(r.isian[0].nilai, `${r.nomor}, ${r.hibah || 'Hibah internal'}, ${skemaHibah(r.skema).nama}, periode ${r.periode}, dikirim ${r.waktu} WITA`), kotakBerhasil(pesan),
    rincianData([['Status', r.status], ['Pengusul', `${r.nama} (${r.id})`], ['Program studi', r.prodi], ['Email', r.email], r.nilai && lengkap && ['Nilai rata-rata', r.nilai], r.dana && ['Dana disetujui', rupiah(r.dana)], r.catatan && ['Catatan P3M', r.catatan],
      ...r.isian.slice(1).map(x => [x.label, x.nilai && (x.berkas ? tautanAman(x.nilai, 'Buka berkas') : x.rupiah ? rupiah(x.nilai) : x.nilai)])]),
    r.reviewer.length > 0 && [h('h2', { class: 'judul-sop' }, 'Penilaian'), r.reviewer.map((x, i) => rincianData([[`Reviewer ${i + 1}`, x.nama],
      ...(x.penilaian ? [['Nilai', `${x.penilaian.nilai} (${x.penilaian.skor.map(a => `${a.nama}: ${a.skor}`).join('; ')})`], ['Rekomendasi', x.penilaian.rekomendasi], ['Komentar', x.penilaian.komentar], x.penilaian.catatan && ['Catatan untuk P3M', x.penilaian.catatan]] : [['Penilaian', 'Belum masuk']])]))],
    ['kemajuan', 'akhir'].map(t => r[t].status && [h('h2', { class: 'judul-sop' }, 'Laporan ' + t), rincianData([['Status', r[t].status], ['Ringkasan', r[t].ringkasan], ['Luaran', r[t].luaran], ['Berkas', tautanAman(r[t].berkas, 'Buka berkas')], r[t].catatan && ['Catatan P3M', r[t].catatan]])]),
    pilihanTindakan && [pilihanTindakan].flat(Infinity).some(Boolean) && [h('h2', { style: 'margin:32px auto 14px' }, 'Tindakan'), pilihanTindakan]);
  aturBalik(wadah, 'Kembali ke daftar usulan', () => muatKelolaHibah(wadah));
}
