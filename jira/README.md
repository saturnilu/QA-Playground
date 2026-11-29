# Jira Bug Tracking

Bug di `manual-testing/TestExecution_BugReport.xlsx` (sheet Bug Report) juga dicatat di Jira, sesuai tools
di Test Plan (Jira untuk defect tracking). Isinya sama dengan Bug Report: BUG-001 sampai BUG-028.

Space Jira: **QA-Playground** (template Kanban, key `QP`). QP-1 = BUG-001, sampai QP-28 = BUG-028.

## Isi folder

```
QA-Playground-bugs.csv   28 bug yang di-import ke Jira
screenshots/             screenshot board, list, dan detail bug di Jira
```

## Board

![Board](screenshots/board.png)

## List bug (urut priority)

![List](screenshots/issue-list.png)

## Detail bug (QP-20 / BUG-020)

![Detail](screenshots/issue-detail.png)

## Isi CSV

| Kolom CSV | Field Jira | Isi |
|---|---|---|
| Summary | Summary | Bug title, contoh `[Checkout] Stock is not reduced after checkout` |
| Issue Type | Work type | Bug |
| Priority | Priority | High / Medium / Low (sama dengan Bug Report) |
| Description | Description | Bug ID, related test case, module, severity, layer, environment, preconditions, steps, expected, actual, evidence, remarks |
| Labels (4 kolom) | Labels | `bug-001`, `sev-high`, `layer-ui-api`, `product-catalog` |

Jira versi gratis tidak punya field severity, jadi severity ditulis di description dan di label `sev-...`.
Urutan baris di CSV sama dengan Bug Report, jadi nomor key Jira urut sama dengan nomor bug.

## Cara import

1. Buat space baru, template **Kanban**, key `QP`. Kalau work type Bug belum ada,
   tambahkan di **Space settings > Work types**.
2. Buka halaman import CSV (**Settings > System > External system import > CSV**).
3. Pilih `QA-Playground-bugs.csv`, encoding UTF-8, separator koma, lalu pilih space QA-Playground.
4. Mapping field: Summary, Issue Type, Priority, Description, dan Labels ke field yang sama di Jira.
   "Map field value" tidak perlu dicentang. Di langkah Map values, `Bug` dipetakan ke `Bug`.
5. Validate, lalu Begin Import. Hasilnya 28 work item.

## Catatan

* Evidence screenshot dari Bug Report di-upload ke bug yang punya screenshot.
* Semua status **To Do** (sama dengan Open di Bug Report), karena belum ada perbaikan dari developer.
* Kalau ada bug baru, catat dulu di Bug Report (Excel), lalu tambahkan juga di Jira supaya isinya tetap sama.
