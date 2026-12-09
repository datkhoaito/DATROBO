# Thư viện (lib/)

Mỗi thư viện một thư mục `lib/<id>/`:

- `lib.js`     : mã thư viện (dùng `lib.blocks`, `lib.gen`, `lib.category`, `lib.python`)
- `info.json`  : thông tin hiển thị và phân loại
- `preview.svg` hoặc `preview.png` : hình hiển thị trong hộp thoại "+ Thư viện"

`info.json`:

| Trường | Ý nghĩa |
|---|---|
| `name`, `description` | chuỗi hoặc `{"vi": "...", "en": "..."}` |
| `version`, `author` | phiên bản, tác giả |
| `level` | `1` (tiểu học - THCS) hoặc `2` (THCS - THPT), dùng cho nhãn và bộ lọc |
| `group` | `sensor` (cảm biến), `display` (hiển thị), `advanced` (nâng cao), `iot` |
| `hardware` | tên phần cứng hiển thị trên thẻ |
| `prefixes` | tiền tố tên block, ví dụ `["sr04_"]`. Dự án có block bắt đầu bằng tiền tố này mà máy chưa có thư viện thì app tự thêm |
| `preview`, `lib` | tên file hình và file mã |

Thêm thư mục mới rồi đẩy lên GitHub: workflow "Cap nhat danh muc lib va examples" tự cập nhật `lib/index.json`.
Mẫu tham khảo: `lib/ws2812b/` (viết tay) và `lib/hcsr04/` (dùng mẫu sinh mã `mk`).
