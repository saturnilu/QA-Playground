# Automation Testing (Selenium + TypeScript)

UI automation untuk regression test aplikasi QA Playground. Test case diambil dari
`documentation/TestCase.xlsx` yang kolom Testing Approach-nya **Automation** atau **Hybrid**.

## Persiapan

1. Jalankan aplikasi di folder `qa-playground`: `npm start` (default `http://localhost:3000`).
2. Reset data sebelum regression run: `npm run seed` (di folder `qa-playground`).
   Test bergantung pada data seed (akun, role, stok, produk).
3. Install dependency di folder ini: `npm install`.

URL aplikasi bisa diganti lewat environment variable `BASE_URL`.

## Cara menjalankan

| Perintah | Fungsi |
|---|---|
| `npm run test:e2e` | Semua suite, mode regression |
| `npm run test:headless` | Semua suite tanpa membuka jendela Chrome |
| `npm run test:login` / `test:cart` / `test:admin` ... | Satu suite saja |
| `npm run test:record` | Mode lambat untuk demo atau rekaman layar |
| `npm run test:record -- --speed=1.5` | Mode lambat, 1,5x lebih lambat lagi |
| `npm run typecheck` | Cek TypeScript |

## Demo

Rekaman test jalan di Chrome.

[Tonton demo](https://drive.google.com/file/d/1Ez7dFl8PJ269soBQWt7vDmCECybWmILi/view?usp=drive_link)

## Struktur

```
data/      data test (input + expected result), 1 baris = 1 test
pages/     page object (locator + aksi per halaman)
tests/     test suite, looping data dari folder data/
utils/     config, driver Chrome, helper mode lambat, helper wait, setup browser
scripts/   runner (flag --headless / --record / --speed / filter nama suite)
reports/   hasil run dalam format JUnit XML, tidak di-push
```

## ID test

* `TC-XXX-000` = test case yang ada di `TestCase.xlsx`, jadi hasilnya bisa dicocokkan dengan Execution Log.
* `TC-XXX-AUTO-000` = test tambahan khusus automation (huruf besar/kecil, SQL injection, data banyak, matrix akses per role).
  Tidak ada di TestCase.xlsx.

## Hasil run terakhir

Run 25 Nov 2026, headless, setelah `npm run seed`. Report JUnit XML-nya cuma ada di lokal (`reports/` tidak di-push).

**122 test, 97 pass, 25 fail.**

Screenshot di bawah diambil dari run mode record (29 Nov 2026). Test yang gagal di Login dan Product Catalog sama dengan run 25 Nov:

![Final summary](screenshots/FinalSummary.png)

![Login test](screenshots/LoginTest.png)

![Product catalog test](screenshots/ProductCatalogTest.png)

Semua test yang gagal sudah dicek dan disebabkan bug di aplikasi:

| Test yang gagal | Bug |
|---|---|
| TC-PROD-003 | BUG-001 Stock is not reduced after checkout |
| TC-SORT-001, TC-SORT-002 (10 test, per kategori), TC-SORT-004 | BUG-002 Sort by price is reversed |
| TC-MGMT-010 | BUG-003 Product price is not saved after edit |
| TC-SRCH-AUTO-003, -004, -005 | BUG-004 Search is case sensitive |
| TC-MGMT-004 | BUG-005 Duplicate SKU shows database error page |
| TC-AUTH-009 (priya) | BUG-010 Priya account shows Admin role |
| TC-AUTH-010, TC-AUTH-AUTO-004, -005 | BUG-011 Empty email and password shows wrong error message |
| TC-CART-013 | BUG-013 User can order more than available stock |
| TC-AUTH-011 | BUG-016 Account is created even if confirm password is different |
| TC-AUTH-012 | BUG-017 Email with plus sign (+) is not accepted |
| TC-UI-007 (nama kosong) | BUG-015 Error message does not say which field is empty |

Detail bug ada di `manual-testing/TestExecution_BugReport.xlsx` (sheet Bug Report).

## Kalau ada test yang gagal

Cek dulu manual di browser:

* Kalau aplikasinya yang salah, cek apakah bug-nya sudah ada di Bug Report. Kalau belum, reproduce manual, ambil screenshot, lalu tambahkan bug baru.
* Kalau test-nya yang salah (expected result salah, locator berubah, timing), perbaiki test-nya.

## Catatan

* Password manager Chrome dimatikan di `utils/driver.ts`. Popup "password found in a data breach"
  muncul setelah login dengan password test seperti `Priya123!` dan bikin login berikutnya gagal mengetik.
* Produk yang dibuat test admin dihapus lagi setelah setiap test, jadi katalog tetap bersih.
* Runner menjalankan test dengan `NO_COLOR=1` supaya pesan error di JUnit XML tidak berisi kode warna (XML jadi tidak valid).
* Chrome kadang melaporkan elemen yang sudah hilang (setelah halaman reload) sebagai `unknown error: Node ... does not
  belong to the document`, bukan `StaleElementReferenceError`. Karena itu dipakai `waitUntilGone()` di `utils/wait.ts`,
  bukan `until.stalenessOf()`, yang gagal kalau dapat error tersebut.
* Mode lambat (`--record`): ngetik per huruf, highlight elemen, dan jeda antar langkah. Jeda ini bukan pengganti
  explicit wait, wait tetap dipakai supaya test stabil.
