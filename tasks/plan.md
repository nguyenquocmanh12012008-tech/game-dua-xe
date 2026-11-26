# Kế hoạch triển khai: Game Đua Xe Trả Lời Câu Hỏi — V1

Spec gốc: [SPEC.md](../SPEC.md)
Danh sách task chi tiết: [todo.md](todo.md)

## Tổng quan

Xây một web game 3D (TypeScript + Vite + three.js). Học sinh lái xe và chọn đáp án bằng cách đi vào đúng làn; trả lời sai thì mất tim, hết tim là thua. Giáo viên soạn câu hỏi trong màn hình editor rồi chia sẻ bằng link; dữ liệu nằm sẵn trong link nên không cần máy chủ. Game được đăng lên GitHub Pages (tài khoản `nguyenquocmanh12012008-tech`).

Thứ tự làm: dựng **lõi chơi được** bằng một bộ câu hỏi mẫu trước, sau đó làm phần giáo viên, cuối cùng là trau chuốt và đăng lên mạng.

## Quyết định kiến trúc

1. **Tách logic thuần khỏi phần 3D.** Thư mục `src/quiz/` và máy trạng thái `race.ts` không import three.js, nên test được bằng Vitest mà không cần trình duyệt. Phần 3D chỉ đọc trạng thái để vẽ.
2. **Đường đua dạng băng chuyền.** Xe đứng yên trên trục Z, còn các đoạn đường, cây cối và cổng trôi về phía camera rồi được tái sử dụng (object pooling). Nhờ vậy số đối tượng trong cảnh luôn cố định và game chạy nhẹ trên điện thoại.
3. **Chọn làn dựa trên vị trí xe khi chạm vạch cổng.** `race.ts` nhận số thứ tự làn hiện tại của xe (0 đến N−1) tại thời điểm cổng chạm vạch, trả về đúng hoặc sai, rồi cập nhật điểm và tim. Phần 3D không tự xét đúng/sai.
4. **Luật tim nằm trong máy trạng thái.** Các trạng thái gồm `ready → driving → gate → (driving | lost | won)`. Khi số tim về 0 thì chuyển sang `lost` ngay. Đây là logic thuần nên có test.
5. **Chữ trên biển đáp án vẽ bằng CanvasTexture.** Vẽ chữ tiếng Việt lên canvas 2D rồi dán lên biển 3D, nên không cần nạp font 3D nặng. Câu hỏi, số tim và điểm hiển thị bằng HTML đè lên màn 3D (HUD).
6. **Không có máy chủ.** Bộ câu hỏi và cài đặt được chuyển sang JSON, nén bằng lz-string và đặt vào `#q=...` trong link. Định dạng có trường `v: 1` để sau này nâng cấp mà link cũ vẫn mở được.
7. **Một trang HTML duy nhất,** chuyển màn hình bằng hash: `#editor` là màn giáo viên, `#q=...` là màn chơi, không có hash thì chơi bộ câu mẫu.
8. **Đồ họa low-poly tự dựng bằng code,** không dùng file mô hình. Bóng đổ chỉ bật trên máy tính để giữ FPS trên điện thoại.
9. **Đăng web bằng GitHub Actions lên GitHub Pages.** Trong Vite đặt `base: '/<tên-repo>/'`, mỗi lần push lên nhánh `main` thì tự build và đăng.

## Đồ thị phụ thuộc

```
T1 Khung dự án + cảnh 3D trống
 ├── T2 Logic quiz (types, validate, scoring, luật tim)
 │     └── T4 Máy trạng thái cuộc đua + cổng câu hỏi ──┐
 └── T3 Đường đua + xe + điều khiển ──────────────────────┤
                                                           └── T5 HUD (câu hỏi, tim, điểm) + màn kết quả  ◄── CHECKPOINT 1
T2 ── T6 Link chia sẻ ──┐
T2 ── T7 Dán từ Excel ──┼── T8 Editor: soạn câu hỏi ── T9 Editor: cài đặt, tạo link, JSON  ◄── CHECKPOINT 2
T5 + T6 ── T10 Thương hiệu + màn bắt đầu
T5 ── T11 Âm thanh
T5 ── T12 Hiệu ứng + tối ưu hiệu năng
T9 + T10 ── T13 Test E2E + kiểm tra dung lượng
T13 ── T14 Đăng GitHub Pages  ◄── CHECKPOINT 3
```

**Làm song song được:** T6 và T7 (đều là logic thuần, chỉ cần T2); nhóm T10, T11 và T12 sau Checkpoint 2.
**Phải làm tuần tự:** T1 → T2/T3 → T4 → T5.

## Danh sách task

