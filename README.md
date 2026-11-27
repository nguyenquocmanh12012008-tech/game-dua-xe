# Đua Xe Kiến Thức

Game đua xe 3D chạy trên trình duyệt, dùng để ôn bài. Học sinh lái xe vào làn có đáp án đúng; mỗi câu sai mất một mạng, hết mạng thì thua. Giáo viên tự soạn câu hỏi rồi gửi link cho học sinh. Game không cần tài khoản hay máy chủ và không gửi dữ liệu của học sinh lên mạng.

Chơi thử: https://nguyenquocmanh12012008-tech.github.io/game-dua-xe/

## Giáo viên soạn câu hỏi

1. Mở game, bấm nút "Giáo viên: soạn bộ câu hỏi của lớp mình" ở cuối màn hình bắt đầu. Cũng có thể thêm `#editor` vào cuối link.
2. Soạn câu hỏi theo một trong hai cách. Cách thứ nhất là gõ trực tiếp: mỗi câu có từ 2 đến 4 đáp án, bấm vào chữ A, B, C hoặc D để chọn đáp án đúng. Cách thứ hai là dán từ Excel hoặc Google Trang tính, mỗi dòng một câu, theo các cột sau:

   | Câu hỏi | Đáp án A | Đáp án B | Đáp án C | Đáp án D | Đáp án đúng |
   |---|---|---|---|---|---|
   | 7 × 8 bằng bao nhiêu? | 54 | 56 | 64 | | B |

   Dòng nào sai định dạng, game sẽ báo lỗi ngay tại dòng đó.
3. Trong phần Cài đặt có thể đổi tên lớp hoặc trung tâm, logo, màu chủ đạo, số mạng (từ 1 đến 5), thời gian đọc câu hỏi, và bật xáo trộn câu hỏi.
4. Bấm Sao chép link rồi gửi cho học sinh qua Zalo hoặc Messenger. Nút Chơi thử để giáo viên tự chơi trước.
5. Bài đang soạn được tự lưu trên máy. Muốn mở lại trên máy khác thì bấm Lưu ra file để tải bộ câu hỏi về.

Cả bộ câu hỏi được nén vào trong link, nên mỗi lần sửa câu hỏi giáo viên phải gửi lại link mới.

## Học sinh chơi

Trên máy tính, dùng phím mũi tên trái/phải (hoặc A và D) để đổi làn, phím cách để tăng tốc. Trên điện thoại, chạm hoặc vuốt sang trái, sang phải để đổi làn và bấm nút Tăng tốc. Chơi xong thì chụp màn hình kết quả gửi giáo viên.

## Chạy và phát triển

Cần Node.js 22 trở lên. Game viết bằng TypeScript, three.js và Vite.

```
npm install
npm run dev          # http://localhost:5173
npm test             # test logic (Vitest)
npm run test:e2e     # test trên trình duyệt (Playwright, dùng Chrome có sẵn)
npm run build        # xuất ra dist/ và kiểm tra dung lượng < 1 MB
```

Thêm `?debug` vào link để xem FPS và số draw call.

Đặc tả nằm trong [SPEC.md](SPEC.md). Kế hoạch và danh sách việc nằm trong [tasks/plan.md](tasks/plan.md) và [tasks/todo.md](tasks/todo.md).

### Đăng lên GitHub Pages

1. Đẩy code lên nhánh `main` của repo.
2. Trong repo, vào Settings > Pages > Build and deployment và chọn Source là GitHub Actions.
3. Từ đó, mỗi lần có code mới trên `main`, workflow [.github/workflows/deploy.yml](.github/workflows/deploy.yml) sẽ chạy test, build và đăng game. Link game có dạng `https://<tên-tài-khoản>.github.io/<tên-repo>/`.
