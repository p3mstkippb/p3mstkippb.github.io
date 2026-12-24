const CONTOH_AKTIF = !ALAMAT_API;
const MB = 1024 * 1024, BATAS_MB = 20;
const isi = document.getElementById('isi');
let info = null;        // { pengumuman, hibah }
let galatInfo = false;
let adaIsian = false;   // formulir sedang diisi dan belum terkirim

// Membuat elemen. Teks selalu dimasukkan sebagai teks, bukan HTML.
function h(tag, atribut, ...anak) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(atribut || {})) {
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (v === true) el.setAttribute(k, '');
    else if (v !== false && v != null) el.setAttribute(k, v);
  }
  el.append(...anak.flat(Infinity).filter(a => a != null && a !== false));
  return el;
}

// ---------- Data ----------

async function kirim(data) {
  const jawaban = await fetch(ALAMAT_API, data ? { method: 'POST', body: JSON.stringify(data) } : undefined);
  if (!jawaban.ok) throw new Error('HTTP ' + jawaban.status);
  const hasil = await jawaban.json();
  if (!hasil.ok) throw Object.assign(new Error(hasil.pesan), { pesan: hasil.pesan, kode: hasil.kode });
  return hasil;
}

const pesanGalat = g => g.pesan || 'Tidak dapat terhubung ke server P3M. Periksa koneksi internet, lalu coba lagi.';

async function muatInfo() {
  if (CONTOH_AKTIF) { terimaInfo(CONTOH); return; }
  try { const lama = JSON.parse(localStorage.getItem('p3m-info')); if (lama) { terimaInfo(lama); gambarUlang(); } } catch {}
  try {
    const baru = await kirim();
    try { localStorage.setItem('p3m-info', JSON.stringify(baru)); } catch {}
    terimaInfo(baru);
  } catch (g) { console.error(g); galatInfo = !info; }
}

function terimaInfo(data) {
  const terbaru = (a, b) => b.Tanggal.localeCompare(a.Tanggal);
  const dengan = (awalan, daftar) => daftar.map(x => ({ ...x, alamat: awalan + siput(x.Judul) }));
  info = {
    pengumuman: dengan('p-', data.pengumuman).sort((a, b) => (b.Sematkan === true) - (a.Sematkan === true) || terbaru(a, b)),
    format: data.format || info?.format || {},
    jurnal: data.jurnal || info?.jurnal || {},
    hibahInternal: data.hibahInternal || info?.hibahInternal,
    hibah: dengan('h-', data.hibah).map(x => ({ ...x, Jenis: x.Jenis === 'Internal' ? 'Internal' : 'Eksternal' })).sort(terbaru),
  };
}

const siput = t => t.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 70);
const hariLokal = t => { const [y, m, d] = t.split('-').map(Number); return new Date(y, m - 1, d); };
const tanggal = t => /^\d{4}-\d\d-\d\d$/.test(t) ? hariLokal(t).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }) : t;

function sisaWaktu(batas) {
  if (!/^\d{4}-\d\d-\d\d$/.test(batas)) return batas ? h('span', {}, 'Batas: ' + batas) : null;
  const kini = new Date(); kini.setHours(0, 0, 0, 0);
  const hari = Math.round((hariLokal(batas) - kini) / 864e5);
  if (hari < 0) return h('span', { class: 'sisa lewat' }, 'Ditutup ' + tanggal(batas));
  return h('span', { class: 'sisa' + (hari <= 7 ? ' dekat' : '') }, `Batas ${tanggal(batas)} (${hari ? hari + ' hari lagi' : 'hari ini'})`);
}

// ---------- Potongan tampilan ----------

function daftarInfo(daftar, kosong) {
  if (galatInfo) return h('p', {}, 'Informasi belum dapat dimuat. Periksa koneksi internet, lalu muat ulang halaman.');
  if (!info) return h('p', { role: 'status' }, 'Memuat informasi…');
  if (!daftar.length) return h('p', {}, kosong);
  return h('ul', { class: 'daftar' }, daftar.map(x => h('li', {}, h('a', { href: '#' + x.alamat },
    h('small', {}, tanggal(x.Tanggal), h('br'), x.Sematkan ? 'Penting' : x.Kategori || x.Untuk || ''),
    h('div', {}, h('h3', {}, x.Judul), 'Batas waktu' in x && h('small', {}, x.Penyelenggara, ' ', sisaWaktu(x['Batas waktu'])),
      h('p', { class: 'ringkas' }, x.Isi))))));
}

const daftarLayanan = daftar => h('div', { class: 'layanan' }, daftar.map(f =>
  h('a', { href: '#' + f.id }, h('h3', {}, f.nama), h('p', {}, f.ringkas))));

const kepala = (judul, pengantar) => h('div', {}, h('h1', { tabindex: -1 }, judul), pengantar && h('p', { class: 'pengantar' }, pengantar));
const untuk = siapa => FORMULIR.filter(f => f.untuk === siapa);

const halamanLayanan = (siapa, pengantar) => [h('section', { class: 'pita' }, kepala('Layanan ' + siapa, pengantar),
  [...new Set(untuk(siapa).map(f => f.kelompok))].map(k =>
    h('div', { class: 'kelompok' }, h('h2', {}, k), daftarLayanan(untuk(siapa).filter(f => f.kelompok === k)))))];

const alamatFormat = x => info?.format[x.id]?.alamat || x.id + '.docx';

