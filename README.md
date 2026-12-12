# PMQuanLy
Phần mềm Điều tra &amp; Cập nhật tình hình chăn nuôi
PMQuanLy/
├── index.html                  # Trang chủ chung (Cổng điều hành + thanh chuyển nhanh giữa các phân hệ)
├── dieutra.html                # Giao diện Web App 1 (Điều tra chăn nuôi hàng quý - tách từ Index.html)
├── tongdan.html                # Giao diện Web App 2 (Quản lý tổng đàn - tách từ Index.html Web App 2)
├── css/
│   ├── style-dieutra.css       # Nội dung từ CSS.html của Web App 1 (bỏ thẻ <style>)
│   └── style-tongdan.css       # Nội dung từ CSS.html của Web App 2 (bỏ thẻ <style>)
└── js/
    ├── config.js               # Khai báo tập trung URL trang chủ GitHub & URL /exec của 2 Web App
    ├── api-bridge.js           # Cầu nối thay thế google.script.run + đồng bộ phiên đăng nhập chung
    ├── JS_Auth.js              # Tách từ JS_Auth.html (bỏ thẻ <script>)
    ├── JS_Survey_Core.js       # Tách từ JS_Survey_Core.html (bỏ thẻ <script>)
    ├── JS_Survey_Heo_CNC.js    # Tách từ JS_Survey_Heo_CNC.html (bỏ thẻ <script>)
    ├── JS_Survey_GiaCam_TrauBo.js # Tách từ JS_Survey_GiaCam_TrauBo.html (bỏ thẻ <script>)
    └── JS_Survey_Logic.js      # Tách từ JS_Survey_Logic.html (bỏ thẻ <script>)
