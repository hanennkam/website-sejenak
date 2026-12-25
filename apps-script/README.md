# Pasang sistem tempahan dan kru

Ambil masa lebih kurang 10 minit, sekali je. Guna komputer, bukan phone.

1. Buka https://sheets.new dan namakan `Sejenak Sistem`.
2. Menu **Extensions > Apps Script**. Padam semua code yang ada, paste isi `Code.gs`, tekan **Save**.
3. **Project Settings** (ikon gear): pastikan time zone `(GMT+08:00) Kuala Lumpur`.
4. Balik ke **Editor**, pilih function `setup`, tekan **Run**. Google akan minta permission: pilih akaun sendiri, **Advanced > Go to project > Allow**. Amaran tu keluar sebab script ni buatan sendiri.
5. Dalam **Execution log** akan keluar **password owner** dan **kod jemputan kru**. Simpan dua-dua. Boleh ditukar di **Project Settings > Script properties**.
6. **Deploy > New deployment > Web app**. Execute as: **Me**. Who has access: **Anyone**. Tekan **Deploy**, copy **Web app URL**.
7. Letak URL tu pada `API` dalam `src/site.ts`.
8. Simpan gambar DuitNow QR sebagai `public/qr.png`, dan tukar `PAYMENT.qr` dalam `src/site.ts` kepada `'/qr.png'`.

Bila `Code.gs` berubah: **Deploy > Manage deployments > Edit > New version**. Jangan buat deployment baru, sebab URL akan bertukar.

Harga pakej ada di dua tempat: `PAKEJ` dalam `Code.gs` dan `PACKAGES` dalam `src/site.ts`. Tukar dua-dua.

Jangan share Google Sheet ni pada kru. Dalam tu ada nombor akaun bank semua orang. Jangan commit password atau kod jemputan ke dalam repo.
