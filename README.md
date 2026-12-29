# Nội dung câu hỏi – Bé vào lớp 1

Thư mục này chứa toàn bộ câu hỏi và kho hình của app, lưu dưới dạng file JSON.
Mỗi dạng bài một thư mục. Sửa xong và đưa lên GitHub là app tự nhận, không cần ra bản Android mới.

## App nhận nội dung mới thế nào

1. Khi mở app, sau khoảng 5 giây, app đọc `manifest.json` trên GitHub.
2. Nếu `version` trên GitHub **lớn hơn** bản app đang dùng, app tải tất cả các file, kiểm tra hợp lệ rồi lưu lại.
3. **Lần mở app tiếp theo** sẽ dùng nội dung mới. App không đổi câu hỏi khi bé đang làm bài.
4. Nếu mất mạng hoặc file trên GitHub bị lỗi, app vẫn dùng bản cũ, không bao giờ bị trống câu hỏi.

👉 **Quy tắc quan trọng nhất: mỗi lần sửa nội dung, tăng `version` trong `manifest.json` thêm 1.**
Không tăng `version` thì app sẽ không tải bản mới.

## Các bước cập nhật trên GitHub

1. Vào repo `VuND/bevaolop1-content` → mở file cần sửa trong thư mục `content/`.
2. Bấm biểu tượng bút chì (Edit), sửa nội dung, bấm **Commit changes**.
3. Mở `content/manifest.json`, tăng `version` (ví dụ 1 → 2), Commit.
4. Vào tab **Actions** của repo: nếu dấu tích xanh ✓ là nội dung hợp lệ; dấu X đỏ là có lỗi, bấm vào để xem lỗi ở dòng nào.
5. Mở app, đợi vài giây, tắt app và mở lại để thấy câu mới.

GitHub có thể mất tới 5 phút mới hiện bản mới.

## Các thư mục

| Thư mục | File | Dùng cho |
|---|---|---|
| `dem/` | `do-vat-de-dem.json` | Hình để đếm, cộng trừ, so sánh (tên tiếng Việt và tiếng Anh) |
| | `nang-cao.json` | Mức nâng cao: đếm đúng loại trong hình trộn lẫn, đếm chân con vật |
| `cong-tru/` | `truyen-bot-di.json` | Bài toán bớt đi: “Có {a} quả bóng, bay mất {b}…” |
| | `loi-van.json` | Toán có lời văn: thêm rồi bớt (a + b − c) |
| | `hinh-thay-so.json` | Hình thay cho số (🍎 = 3) |
| `so-sanh/` | `ten-cac-ban.json` | Tên các bạn trong câu “An cao hơn Bình…” |
| | `so-sanh-ba-ban.json` | Các kiểu so sánh: cao hơn, chạy nhanh hơn, nặng hơn… |
| `quy-luat/` | `bo-hinh.json` | Bộ hình cho dãy lặp lại và bảng 9 ô |
| `hinh/` | `con-vat-xep-hang.json` | Con vật xếp hàng: trái/phải, đứng thứ mấy |
| `khac-loai/` | `nhom-co-ban.json`, `nhom-nang-cao.json` | Nhóm đồ vật cho bài “Cái nào không cùng nhóm?” |
| `chu-cai/` | `am-dau.json` | Tìm chữ cái đầu: cá → c |
| | `chon-van.json` | Chọn vần: m + èo = mèo |
| `ghep-van/` | `tieng-de.json`, `tieng-kho.json` | Màn Ghép vần (đánh vần âm đầu – vần – thanh) |
| `tri-nho/` | `hinh-de-nho.json` | Hình cho bài trí nhớ |
| `tieng-anh/` | `tu-vung.json`, `mau-sac.json`, `co-the.json`, `dong-vat.json` | Bài tiếng Anh và Đảo tiếng Anh |
| `rung-chuong-vang/` | `cau-hoi.json` | Rung chuông vàng |
| `phong-van/` | `cau-hoi.json` | Luyện phỏng vấn |

Đầu mỗi file có dòng `"mo_ta"` giải thích các trường. Các dạng toán số (cộng trừ số, đồng hồ, khung 10 ô…) do app tự sinh số nên không có file.

## Góc bố mẹ: sản phẩm gợi ý

File `goc-bo-me/san-pham.json` chứa các sản phẩm hiện ở Góc bố mẹ (cuối mỗi trang của app). App đổi sang sản phẩm tiếp theo mỗi 30 giây.
Sửa file này **không cần tăng `version`**: app đọc lại file mỗi lần mở và 30 phút một lần.

```json
  {"ten": "Bộ truyện “Nhím con vào lớp Một”", "mo_ta": "Truyện tranh giúp bé tự tin vào lớp 1", "link": "https://s.shopee.vn/xxxx", "anh": ""}
```

- `link` chỉ nhận link Shopee bắt đầu bằng `https://` (s.shopee.vn, shopee.vn, shp.ee). Link khác sẽ bị app bỏ qua.
- `anh` là link ảnh `https://` (ví dụ ảnh sản phẩm trên Shopee). Để trống thì app dùng ảnh có sẵn.
- Bố mẹ vẫn phải giải một phép tính trước khi mở link, và link luôn được ghi rõ là link liên kết.

## Ví dụ thêm câu hỏi

Thêm một câu Rung chuông vàng: mở `rung-chuong-vang/cau-hoi.json`, thêm vào cuối danh sách `cau_hoi`
(nhớ dấu phẩy sau câu ngay trước):

```json
  {"hoi": "Con gì kêu “chiếp chiếp”?", "dung": "Con gà con", "sai_1": "Con mèo", "sai_2": "Con bò", "hinh": "🐤"}
```

Thêm một từ tiếng Anh vào `tieng-anh/tu-vung.json`:

```json
  {"hinh": "🍉", "en": "watermelon"}
```

## Lưu ý để không lỗi

- Dùng dấu ngoặc kép thẳng `"`, không dùng `“ ”` để bao chữ (bên trong câu thì dùng thoải mái).
- Giữa các mục có dấu phẩy, mục cuối cùng **không** có dấu phẩy.
- Không để trùng câu hỏi, trùng từ. Công cụ kiểm tra sẽ báo nếu trùng.
- Chỉ dùng **một emoji** cho trường `hinh`. Nên chọn emoji phổ biến để máy cũ cũng hiện được.
- `chu-cai/am-dau.json`: `chu` là đúng một chữ cái; không dùng từ bắt đầu bằng ch, nh, ng, th, tr, gi, qu…
- `ghep-van/tieng-de.json`: chỉ tiếng có âm đầu + một nguyên âm (bà, cá, nhà). Tiếng có vần (mèo, cam) để ở `tieng-kho.json`.
- Mỗi lượt làm bài, app bắt buộc không ra câu trùng. Kho càng nhiều câu, bé càng ít gặp lại câu cũ ở các lượt sau.

## Kiểm tra trên máy tính (không bắt buộc)

Nếu máy có cài Node.js, mở thư mục `content` rồi chạy:

```
node kiem-tra.js
```

Công cụ in ra `✓ Nội dung hợp lệ` hoặc danh sách lỗi kèm tên file và số thứ tự mục bị lỗi.
