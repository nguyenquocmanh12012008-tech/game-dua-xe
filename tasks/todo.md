# Danh sách task — Game Đua Xe Trả Lời Câu Hỏi V1

Kế hoạch: [plan.md](plan.md) · Spec: [SPEC.md](../SPEC.md)

Mọi task chỉ tính là xong khi: `npm test`, `npm run typecheck` và `npm run build` đều chạy thành công.

---

## Giai đoạn 1: Nền móng

### - [x] T1: Khung dự án và cảnh 3D trống

**Mô tả:** Tạo dự án Vite + TypeScript (strict), cài three.js, lz-string và Vitest. Tạo `index.html` và `main.ts` để vẽ một cảnh 3D gồm bầu trời, mặt đất, một khối hộp tạm làm xe và camera nhìn từ phía sau xe. Cảnh phải co giãn theo kích thước cửa sổ. Thêm `git init` và `.gitignore`.

**Tiêu chí chấp nhận:**
- [ ] `npm run dev` mở ra cảnh 3D, xoay ngang điện thoại hoặc đổi kích thước cửa sổ thì cảnh không bị méo
- [ ] Có sẵn các lệnh `npm test`, `npm run typecheck`, `npm run build`, chạy đều thành công (có 1 test mẫu)
- [ ] pixelRatio giới hạn ở mức ≤ 2

**Kiểm tra:** chạy 3 lệnh trên; mở trên Chrome máy tính và chế độ giả lập điện thoại.

**Phụ thuộc:** Không
**File:** `package.json`, `tsconfig.json`, `vite.config.ts`, `index.html`, `src/main.ts`, `src/game/scene.ts`, `.gitignore`
**Quy mô:** S

### - [x] T2: Logic quiz: types, validate, scoring, luật tim

**Mô tả:** Định nghĩa các kiểu `Quiz`, `Question` và `Settings` (gồm `lives` từ 1–5, mặc định 3; `questionSeconds`; `shuffle`; tên, logo và màu). Viết `validate()` để kiểm tra dữ liệu hợp lệ và `scoring.ts` để tính điểm (đúng được +100 cộng thêm điểm thưởng theo thời gian) và trừ tim. Viết test trước (TDD). Tạo bộ 5 câu hỏi mẫu.

**Tiêu chí chấp nhận:**
- [ ] `validate` từ chối câu có ít hơn 2 hoặc nhiều hơn 4 đáp án, câu không có đáp án đúng, câu có nội dung rỗng, và số tim nằm ngoài khoảng 1–5
- [ ] Trả lời sai thì mất đúng 1 tim; số tim không bao giờ âm
- [ ] Độ phủ test của `src/quiz` ≥ 90%

**Kiểm tra:** `npm test -- --coverage`

**Phụ thuộc:** T1
**File:** `src/quiz/types.ts`, `src/quiz/validate.ts`, `src/quiz/scoring.ts`, `src/quiz/sample-quiz.ts`, `tests/quiz.test.ts`
**Quy mô:** S

---

## Giai đoạn 2: Lõi chơi được

### - [x] T3: Đường đua vô tận, xe, đổi làn

**Mô tả:** Dựng đường đua dạng băng chuyền: các đoạn đường, vạch kẻ và cây hai bên trôi về phía camera rồi được tái sử dụng. Dựng xe low-poly (thân, kính, 4 bánh). Đổi làn mượt bằng phím ←/→ hoặc A/D, bằng thao tác vuốt, hoặc chạm vào nửa trái/phải màn hình. Số làn thay đổi được (2–4); xe luôn dừng ở giữa một làn.

**Tiêu chí chấp nhận:**
- [ ] Xe chạy liên tục hơn 2 phút mà bộ nhớ không tăng (số đối tượng trong cảnh không đổi)
- [ ] Đổi làn phản hồi dưới 100 ms; xe không vượt ra ngoài làn biên
- [ ] Vuốt trên điện thoại không làm trang bị cuộn hay phóng to

**Kiểm tra:** test cho `input.ts` (chuyển cử chỉ thành lệnh đổi làn) và cho hàm tính vị trí làn; thử tay trên điện thoại thật qua `npm run dev -- --host`.

**Phụ thuộc:** T1
**File:** `src/game/road.ts`, `src/game/car.ts`, `src/game/input.ts`, `src/game/lanes.ts`, `tests/lanes.test.ts`
**Quy mô:** M

