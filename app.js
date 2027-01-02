const CONTOH_AKTIF = !ALAMAT_API;
// Letak berkas website ini. Halamannya boleh dibuka dari alamat lain, misalnya server kampus, sedangkan gambar dan formulir tetap diambil dari sini.
const ASAL = new URL('.', document.currentScript.src).href;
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

// Alamat foto pengumuman. Foto yang tersimpan di Drive dipanggil sebagai gambar kecil supaya ringan.
const alamatFoto = (x, lebar) => {
  const foto = x.Foto || '', id = (foto.match(/^https:\/\/drive\.google\.com\/.*?(?:\/d\/|[?&]id=)([\w-]{20,})/) || [])[1];
  return id ? `https://drive.google.com/thumbnail?id=${id}&sz=w${lebar}` : /^https:\/\//.test(foto) || (CONTOH_AKTIF && foto) ? foto : '';
};

function gambarFoto(x, lebar, alt) {
  const alamat = alamatFoto(x, lebar);
  return alamat && h('img', { src: alamat, alt, loading: 'lazy', referrerpolicy: 'no-referrer', onerror: e => e.target.parentNode.classList.add('tanpa-foto') });
}

// Semua keadaan selain daftar yang berisi: gagal dimuat, masih dimuat, atau kosong.
function keadaanInfo(daftar, kosong) {
  if (galatInfo) return h('p', {}, 'Informasi belum dapat dimuat. Periksa koneksi internet, lalu muat ulang halaman.');
  if (!info) return h('p', { role: 'status' }, 'Memuat informasi…');
  return daftar.length ? null : h('p', {}, kosong);
}

function kartuInfo(daftar, kosong) {
  return keadaanInfo(daftar, kosong) || h('ul', { class: 'kartu' }, daftar.map(x => {
    const foto = gambarFoto(x, 800, '');
    return h('li', {}, h('a', { href: '#' + x.alamat }, h('div', { class: 'foto' + (foto ? '' : ' tanpa-foto') }, foto),
      h('div', {}, h('small', {}, (x.Sematkan || x.Kategori) && h('b', {}, x.Sematkan ? 'Penting' : x.Kategori), tanggal(x.Tanggal)),
        h('h3', {}, x.Judul), h('p', { class: 'ringkas' }, x.Isi))));
  }));
}

function daftarInfo(daftar, kosong) {
  return keadaanInfo(daftar, kosong) || h('ul', { class: 'daftar' }, daftar.map(x => h('li', {}, h('a', { href: '#' + x.alamat },
    h('small', {}, tanggal(x.Tanggal), h('br'), x.Sematkan ? 'Penting' : x.Kategori || x.Untuk || ''),
    h('div', {}, h('h3', {}, x.Judul), 'Batas waktu' in x && h('small', {}, x.Penyelenggara, ' ', sisaWaktu(x['Batas waktu'])),
      h('p', { class: 'ringkas' }, x.Isi))))));
}

const daftarLayanan = daftar => h('div', { class: 'layanan' }, daftar.map(f =>
  h('a', { href: '#' + f.id }, h('h3', {}, f.nama), h('p', {}, f.ringkas))));

const kepala = (judul, pengantar) => h('div', { class: 'judul-halaman' }, h('h1', { tabindex: -1 }, judul), pengantar && h('p', { class: 'pengantar' }, pengantar));
const untuk = siapa => FORMULIR.filter(f => !f.ganti && (f.untuk === siapa || f.juga?.includes(siapa)));

const halamanLayanan = (siapa, pengantar) => [h('section', { class: 'pita' }, kepala('Layanan ' + siapa, pengantar),
  [...new Set(untuk(siapa).map(f => f.kelompok))].map(k =>
    h('div', { class: 'kelompok' }, h('h2', {}, k), daftarLayanan(untuk(siapa).filter(f => f.kelompok === k)))))];

const alamatFormat = x => info?.format[x.id]?.alamat || ASAL + x.id + '.docx';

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
  kepala('Hibah ' + jenis.toLowerCase(), HIBAH[jenis]),
  h('div', {}, daftarInfo(info?.hibah.filter(x => x.Jenis === jenis), jenis === 'Internal' ? 'Belum ada pengumuman hibah internal.' : 'Belum ada hibah eksternal yang dibuka.')),
  jenis === 'Internal' && bagianHibahInternal())];