function halamanKi() {
  return [h('section', { class: 'pita' }, kepala('Sentra KI', 'Pendaftaran kekayaan intelektual dosen dan mahasiswa ke DJKI melalui P3M. Tidak perlu akun.'),
    h('div', { class: 'jurnal' }, untuk('ki').map(f => h('div', {}, h('h2', {}, f.nama), h('p', {}, f.ringkas),
      h('p', { style: 'margin-top:12px' }, h('strong', {}, 'Siapkan: '), f.siapkan),
      h('p', { style: 'margin-top:12px' }, h('strong', {}, 'Biaya DJKI: '), f.biaya),
      h('p', { style: 'margin-top:12px' }, h('strong', {}, 'Unduh formulir:')),
      h('ul', { class: 'langkah' }, FORMAT_BERKAS.filter(x => x.untuk === f.id).map(x => h('li', {}, h('a', { href: alamatFormat(x), target: '_blank', rel: 'noopener' }, x.nama)))),
      h('div', { class: 'jajar' }, h('a', { class: 'tombol', href: '#' + f.id }, 'Ajukan ' + f.nama.toLowerCase()))))),
    h('h2', { class: 'judul-sop' }, 'Sebelum mengajukan'),
    h('ul', { class: 'langkah' },
      h('li', {}, 'Daftarkan invensi dan desain sebelum dipublikasikan. Berkasnya hanya dibuka admin dan Ketua P3M.'),
      h('li', {}, 'Karya yang dibiayai STKIP Paris Barantai dipegang haknya oleh STKIP. Nama pencipta, pendesain, atau inventor tetap dicantumkan.'),
      h('li', {}, 'Biaya di atas adalah tarif lembaga pendidikan dan dapat berubah. P3M mengeceknya lagi di DJKI sebelum pembayaran.'),
      h('li', {}, 'Untuk merek dan jenis KI lain, hubungi admin P3M lewat WhatsApp ', h('a', { href: 'https://wa.me/6285117028727', target: '_blank', rel: 'noopener' }, '0851-1702-8727'), '.')),
    h('p', { style: 'margin-top:20px' }, h('a', { href: '#sop-ki' }, 'Lihat diagram alur Sentra KI')))];
}

const peranDibuka = j => PERAN_JURNAL.filter(p => info?.jurnal[j.id]?.[p]);

const HIBAH = {
  Internal: 'Hibah yang dibuka oleh STKIP Paris Barantai sendiri.',
  Eksternal: 'Hibah dari kementerian dan lembaga lain di luar kampus.',
};

const halamanHibah = jenis => [h('section', { class: 'pita' },
  h('p', { class: 'meta' }, h('a', { href: '#hibah' }, 'Semua hibah')), kepala('Hibah ' + jenis.toLowerCase(), HIBAH[jenis]),
  h('div', { style: 'margin-top:28px' }, daftarInfo(info?.hibah.filter(x => x.Jenis === jenis), jenis === 'Internal' ? 'Belum ada pengumuman hibah internal.' : 'Belum ada hibah eksternal yang dibuka.')),
  jenis === 'Internal' && bagianHibahInternal())];

function ombak() {
  const wadah = h('div');
  wadah.innerHTML = `<svg class="ombak" viewBox="0 0 1200 150" preserveAspectRatio="none" aria-hidden="true">
    <path fill="none" stroke="#c9a141" stroke-width="4" d="M0 22q75-22 150 0t150 0 150 0 150 0 150 0 150 0 150 0 150 0"/>
    <path fill="#96505c" d="M0 55q100-30 200 0t200 0 200 0 200 0 200 0 200 0V150H0Z"/>
    <path fill="#3d0a15" d="M0 88q75-26 150 0t150 0 150 0 150 0 150 0 150 0 150 0 150 0V150H0Z"/>
    <path fill="#5a1120" d="M0 122q100-24 200 0t200 0 200 0 200 0 200 0 200 0V151H0Z"/></svg>`;
  return wadah.firstChild;
}

// ---------- Halaman ----------