### - [x] T4: Máy trạng thái cuộc đua và cổng câu hỏi

**Mô tả:** Viết `race.ts` (logic thuần) với các trạng thái `ready → driving → gate → driving | won | lost`, quản lý câu hiện tại, điểm, tim và thời gian. Trong phần 3D, sinh cổng câu hỏi: đường chia N làn, mỗi làn có màu riêng và một biển đáp án (CanvasTexture, tự xuống dòng, có dấu tiếng Việt). Khi cổng chạm vạch thì gửi số thứ tự làn hiện tại của xe cho `race.ts`.

**Tiêu chí chấp nhận:**
- [ ] Có test: với 2, 3 và 4 làn, đi vào làn i thì chọn đáp án i
- [ ] Có test: tim về 0 thì chuyển ngay sang `lost`; đi hết câu mà còn tim thì chuyển sang `won`
- [ ] Biển đáp án đọc được rõ, kể cả đáp án dài 40 ký tự có dấu

**Kiểm tra:** `npm test`; chơi thử bộ câu mẫu.

**Phụ thuộc:** T2, T3
**File:** `src/game/race.ts`, `src/game/gate.ts`, `src/game/sign-texture.ts`, `tests/race.test.ts`
**Quy mô:** M

### - [x] T5: HUD, phản hồi đúng/sai, màn thắng/thua

**Mô tả:** Làm lớp HTML đè lên màn 3D: câu hỏi phía trên, danh sách đáp án theo màu làn, số tim (❤️) và điểm ở góc. Trả lời đúng thì hiện chữ xanh và xe tăng tốc. Trả lời sai thì mất tim (có hiệu ứng), xe chậm lại và hiện đáp án đúng 1,5 giây. Màn kết quả hiện thắng/thua, điểm, thời gian, số câu đúng/sai, danh sách câu sai kèm đáp án đúng, và nút Chơi lại. Gom chữ hiển thị vào `strings.ts`.

**Tiêu chí chấp nhận:**
- [ ] Chơi hết bộ câu mẫu; trả lời sai cố ý đủ số tim thì ra màn "Hết mạng!"
- [ ] Màn kết quả hiện đúng số liệu (đối chiếu với trạng thái trong `race.ts`)
- [ ] Bấm Chơi lại thì bắt đầu lại với đủ tim và điểm 0

**Kiểm tra:** `npm test` (có test cho hàm tạo dữ liệu màn kết quả); chơi thử tay.

**Phụ thuộc:** T4
**File:** `src/ui/hud.ts`, `src/ui/result-screen.ts`, `src/ui/strings.ts`, `src/ui/styles.css`, `src/main.ts`
**Quy mô:** M

### 🔶 Checkpoint 1: Chơi được bằng bộ câu mẫu
- [ ] Tất cả test pass, build thành công
- [ ] Chơi được trên máy tính và trên điện thoại thật (Android và iPhone)
- [ ] FPS trên điện thoại ≥ 50
- [ ] **Bạn chơi thử và góp ý trước khi đi tiếp**

---

## Giai đoạn 3: Phần giáo viên

### - [x] T6: Link chia sẻ

**Mô tả:** Viết `share-link.ts` để chuyển Quiz thành JSON, nén bằng lz-string và tạo `#q=...` (có trường `v: 1`), cùng hàm giải mã ngược lại. `main.ts` đọc hash: nếu có `#q=` thì nạp bộ câu hỏi đó; link hỏng thì báo lỗi thân thiện và cho chơi bộ câu mẫu.

**Tiêu chí chấp nhận:**
- [ ] Có test: mã hóa rồi giải mã cho ra dữ liệu giống hệt ban đầu (kể cả tiếng Việt có dấu và emoji)
- [ ] Có test: link chứa 30 câu, mỗi câu khoảng 100 ký tự, dài dưới 8.000 ký tự
- [ ] Link hỏng hoặc bị cắt cụt không làm game bị đơ

**Kiểm tra:** `npm test`

**Phụ thuộc:** T2
**File:** `src/quiz/share-link.ts`, `tests/share-link.test.ts`, `src/main.ts`
**Quy mô:** S

### - [x] T7: Phân tích dữ liệu dán từ Excel

