# PMQuanLy

**PMQuanLy** là hệ thống web hỗ trợ điều tra, cập nhật và tổng hợp tình hình chăn nuôi. Hệ thống dùng chung tài khoản cho các trạm khu vực và Phòng Quản lý chăn nuôi (QLCN), đồng thời kết nối dữ liệu chuyên ngành thông qua Google Sheets và Google Apps Script.

## Truy cập

- Trang chủ: https://quanlychannuoi.github.io/PMQuanLy/
- Cổng điều tra: `dieutra.html`
- Cổng quản lý tổng đàn: `tongdan.html`
- Phân hệ tính Đơn vị vật nuôi (ĐVN): https://quanlychannuoi.github.io/TinhDVVN/

## Phân hệ chức năng

### 1. Điều tra chăn nuôi hàng quý

- Đăng nhập, đăng ký và phân quyền tài khoản trạm/cơ sở/quản trị.
- Chọn năm, quý, thời điểm điều tra và trạm khu vực.
- Nhập phiếu điều tra cho ba biểu mẫu:
  - **01-Heo**
  - **02-Gia cầm**
  - **03-Trâu, bò, dê, cừu và vật nuôi khác**
- Tự tính toán các chỉ tiêu trong phiếu điều tra.
- Hỗ trợ điều tra trực tiếp, ký xác nhận và lưu hồ sơ.
- Tải lên ảnh hoặc PDF phiếu bản giấy để xử lý và tạo phiếu chờ duyệt.
- Nhập dữ liệu hàng loạt từ Excel và tự nhận diện trạm, sheet biểu mẫu.
- Trích xuất báo cáo Excel theo cột và biểu mẫu đã chọn.
- Theo dõi tiến độ điều tra của 9 trạm khu vực.

### 2. Quản lý tổng đàn và báo cáo tháng

- Tổng hợp tổng đàn của 168 xã, phường và đặc khu.
- Thống kê tổng đàn theo 6 nhóm vật nuôi và vật nuôi khác.
- Theo dõi phân loại quy mô chăn nuôi.
- Quản lý dữ liệu chăn nuôi công nghệ cao (CNC).
- Theo dõi VietGAHP và chăn nuôi hữu cơ.
- Theo dõi giá thành và thị trường.
- Cập nhật số liệu báo cáo theo tháng.
- Quét thư mục báo cáo và sao lưu Excel từ 9 trạm.
- Xuất báo cáo tổng hợp.
- Giới hạn thao tác quét dữ liệu, cập nhật cơ sở dữ liệu và sao lưu cho tài khoản QLCN hoặc quản trị viên.

### 3. Cổng điều hành

- Điều hướng giữa các phân hệ.
- Dùng chung phiên đăng nhập trên các trang.
- Nhúng phân hệ TinhDVVN và mở phân hệ trong cửa sổ riêng.

## Công nghệ

- HTML5, CSS và JavaScript thuần.
- Bootstrap cho giao diện và thành phần điều khiển.
- Google Sheets làm nguồn dữ liệu.
- Google Apps Script cung cấp API và xử lý nghiệp vụ.
- Google Sheets API được gọi trực tiếp để tối ưu một số truy vấn.
- `localStorage` lưu phiên làm việc, tùy chọn và bộ nhớ đệm dữ liệu.
- GitHub Pages để triển khai giao diện tĩnh.

## Cấu trúc thư mục

