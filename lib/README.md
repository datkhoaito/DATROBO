# Thư viện (lib/)

Mỗi thư viện một thư mục `lib/<id>/`:

- `lib.js`     : mã thư viện (dùng `lib.blocks`, `lib.gen`, `lib.category`, `lib.python`)
- `info.json`  : `name`, `description` (chuỗi hoặc `{"vi":..,"en":..}`), `version`, `author`, `preview`, `lib`
- `preview.svg` hoặc `preview.png` : hình hiển thị trong hộp thoại "+ Thư viện"

Thêm thư mục mới rồi đẩy lên GitHub: workflow "Cap nhat danh muc lib va examples" tự cập nhật `lib/index.json`.
Mẫu tham khảo: `lib/ws2812b/`.