**Mô tả:** Viết `parseExcelPaste(text)` nhận các dòng cách nhau bằng Tab theo dạng `Câu hỏi | A | B | C | D | Đáp án đúng`. Chấp nhận 2–4 đáp án; đáp án đúng ghi bằng chữ cái A–D (không phân biệt hoa thường); bỏ qua dòng tiêu đề nếu có. Trả về danh sách câu hỏi và danh sách lỗi theo từng dòng.

**Tiêu chí chấp nhận:**
- [ ] Có test: dữ liệu hợp lệ có 2, 3 và 4 đáp án; dòng trống; dòng tiêu đề; xuống dòng kiểu Windows (`\r\n`)
- [ ] Có test: thiếu cột, hoặc đáp án đúng trỏ vào cột trống, thì báo lỗi "Dòng N: ..."

**Kiểm tra:** `npm test`

**Phụ thuộc:** T2 (làm song song được với T6)
**File:** `src/quiz/parse-excel.ts`, `tests/parse-excel.test.ts`
**Quy mô:** S

### - [x] T8: Editor soạn câu hỏi

**Mô tả:** Làm màn `#editor`: danh sách câu hỏi có nút thêm, sửa, xóa, di chuyển lên/xuống; mỗi câu gồm ô nội dung, 2–4 ô đáp án (giới hạn 40 ký tự) và nút chọn đáp án đúng. Thêm ô "Dán từ Excel" có hiển thị lỗi theo dòng. Tự động lưu vào localStorage (bọc try/catch). Giao diện dùng được trên điện thoại.

**Tiêu chí chấp nhận:**
- [ ] Thêm, sửa, xóa câu hỏi rồi tải lại trang thì dữ liệu vẫn còn
- [ ] Dán 10 dòng từ Excel thì có đủ 10 câu; dòng lỗi được báo rõ và không làm mất các dòng đúng
- [ ] Hiển thị lỗi hợp lệ (dùng `validate`) ngay tại câu bị lỗi

**Kiểm tra:** `npm test`; thử tay trên máy tính và điện thoại.

**Phụ thuộc:** T7
**File:** `src/ui/editor/editor.ts`, `src/ui/editor/question-row.ts`, `src/ui/editor/editor.css`, `src/ui/editor/storage.ts`
**Quy mô:** M

### - [x] T9: Editor: cài đặt, tạo link, chơi thử, JSON

**Mô tả:** Thêm phần cài đặt vào editor: số tim (1–5), thời gian xem mỗi câu, xáo trộn câu và đáp án, tên lớp, logo, màu chủ đạo, màu xe. Thêm các nút **Tạo link** (copy vào clipboard, cảnh báo nếu link quá dài), **Chơi thử** (mở tab mới) và **Xuất/Nhập JSON**. Áp dụng xáo trộn khi bắt đầu chơi.

**Tiêu chí chấp nhận:**
- [ ] Đặt 2 tim, tạo link rồi mở link thì chơi với đúng 2 tim
- [ ] Xuất JSON rồi nhập lại thì cho ra bộ câu hỏi giống hệt
- [ ] Khi bật xáo trộn, đáp án đúng vẫn được chấm đúng (có test)

**Kiểm tra:** `npm test`; thực hiện Checkpoint 2 bằng tay.

**Phụ thuộc:** T6, T8
**File:** `src/ui/editor/settings-panel.ts`, `src/ui/editor/editor.ts`, `src/quiz/shuffle.ts`, `tests/shuffle.test.ts`
**Quy mô:** M

### 🔶 Checkpoint 2: Luồng giáo viên → học sinh
- [ ] Tất cả test pass, build thành công
- [ ] Soạn 10 câu, đặt 2 tim, tạo link, mở ở trình duyệt khác thì chơi đúng như đã cài
- [ ] **Bạn thử soạn một bộ câu hỏi thật và góp ý**

---

## Giai đoạn 4: Trau chuốt và phát hành

### - [x] T10: Thương hiệu và màn bắt đầu

**Mô tả:** Màn bắt đầu hiện tên lớp hoặc trung tâm, logo, ô nhập tên học sinh, số câu, số tim và nút Bắt đầu. Áp dụng màu chủ đạo cho HUD và nút bấm, màu xe cho mô hình xe. Màn kết quả hiện tên học sinh, tên lớp và logo để chụp màn hình gửi giáo viên.