const IKON = {
  mahasiswa: '<path d="M6 3h9l4 4v14H6zM15 3v4h4M9 12h7M9 16h7"/>',
  dosen: '<path d="M2 9l10-5 10 5-10 5zM6 11v5c3 3 9 3 12 0v-5M22 9v6"/>',
  hibah: '<circle cx="12" cy="12" r="9.5"/><text x="12" y="15.6" text-anchor="middle" font-size="9.5" font-weight="600" fill="currentColor" stroke="none">Rp</text>',
  'sentra-ki': '<path d="M9 18h6M10 21h4M8 14a6 6 0 1 1 8 0c-1 1-1 2-1 4H9c0-2 0-3-1-4z"/>',
  jurnal: '<path d="M12 6c-3-2-6-2-9-1v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1zM12 6v14"/>',
  sop: '<path d="M8 3h8v5H8zM3 16h7v5H3zM14 16h7v5h-7zM12 8v4M6 16v-4h12v4"/>',
};

function ikon(nama) {
  const wadah = h('span', { class: 'ikon' });
  wadah.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${IKON[nama]}</svg>`;
  return wadah;
}

const PINTASAN = [
  ['mahasiswa', 'Mahasiswa', 'Permohonan izin, surat izin, surat tugas, skripsi'],
  ['dosen', 'Dosen', 'Permohonan izin, surat izin, surat tugas, klaim publikasi'],
  ['hibah', 'Hibah', 'Internal dan eksternal'],
  ['sentra-ki', 'Sentra KI', 'Hak cipta, desain industri, paten'],
  ['jurnal', 'Jurnal', 'Kirim artikel, jadi reviewer'],
  ['sop', 'SOP', 'Diagram alur setiap layanan'],
];
let nomorDicari = ''; // nomor pendaftaran yang diketik di beranda, diteruskan ke halaman Cek status

// ---------- Halaman ----------

const HALAMAN = {
  beranda: () => {
    const nomor = h('input', { id: 'nomor-beranda', autocomplete: 'off', required: true, placeholder: 'PZN-2701-AB3CD' });
    return [
      h('section', { class: 'sampul' }, h('img', { src: ASAL + 'pesisir.svg', alt: 'Ilustrasi Gunung Bamega, pesisir Kotabaru, dan gedung kampus STKIP Paris Barantai' }),
        h('div', {}, h('h1', { tabindex: -1 }, 'Pusat Penelitian dan Pengabdian kepada Masyarakat'),
          h('img', { class: 'slogan', src: ASAL + 'slogan.svg', width: 400, height: 35, alt: 'Berkarya. Bermakna. Berdampak.' }),
          h('p', {}, 'Layanan surat, hibah, dan kekayaan intelektual untuk mahasiswa dan dosen STKIP Paris Barantai.'),
          h('a', { class: 'tombol emas', href: '#layanan' }, 'Ajukan layanan'))),
      h('div', { class: 'pintasan' }, PINTASAN.map(([alamat, nama, teks]) => h('a', { href: '#' + alamat }, ikon(alamat), h('h2', {}, nama), h('p', {}, teks)))),
      h('section', { class: 'pita' },
        h('div', { class: 'kepala' }, h('h2', {}, 'Pengumuman terbaru'), h('a', { href: '#pengumuman' }, 'Semua pengumuman')),
        kartuInfo(info?.pengumuman.slice(0, 3), 'Belum ada pengumuman.')),
      h('section', { class: 'pita', style: 'padding-top:0' },
        h('div', { class: 'kepala' }, h('h2', {}, 'Info hibah'), h('a', { href: '#hibah' }, 'Semua info hibah')),
        daftarInfo(info?.hibah.slice(0, 3).map(x => ({ ...x, Untuk: [x.Jenis, x.Untuk].filter(Boolean).join(', ') })), 'Belum ada info hibah.')),
      h('section', { class: 'pita', style: 'padding-top:0' },
        h('form', { class: 'cek-cepat', onsubmit: e => { e.preventDefault(); nomorDicari = nomor.value.trim(); location.hash = 'status'; } },
          h('div', {}, h('h2', {}, 'Cek status permohonan'), h('label', { for: 'nomor-beranda' }, 'Masukkan nomor pendaftaran Anda.')),
          h('div', {}, nomor, h('button', { class: 'emas' }, 'Cek status')))),
    ];
  },

  layanan: () => [h('section', { class: 'pita' }, kepala('Layanan', 'Pilih sesuai peran Anda. Tidak perlu akun.'),
    h('div', { class: 'layanan' }, [...PINTASAN.slice(0, 2), ['izin-kampus', 'Pihak luar', 'Surat izin penelitian di STKIP Paris Barantai']].map(([alamat, nama, teks]) => h('a', { href: '#' + alamat }, h('h2', {}, nama), h('p', {}, teks)))))],

  sop: () => [h('section', { class: 'pita' }, kepala('SOP layanan', 'Alur setiap layanan P3M, dari pengajuan sampai selesai.'), h('div', {}, daftarSop()))],

  pengumuman: () => {
    const wadah = h('div');
    const kategori = [...new Set((info?.pengumuman || []).map(x => x.Kategori).filter(Boolean))].sort();
    const kata = h('input', { id: 'kata', type: 'search', oninput: saring });
    const pilih = h('select', { id: 'kategori', onchange: saring }, h('option', { value: '' }, 'Semua kategori'), kategori.map(k => h('option', {}, k)));
    function saring() {
      const q = kata.value.trim().toLowerCase();
      wadah.replaceChildren(kartuInfo((info?.pengumuman || []).filter(x =>
        (!pilih.value || x.Kategori === pilih.value) && (x.Judul + ' ' + x.Isi).toLowerCase().includes(q)),
      q || pilih.value ? 'Tidak ada pengumuman yang cocok.' : 'Belum ada pengumuman.'));
    }
    saring();
    return [h('section', { class: 'pita' }, kepala('Pengumuman'),
      h('div', { class: 'cari' }, h('div', {}, h('label', { for: 'kata' }, 'Cari pengumuman'), kata), h('div', {}, h('label', { for: 'kategori' }, 'Kategori'), pilih)), wadah)];
  },

  hibah: () => [
    h('section', { class: 'pita' }, kepala('Hibah', 'Pilih jenis hibah penelitian dan pengabdian.'),
      h('div', { class: 'layanan' }, Object.entries(HIBAH).map(([k, v]) =>
        h('a', { href: '#hibah-' + k.toLowerCase() }, h('h2', {}, 'Hibah ' + k.toLowerCase()), h('p', {}, v))))),
  ],

  'hibah-internal': () => halamanHibah('Internal'),

  'hibah-eksternal': () => halamanHibah('Eksternal'),

  'hibah-masuk': () => halamanDosen(),

  mahasiswa: () => halamanLayanan('mahasiswa', 'Tidak perlu akun. Isi formulir, unggah berkas, lalu simpan nomor pendaftaran.'),

  dosen: () => halamanLayanan('dosen', 'Ajukan surat permohonan izin, surat izin, surat tugas, atau klaim publikasi, lalu simpan nomor pendaftaran.'),

  jurnal: () => [h('section', { class: 'pita' }, kepala('Jurnal', 'Jurnal ilmiah STKIP Paris Barantai.'),
    h('div', { class: 'jurnal' }, JURNAL.map(j => h('div', {}, h('h2', {}, j.nama), h('p', {}, j.ringkas),
      h('div', { class: 'jajar' }, h('a', { class: 'tombol', href: j.alamat, target: '_blank', rel: 'noopener' }, 'Buka ' + j.nama.replace('J', 'j')),
        peranDibuka(j).map(p => h('a', { class: 'tombol kedua', href: `#daftar-${j.id}/${p}` }, 'Daftar sebagai ' + p.toLowerCase()))),
      info && h('p', { class: 'bantuan' }, !peranDibuka(j).length ? 'Pendaftaran reviewer dan editor sedang ditutup.' : info.jurnal[j.id].batas && 'Pendaftaran dibuka sampai ' + tanggal(info.jurnal[j.id].batas) + '.')))))],

  'sentra-ki': () => halamanKi(),

  survei: () => halamanSurvei(),

  admin: () => halamanAdmin(),

  status: () => {
    const nomor = h('input', { id: 'nomor', autocomplete: 'off', required: true, placeholder: 'PZN-2701-AB3CD', value: nomorDicari || null });
    nomorDicari = '';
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
        aturBalik(isi, 'Kembali ke Cek status', () => tampilkan(true));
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
        hasil.replaceChildren(h('div', { class: 'kotak' }, h('p', {}, 'Contoh hasil: surat permohonan izin penelitian'), siapDicetak(() => { kabar.textContent = 'Ini contoh, jadi suratnya tidak diunduh.'; }), kabar));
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
  const [tautan, sumber] = [x.Tautan, x.Sumber].map(t => /^https?:\/\//i.test(t) && t);
  const teks = `${x.Judul}\n${location.href}`, foto = gambarFoto(x, 1600, 'Foto pengumuman: ' + x.Judul);
  return [h('article', { class: 'pita sempit' },
    h('p', { class: 'meta' }, [tanggal(x.Tanggal), x.Jenis && 'Hibah ' + x.Jenis.toLowerCase(), x.Kategori, x.Penyelenggara, x.Untuk && 'Untuk ' + x.Untuk.toLowerCase()].filter(Boolean).join(', ')),
    h('h1', { tabindex: -1, style: 'margin-top:8px' }, x.Judul),
    x['Batas waktu'] && h('p', { style: 'margin-top:12px' }, sisaWaktu(x['Batas waktu'])),
    foto && h('div', { class: 'foto-besar' }, foto),
    h('div', { class: 'artikel' }, x.Isi),
    h('div', { class: 'jajar' }, tautan && h('a', { class: 'tombol', href: tautan, target: '_blank', rel: 'noopener' }, x['Judul lampiran'] || 'Buka lampiran'),
      sumber && h('a', { class: 'tombol' + (tautan ? ' kedua' : ''), href: sumber, target: '_blank', rel: 'noopener' }, x['Judul sumber'] || 'Buka website sumber'),
      h('a', { class: 'tombol kedua', href: 'https://wa.me/?text=' + encodeURIComponent(teks), target: '_blank', rel: 'noopener' }, 'Bagikan ke WhatsApp')))];
}

// ---------- Formulir ----------

// Isian anggota: satu kotak untuk tiap orang, ditambah dan dihapus dengan tombol. Nilainya satu baris per orang.
function isianAnggota(x, umum) {
  const daftar = h('div', {});
  const tambah = h('button', { type: 'button', class: 'kedua', onclick: () => { buat(); atur(); daftar.lastChild.querySelector('input').focus(); } }, '+ Tambah anggota');
  const el = h('div', { ...umum, role: 'group', 'aria-labelledby': umum.id + '-label' }, daftar, tambah);
  const orang = () => [...daftar.children].map(k => k.medan);
  function buat(a = {}) {
    const nama = h('input', { maxlength: 150, autocomplete: 'off', value: a.nama || null });
    const status = h('select', { onchange: sesuaikan }, Object.keys(NOMOR_ANGGOTA).map(s => h('option', {}, s)));
    const labelNomor = h('b', {});
    const nomor = h('input', { maxlength: 30, autocomplete: 'off', value: a.nomor || null });
    status.value = a.jenis ? (a.jenis === 'NIM' ? 'Mahasiswa' : 'Dosen') : x.status;
    function sesuaikan() { labelNomor.textContent = NOMOR_ANGGOTA[status.value]; }
    sesuaikan();
    const judul = h('strong', {});
    const hapus = h('button', { type: 'button', class: 'polos', onclick: () => { kotak.remove(); atur(); tambah.focus(); } }, 'Hapus');
    const kotak = h('div', { class: 'anggota' }, h('div', { class: 'kepala-anggota' }, judul, hapus),
      h('label', {}, 'Status', status), h('label', {}, 'Nama lengkap', nama), h('label', {}, labelNomor, nomor));
    kotak.medan = { nama, status, nomor }; kotak.beri = n => { judul.textContent = `Anggota (${n})`; hapus.setAttribute('aria-label', `Hapus anggota ${n}`); };
    daftar.append(kotak);
  }
  function atur() {
    [...daftar.children].forEach((k, i) => k.beri(i + 1));
    tambah.hidden = daftar.children.length >= BATAS_ANGGOTA;
  }
  const bersih = m => m.value.replace(/[()]/g, '').replace(/\s+/g, ' ').trim(); // tanda kurung dipakai untuk nomor
  Object.defineProperty(el, 'value', {
    get: () => orang().filter(o => bersih(o.nama) || bersih(o.nomor)).map(o => `${bersih(o.nama)} (${NOMOR_ANGGOTA[o.status.value]} ${bersih(o.nomor)})`).join('\n'),
    set: teks => { daftar.replaceChildren(); bacaAnggota(teks).slice(0, BATAS_ANGGOTA).forEach(buat); atur(); },
  });
  el.periksa = () => {
    let salah = '';
    orang().forEach((o, i) => ['nama', 'nomor'].forEach(k => {
      const kosong = !bersih(o[k]) && (bersih(o.nama) || bersih(o.nomor));
      kosong ? o[k].setAttribute('aria-invalid', 'true') : o[k].removeAttribute('aria-invalid');
      if (kosong && !salah) salah = `${k === 'nama' ? 'Nama' : NOMOR_ANGGOTA[o.status.value]} anggota ${i + 1} belum diisi.`;
    }));
    return salah;
  };
  el.focus = () => (el.querySelector('[aria-invalid]') || tambah).focus();
  atur();
  return el;
}

// awal: isian yang sudah dipilihkan. perbaikan: data dari server saat pemohon memperbaiki permohonan yang dikembalikan.
function halamanFormulir(f, perbaikan, awal = {}) {
  const sudahAda = x => perbaikan?.berkas.includes(x.id);
  const semua = [...IDENTITAS[f.untuk], ...f.isian];
  const kontrol = {}, pesan = {}, baris = {};
  // Isian bertanda sembunyikan baru tampil setelah pilihan yang membutuhkannya dipilih.
  const aturTampil = () => semua.filter(x => x.wajibJika?.sembunyikan).forEach(x => {
    baris[x.id].hidden = kontrol[x.wajibJika.id].value !== x.wajibJika.nilai;
    if (baris[x.id].hidden) { kontrol[x.id].value = ''; periksa(x); }
  });
  const bolehKosong = x => x.opsional && !(x.wajibJika && kontrol[x.wajibJika.id].value === x.wajibJika.nilai);

  function buatIsian(x) {
    const id = 'f-' + x.id;
    const umum = { id, name: x.id, 'aria-describedby': id + '-pesan', onchange: () => { if (x.jenis !== 'anggota' || kontrol[x.id].hasAttribute('aria-invalid')) periksa(x); aturTampil(); },
      // Pesan galat dihapus saat diketik, supaya tombol tidak bergeser tepat ketika ditekan.
      oninput: () => { if (kontrol[x.id].hasAttribute('aria-invalid')) periksa(x); } };
    kontrol[x.id] = x.jenis === 'pilih' ? h('select', umum, h('option', { value: '' }, 'Pilih'), x.pilihan.map(p => h('option', {}, p)))
      : x.jenis === 'panjang' ? h('textarea', { ...umum, maxlength: 3000 })
      : x.jenis === 'anggota' ? isianAnggota(x, umum)
      : x.jenis === 'berkas' ? h('input', { ...umum, type: 'file', accept: x.terima })
      : h('input', { ...umum, maxlength: 300, inputmode: x.jenis === 'persen' ? 'decimal' : null, type: { email: 'email', hp: 'tel', tanggal: 'date' }[x.jenis] || 'text' });
    pesan[x.id] = h('p', { class: 'salah', id: id + '-pesan' });
    const bantuan = x.bantuan || (x.jenis === 'berkas' && `${x.terima.replaceAll('.', '').toUpperCase().split(',').join(', ')}, paling besar ${BATAS_MB} MB.`);
    return baris[x.id] = h('div', { class: 'isian' }, h(x.jenis === 'anggota' ? 'p' : 'label', x.jenis === 'anggota' ? { id: id + '-label', class: 'label' } : { for: id }, x.label, (x.opsional || sudahAda(x)) && h('span', {}, sudahAda(x) ? ' (sudah ada, pilih hanya jika diganti)' : x.wajibJika?.sembunyikan ? '' : ` (${x.wajibJika?.teks || 'boleh kosong'})`)), bantuan && h('p', { class: 'bantuan' }, bantuan), kontrol[x.id], pesan[x.id]);
  }

  function periksa(x) {
    const el = kontrol[x.id], nilai = el.value.trim(), berkas = el.files?.[0];
    let salah = '';
    if (x.jenis === 'anggota') salah = el.periksa();
    else if (!nilai) salah = bolehKosong(x) || sudahAda(x) ? '' : x.label + ' belum diisi.';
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
  const teksKe = { diri: bagian('Data diri', IDENTITAS[f.untuk]), data: bagian(f.untuk === 'jurnal' ? 'Data pendaftaran' : 'Data permohonan', f.isian.filter(x => x.jenis !== 'berkas')),
    berkas: bagian('Berkas', f.isian.filter(x => x.jenis === 'berkas')) };
  Object.entries(perbaikan ? perbaikan.isian : awal).forEach(([k, v]) => { kontrol[k].value = v; });
  aturTampil();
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
    kepala((perbaikan ? 'Perbaiki: ' : '') + (f.kelompok === 'Klaim publikasi' ? 'Klaim ' : '') + f.nama, perbaikan ? 'Nomor pendaftaran ' + perbaikan.nomor : f.ringkas),
    perbaikan && h('div', { class: 'kotak galat' }, h('p', {}, h('strong', {}, 'Catatan P3M: '), perbaikan.catatan)),
    h('p', { style: 'margin-top:12px' }, h('strong', {}, 'Siapkan: '), f.siapkan, SOP.some(s => s.formulir.includes(f.id)) && [' ', h('a', { href: '#' + SOP.find(s => s.formulir.includes(f.id)).id }, 'Lihat alurnya')]),
    h('form', { novalidate: true, onsubmit: serahkan, oninput: () => { adaIsian = true; } },
      teksKe.diri, teksKe.data, teksKe.berkas,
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

// ---------- Tombol kembali ----------

// Bilah di bawah menu, tampil di semua halaman selain beranda dan tetap terlihat saat halaman digulir.
const bilahBalik = h('div', { id: 'balik', role: 'navigation', 'aria-label': 'Kembali', hidden: true });
isi.before(bilahBalik);
const keBeranda = teks => h('a', { href: '#beranda' }, teks);
let langkahBalik = null;   // cara kembali dari layar di dalam halaman, misalnya dari rincian ke daftar permohonan
let adaLangkah = false;    // riwayat peramban sudah ditambah satu, supaya tombol kembali di HP juga berfungsi
let alamatTampil = '';

// Halaman di atasnya: [alamat, nama]. Halaman di menu utama langsung kembali ke beranda.
function indukHalaman(alamat, f, x) {
  const layanan = { mahasiswa: 'Layanan mahasiswa', dosen: 'Layanan dosen', ki: 'Sentra KI', jurnal: 'Jurnal' };
  if (f?.untuk === 'umum') return ['layanan', 'Layanan'];
  if (f) return [f.untuk === 'ki' ? 'sentra-ki' : f.untuk, layanan[f.untuk]];
  if (['mahasiswa', 'dosen'].includes(alamat)) return ['layanan', 'Layanan'];
  if (alamat === 'hibah-masuk') return ['hibah-internal', 'Hibah internal'];
  if (/^hibah-/.test(alamat)) return ['hibah', 'Hibah'];
  if (/^sop-/.test(alamat)) return ['sop', 'SOP'];
  if (/^h-/.test(alamat)) return x ? ['hibah-' + x.Jenis.toLowerCase(), 'Hibah ' + x.Jenis.toLowerCase()] : ['hibah', 'Hibah'];
  return /^p-/.test(alamat) ? ['pengumuman', 'Pengumuman'] : null;
}

function gambarBalik(induk) {
  langkahBalik = null;
  bilahBalik.hidden = alamatTampil === 'beranda';
  bilahBalik.replaceChildren(...(induk ? [h('a', { class: 'mundur', href: '#' + induk[0] }, 'Kembali ke ' + induk[1]), keBeranda('Menu utama')]
    : [h('a', { class: 'mundur', href: '#beranda' }, 'Kembali ke menu utama')]));
}

// Dipanggil layar di dalam halaman admin dan hibah internal. Tanpa teks, bilahnya kembali seperti semula.
// Ditunda sebentar karena layar bisa digambar sebelum dipasang di halaman.
function aturBalik(wadah, teks, aksi) {
  queueMicrotask(() => {
    if (!wadah.isConnected) return;
    if (!teks) { gambarBalik(indukHalaman(alamatTampil)); return; }
    langkahBalik = aksi;
    if (!adaLangkah) { history.pushState({ dalam: true }, ''); adaLangkah = true; }
    bilahBalik.replaceChildren(h('button', { type: 'button', class: 'mundur', onclick: () => { if (bolehPergi()) mundur(); } }, teks), keBeranda('Menu utama'));
  });
}

function mundur() {
  const aksi = langkahBalik;
  langkahBalik = null; adaIsian = false;
  aksi();
}

const bolehPergi = () => !adaIsian || confirm('Isian belum dikirim atau disimpan. Tinggalkan halaman ini?');

addEventListener('popstate', () => {
  if (!adaLangkah || (location.hash.slice(1).split('/')[0] || 'beranda') !== alamatTampil) return;
  adaLangkah = false;
  if (!langkahBalik) { history.back(); return; } // langkahnya sudah selesai lewat tombol lain
  if (bolehPergi()) mundur();
  else { history.pushState({ dalam: true }, ''); adaLangkah = true; }
});

// ---------- Pindah halaman ----------

// Formulir, survei, cek status, dan halaman admin tidak digambar ulang, supaya isian yang sedang diketik tidak hilang.
function gambarUlang() {
  const alamat = location.hash.slice(1).split('/')[0];
  if (!(FORMULIR.some(f => f.id === alamat) && isi.querySelector('form')) && !['status', 'admin', 'survei'].includes(alamat)) tampilkan();
}

// Di layar kecil, menu dibuka dan ditutup dengan tombol Menu.
const tombolMenu = document.getElementById('tombol-menu');
const bukaMenu = buka => tombolMenu.setAttribute('aria-expanded', String(buka));

function tampilkan(pindah) {
  const [alamat, ...pilihan] = (location.hash.slice(1) || 'beranda').split('/');
  if (alamat === 'isi') return;
  const f = FORMULIR.find(x => x.id === alamat);
  if (f?.ganti) { location.replace('#' + f.ganti); return; }
  const x = info && [...info.pengumuman, ...info.hibah].find(y => y.alamat === alamat);
  const berita = /^[ph]-/.test(alamat);
  const bagian = f ? (f.untuk === 'ki' ? 'sentra-ki' : f.untuk) : x ? (alamat[0] === 'h' ? 'hibah' : 'pengumuman') : alamat.replace(/^(hibah|sop)-.*/, '$1');
  const menu = ['mahasiswa', 'dosen', 'umum'].includes(bagian) ? 'layanan' : bagian;
  adaIsian = false;
  if (pindah) adaLangkah = false;
  alamatTampil = alamat;
  bukaMenu(false);
  document.getElementById('wa').hidden = alamat === 'admin';
  document.getElementById('slogan-logo')?.toggleAttribute('hidden', alamat === 'beranda'); // di beranda slogannya sudah besar; index.html lama belum memilikinya
  isi.replaceChildren(...(HALAMAN[alamat] ? HALAMAN[alamat]()
    : f?.untuk === 'jurnal' ? halamanDaftarJurnal(f, ...pilihan)
    : f ? halamanFormulir(f)
    : x ? halamanInfo(x)
    : SOP.some(s => s.id === alamat) ? halamanSop(SOP.find(s => s.id === alamat))
    : [h('section', { class: 'pita sempit' }, berita && !info && !galatInfo ? h('p', { role: 'status' }, 'Memuat informasi…')
      : h('div', {}, h('h1', { tabindex: -1 }, 'Halaman tidak ditemukan'), h('p', { class: 'pengantar' }, 'Informasi ini mungkin sudah diturunkan. ', h('a', { href: '#beranda' }, 'Kembali ke beranda'))))]).flat());
  gambarBalik(indukHalaman(alamat, f, x));
  document.querySelectorAll('#menu a').forEach(a => a.getAttribute('href') === '#' + menu ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  const judul = isi.querySelector('h1');
  document.title = (alamat === 'beranda' || !judul ? '' : judul.textContent + ' | ') + 'P3M STKIP Paris Barantai';
  if (pindah) { scrollTo(0, 0); judul?.focus({ preventScroll: true }); }
}

tombolMenu.addEventListener('click', () => bukaMenu(tombolMenu.getAttribute('aria-expanded') !== 'true'));
document.getElementById('tanda-contoh').hidden = !CONTOH_AKTIF;
addEventListener('hashchange', () => tampilkan(true));
// Tautan ke halaman yang alamatnya sama tidak memicu hashchange, misalnya "Cek status" setelah mengirim perbaikan.
addEventListener('click', e => {
  const tujuan = e.target.closest('a')?.getAttribute('href');
  if (!tujuan?.startsWith('#') || tujuan === '#isi') return;
  if (!bolehPergi()) { e.preventDefault(); return; }
  adaIsian = false;
  if (tujuan === location.hash) tampilkan(true);
});
addEventListener('beforeunload', e => { if (adaIsian) e.preventDefault(); });
tampilkan();
muatInfo().then(gambarUlang);
