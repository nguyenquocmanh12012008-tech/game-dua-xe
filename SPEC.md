# Spec: Game Đua Xe Trả Lời Câu Hỏi — V1

Trạng thái: **bản nháp, chờ duyệt**

## Mục tiêu

Một web game 3D dùng cho dạy học. Học sinh lái xe trên đường đua. Khi tới **cổng câu hỏi**, câu hỏi hiện lên và đường tách thành 2–4 làn, mỗi làn mang một đáp án. Lái vào làn có đáp án đúng thì được cộng điểm. Lái vào làn sai thì xe bị chậm lại và bị trừ thời gian.

**Người dùng:**
- **Giáo viên:** soạn bộ câu hỏi, đổi tên lớp hoặc trung tâm, logo và màu chủ đạo, rồi tạo **link** gửi cho học sinh.
- **Học sinh:** mở link trên điện thoại hoặc máy tính và chơi một mình. Hết lượt sẽ xem điểm, thời gian và danh sách câu sai.

**User stories:**
1. Là giáo viên, tôi soạn 10 câu hỏi trắc nghiệm trong màn hình cài đặt, bấm "Tạo link", rồi gửi link qua Zalo cho cả lớp.
2. Là giáo viên, tôi dán bảng câu hỏi copy từ Excel vào là có đủ câu, không phải gõ lại từng câu.
3. Là học sinh, tôi mở link trên điện thoại, vuốt hoặc chạm trái/phải để đổi làn, và chọn đáp án bằng cách lái vào làn đó.
4. Là học sinh, chơi xong tôi thấy điểm, thời gian, số câu đúng/sai và đáp án đúng của các câu mình làm sai.
5. Là trung tâm, tôi thấy tên và logo của trung tâm mình trên màn hình bắt đầu và màn hình kết quả.

## Các giả định (cần xác nhận)

1. **Không có máy chủ.** Bộ câu hỏi và phần tùy biến được nén vào chính link (`...#q=<dữ liệu nén>`). Giáo viên không cần tài khoản, game không lưu dữ liệu học sinh lên mạng.
2. **Giáo viên không xem được điểm của từng học sinh** ở V1. Học sinh chụp màn hình kết quả gửi lại cho giáo viên.
3. Game được đăng lên một trang tĩnh miễn phí (GitHub Pages hoặc Netlify) để có link chia sẻ.
4. Chỉ hỗ trợ câu hỏi trắc nghiệm dạng chữ, mỗi câu 2–4 đáp án và **đúng 1** đáp án đúng. Không hỗ trợ hình ảnh trong câu hỏi.
5. Toàn bộ giao diện bằng tiếng Việt.
6. Đồ họa 3D dùng hình khối low-poly tự dựng bằng code (xe, đường, cây, cổng). Không dùng mô hình hay hình ảnh lấy từ game khác.

## Luật chơi (V1)

- Xe tự chạy về phía trước. Người chơi chỉ **đổi làn** (trái/phải). Có thể có thêm nút **tăng tốc** (boost).
- Cứ khoảng 8–10 giây chạy, xe gặp một **cổng câu hỏi**:
  - Câu hỏi hiện ở phía trên màn hình khoảng 5–8 giây trước khi tới cổng (giáo viên chỉnh được).
  - Đường chia thành N làn tương ứng N đáp án (N = 2–4). Mỗi làn có một biển ghi đáp án.
  - Xe đang ở làn nào khi đi qua vạch cổng thì tính là chọn đáp án của làn đó.
- **Đúng:** +100 điểm, cộng thêm điểm thưởng theo thời gian còn lại; hiệu ứng pháo hoa; xe tăng tốc.
- **Sai:** 0 điểm; **mất 1 mạng (tim)**; xe bị chậm lại một chút; hiện đáp án đúng trong 1,5 giây.
- **Mạng (tim):** mặc định 3 tim, giáo viên chỉnh được từ 1 đến 5. Số tim hiện ở góc màn hình.
- **Thắng:** đi hết các câu hỏi mà vẫn còn ít nhất 1 tim thì về đích.
- **Thua:** hết tim thì xe dừng, hiện màn "Hết mạng!".
- Thắng hay thua đều hiện màn hình kết quả gồm: thắng/thua, điểm, tổng thời gian, số câu đúng/sai, và danh sách câu sai kèm đáp án đúng. Có nút **Chơi lại**.
- Có tùy chọn xáo trộn thứ tự câu hỏi và thứ tự đáp án (giáo viên bật/tắt).

## Tính năng