**Tiêu chí chấp nhận:**
- [ ] Đổi tên, logo và màu trong editor thì màn chơi hiển thị đúng
- [ ] Ảnh logo lỗi thì ẩn đi, không làm vỡ bố cục

**Kiểm tra:** thử tay; `npm run build`.

**Phụ thuộc:** T5, T9
**File:** `src/ui/start-screen.ts`, `src/ui/result-screen.ts`, `src/ui/theme.ts`, `src/game/car.ts`
**Quy mô:** S

### - [x] T11: Âm thanh

**Mô tả:** Thêm tiếng động cơ (tạo bằng WebAudio oscillator, không cần file), âm báo đúng, sai, mất tim, thắng và thua, cùng nhạc nền nhẹ. Thêm nút tắt tiếng và nhớ lựa chọn này. Chỉ khởi động âm thanh sau khi người chơi bấm Bắt đầu.

**Tiêu chí chấp nhận:**
- [ ] Có tiếng trên iPhone Safari sau khi bấm Bắt đầu
- [ ] Tắt tiếng rồi tải lại trang thì vẫn đang tắt tiếng

**Kiểm tra:** thử tay trên điện thoại.

**Phụ thuộc:** T5
**File:** `src/audio/sound.ts`, `src/ui/hud.ts`
**Quy mô:** S

### - [x] T12: Hiệu ứng và tối ưu hiệu năng

**Mô tả:** Thêm pháo hoa hoặc hạt sáng khi trả lời đúng, rung camera khi mất tim, hiệu ứng tốc độ khi tăng tốc, thêm cảnh vật (cây, núi xa, mây), và màn về đích hoặc dừng xe. Thêm nút tăng tốc (Space hoặc nút trên màn hình). Đo hiệu năng, tắt bóng đổ trên điện thoại và gộp geometry nếu cần.

**Tiêu chí chấp nhận:**
- [ ] FPS ≥ 50 trên điện thoại tầm trung và ≥ 60 trên máy tính
- [ ] Số draw call mỗi khung hình < 100 (xem bằng `renderer.info`)

**Kiểm tra:** bật bộ đếm FPS bằng `?debug`, thử trên điện thoại thật.

**Phụ thuộc:** T5
**File:** `src/game/effects.ts`, `src/game/scenery.ts`, `src/game/scene.ts`, `src/game/car.ts`
**Quy mô:** M

### - [x] T13: Test E2E và kiểm tra dung lượng

**Mô tả:** Cài Playwright và viết kịch bản: vào editor → dán 3 câu → đặt 1 tim → tạo link → mở link → chơi bằng bàn phím → kiểm tra màn kết quả. Viết thêm kịch bản cố ý trả lời sai để ra màn "Hết mạng!". Thêm script kiểm tra bản build sau khi nén gzip có dung lượng < 1 MB.

**Tiêu chí chấp nhận:**
- [ ] `npm run test:e2e` pass cả 2 kịch bản
- [ ] Bản build sau khi nén gzip < 1 MB

**Kiểm tra:** `npm run test:e2e`, `npm run build`

**Phụ thuộc:** T9, T10
**File:** `playwright.config.ts`, `e2e/play.spec.ts`, `scripts/check-size.mjs`, `package.json`
**Quy mô:** S

### - [ ] T14: Đăng lên GitHub Pages

**Mô tả:** Hỏi bạn tên repo, tạo repo trên tài khoản `nguyenquocmanh12012008-tech`, đặt `base` trong Vite theo tên repo, và thêm workflow GitHub Actions để tự build và đăng mỗi khi push lên `main`. Viết `README.md` hướng dẫn giáo viên cách dùng. **Hỏi bạn trước khi tạo repo và push.**

**Tiêu chí chấp nhận:**
- [ ] Link `https://nguyenquocmanh12012008-tech.github.io/<tên-repo>/` mở được, không bị trang trắng
- [ ] Link chia sẻ tạo từ bản đã đăng chơi được trên điện thoại khác

**Kiểm tra:** mở link thật trên điện thoại.

**Phụ thuộc:** T13
**File:** `vite.config.ts`, `.github/workflows/deploy.yml`, `README.md`
**Quy mô:** S

### 🏁 Checkpoint 3: Hoàn thành V1
- [ ] Đạt tất cả tiêu chí hoàn thành trong SPEC.md
- [ ] Game đã đăng và có link công khai chạy được