const HALAMAN = {
  beranda: () => [
    h('section', { class: 'pita', style: 'padding-bottom:0' }, h('div', { class: 'sampul' },
      h('div', {}, h('h1', { tabindex: -1 }, 'Pusat Penelitian dan Pengabdian kepada Masyarakat'),
        h('p', {}, 'Pengumuman, info hibah, dan layanan surat untuk mahasiswa dan dosen STKIP Paris Barantai.'),
        h('div', { class: 'jajar' }, h('a', { class: 'tombol', href: '#mahasiswa' }, 'Layanan mahasiswa'), h('a', { class: 'tombol kedua', href: '#dosen' }, 'Layanan dosen'))),
      h('img', { src: 'logo-p3m.svg', alt: '' }))),
    ombak(),
    h('section', { class: 'pita gelap' },
      h('div', { class: 'kepala' }, h('h2', {}, 'Pengumuman terbaru'), h('a', { href: '#pengumuman' }, 'Semua pengumuman')),
      daftarInfo(info?.pengumuman.slice(0, 4), 'Belum ada pengumuman.')),
    h('section', { class: 'pita' },
      h('div', { class: 'kepala' }, h('h2', {}, 'SOP layanan')), daftarSop()),
    h('section', { class: 'pita' },
      h('div', { class: 'kepala' }, h('h2', {}, 'Info hibah'), h('a', { href: '#hibah' }, 'Semua info hibah')),
      daftarInfo(info?.hibah.slice(0, 3).map(x => ({ ...x, Untuk: [x.Jenis, x.Untuk].filter(Boolean).join(', ') })), 'Belum ada info hibah.')),
  ],

  sop: () => [h('section', { class: 'pita' }, kepala('SOP layanan', 'Alur setiap layanan P3M, dari pengajuan sampai selesai.'), h('div', { style: 'margin-top:28px' }, daftarSop()))],

  pengumuman: () => {
    const wadah = h('div');
    const kategori = [...new Set((info?.pengumuman || []).map(x => x.Kategori).filter(Boolean))].sort();
    const kata = h('input', { id: 'kata', type: 'search', oninput: saring });
    const pilih = h('select', { id: 'kategori', onchange: saring }, h('option', { value: '' }, 'Semua kategori'), kategori.map(k => h('option', {}, k)));
    function saring() {
      const q = kata.value.trim().toLowerCase();
      wadah.replaceChildren(daftarInfo((info?.pengumuman || []).filter(x =>
        (!pilih.value || x.Kategori === pilih.value) && (x.Judul + ' ' + x.Isi).toLowerCase().includes(q)),
      q || pilih.value ? 'Tidak ada pengumuman yang cocok.' : 'Belum ada pengumuman.'));
    }
    saring();
    return [h('section', { class: 'pita' }, kepala('Pengumuman'),
      h('div', { class: 'cari' }, h('div', {}, h('label', { for: 'kata' }, 'Cari pengumuman'), kata), h('div', {}, h('label', { for: 'kategori' }, 'Kategori'), pilih)), wadah)];
  },

  hibah: () => [
    h('section', { class: 'pita' }, kepala('Hibah', 'Pilih jenis hibah penelitian dan pengabdian.'),
      h('div', { class: 'layanan', style: 'margin-top:28px' }, Object.entries(HIBAH).map(([k, v]) =>
        h('a', { href: '#hibah-' + k.toLowerCase() }, h('h2', {}, 'Hibah ' + k.toLowerCase()), h('p', {}, v))))),
  ],

  'hibah-internal': () => halamanHibah('Internal'),

  'hibah-eksternal': () => halamanHibah('Eksternal'),

  'hibah-masuk': () => halamanDosen(),

  mahasiswa: () => halamanLayanan('mahasiswa', 'Tidak perlu akun. Isi formulir, unggah berkas, lalu simpan nomor pendaftaran.'),

  dosen: () => halamanLayanan('dosen', 'Ajukan surat tugas atau klaim publikasi, lalu simpan nomor pendaftaran.'),

  jurnal: () => [h('section', { class: 'pita' }, kepala('Jurnal', 'Jurnal ilmiah STKIP Paris Barantai.'),
    h('div', { class: 'jurnal' }, JURNAL.map(j => h('div', {}, h('h2', {}, j.nama), h('p', {}, j.ringkas),
      h('div', { class: 'jajar' }, h('a', { class: 'tombol', href: j.alamat, target: '_blank', rel: 'noopener' }, 'Buka ' + j.nama.replace('J', 'j')),
        peranDibuka(j).map(p => h('a', { class: 'tombol kedua', href: `#daftar-${j.id}/${p}` }, 'Daftar sebagai ' + p.toLowerCase()))),
      info && h('p', { class: 'bantuan' }, !peranDibuka(j).length ? 'Pendaftaran reviewer dan editor sedang ditutup.' : info.jurnal[j.id].batas && 'Pendaftaran dibuka sampai ' + tanggal(info.jurnal[j.id].batas) + '.')))))],

  'sentra-ki': () => halamanKi(),

  survei: () => halamanSurvei(),

  admin: () => halamanAdmin(),

  status: () => {
    const nomor = h('input', { id: 'nomor', autocomplete: 'off', required: true, placeholder: 'IZN-2612-AB3CD' });
    const induk = h('input', { id: 'induk', autocomplete: 'off', required: true });
    const tombol = h('button', {}, 'Cek status');
    const hasil = h('div', { role: 'status' });
    const gagal = g => hasil.replaceChildren(h('div', { class: 'kotak galat' }, h('p', {}, pesanGalat(g))));
    const pemohon = (aksi, lain) => kirim({ aksi, nomor: nomor.value, nomor_induk: induk.value, ...lain });
    const perbaiki = async e => {
      e.target.disabled = true;
      try {
        const p = await pemohon('perbaikan-buka');
        isi.replaceChildren(...halamanFormulir(FORMULIR.find(f => f.id === p.formulir), p));
        scrollTo(0, 0); isi.querySelector('h1').focus({ preventScroll: true });
      } catch (g) { gagal(g); }
    };
    const unduh = async e => {
      const t = e.target; t.disabled = true; t.textContent = 'Mengunduh…';
      try {
        const d = await pemohon('unduh-surat');
        const alamat = URL.createObjectURL(new Blob([Uint8Array.from(atob(d.data), c => c.charCodeAt(0))], { type: 'application/pdf' }));
        h('a', { href: alamat, download: d.nama }).click();
        setTimeout(() => URL.revokeObjectURL(alamat), 60000);
        t.disabled = false; t.textContent = 'Unduh lagi';
      } catch (g) { gagal(g); }
    };
    const cek = async e => {
      e.preventDefault();
      if (CONTOH_AKTIF) {
        const kabar = h('p', { class: 'bantuan', role: 'status' });
        hasil.replaceChildren(h('div', { class: 'kotak' }, h('p', {}, 'Contoh hasil: surat izin penelitian'), siapDicetak(() => { kabar.textContent = 'Ini contoh, jadi suratnya tidak diunduh.'; }), kabar));
        return;
      }
      tombol.disabled = true; hasil.replaceChildren(h('p', {}, 'Memeriksa…'));
      try {
        const d = await pemohon('status');
        if (d.ki) { hasil.replaceChildren(h('div', { class: 'kotak' }, statusKi({ ...d, perbaiki, unduh }))); tombol.disabled = false; return; }
        if (d.klaim) { hasil.replaceChildren(h('div', { class: 'kotak' }, statusKlaim({ ...d, perbaiki, unduh }, pemohon, cek))); tombol.disabled = false; return; }
        hasil.replaceChildren(h('div', { class: 'kotak' }, h('p', {}, d.layanan), !d.siapCetak && h('p', { class: 'nomor' }, d.status), h('p', {}, 'Dikirim ' + d.waktu + ' WITA'), d.siapCetak && siapDicetak(unduh), d.catatan && h('p', {}, 'Catatan P3M: ' + d.catatan),
          d.status === 'Perlu perbaikan' && h('button', { type: 'button', style: 'margin-top:16px', onclick: perbaiki }, 'Perbaiki permohonan'),
          d.adaSurat && h('button', { type: 'button', style: 'margin-top:16px', onclick: unduh }, 'Unduh dokumen'),
          d.status === 'Selesai' && h('p', { style: 'margin-top:16px' }, h('a', { href: '#survei' }, 'Nilai pelayanan kami'))));
      } catch (g) { gagal(g); }
      tombol.disabled = false;
    };
    return [h('section', { class: 'pita sempit' }, kepala('Cek status permohonan'),
      h('p', { class: 'bantuan', style: 'margin-top:12px' }, 'Email dari P3M kadang masuk ke folder Spam. Hasil yang sama selalu bisa dilihat di sini.'),
      h('form', { onsubmit: cek }, h('div', { class: 'isian' }, h('label', { for: 'nomor' }, 'Nomor pendaftaran'), nomor),
        h('div', { class: 'isian' }, h('label', { for: 'induk' }, 'NIM, NIDN, NUPTK, atau NIP'), induk), tombol), hasil)];
  },
};

