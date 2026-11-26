# Đua Xe Kiến Thức

Trò chơi đua xe 3D chạy trên trình duyệt để ôn bài. Học sinh lái xe vào làn có đáp án đúng. Mỗi câu sai mất một mạng, hết mạng là thua. Giáo viên tự soạn câu hỏi và gửi link cho học sinh. Game không cần tài khoản hay máy chủ, và không lưu dữ liệu học sinh lên mạng.

## Dành cho giáo viên

1. Mở game, bấm **"Giáo viên: soạn bộ câu hỏi của lớp mình"** ở cuối màn hình bắt đầu (hoặc thêm `#editor` vào cuối link).
2. Soạn câu hỏi bằng một trong hai cách:
   - Gõ trực tiếp: mỗi câu có 2 đến 4 đáp án; bấm vào chữ cái A/B/C/D để chọn đáp án đúng.
   - **Dán từ Excel** hoặc Google Trang tính, mỗi dòng một câu, theo các cột:

     | Câu hỏi | Đáp án A | Đáp án B | Đáp án C | Đáp án D | Đáp án đúng |
     |---|---|---|---|---|---|
     | 7 × 8 bằng bao nhiêu? | 54 | 56 | 64 | | B |

3. Ở phần **Cài đặt**, đổi tên lớp hoặc trung tâm, logo, màu sắc, số mạng (1–5), thời gian đọc câu hỏi, và chọn có xáo trộn câu hỏi hay không.
4. Bấm **Sao chép link** rồi gửi cho học sinh qua Zalo hoặc Messenger. Bấm **Chơi thử** để tự chơi trước.
5. Bài đang soạn được tự lưu trên máy. Bấm **Lưu ra file** để giữ bộ câu hỏi và mở lại trên máy khác.

Toàn bộ bộ câu hỏi nằm ngay trong link. Vì vậy mỗi lần sửa câu hỏi, giáo viên cần gửi lại link mới.

## Dành cho học sinh

- Máy tính: dùng phím ← → (hoặc A/D) để đổi làn, phím cách để tăng tốc.
- Điện thoại: chạm hoặc vuốt sang trái/phải để đổi làn; bấm nút **Tăng tốc**.
- Chơi xong, chụp màn hình kết quả gửi cho giáo viên.

## Dành cho người phát triển

Cần Node.js 22 trở lên.

```
npm install
npm run dev          # http://localhost:5173
npm test             # test logic (Vitest)
npm run test:e2e     # test trên trình duyệt (Playwright, dùng Chrome có sẵn)
npm run build        # xuất ra dist/ và kiểm tra dung lượng < 1 MB
```

Thêm `?debug` vào link để xem FPS và số draw call.

Tài liệu: [SPEC.md](SPEC.md) (đặc tả), [tasks/plan.md](tasks/plan.md) (kế hoạch), [tasks/todo.md](tasks/todo.md) (danh sách việc).

### Đăng lên GitHub Pages

1. Tạo repo mới trên GitHub, ví dụ `game-dua-xe`.
2. Đẩy code lên nhánh `main`.
3. Trong repo, vào **Settings → Pages → Build and deployment**, chọn **Source: GitHub Actions**.
4. Workflow [.github/workflows/deploy.yml](.github/workflows/deploy.yml) sẽ tự test, build và đăng game mỗi lần có code mới đẩy lên `main`. Link game có dạng `https://<tên-tài-khoản>.github.io/<tên-repo>/`.
