// Semua maklumat yang selalu berubah ada dalam fail ni.

// Nombor WhatsApp bisnes, format antarabangsa tanpa "+" atau ruang. Contoh: '60123456789'
// Selagi kosong, borang tempahan akan hantar customer ke Instagram DM.
export const WHATSAPP = '';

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
  { title: 'Hantar tarikh', text: 'Isi borang di bawah. Kami semak sama ada tarikh masih kosong.' },
  { title: 'Bayar deposit 50%', text: 'Tarikh dikunci lepas deposit diterima. Bakinya dibayar sebelum atau pada hari majlis.' },
  { title: 'Pilih design frame', text: 'Bagi nama dan tema majlis, kami siapkan frame untuk anda.' },
  { title: 'Kru datang setup', text: 'Kru kami pasang booth, bantu tetamu dan kemas semula bila tamat.' },
];

export const FAQ = [
  { q: 'Kawasan mana yang dicover?', a: 'Pahang dan Klang Valley. Untuk negeri lain di Semenanjung, hantar lokasi dulu dan kami semak.' },
  { q: 'Ada caj perjalanan?', a: 'Bergantung pada lokasi. Jumlahnya akan ditulis dalam sebut harga sebelum anda bayar apa-apa.' },
  { q: 'Deposit boleh dapat balik?', a: 'Deposit tidak dikembalikan, sebab tarikh anda dikunci dan tidak dibuka untuk orang lain.' },
  { q: 'Berapa keping tetamu boleh cetak?', a: 'Tiada had sepanjang tempoh sewaan. Tetamu boleh masuk booth lebih daripada sekali.' },
];