// Berkas sudah diterima P3M. Pemohon mencetak suratnya, lalu membawanya untuk dilengkapi.
const siapDicetak = unduh => [h('p', { class: 'nomor' }, 'Surat siap dicetak'),
  h('ol', { class: 'langkah' }, h('li', {}, 'Unduh surat, lalu cetak.'), h('li', {}, 'Bawa cetakannya ke P3M untuk diberi nomor, tanda tangan, dan stempel.'),
    h('li', {}, 'P3M melayani Senin sampai Jumat, kecuali hari libur, pukul 08.30–11.45 dan 14.30–16.00 WITA.')),
  h('button', { type: 'button', style: 'margin-top:16px', onclick: unduh }, 'Unduh surat')];

const rupiah = n => 'Rp' + Number(n).toLocaleString('id-ID');

// Klaim publikasi: setelah disetujui, dosen melihat besaran insentif dan mengirim rekening atau datang ke P3M.
function statusKlaim(d, pemohon, muatUlang) {
  const { insentif, cara, rekening } = d.klaim;
  const judul = { Diproses: 'Sedang divalidasi P3M', 'Menunggu pimpinan': 'Menunggu persetujuan pimpinan', Disetujui: 'Klaim diterima' }[d.status] || d.status;
  return [h('p', {}, d.layanan), h('p', { class: 'nomor' }, judul), h('p', {}, 'Dikirim ' + d.waktu + ' WITA'),
    d.catatan && h('p', {}, (d.status === 'Ditolak' ? 'Alasan: ' : 'Catatan P3M: ') + d.catatan),
    d.status === 'Diproses' && h('p', {}, 'Berkas Anda sudah sesuai. Hasil validasinya dikirim lewat email.'),
    d.status === 'Menunggu pimpinan' && h('p', {}, 'P3M sudah menerima klaim Anda. Sekarang klaim direviu pimpinan STKIP Paris Barantai. Hasilnya dikirim lewat email.'),
    insentif && h('p', { style: 'margin-top:12px' }, 'Insentif: ', h('strong', {}, rupiah(insentif)), `, ${cara.toLowerCase()}.`),
    d.status === 'Disetujui' && (cara === 'Tunai'
      ? h('p', {}, 'Silakan datang ke P3M untuk menerimanya, Senin sampai Jumat, kecuali hari libur, pukul 08.30–11.45 dan 14.30–16.00 WITA.')
      : formulirRekening(rekening, pemohon, muatUlang)),
    d.status === 'Perlu perbaikan' && h('button', { type: 'button', style: 'margin-top:16px', onclick: d.perbaiki }, 'Perbaiki permohonan'),
    d.adaSurat && h('button', { type: 'button', style: 'margin-top:16px', onclick: d.unduh }, 'Unduh bukti'),
    d.status === 'Selesai' && h('p', { style: 'margin-top:16px' }, h('a', { href: '#survei' }, 'Nilai pelayanan kami'))];
}