```text
PMQuanLy/
├── index.html                  # Cổng điều hành và điều hướng giữa các phân hệ
├── dieutra.html                # Điều tra chăn nuôi hàng quý
├── tongdan.html                # Quản lý tổng đàn và báo cáo tháng
├── css/
│   └── style.css               # Giao diện dùng chung
└── js/
    ├── config.js               # Cấu hình ứng dụng, Sheets và Google Apps Script
    ├── api-bridge.js           # Cầu nối dữ liệu, xác thực và bộ nhớ đệm
    ├── shared-layout.js        # Layout, điều hướng và phiên đăng nhập dùng chung
    ├── sheets-fast-engine.js   # Tối ưu truy vấn Google Sheets
    ├── JS_Auth.js              # Xác thực và trạng thái biểu mẫu điều tra
    ├── JS_Signature.js         # Ký chữ ký trên phiếu điều tra
    ├── JS_Survey_Core.js       # Xây dựng và xử lý phiếu điều tra
    ├── JS_Survey_Logic.js      # Tính toán và logic phiếu điều tra
    ├── JS_Survey_Heo_CNC.js    # Dữ liệu và logic riêng cho heo/CNC
    └── JS_Survey_GiaCam_TrauBo.js # Dữ liệu và logic cho gia cầm, trâu, bò
```

## Hệ thống phân quyền

- **Cơ sở chăn nuôi:** đăng nhập bằng Gmail/số điện thoại hoặc tài khoản cơ sở để kê khai dữ liệu.
- **Cán bộ trạm:** điều tra, nhập liệu, ký xác nhận và theo dõi khu vực phụ trách.
- **Phòng QLCN:** tổng hợp dữ liệu, quét báo cáo trạm và vận hành các chức năng quản lý.
- **Quản trị viên:** quản lý tài khoản, phân quyền, trích xuất dữ liệu và các công cụ nâng cao.

Các tài khoản và quyền truy cập được kiểm tra trước khi thực hiện thao tác nghiệp vụ nhạy cảm.

## Cấu hình

Các thông tin kết nối ứng dụng được tập trung trong `js/config.js`, bao gồm:

- URL trang chủ GitHub Pages.
- Mã phiên đăng nhập dùng chung.
- ID các Google Sheets dữ liệu.
- URL triển khai Google Apps Script của từng phân hệ.

Khi thay đổi môi trường triển khai, cập nhật các giá trị tương ứng trong `PM_HUB_CONFIG` trước khi đưa trang lên máy chủ.

## Chạy nội bộ

Vì đây là trang web tĩnh, có thể chạy bằng máy chủ HTTP cục bộ:

```bash
cd PMQuanLy
python3 -m http.server 8080
```

Sau đó truy cập: `http://localhost:8080/`

Một số chức năng xác thực, truy xuất Sheet và tổng hợp dữ liệu yêu cầu kết nối Internet đến Google Apps Script và Google Sheets.

## Chạy trên Windows

Sau khi cài Node.js 20 trở lên:

```bash
npm install
npm run build:win
```

Bộ cài Windows sẽ gồm `.exe` (NSIS) và `.msi`; ngoài ra có bản `.exe` portable, tất cả được tạo tại `dist/`. Bản cài NSIS tạo shortcut trên Desktop, tự kiểm tra bản mới khi mở và mỗi 4 giờ, tải bản mới từ GitHub Releases trong nền rồi tự cài khi bạn thoát ứng dụng. Mở lại ứng dụng để dùng phiên bản mới. Máy tính cần kết nối Internet để cập nhật. MSI và portable không tự cập nhật; cần tải bản mới thủ công.

Mỗi lần có thay đổi được đẩy lên nhánh `main`, GitHub Actions tự tạo phiên bản và phát hành bộ cài mới. Người đang dùng bản portable cũ cần cài bộ cài mới này một lần để chuyển sang cơ chế tự cập nhật.

## Triển khai

Nội dung repository được thiết kế để triển khai bằng GitHub Pages:

1. Chọn nhánh chứa mã nguồn trong phần **Settings → Pages** của repository.
2. Chọn thư mục gốc (`/`) làm nguồn triển khai.
3. Lưu cấu hình và chờ GitHub Pages hoàn tất xuất bản.

Sau khi triển khai, truy cập URL GitHub Pages đã cấu hình hoặc cập nhật `homeUrl` trong `js/config.js` nếu tên miền thay đổi.