**F1. Màn hình học sinh:** màn bắt đầu (tên lớp hoặc trung tâm, logo, ô nhập tên học sinh, nút Bắt đầu), màn chơi 3D, màn kết quả.

**F2. Điều khiển:**
- Máy tính: phím ← → hoặc A/D để đổi làn, phím Space để tăng tốc.
- Điện thoại: vuốt trái/phải, hoặc chạm vào nửa trái/phải màn hình. Có nút tăng tốc trên màn hình.

**F3. Màn hình giáo viên** (`/#editor`):
- Thêm, sửa, xóa, sắp xếp câu hỏi; mỗi câu gồm nội dung, 2–4 đáp án và đáp án đúng.
- **Dán từ Excel:** dán các dòng theo dạng `Câu hỏi | Đáp án A | Đáp án B | Đáp án C | Đáp án D | Đáp án đúng (A/B/C/D)`, các cột cách nhau bằng phím Tab như khi copy từ Excel.
- Tùy biến: tên lớp hoặc trung tâm, logo (dán link ảnh hoặc tải ảnh nhỏ dưới 50KB), màu chủ đạo, màu xe, thời gian xem mỗi câu hỏi, số mạng (1–5), bật/tắt xáo trộn.
- Nút **Chơi thử**, nút **Tạo link** (copy vào clipboard), nút **Xuất/Nhập file `.json`** để lưu bộ câu hỏi.
- Bộ câu hỏi đang soạn được tự động lưu trong trình duyệt (localStorage) để không bị mất khi lỡ tay đóng tab.

**F4. Âm thanh:** tiếng động cơ, âm báo đúng và sai, nhạc nền. Có nút tắt tiếng.

## Tech Stack

| Thành phần | Lựa chọn |
|---|---|
| Ngôn ngữ | TypeScript 5 |
| Build | Vite 6 |
| 3D | three.js (phiên bản ổn định mới nhất, khóa cố định trong `package-lock.json`) |
| Nén dữ liệu trong link | lz-string |
| Test | Vitest (logic), Playwright (thử end-to-end trên trình duyệt) |
| Giao diện editor | HTML + CSS thuần, không dùng framework |
| Đăng web | GitHub Pages trên tài khoản `nguyenquocmanh12012008-tech`, tự động đăng bằng GitHub Actions |

## Commands

```
Cài đặt:   npm install
Chạy dev:  npm run dev            # mở http://localhost:5173
Build:     npm run build          # xuất ra dist/
Xem build: npm run preview
Test:      npm test               # vitest run
Test e2e:  npm run test:e2e       # playwright test
Kiểm tra:  npm run typecheck      # tsc --noEmit
```

## Cấu trúc dự án

```
index.html              → Trang duy nhất (game + editor, chuyển qua #hash)
src/
  main.ts               → Khởi động, định tuyến #play / #editor
  quiz/                 → Logic thuần, không phụ thuộc three.js (test bằng Vitest)
    types.ts            → Kiểu Quiz, Question, Settings
    parse-excel.ts      → Chuyển văn bản dán từ Excel thành Question[]
    share-link.ts       → Mã hóa và giải mã bộ câu hỏi trong link
    scoring.ts          → Tính điểm, kiểm tra đúng/sai
    validate.ts         → Kiểm tra dữ liệu bộ câu hỏi hợp lệ
  game/                 → Phần 3D
    scene.ts            → Renderer, camera, ánh sáng, vòng lặp
    road.ts             → Sinh đoạn đường, cổng và biển đáp án
    car.ts              → Mô hình xe, chuyển làn
    input.ts            → Bàn phím và cảm ứng
    race.ts             → Máy trạng thái: start → driving → gate → finish
  ui/                   → HUD, màn bắt đầu, màn kết quả, editor
  audio/                → Âm thanh
tests/                  → Test Vitest cho src/quiz
e2e/                    → Test Playwright
public/                 → Font chữ, âm thanh
```

## Code Style

```ts
// Logic thuần, không side-effect, dễ test
export function parseExcelPaste(text: string): ParseResult {
  const questions: Question[] = [];
  const errors: string[] = [];
  text.trim().split(/\r?\n/).forEach((line, i) => {
    const cells = line.split('\t').map((c) => c.trim());
    // ...
    if (!correct) errors.push(`Dòng ${i + 1}: thiếu đáp án đúng`);
  });
  return { questions, errors };
}
```