function statusKi(d) {
  const { pemegang, biaya, nomor, tanggal: tgl } = d.ki;
  return [h('p', {}, d.layanan), h('p', { class: 'nomor' }, d.status === 'Diproses' ? 'Berkas diterima' : d.status), h('p', {}, 'Dikirim ' + d.waktu + ' WITA'),
    d.catatan && h('p', {}, (d.status === 'Ditolak' ? 'Alasan: ' : 'Catatan P3M: ') + d.catatan),
    pemegang && h('p', {}, 'Pemegang hak: ' + pemegang),
    d.status === 'Diproses' && h('p', {}, pemegang === PEMEGANG_HAK[0]
      ? 'P3M meneruskan surat Anda untuk ditandatangani pimpinan, lalu mengajukannya ke DJKI. Anda tidak perlu datang ke P3M.'
      : 'P3M akan mengajukannya ke DJKI.'),
    d.status === 'Diproses' && biaya === 'Pemohon' && h('p', {}, 'Biaya DJKI ditanggung pemohon. Admin P3M akan memberitahukan jumlah dan cara membayarnya.'),
    nomor && h('p', {}, `Nomor permohonan DJKI: ${nomor}, ${tanggal(tgl)}`),
    d.status === 'Perlu perbaikan' && h('button', { type: 'button', style: 'margin-top:16px', onclick: d.perbaiki }, 'Perbaiki permohonan'),
    d.adaSurat && h('button', { type: 'button', style: 'margin-top:16px', onclick: d.unduh }, 'Unduh sertifikat'),
    d.status === 'Selesai' && h('p', { style: 'margin-top:16px' }, h('a', { href: '#survei' }, 'Nilai pelayanan kami'))];
}

function formulirRekening(rekening, pemohon, selesai) {
  const medan = (id, label, lain) => [h('label', { for: id }, label), h('input', { id, required: true, maxlength: 100, autocomplete: 'off', ...lain })];
  const bank = medan('bank', 'Nama bank'), nomor = medan('nomor-rekening', 'Nomor rekening', { inputmode: 'numeric' }), pemilik = medan('pemilik', 'Nama pemilik rekening');
  const kabar = h('div', { role: 'status' }), tombol = h('button', {}, 'Kirim rekening');
  return [h('p', { style: 'margin-top:12px' }, rekening ? `Rekening sudah diterima: ${rekening}. P3M akan mentransfer insentifnya. Isi lagi hanya jika ada yang salah.` : 'Kirim rekening untuk menerima transfer insentif.'),
    h('form', { style: 'margin-top:16px', onsubmit: async e => {
      e.preventDefault();
      tombol.disabled = true; kabar.replaceChildren(h('p', { style: 'margin-top:12px' }, 'Menyimpan…'));
      try {
        await pemohon('rekening', { bank: bank[1].value, rekening: nomor[1].value, pemilik: pemilik[1].value });
        await selesai(e);
      } catch (g) { kabar.replaceChildren(h('div', { class: 'kotak galat' }, h('p', {}, pesanGalat(g)))); tombol.disabled = false; }
    } }, [bank, nomor, pemilik].map(m => h('div', { class: 'isian' }, m)), tombol), kabar];
}

function halamanSurvei() {
  const pilihan = (nama, daftar) => h('div', { class: 'pilihan' }, daftar.map(([nilai, teks]) =>
    h('label', {}, h('input', { type: 'radio', name: nama, value: nilai, required: true }), h('span', {}, teks))));
  const saran = h('textarea', { id: 'saran', maxlength: 1000 });
  const jebakan = h('input', { name: 'situs', tabindex: -1, autocomplete: 'off' });
  const tombol = h('button', {}, 'Kirim penilaian');
  const kabar = h('div', { role: 'status' });
  const kirimSurvei = async e => {
    e.preventDefault();
    const data = new FormData(e.target);
    tombol.disabled = true; kabar.replaceChildren(h('p', { style: 'margin-top:16px' }, 'Mengirim…'));
    try {
      if (!CONTOH_AKTIF) await kirim({ aksi: 'survei', responden: data.get('responden'), nilai: Object.fromEntries(SURVEI.butir.map(b => [b.id, Number(data.get(b.id))])), saran: saran.value, situs: jebakan.value });
      const judul = h('h1', { tabindex: -1 }, 'Terima kasih');
      isi.replaceChildren(h('section', { class: 'pita sempit' }, judul, h('p', { class: 'pengantar' }, CONTOH_AKTIF ? 'Ini hanya contoh. Penilaian tidak dikirim.' : 'Penilaian Anda sudah tersimpan dan membantu P3M memperbaiki pelayanan.')));
      scrollTo(0, 0); judul.focus();
    } catch (g) { kabar.replaceChildren(h('div', { class: 'kotak galat' }, h('p', {}, pesanGalat(g)))); tombol.disabled = false; }
  };
  return [h('section', { class: 'pita sempit' }, kepala('Survei kepuasan pelayanan', 'Enam penilaian singkat. Nama dan nomor induk tidak diminta.'),
    h('form', { onsubmit: kirimSurvei }, h('fieldset', {}, h('legend', {}, 'Anda sebagai'), pilihan('responden', SURVEI.responden.map(x => [x, x]))),
      SURVEI.butir.map(b => h('fieldset', {}, h('legend', {}, b.tanya), pilihan(b.id, SURVEI.skala.map((x, i) => [i + 1, x])))),
      h('div', { class: 'isian' }, h('label', { for: 'saran' }, 'Saran', h('span', {}, ' (boleh kosong)')), saran),
      h('div', { class: 'jebakan', 'aria-hidden': 'true' }, jebakan), tombol), kabar)];
}