### Giai đoạn 1: Nền móng
- [x] T1: Khung dự án và cảnh 3D trống (S)
- [x] T2: Logic quiz: types, validate, scoring, luật tim (S)

### Giai đoạn 2: Lõi chơi được (rủi ro cao nên làm sớm)
- [x] T3: Đường đua vô tận, xe, đổi làn bằng phím và cảm ứng (M)
- [x] T4: Máy trạng thái cuộc đua và cổng câu hỏi có biển đáp án (M)
- [x] T5: HUD câu hỏi, tim, điểm; phản hồi đúng/sai; màn thắng/thua (M)

### Checkpoint 1: Chơi được bằng bộ câu mẫu
- [ ] Chơi hết 5 câu mẫu (cả trường hợp thắng và thua) trên máy tính và điện thoại thật
- [ ] Đo FPS trên điện thoại, mục tiêu ≥ 50
- [ ] **Bạn chơi thử và góp ý cảm giác lái, tốc độ, khoảng cách giữa các cổng**

### Giai đoạn 3: Phần giáo viên
- [x] T6: Mã hóa và giải mã link chia sẻ, nạp bộ câu hỏi từ link (S)
- [x] T7: Phân tích dữ liệu dán từ Excel (S)
- [x] T8: Editor: thêm, sửa, xóa câu hỏi, dán Excel, tự động lưu (M)
- [x] T9: Editor: cài đặt (gồm số tim), tạo link, chơi thử, xuất/nhập JSON (M)

### Checkpoint 2: Luồng giáo viên → học sinh
- [ ] Soạn 10 câu, đặt 2 tim → tạo link → mở ở trình duyệt khác → chơi đúng 10 câu đó với 2 tim
- [ ] **Bạn thử soạn một bộ câu hỏi thật**

### Giai đoạn 4: Trau chuốt và phát hành
- [x] T10: Thương hiệu (tên lớp, logo, màu) và màn bắt đầu có ô nhập tên (S)
- [x] T11: Âm thanh và nút tắt tiếng (S)
- [x] T12: Hiệu ứng (pháo hoa, mất tim, tăng tốc, cảnh vật) và tối ưu hiệu năng (M)
- [x] T13: Test E2E Playwright và kiểm tra dung lượng bản build (S)
- [ ] T14: Đăng lên GitHub Pages bằng GitHub Actions (S)

### Checkpoint 3: Hoàn thành V1
- [ ] Đạt tất cả tiêu chí hoàn thành trong SPEC.md
- [ ] Link `https://nguyenquocmanh12012008-tech.github.io/<tên-repo>/` mở và chơi được trên điện thoại

## Rủi ro và cách xử lý

| Rủi ro | Mức độ | Cách xử lý |
|---|---|---|
| 3D bị giật trên điện thoại yếu | Cao | Làm lõi 3D ngay ở T3 và đo FPS trên máy thật tại Checkpoint 1. Giới hạn pixelRatio ≤ 2, tắt bóng đổ trên điện thoại, dùng object pooling |
| Đáp án dài không vừa biển hoặc khó đọc khi xe chạy nhanh | Trung bình | Tự thu nhỏ cỡ chữ và xuống dòng; giới hạn 40 ký tự mỗi đáp án; HUD hiện thêm danh sách đáp án theo màu làn |
| Học sinh vào nhầm làn và mất tim oan | Trung bình | Xe đổi làn theo từng bước, luôn đứng giữa một làn; mỗi làn một màu riêng; câu hỏi hiện đủ sớm trước khi tới cổng |
| Link quá dài khi bộ câu hỏi lớn | Trung bình | Nén bằng lz-string; có test cho 30 câu (< 8.000 ký tự); editor cảnh báo khi link quá dài |
| Cảm ứng xung đột với thao tác cuộn hoặc phóng to trên iOS Safari | Trung bình | Đặt `touch-action: none` trên vùng chơi; thử trên iPhone tại Checkpoint 1 |
| Thư mục dự án nằm trong OneDrive: đồng bộ `node_modules` làm chậm máy | Trung bình | Thêm `.gitignore`; nếu OneDrive đồng bộ chậm thì cân nhắc chuyển dự án ra ngoài OneDrive |
| Sai đường dẫn `base` khi đăng GitHub Pages (trang trắng) | Thấp | Đặt `base` theo tên repo; T14 có bước kiểm tra link thật |

## Câu hỏi còn mở

- **Tên repo trên GitHub** là gì? Mình đề xuất `game-dua-xe`; tên này sẽ nằm trong link game. Sang T14 mình sẽ hỏi lại trước khi tạo repo và push.
- Xem điểm học sinh: tạm **không** làm ở V1 vì cần máy chủ.