- Tên biến và hàm viết bằng tiếng Anh theo camelCase, tên file theo kebab-case. Chữ hiển thị cho người dùng viết bằng tiếng Việt và gom vào `src/ui/strings.ts`.
- Bật `strict` trong TypeScript; không dùng `any`.
- Logic game (điểm, trạng thái cuộc đua) tách khỏi phần vẽ 3D để test được mà không cần trình duyệt.

## Chiến lược test

- **Vitest** cho `src/quiz/*`: phân tích dữ liệu dán từ Excel (gồm dòng lỗi và tiếng Việt có dấu), mã hóa rồi giải mã link cho ra đúng dữ liệu ban đầu, tính điểm, kiểm tra dữ liệu hợp lệ. Mục tiêu độ phủ test ≥ 90% cho thư mục `src/quiz`.
- **Vitest** cho `race.ts`: các bước chuyển trạng thái, chọn làn tại cổng thì ra đáp án tương ứng.
- **Playwright** (1–2 kịch bản): soạn câu hỏi → tạo link → mở link → chơi hết bằng bàn phím → màn kết quả hiện đúng số câu.
- **Thử thủ công** trên 1 điện thoại Android, 1 iPhone (Safari) và Chrome trên máy tính.

## Ranh giới

- **Luôn làm:** chạy `npm test` và `npm run typecheck` trước khi báo xong một task; giữ logic thuần tách khỏi phần 3D; mọi chữ hiển thị đều bằng tiếng Việt.
- **Hỏi trước:** thêm thư viện ngoài danh sách trong Tech Stack; thay đổi định dạng dữ liệu trong link (làm link cũ không mở được); thêm máy chủ hoặc dịch vụ trả phí.
- **Không bao giờ:** sao chép hình ảnh, âm thanh hay tên của game khác; gửi dữ liệu học sinh lên bất kỳ máy chủ nào; đưa khóa API hay mật khẩu vào mã nguồn.

## Tiêu chí hoàn thành

1. Giáo viên soạn được bộ 10 câu (gõ tay hoặc dán từ Excel), tạo link, và link đó mở trên máy khác cho đúng 10 câu đó, đúng tên lớp và màu đã chọn.
2. Link chứa 30 câu hỏi, mỗi câu khoảng 100 ký tự, vẫn dài dưới 8.000 ký tự để gửi được qua Zalo và Messenger.
3. Đi qua cổng ở làn nào thì tính đáp án của làn đó; kiểm tra bằng test cho cả 2, 3 và 4 làn.
4. Game chạy ổn định ≥ 50 FPS trên điện thoại tầm trung (khoảng 3–4 năm tuổi) và ≥ 60 FPS trên máy tính.
5. Tải trang lần đầu (bản build đã nén gzip) dưới 1 MB; game chơi được sau dưới 3 giây trên mạng 4G.
6. Điều khiển được bằng cả cảm ứng và bàn phím; chuyển làn phản hồi dưới 100 ms.
7. Màn kết quả hiện đúng thắng/thua, điểm, thời gian, số câu đúng/sai và đáp án đúng của từng câu sai.
7b. Trả lời sai thì mất đúng 1 tim; khi số tim về 0 thì cuộc đua kết thúc ngay và tính là thua (có test).
8. Dán dữ liệu Excel bị lỗi (thiếu cột, đáp án đúng không hợp lệ) thì báo lỗi theo từng dòng, không làm game bị đơ.
9. `npm test`, `npm run typecheck` và `npm run build` đều chạy thành công.

## Ngoài phạm vi V1 (để dành cho V2)

- **Bảng xếp hạng hoặc gửi điểm về cho giáo viên:** cần máy chủ và đăng nhập.
- **Đua nhiều người online theo thời gian thực:** cần máy chủ; bạn đã chọn chơi một mình.
- **Câu hỏi có hình ảnh hoặc âm thanh:** làm link quá dài, cần chỗ lưu file.
- **Chọn mẫu xe hoặc nhiều đường đua:** để V1 gọn hơn.
- **Câu hỏi tự luận hoặc điền từ:** không hợp với cơ chế chọn làn.
- **Nhập trực tiếp file `.xlsx`:** V1 dùng cách dán từ Excel là đủ.

## Câu hỏi còn mở

1. Giáo viên xem điểm học sinh: tạm **không** làm ở V1 vì cần máy chủ; học sinh chụp màn hình kết quả gửi giáo viên.
2. Logo và màu mặc định: tạm dùng logo chữ và màu xanh dương; giáo viên tự đổi trong editor.

Đã chốt: chơi theo mạng (tim), hết mạng là thua; đăng web bằng GitHub Pages.