function halamanInfo(x) {
  const tautan = /^https?:\/\//i.test(x.Tautan) && x.Tautan;
  const teks = `${x.Judul}\n${location.href}`;
  return [h('article', { class: 'pita sempit' },
    h('p', { class: 'meta' }, [tanggal(x.Tanggal), x.Jenis && 'Hibah ' + x.Jenis.toLowerCase(), x.Kategori, x.Penyelenggara, x.Untuk && 'Untuk ' + x.Untuk.toLowerCase()].filter(Boolean).join(', ')),
    h('h1', { tabindex: -1, style: 'margin-top:8px' }, x.Judul),
    x['Batas waktu'] && h('p', { style: 'margin-top:12px' }, sisaWaktu(x['Batas waktu'])),
    h('div', { class: 'artikel' }, x.Isi),
    h('div', { class: 'jajar' }, tautan && h('a', { class: 'tombol', href: tautan, target: '_blank', rel: 'noopener' }, 'Buka tautan atau lampiran'),
      h('a', { class: 'tombol kedua', href: 'https://wa.me/?text=' + encodeURIComponent(teks), target: '_blank', rel: 'noopener' }, 'Bagikan ke WhatsApp')))];
}

// ---------- Formulir ----------

// awal: isian yang sudah dipilihkan. perbaikan: data dari server saat pemohon memperbaiki permohonan yang dikembalikan.
function halamanFormulir(f, perbaikan, awal = {}) {
  const sudahAda = x => perbaikan?.berkas.includes(x.id);
  const semua = [...IDENTITAS[f.untuk], ...f.isian];
  const kontrol = {}, pesan = {};
  const bolehKosong = x => x.opsional && !(x.wajibJika && kontrol[x.wajibJika.id].value === x.wajibJika.nilai);

  function buatIsian(x) {
    const id = 'f-' + x.id;
    const umum = { id, name: x.id, 'aria-describedby': id + '-pesan', onchange: () => periksa(x),
      // Pesan galat dihapus saat diketik, supaya tombol tidak bergeser tepat ketika ditekan.
      oninput: () => { if (kontrol[x.id].hasAttribute('aria-invalid')) periksa(x); } };
    kontrol[x.id] = x.jenis === 'pilih' ? h('select', umum, h('option', { value: '' }, 'Pilih'), x.pilihan.map(p => h('option', {}, p)))
      : x.jenis === 'panjang' ? h('textarea', { ...umum, maxlength: 3000 })
      : x.jenis === 'berkas' ? h('input', { ...umum, type: 'file', accept: x.terima })
      : h('input', { ...umum, maxlength: 300, inputmode: x.jenis === 'persen' ? 'decimal' : null, type: { email: 'email', hp: 'tel', tanggal: 'date' }[x.jenis] || 'text' });
    pesan[x.id] = h('p', { class: 'salah', id: id + '-pesan' });
    const bantuan = x.bantuan || (x.jenis === 'berkas' && `${x.terima.replaceAll('.', '').toUpperCase().split(',').join(', ')}, paling besar ${BATAS_MB} MB.`);
    return h('div', { class: 'isian' }, h('label', { for: id }, x.label, (x.opsional || sudahAda(x)) && h('span', {}, sudahAda(x) ? ' (sudah ada, pilih hanya jika diganti)' : ` (${x.wajibJika?.teks || 'boleh kosong'})`)), bantuan && h('p', { class: 'bantuan' }, bantuan), kontrol[x.id], pesan[x.id]);
  }

  function periksa(x) {
    const el = kontrol[x.id], nilai = el.value.trim(), berkas = el.files?.[0];
    let salah = '';
    if (!nilai) salah = bolehKosong(x) || sudahAda(x) ? '' : x.label + ' belum diisi.';
    else if (x.jenis === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(nilai)) salah = 'Alamat email belum benar.';
    else if (x.jenis === 'persen' && !(/^\d{1,3}([.,]\d{1,2})?$/.test(nilai) && parseFloat(nilai.replace(',', '.')) <= 100)) salah = 'Tulis angka saja, misalnya 18 atau 18,5.';
    else if (x.jenis === 'hp' && !/^\+?[0-9 \-]{9,20}$/.test(nilai)) salah = 'Nomor WhatsApp hanya berisi angka, misalnya 081234567890.';
    else if (x.id === 'selesai' && kontrol.mulai?.value > nilai) salah = 'Tanggal selesai tidak boleh sebelum tanggal mulai.';
    else if (berkas && !x.terima.split(',').some(a => berkas.name.toLowerCase().endsWith(a))) salah = 'Format berkas tidak sesuai.';
    else if (berkas && !berkas.size) salah = 'Berkas ini kosong.';
    else if (berkas && berkas.size > BATAS_MB * MB) salah = `Berkas lebih besar dari ${BATAS_MB} MB. Perkecil dulu, lalu pilih lagi.`;
    pesan[x.id].className = 'salah';
    pesan[x.id].textContent = salah;
    salah ? el.setAttribute('aria-invalid', 'true') : el.removeAttribute('aria-invalid');
    return !salah;
  }

  const jebakan = h('input', { name: 'situs', tabindex: -1, autocomplete: 'off' });
  const setuju = h('input', { type: 'checkbox', id: 'setuju', 'aria-describedby': 'setuju-pesan' });
  const pesanSetuju = h('p', { class: 'salah', id: 'setuju-pesan' });
  const tombol = h('button', {}, perbaikan ? 'Kirim perbaikan' : f.untuk === 'jurnal' ? 'Kirim pendaftaran' : 'Kirim permohonan');
  const kabar = h('div', { role: 'status', 'aria-live': 'polite' });
  const bagian = (judul, daftar) => daftar.length > 0 && h('fieldset', {}, h('legend', {}, judul), daftar.map(buatIsian));
  const teksKe = { diri: bagian('Data diri', IDENTITAS[f.untuk]), data: bagian(f.untuk === 'jurnal' ? 'Data pendaftaran' : 'Data permohonan', f.isian.filter(x => x.jenis !== 'berkas')) };
  Object.entries(perbaikan ? perbaikan.isian : awal).forEach(([k, v]) => { kontrol[k].value = v; });
  let sesi = null; // terisi setelah data tersimpan, supaya unggahan yang putus dapat dilanjutkan

  async function serahkan(e) {
    e.preventDefault();
    const salah = semua.filter(x => !(sesi?.sudah.has(x.id)) && !periksa(x));
    pesanSetuju.textContent = setuju.checked ? '' : 'Beri tanda centang untuk melanjutkan.';
    if (salah.length) { kontrol[salah[0].id].focus(); return; }
    if (!setuju.checked) { setuju.focus(); return; }
    if (CONTOH_AKTIF) { adaIsian = false; selesai('CONTOH-2612-AB3CD', f.isian.filter(x => kontrol[x.id].files?.[0]).map(x => x.label), true); return; }

    tombol.disabled = true;
    const lapor = (t, ...lain) => kabar.replaceChildren(h('p', { style: 'margin-top:16px' }, t), ...lain.filter(Boolean));
    const daftarUnggah = (berkas, kini) => h('ul', { class: 'berkas' }, berkas.map(b => sesi.sudah.has(b.id) ? tandaTersimpan(b.label)
      : h('li', { class: b === kini ? 'proses' : 'antre' }, b.label, h('small', {}, b === kini ? 'Mengunggah…' : 'Menunggu'))));
    try {
      if (!sesi) {
        lapor('Menyimpan data…');
        const isian = Object.fromEntries(semua.filter(x => x.jenis !== 'berkas').map(x => [x.id, kontrol[x.id].value.trim()]));
        if (perbaikan) await kirim({ aksi: 'perbaikan-data', kunci: perbaikan.kunci, isian });
        sesi = { ...(perbaikan || await kirim({ aksi: 'daftar', formulir: f.id, isian, situs: jebakan.value })), sudah: new Set() };
        teksKe.diri.disabled = teksKe.data.disabled = true;
        semua.filter(x => x.jenis !== 'berkas').forEach(x => sesi.sudah.add(x.id));
      }
      const berkas = semua.filter(x => x.jenis === 'berkas' && kontrol[x.id].files[0]);
      for (const x of berkas) {
        if (sesi.sudah.has(x.id)) continue;
        lapor('Mengunggah berkas. Jangan tutup halaman ini.', daftarUnggah(berkas, x));
        const file = kontrol[x.id].files[0];
        await kirim({ aksi: 'berkas', kunci: sesi.kunci, kolom: x.id, nama: file.name, data: await keBase64(file) });
        sesi.sudah.add(x.id); kontrol[x.id].disabled = true;
        pesan[x.id].className = 'sukses'; pesan[x.id].textContent = 'Tersimpan di P3M';
      }
      lapor('Menyelesaikan permohonan…', berkas.length && daftarUnggah(berkas));
      const hasil = await kirim({ aksi: 'selesai', kunci: sesi.kunci });
      adaIsian = false;
      selesai(hasil.nomor, hasil.berkas || []);
    } catch (g) {
      console.error(g);
      kabar.replaceChildren(h('div', { class: 'kotak galat' }, h('p', {}, pesanGalat(g)), sesi && h('p', {}, 'Data Anda sudah tersimpan. Tekan tombol di atas untuk melanjutkan unggahan.')));
      if (sesi) tombol.textContent = 'Lanjutkan unggahan';
    }
    tombol.disabled = false;
  }

  function selesai(nomor, berkas, contoh) {
    const salin = h('button', { class: 'kedua', type: 'button', onclick: async () => {
      try { await navigator.clipboard.writeText(nomor); salin.textContent = 'Tersalin'; } catch { salin.textContent = 'Salin manual nomor di atas'; }
    } }, 'Salin nomor');
    const judul = h('h1', { tabindex: -1 }, contoh ? 'Contoh permohonan terkirim' : perbaikan ? 'Perbaikan terkirim' : 'Permohonan terkirim');
    isi.replaceChildren(h('section', { class: 'pita sempit' }, judul, h('div', { class: 'kotak' }, h('p', {}, 'Nomor pendaftaran'), h('p', { class: 'nomor' }, nomor),
      h('p', {}, contoh ? 'Ini hanya contoh. Tidak ada data yang dikirim.' : 'Simpan nomor ini. Anda memerlukannya bersama NIM, NIDN, NUPTK, atau NIP untuk mengecek status.'),
      !contoh && h('p', {}, 'Kabar berikutnya dikirim ke email Anda. Jika tidak ada di kotak masuk, periksa folder Spam.'),
      h('div', { class: 'jajar', style: 'margin-top:16px' }, salin, h('a', { class: 'tombol', href: '#status' }, 'Cek status'))),
      berkas.length > 0 && [h('h2', { style: 'margin-top:32px' }, contoh ? 'Contoh tanda berkas tersimpan' : 'Berkas sudah tersimpan'), h('ul', { class: 'berkas' }, berkas.map(tandaTersimpan))]));
    scrollTo(0, 0); judul.focus();
  }

  return [h('section', { class: 'pita sempit' },
    h('p', { class: 'meta' }, h('a', { href: '#' + (f.untuk === 'ki' ? 'sentra-ki' : f.untuk) }, f.untuk === 'ki' ? 'Sentra KI' : f.untuk === 'jurnal' ? 'Jurnal' : 'Layanan ' + f.untuk)),
    kepala((perbaikan ? 'Perbaiki: ' : '') + (f.kelompok === 'Klaim publikasi' ? 'Klaim ' : '') + f.nama, perbaikan ? 'Nomor pendaftaran ' + perbaikan.nomor : f.ringkas),
    perbaikan && h('div', { class: 'kotak galat' }, h('p', {}, h('strong', {}, 'Catatan P3M: '), perbaikan.catatan)),
    h('p', { style: 'margin-top:12px' }, h('strong', {}, 'Siapkan: '), f.siapkan, SOP.some(s => s.formulir.includes(f.id)) && [' ', h('a', { href: '#' + SOP.find(s => s.formulir.includes(f.id)).id }, 'Lihat alurnya')]),
    h('form', { novalidate: true, onsubmit: serahkan, oninput: () => { adaIsian = true; } },
      teksKe.diri, teksKe.data, bagian('Berkas', f.isian.filter(x => x.jenis === 'berkas')),
      h('div', { class: 'jebakan', 'aria-hidden': 'true' }, jebakan),
      h('div', { class: 'isian' }, h('label', { class: 'centang' }, setuju, 'Data yang saya isi benar, dan P3M boleh menyimpannya untuk memproses permohonan ini.'), pesanSetuju),
      tombol, kabar))];
}

