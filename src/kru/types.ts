export interface Check { oleh: string; masa: string; kurang: string[] }
export interface Photo { jenis: 'setup' | 'kemas' | 'resit'; oleh: string; url: string }
export interface Task {
  id: string; kru: string; nama: string; phone: string; jawapan: '' | 'Boleh' | 'Tak boleh'; sebab: string;
  upah: number; claim: number; dibayar: string;
}
export interface Report {
  kru: string; masa: string; strip: string; kertas: string; rosak: string; problem: string; feedback: string; claim: number;
}
export interface CustomerBooking {
  nama: string; phone: string; harga: number; deposit: number; resit: string[]; deposit_pada: string; baki_pada: string; luput: boolean;
}
export interface Job {
  id: string; tarikh: string; mula: string; tamat: string; majlis: string; lokasi: string; contact: string; pakej: string; frame: string;
  nota: string; status: 'Menunggu' | 'Aktif' | 'Batal'; gerak: Check | null; setup: Check | null; balik: Check | null; foto: Photo[];
  report?: Report; tugasan: Task[]; tempahan: CustomerBooking | null;
}
export interface Kru { id: string; nama: string; phone: string; bank: string; akaun: string; setuju: string; status: string }
export interface Home {
  owner: boolean; me: { id: string; nama: string } | null; today: string; jobs: Job[]; tutup: string[]; kru: Kru[];
  barang: { nama: string; jumlah: string; model: string }[];
}
// Hantar satu perubahan, kemudian muat semula data. Pulangkan null kalau gagal (mesej dah dipaparkan).
export type Send = <T = object>(action: string, data?: object) => Promise<T | null>;
