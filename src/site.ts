// Semua maklumat yang selalu berubah ada dalam fail ni.

// Alamat website, tanpa "/" di hujung. Google, sitemap dan gambar share semua ikut alamat ni.
export const SITE_URL = 'https://sejenak.vercel.app';

// Kod dari Google Search Console (kaedah "HTML tag"), bahagian content="..." sahaja.
export const GOOGLE_VERIFICATION: string = 'eZRarqy0L4Ud2ax3W5sOAzkKhhLEPr9lyilX8ab_YiY';

// Nombor WhatsApp bisnes, format antarabangsa tanpa "+" atau ruang.
export const WHATSAPP = '60168234659';
export const WHATSAPP_LABEL = '016-823 4659';

// URL Google Apps Script. Cara dapatkan: apps-script/README.md. Selagi kosong, customer dibawa ke WhatsApp.
export const API: string =
  'https://script.google.com/macros/s/AKfycbz7bUlfuQ0qpscBH4dvHq1QZveMYgEmDaXl3yW8-S9J9t-OAjz4Mu0UsArwOXp01-dm/exec';

// Tarikh majlis paling awal yang boleh ditempah. Kosongkan ('') untuk buka semua tarikh.
export const OPEN_FROM: string = '2027-03-20';

// true: customer hanya boleh pilih Sabtu dan Ahad. Job hari biasa masih boleh ditambah sendiri di /kru.
export const WEEKEND_ONLY: boolean = true;

// Gambar DuitNow QR dalam folder public, contoh '/qr.png'. Selagi kosong, customer minta QR di WhatsApp.
export const PAYMENT: { qr: string; name: string } = { qr: '/qr.png', name: 'Hanennkam Rise Ventures' };

export const INSTAGRAM = 'sejenakphotobooth';

export const DEPOSIT = 0.5;

export const PACKAGES = [
  { id: '2jam', hours: 2, price: 700, fit: 'Majlis kecil, hari jadi, makan malam' },
  { id: '4jam', hours: 4, price: 1000, fit: 'Majlis kahwin, rumah terbuka, event syarikat' },
];

export const INCLUDED = [
  'Cetak strip tanpa had sepanjang tempoh sewaan',
  'Design frame ikut tema dan nama majlis',
  'Salinan digital, tetamu scan QR',
  '2 kru yang setup dan jaga booth',
  'Kamera dan lampu studio',
];

export const EVENT_TYPES = ['Majlis kahwin', 'Rumah terbuka', 'Event syarikat', 'Hari jadi', 'Event universiti', 'Lain-lain'];

export const THEMES = [
  { id: 'merah', name: 'Merah', bg: '#b3201c', ink: '#ffe3a8' },
  { id: 'biru', name: 'Biru', bg: '#0e4bdb', ink: '#ffffff' },
  { id: 'pink', name: 'Pink', bg: '#f9b5ee', ink: '#3a1030' },
  { id: 'hitam', name: 'Hitam', bg: '#17141f', ink: '#f9b5ee' },
  { id: 'putih', name: 'Putih', bg: '#ffffff', ink: '#17141f' },
];

export const PHOTOS = [
  { src: '/photos/post4_crowd.jpg', alt: 'Sekumpulan pelajar UMPSA pegang strip masing-masing' },
  { src: '/photos/post6_fan_strips.jpg', alt: 'Tetamu senyum sambil pegang beberapa keping strip' },
  { src: '/photos/post3_holding_strips.jpg', alt: 'Tetamu tunjuk strip merah Sejenak' },
  { src: '/photos/post1_group.jpg', alt: 'Lima kawan posing rapat dalam booth' },
  { src: '/photos/post5_two_girls.jpg', alt: 'Dua tetamu tunjuk strip biru' },
  { src: '/photos/post7_couple.jpg', alt: 'Dua tetamu posing depan langsir biru' },
  { src: '/photos/post8_trio.jpg', alt: 'Empat kawan posing depan langsir biru' },
  { src: '/photos/post2_friends.jpg', alt: 'Tetamu bergambar dan suasana di booth' },
];

export const STEPS = [
  { title: 'Pilih tarikh', text: 'Calendar tunjuk tarikh yang masih kosong. Pilih satu dan isi butiran majlis.' },
  { title: 'Bayar deposit 50%', text: 'Scan QR dan upload resit. Tarikh anda disimpan 24 jam sementara tunggu deposit.' },
  { title: 'Tempahan disahkan', text: 'Kami semak bayaran dan siapkan design frame. Bakinya dibayar sebelum atau pada hari majlis.' },
  { title: 'Kru datang setup', text: 'Kru kami pasang booth, bantu tetamu dan kemas semula bila tamat.' },
];

export const FAQ = [
  { q: 'Apa itu Sejenak Photobooth?', a: 'Sejenak ialah servis sewa photobooth untuk majlis kahwin, rumah terbuka, hari jadi dan event syarikat. Kru kami datang setup booth, tetamu bergambar, dan strip dicetak terus untuk dibawa balik.' },
  { q: 'Berapa harga sewa photobooth?', a: `RM${PACKAGES[0].price} untuk ${PACKAGES[0].hours} jam atau RM${PACKAGES[1].price} untuk ${PACKAGES[1].hours} jam. Dua-dua termasuk cetakan tanpa had, design frame, salinan digital dan 2 kru.` },
  { q: 'Boleh tempah hari biasa?', a: 'Kami beroperasi pada Sabtu dan Ahad sahaja.' },
  { q: 'Majlis kurang 3 hari lagi, boleh tempah?', a: 'Tarikh dekat tak dibuka dalam calendar. WhatsApp kami dulu, kalau kru ada kami akan bantu.' },
  { q: 'Kawasan mana yang dicover?', a: 'Klang Valley, iaitu Kuala Lumpur, Putrajaya dan kawasan sekitarnya di Selangor. Ipoh pun boleh, dengan caj transport. Kawasan lain, WhatsApp kami dulu.' },
  { q: 'Ada caj perjalanan?', a: 'Tiada dalam Klang Valley, harga pakej dah termasuk perjalanan. Ipoh dan kawasan lain di luar Klang Valley ada caj transport ikut jarak. WhatsApp kami untuk sebut harga sebelum bayar deposit.' },
  { q: 'Deposit boleh dapat balik?', a: 'Deposit tidak dikembalikan, sebab tarikh anda dikunci dan tidak dibuka untuk orang lain.' },
  { q: 'Berapa keping tetamu boleh cetak?', a: 'Tiada had sepanjang tempoh sewaan. Tetamu boleh masuk booth lebih daripada sekali.' },
];