// Alamatnya #daftar-penelitian/Reviewer, dari tombol di halaman Jurnal.
function halamanDaftarJurnal(f, peran) {
  const dibuka = peranDibuka({ id: f.jurnal });
  if (dibuka.length) return halamanFormulir(f, null, { peran: dibuka.includes(peran) ? peran : '' });
  return [h('section', { class: 'pita sempit' }, !info && !galatInfo ? h('p', { role: 'status' }, 'Memuat informasi…')
    : [kepala('Pendaftaran sedang ditutup', 'Pembukaan berikutnya akan tampil di halaman Jurnal.'), h('div', { class: 'jajar', style: 'margin-top:20px' }, h('a', { class: 'tombol', href: '#jurnal' }, 'Halaman Jurnal'))])];
}

// Tanda centang berdenyut untuk berkas yang sudah dipastikan tersimpan oleh server.
const tandaTersimpan = label => h('li', { class: 'tersimpan' }, label, h('small', {}, 'Tersimpan'));

function keBase64(file) {
  return new Promise((ya, tidak) => {
    const baca = new FileReader();
    baca.onload = () => ya(baca.result.split(',')[1]);
    baca.onerror = () => tidak(Object.assign(new Error('berkas'), { pesan: 'Berkas tidak dapat dibaca. Pilih ulang berkasnya.' }));
    baca.readAsDataURL(file);
  });
}

