# API Testing (Postman + Newman)

API test untuk REST API aplikasi QA Playground (`http://localhost:3000/api`). Collection dibuat di format
Postman, jadi bisa di-import ke Postman untuk dijalankan manual, atau dijalankan dari terminal dengan Newman.

Spec yang dipakai: endpoint, request, dan expected response di `qa-playground/API.md`, ditambah aturan yang sama
dengan UI (contoh: format email dan panjang password di halaman register). Bug dicari dari hasil test sendiri.

## Persiapan

1. Jalankan aplikasi di folder `qa-playground`: `npm start`.
2. Reset data sebelum regression run: `npm run seed` (di folder `qa-playground`).
3. Install dependency di folder ini: `npm install`.

URL API bisa diganti lewat environment variable `BASE_URL` (contoh `http://localhost:3000/api`).

## Cara menjalankan

| Perintah | Fungsi |
|---|---|
| `npm run test:api` | Semua folder |
| `npm run test:auth` / `test:products` / `test:users` / `test:orders` | Satu folder saja |

Kalau yang dijalankan satu folder, folder `01 Auth` (menyimpan token) dan `05 Logout and Cleanup`
(menghapus akun test) otomatis ikut dijalankan.

Report tersimpan di `reports/`: `<waktu>-api-report.html` (htmlextra, bisa dibuka di browser) dan
`<waktu>-api-junit.xml` (JUnit, untuk CI).

### Pakai Postman

Import `collections/QA-Playground-API.postman_collection.json` dan `environments/local.postman_environment.json`,
pilih environment **QA Playground - Local**, lalu jalankan collection dengan Collection Runner. Folder harus
dijalankan berurutan karena token dan ID disimpan oleh request sebelumnya.

## Struktur

```
collections/    Postman collection (request + test script)
environments/   Postman environment (base URL, akun test, ongkir)
scripts/        runner Newman (report dengan timestamp, filter folder)
reports/        hasil run (HTML + JUnit XML), tidak di-push
```

## Isi collection

| Folder | Test case | Yang dites |
|---|---|---|
| 01 Auth | TC-API-AUTH-001 s/d 017 | Login, register, validasi input, `/auth/me`, token |
| 02 Products | TC-API-PROD-001 s/d 024 | List, filter, sort, search, detail, create/update/delete per role |
| 03 Users | TC-API-USER-001 s/d 011 | List dan detail user, data sensitif, update/delete per role |
| 04 Orders | TC-API-ORD-001 s/d 018 | List order per role, create order, hitungan total, stok, akses order orang lain, cancel |
| 05 Logout and Cleanup | TC-API-AUTH-018, TC-API-USER-012, -013 | Logout, hapus akun yang dibuat test |

Total 73 test case. Setiap request juga dicek di level collection: response time di bawah 1000 ms dan response berformat JSON.

Yang dicek di setiap request: status code, isi response (field, tipe data, nilai), dan efek ke data
(contoh: data benar-benar tersimpan setelah update, stok berkurang setelah order).

## Hasil run terakhir

Run 27 Nov 2026, setelah `npm run seed`. Report HTML dan JUnit-nya cuma ada di lokal (`reports/` tidak di-push).
Hasilnya sama dengan run 25 Nov 2026.

**73 test case: 54 pass, 19 fail (279 assertion, 22 gagal).**

![Summary report htmlextra](screenshots/api-report-summary.png)

| Test yang gagal | Hasil aktual | Bug |
|---|---|---|
| TC-API-AUTH-005, -006 | Login gagal mengembalikan 200 (`success: false`), bukan 401 | BUG-024 |
| TC-API-AUTH-007 | Login dengan body kosong mengembalikan 200, bukan 400 | BUG-024 |
| TC-API-AUTH-011 | Register dengan email `not-an-email` berhasil (201) | BUG-023 |
| TC-API-AUTH-012 | Register dengan password `1` berhasil (201) | BUG-018 |
| TC-API-AUTH-017 | Token akun seed adalah `tok_` + email dalam hex, jadi bisa ditebak tanpa password | BUG-021 |
| TC-API-PROD-008 | Price Mechanical Keyboard di detail produk berupa string `"59.99"`, bukan number | BUG-025 |
| TC-API-PROD-015 | SKU duplikat mengembalikan 500 berisi halaman HTML dengan error database dan path file server | BUG-005 |
| TC-API-PROD-016 | Produk dengan price dan stock negatif berhasil dibuat (201) | BUG-019 |
| TC-API-PROD-018 | Price tidak tersimpan setelah update, padahal response update menampilkan price baru | BUG-003 |
| TC-API-PROD-024 | Hapus produk yang tidak ada mengembalikan 200, bukan 404 | BUG-026 |
| TC-API-USER-001 | List user (admin) mengembalikan `api_token` semua user | BUG-022 |
| TC-API-USER-003, -004 | Detail user mengembalikan `password_hash` dan `api_token`. Customer bisa membaca data admin | BUG-020 |
| TC-API-ORD-004 | Create order mengembalikan 200, bukan 201 | BUG-027 |
| TC-API-ORD-006 | Stok tidak berkurang setelah order | BUG-001 |
| TC-API-ORD-009 | Quantity 0 diterima (order dibuat dengan quantity 1) | BUG-028 |
| TC-API-ORD-010 | Quantity lebih dari stok diterima | BUG-013 |
| TC-API-ORD-011 | Produk dengan stok 0 bisa dipesan | BUG-013 |

Semua hasil per test case ada di `manual-testing/TestExecution_BugReport.xlsx` sheet **API Execution Log**,
bug di sheet **Bug Report** (kolom Layer = API atau UI + API). Test case API ada di
`documentation/TestCase.xlsx` sheet **API Test Case**.

## Catatan

* Logout (`TC-API-AUTH-018`) hanya dicek status dan `success: true`. Token tidak dicek setelah logout karena
  `API.md` menyebut token memang tidak dihapus di server.
* Beberapa bug UI tidak terjadi di API: sort harga di API sudah benar (UI terbalik, BUG-002), search di API
  tidak case sensitive (UI case sensitive, BUG-004), role Priya di API sudah customer (UI menampilkan Admin, BUG-010),
  dan email dengan tanda + diterima di API (UI menolak, BUG-017).
* Kalau test membuat data yang seharusnya ditolak (user dengan email tidak valid, produk dengan harga negatif),
  data itu langsung dihapus lagi oleh test script, jadi data tetap bersih.
