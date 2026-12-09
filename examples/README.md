# Ví dụ (examples/)

Mỗi ví dụ một thư mục `examples/<id>/`:

- `project.json` : dự án xuất từ app (Cài đặt → Lưu project JSON). Không cần nhúng mã thư viện.
- `info.json`    : `name`, `description`, `preview`, `project`, `mode` ("b" Blockly / "p" Python), `requires` (danh sách id thư viện trong `lib/`)
- `preview.svg` hoặc `preview.png`

Khi mở ví dụ có `requires`, app tự thêm thư viện đó rồi mới nạp dự án.
`examples/index.json` do workflow tự sinh.