// ---------- Pindah halaman ----------

// Formulir, survei, cek status, dan halaman admin tidak digambar ulang, supaya isian yang sedang diketik tidak hilang.
function gambarUlang() {
  const alamat = location.hash.slice(1).split('/')[0];
  if (!(FORMULIR.some(f => f.id === alamat) && isi.querySelector('form')) && !['status', 'admin', 'survei'].includes(alamat)) tampilkan();
}

function tampilkan(pindah) {
  const [alamat, ...pilihan] = (location.hash.slice(1) || 'beranda').split('/');
  if (alamat === 'isi') return;
  const f = FORMULIR.find(x => x.id === alamat);
  const x = info && [...info.pengumuman, ...info.hibah].find(y => y.alamat === alamat);
  const berita = /^[ph]-/.test(alamat);
  const bagian = f ? (f.untuk === 'ki' ? 'sentra-ki' : f.untuk) : x ? (alamat[0] === 'h' ? 'hibah' : 'pengumuman') : alamat.replace(/^(hibah|sop)-.*/, '$1');
  adaIsian = false;
  isi.replaceChildren(...(HALAMAN[alamat] ? HALAMAN[alamat]()
    : f?.untuk === 'jurnal' ? halamanDaftarJurnal(f, ...pilihan)
    : f ? halamanFormulir(f)
    : x ? halamanInfo(x)
    : SOP.some(s => s.id === alamat) ? halamanSop(SOP.find(s => s.id === alamat))
    : [h('section', { class: 'pita sempit' }, berita && !info && !galatInfo ? h('p', { role: 'status' }, 'Memuat informasi…')
      : h('div', {}, h('h1', { tabindex: -1 }, 'Halaman tidak ditemukan'), h('p', { class: 'pengantar' }, 'Informasi ini mungkin sudah diturunkan. ', h('a', { href: '#beranda' }, 'Kembali ke beranda'))))]).flat());
  document.querySelectorAll('nav a').forEach(a => a.getAttribute('href') === '#' + bagian ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  const judul = isi.querySelector('h1');
  document.title = (alamat === 'beranda' || !judul ? '' : judul.textContent + ' | ') + 'P3M STKIP Paris Barantai';
  if (pindah) { scrollTo(0, 0); judul?.focus({ preventScroll: true }); }
}

document.getElementById('tanda-contoh').hidden = !CONTOH_AKTIF;
addEventListener('hashchange', () => tampilkan(true));
// Tautan ke halaman yang alamatnya sama tidak memicu hashchange, misalnya "Cek status" setelah mengirim perbaikan.
addEventListener('click', e => { if (e.target.closest('a')?.getAttribute('href') === location.hash && location.hash !== '#isi') tampilkan(true); });
addEventListener('beforeunload', e => { if (adaIsian) e.preventDefault(); });
tampilkan();
muatInfo().then(gambarUlang);
