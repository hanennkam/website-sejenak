import { API, WHATSAPP } from './site';

export class ApiError extends Error {
  constructor(message: string, readonly logout = false) {
    super(message);
  }
}

export async function call<T>(action: string, data: object = {}, token = ''): Promise<T> {
  if (!API) throw new ApiError('Sistem belum disambung.');
  let body: T & { error?: string; logout?: boolean };
  try {
    // Tanpa header content-type: Apps Script tak jawab preflight CORS.
    const res = await fetch(API, { method: 'POST', body: JSON.stringify({ action, data, token }) });
    body = await res.json();
  } catch {
    throw new ApiError('Tak dapat sambung. Check internet dan cuba lagi.');
  }
  if (body.error) throw new ApiError(body.error, body.logout);
  return body;
}

// Kecilkan gambar phone sebelum upload, supaya laju walaupun internet venue lemah.
export async function photoData(file: File): Promise<string> {
  const image = await createImageBitmap(file).catch(() => {
    throw new ApiError('Fail ni bukan gambar. Guna screenshot atau gambar JPG/PNG.');
  });
  const scale = Math.min(1, 1600 / Math.max(image.width, image.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(image.width * scale);
  canvas.height = Math.round(image.height * scale);
  canvas.getContext('2d')!.drawImage(image, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL('image/jpeg', 0.8).split(',')[1];
}

const MONTHS = ['Januari', 'Februari', 'Mac', 'April', 'Mei', 'Jun', 'Julai', 'Ogos', 'September', 'Oktober', 'November', 'Disember'];
const DAYS = ['Ahad', 'Isnin', 'Selasa', 'Rabu', 'Khamis', 'Jumaat', 'Sabtu'];

export const monthName = (year: number, month: number) => `${MONTHS[month]} ${year}`;

// '2027-03-20' -> 'Sabtu, 20 Mac 2027'
export function longDate(iso: string) {
  const [y, m, d] = iso.split('-').map(Number);
  return `${DAYS[new Date(y, m - 1, d).getDay()]}, ${d} ${monthName(y, m - 1)}`;
}

// '14:30' -> '2:30 pm', dengan tambahan minit kalau perlu
export function clock(time: string, add = 0) {
  const [h, m] = time.split(':').map(Number);
  const total = (((h * 60 + m + add) % 1440) + 1440) % 1440;
  const hour = Math.floor(total / 60);
  return `${hour % 12 || 12}:${String(total % 60).padStart(2, '0')} ${hour < 12 ? 'am' : 'pm'}`;
}

export const whatsapp = (text: string, phone = WHATSAPP) =>
  `https://wa.me/${phone.replace(/^0/, '60')}?text=${encodeURIComponent(text)}`;
