/**
 * KHUNG GIAO DIỆN DÙNG CHUNG TOÀN HỆ THỐNG (HEADER + SIDEBAR TRÁI + FOOTER)
 * CHI CỤC CHĂN NUÔI VÀ THÚ Y THÀNH PHỐ HỒ CHÍ MINH - PHÒNG QUẢN LÝ CHĂN NUÔI
 * Quy định tập trung 1 nơi, tự động đồng bộ sang index.html, dieutra.html, tongdan.html
 * Khóa mặc định số liệu nội bộ khi chưa đăng nhập; tách biệt hoàn toàn Cơ sở (FACILITY) & Cán bộ (STAFF)
 */
(function initSharedPortalLayout() {
  const SHARED_ORG_CONFIG = {
    parentOrg: "CHI CỤC CHĂN NUÔI VÀ THÚ Y THÀNH PHỐ HỒ CHÍ MINH",
    mainOrg: "PHÒNG QUẢN LÝ CHĂN NUÔI",
    logoUrl: "https://chicuccntyhcm.gov.vn/favicon.ico",
    govPortalUrl: "https://chicuccntyhcm.gov.vn",
    homeHref: "./index.html",
    address: "151 Lý Thường Kiệt, Phường Minh Phụng (Quận 11 cũ), Thành phố Hồ Chí Minh",
    contactPerson: "Nguyễn Luật Định",
    contactPhone: "0932818832",
    copyrightOwner: "© Bản quyền thuộc Phòng Quản lý chăn nuôi.",
    copyrightNote: "Phát triển phục vụ công tác thống kê, quản lý nhà nước về chăn nuôi và thú y.",
    defaultAuthExecUrl: "https://script.google.com/macros/s/AKfycbyjXvllZ_8hW2NjE27xtnTvs-HtjOAWVlw3dwtbuigFp_AWC67milLvXffbIEKkz1ml/exec"
  };

  const PAGE_META_MAP = {
    "index.html": {
      subPortal: "Cổng Điều hành Quản lý Chăn nuôi & Thống kê 09 Trạm Khu vực",
      footerTitle: "Cổng Điều hành Quản lý Chăn nuôi & Thống kê Chuyên ngành",
      footerBadge: "HỆ THỐNG QUẢN LÝ CHĂN NUÔI"
    },
    "dieutra.html": {
      subPortal: "Phần mềm Điều tra & Cập nhật tình hình chăn nuôi",
      footerTitle: "Trang nhập liệu thống kê điều tra chăn nuôi hàng quý",
      footerBadge: "PHẦN MỀM ĐIỀU TRA CHĂN NUÔI"
    },
    "tongdan.html": {
      subPortal: "Hệ thống Quản lý Tổng đàn, Quy mô, CNC, VietGAHP & Giá thị trường",
      footerTitle: "Hệ thống Quản lý Tổng đàn & Thống kê Chăn nuôi",
      footerBadge: "CỔNG TÁC NGHIỆP QLCN"
    }
  };

  const SHARED_MENU_ITEMS = [
    {
      id: "home",
      href: "./index.html",
      icon: "🏠",
      title: "Trang chủ hệ thống",
      sub: "Màn hình trang chủ trung tâm",
      matchPages: ["index.html", ""]
    },
    {
      id: "dieutra",
      href: "./dieutra.html",
      icon: "📋",
      title: "Điều tra hàng quý",
      sub: "Điều tra tình hình chăn nuôi và nhập liệu",
      matchPages: ["dieutra.html"]
    },
    {
      id: "tongdan",
      href: "./tongdan.html",
      icon: "📊",
      title: "Quản lý tổng đàn",
      sub: "Thống kê tổng đàn 9 trạm CNTY",
      matchPages: ["tongdan.html"]
    },
    {
      id: "dvvn",
      href: "javascript:void(0)",
      icon: "🧮",
      title: "Tính Đơn Vị Vật Nuôi",
      sub: "Phân hệ TinhDVVN (GitHub)",
      isDvvn: true,
      matchPages: []
    }
  ];

  let registerModalBS_ = null;
  let diaBanLoaded_ = false;

  function getSessionStorageKey_() {
    return (typeof PM_HUB_CONFIG !== "undefined" && PM_HUB_CONFIG.sessionKey)
      ? PM_HUB_CONFIG.sessionKey
      : "QLCN_GLOBAL_SESSION_V1";
  }

  function getCurrentPageName_() {
    const path = (window.location.pathname || "").split("/").pop().toLowerCase();
    return path || "index.html";
  }

  function getCurrentSessionUser_() {
    try {
      const raw = localStorage.getItem(getSessionStorageKey_()) || sessionStorage.getItem("PMQL_CURRENT_USER");
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }

  function isFacilityAccount_(user) {
    if (!user) return false;
    const accType = String(user.accountType || "").trim().toUpperCase();
    const roleStr = String(user.role || "").trim().toLowerCase();
    return accType === "FACILITY" || roleStr.indexOf("cơ sở") !== -1;
  }

  function resolveAuthGasUrl_() {
    if (typeof PM_HUB_CONFIG !== "undefined") {
      if (PM_HUB_CONFIG.dieuTraExecUrl) return String(PM_HUB_CONFIG.dieuTraExecUrl).trim();
      if (PM_HUB_CONFIG.gasExecUrl) return String(PM_HUB_CONFIG.gasExecUrl).trim();
      if (PM_HUB_CONFIG.execUrl) return String(PM_HUB_CONFIG.execUrl).trim();
    }
    if (typeof DIEU_TRA_CONFIG !== "undefined" && DIEU_TRA_CONFIG.gasExecUrl) {
      return String(DIEU_TRA_CONFIG.gasExecUrl).trim();
    }
    if (typeof APP_CONFIG !== "undefined" && APP_CONFIG.gasExecUrl) {
      return String(APP_CONFIG.gasExecUrl).trim();
    }
    if (typeof PORTAL_CONFIG !== "undefined" && PORTAL_CONFIG.DIEU_TRA_WEBAPP_URL) {
      return String(PORTAL_CONFIG.DIEU_TRA_WEBAPP_URL).trim();
    }
    if (typeof GAS_EXEC_URL !== "undefined" && GAS_EXEC_URL) {
      return String(GAS_EXEC_URL).trim();
    }
    return SHARED_ORG_CONFIG.defaultAuthExecUrl;
  }

  async function callAuthCodeGs_(fnName, args) {
    const endpoint = resolveAuthGasUrl_();
    if (!endpoint || endpoint.indexOf("/exec") === -1) {
      throw new Error("Chưa cấu hình URL /exec của Web App Điều tra.");
    }

    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({
        fn: fnName,
        args: Array.isArray(args) ? args : []
      })
    });

    if (!response.ok) {
      throw new Error("Lỗi kết nối máy chủ (HTTP " + response.status + ").");
    }

    const payload = await response.json();
    if (payload && payload.__apiError) {
      throw new Error(payload.message || ("Lỗi thực thi hàm " + fnName));
    }
    return (payload && Object.prototype.hasOwnProperty.call(payload, "data")) ? payload.data : payload;
  }

  /**
   * Chèn CSS bảo vệ ngay lập tức (trước cả DOMContentLoaded) để tránh lộ/nháy số liệu nội bộ
   */
  function injectFacilityIsolationStyles_() {
    if (document.getElementById("sharedFacilityIsolationCss")) return;
    const styleEl = document.createElement("style");
    styleEl.id = "sharedFacilityIsolationCss";
    styleEl.textContent =
      'html:not([data-portal-mode="staff"]) [data-staff-only="true"],' +
      'body:not([data-portal-mode="staff"]) [data-staff-only="true"],' +
      'html[data-portal-mode="facility"] .portal-left-sidebar,' +
      'body[data-portal-mode="facility"] .portal-left-sidebar,' +
      'html[data-portal-mode="facility"] #sharedSidebarMount,' +
      'body[data-portal-mode="facility"] #sharedSidebarMount,' +
      'html[data-portal-mode="facility"] .staff-only-section,' +
      'body[data-portal-mode="facility"] .staff-only-section,' +
      'html[data-portal-mode="facility"] .chi-cuc-report-panel,' +
      'body[data-portal-mode="facility"] .chi-cuc-report-panel,' +
      'html[data-portal-mode="facility"] .station-dashboard-panel,' +
      'body[data-portal-mode="facility"] .station-dashboard-panel,' +
      'html[data-portal-mode="facility"] .admin-only,' +
      'body[data-portal-mode="facility"] .admin-only {' +
      '  display: none !important;' +
      '}' +
      'html[data-portal-mode="staff"] #sharedGuestWelcomeBox,' +
      'body[data-portal-mode="staff"] #sharedGuestWelcomeBox,' +
      'html[data-portal-mode="facility"] #sharedGuestWelcomeBox,' +
      'body[data-portal-mode="facility"] #sharedGuestWelcomeBox {' +
      '  display: none !important;' +
      '}' +
      'html[data-portal-mode="facility"] .portal-main-content,' +
      'body[data-portal-mode="facility"] .portal-main-content {' +
      '  width: 100% !important;' +
      '  max-width: 100% !important;' +
      '  flex: 0 0 100% !important;' +
      '}';
    (document.head || document.documentElement).appendChild(styleEl);

    // Thiết lập mode sớm trên thẻ <html> dựa vào phiên hiện tại
    const earlyUser = getCurrentSessionUser_();
    const earlyHasUser = Boolean(earlyUser && earlyUser.username);
    const earlyMode = (earlyHasUser && isFacilityAccount_(earlyUser))
      ? "facility"
      : (earlyHasUser ? "staff" : "guest");
    document.documentElement.setAttribute("data-portal-mode", earlyMode);
  }

  injectFacilityIsolationStyles_();

  function formatVietnameseDate_() {
    const days = ["Chủ Nhật", "Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy"];
    const now = new Date();
    return days[now.getDay()] + ", ngày " +
      String(now.getDate()).padStart(2, "0") + "/" +
      String(now.getMonth() + 1).padStart(2, "0") + "/" +
      now.getFullYear() + " | Chi cục Chăn nuôi và Thú y TP.HCM";
  }

  function renderSharedHeader_(curPage) {
    const meta = PAGE_META_MAP[curPage] || PAGE_META_MAP["index.html"];
    const isDieuTra = (curPage === "dieutra.html");
    const logoutExpr = "sharedPortalLogout('" + curPage + "')";

    const rightControlsHtml = isDieuTra
      ? '<a id="btnHeaderHome" href="./index.html" class="btn btn-sm btn-warning fw-bold shadow-sm">🏠 Trang chủ</a>' +
        '<div id="userBadgeArea" class="d-none text-end">' +
          '<span id="badgeStation" class="badge bg-light text-dark d-block d-sm-inline mb-1 mb-sm-0">KV1</span>' +
          '<button type="button" id="btnHeaderChangePwd" class="btn btn-sm btn-light text-primary fw-bold ms-sm-1 py-0 px-2" onclick="openPasswordModal()" title="Đổi mật khẩu">🔑 Đổi MK</button>' +
          '<button type="button" class="btn btn-sm btn-outline-light ms-1 py-0 px-2" onclick="' + logoutExpr + '">Thoát</button>' +
        '</div>'
      : '<a id="btnHeaderHome" href="./index.html" class="btn btn-sm btn-warning fw-bold shadow-sm">🏠 Trang chủ</a>' +
        '<div id="userBadgeArea" class="d-none text-end">' +
          '<span id="badgeStation" class="badge bg-light text-dark d-block d-sm-inline mb-1 mb-sm-0">ALL</span>' +
          '<button type="button" class="btn btn-sm btn-outline-light ms-1 py-0 px-2" onclick="' + logoutExpr + '">Thoát</button>' +
        '</div>';

    const headerHtml =
      '<div class="gov-topbar">' +
        '<div class="main-container py-0 d-flex justify-content-between align-items-center flex-wrap gap-1">' +
          '<span id="govCurrentDate">' + formatVietnameseDate_() + '</span>' +
          '<div class="d-flex align-items-center gap-3 flex-wrap">' +
            '<a id="topLinkHome" href="' + SHARED_ORG_CONFIG.homeHref + '">🏠 Trang chủ Hệ thống</a>' +
            '<a href="' + SHARED_ORG_CONFIG.govPortalUrl + '" target="_blank" rel="noopener">🌐 Cổng TTĐT chicuccntyhcm.gov.vn</a>' +
            '<button type="button" id="btnSharedClearCache" ' +
              'class="btn btn-sm btn-warning text-dark fw-bold py-0 px-2" ' +
              'style="font-size:11.5px; line-height:1.4;" ' +
              'onclick="sharedClearCacheAndRefresh(this)" ' +
              'title="Xóa cache trình duyệt và tải lại số liệu mới">' +
              '🔄 Xóa cache' +
            '</button>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<header class="app-header">' +
        '<div class="main-container py-0 d-flex justify-content-between align-items-center gap-2">' +
          '<div class="gov-brand-wrap">' +
            '<a href="' + SHARED_ORG_CONFIG.homeHref + '" class="gov-logo-circle text-decoration-none" title="Về Trang chủ Hệ thống">' +
              '<img src="' + SHARED_ORG_CONFIG.logoUrl + '" alt="Logo CCCNTY" onerror="this.style.display=\'none\'; this.nextElementSibling.style.display=\'block\';">' +
              '<svg style="display:none; width:28px; height:28px;" viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">' +
                '<circle cx="32" cy="32" r="30" fill="#005baa"/>' +
                '<path d="M18 36c6-12 22-12 28 0" stroke="#ffd700" stroke-width="4" fill="none" stroke-linecap="round"/>' +
                '<circle cx="32" cy="24" r="6" fill="#ffd700"/>' +
                '<text x="32" y="51" font-size="11" font-weight="bold" text-anchor="middle" fill="#ffffff">QLCN</text>' +
              '</svg>' +
            '</a>' +
            '<div>' +
              '<div class="gov-parent-org">' + SHARED_ORG_CONFIG.parentOrg + '</div>' +
              '<div class="gov-main-org">' + SHARED_ORG_CONFIG.mainOrg + '</div>' +
              '<div id="headerSub" class="gov-sub-portal">' + meta.subPortal + '</div>' +
            '</div>' +
          '</div>' +
          '<div class="d-flex align-items-center gap-2 flex-shrink-0">' + rightControlsHtml + '</div>' +
        '</div>' +
      '</header>';

    const existingTopbar = document.querySelector(".gov-topbar");
    const existingHeader = document.querySelector("header.app-header");
    if (existingTopbar && existingHeader) {
      existingTopbar.remove();
      existingHeader.outerHTML = headerHtml;
    } else if (existingHeader) {
      existingHeader.outerHTML = headerHtml;
    } else {
      const mount = document.getElementById("sharedHeaderMount");
      if (mount) mount.innerHTML = headerHtml;
    }
  }

  function renderSharedSidebar_(curPage) {
    const aside = document.querySelector(".portal-page-shell > aside.portal-left-sidebar") ||
                  document.getElementById("sharedSidebarMount");
    if (!aside) return;

    const navHtml = SHARED_MENU_ITEMS.map(function(item) {
      const isActive = item.matchPages.indexOf(curPage) !== -1;
      const activeCls = isActive ? " active" : "";
      const staffOnlyAttr = (item.id === "tongdan" || item.id === "dvvn") ? ' data-staff-only="true"' : "";
      if (item.isDvvn) {
        const clickHandler = (typeof openExternalDvvnTab === "function")
          ? "openExternalDvvnTab(this)"
          : (typeof openHubDvvnTab === "function" ? "openHubDvvnTab(this)" : "");
        return '<a href="javascript:void(0)" id="navTabTinhDvvn"' + staffOnlyAttr + ' class="portal-nav-item' + activeCls + '"' +
          (clickHandler ? ' onclick="' + clickHandler + '"' : "") + '>' +
          '<span class="portal-nav-icon">' + item.icon + '</span>' +
          '<div class="portal-nav-text">' + item.title +
          '<span class="portal-nav-sub">' + item.sub + '</span></div></a>';
      }
      const idAttr = item.id === "dieutra" ? ' id="navTabDieuTra"' : (item.id === "tongdan" ? ' id="navTabTongDan"' : "");
      return '<a href="' + item.href + '"' + idAttr + staffOnlyAttr + ' class="portal-nav-item' + activeCls + '">' +
        '<span class="portal-nav-icon">' + item.icon + '</span>' +
        '<div class="portal-nav-text">' + item.title +
        '<span class="portal-nav-sub">' + item.sub + '</span></div></a>';
    }).join("");

    const isDieuTra = (curPage === "dieutra.html");
    const logoutExpr = "sharedPortalLogout('" + curPage + "')";

    const authBoxHtml =
      '<div id="sidebarAuthActionsBox" class="mt-3 p-2 rounded-3 bg-primary-subtle border border-primary">' +
        '<div class="small fw-bold text-primary mb-2">🔐 Đăng nhập Hệ thống:</div>' +
        '<form id="sidebarQuickLoginForm" onsubmit="sharedSidebarQuickLogin(event)">' +
          '<div class="mb-2">' +
            '<input type="text" id="sbQuickUser" name="username" class="form-control form-control-sm bg-white" ' +
              'placeholder="SĐT / Gmail / Mã NV" autocomplete="username" required />' +
          '</div>' +
          '<div class="mb-2">' +
            '<div class="input-group input-group-sm">' +
              '<input type="password" id="sbQuickPass" name="password" class="form-control bg-white" ' +
                'placeholder="Mật khẩu" autocomplete="current-password" required />' +
              '<button type="button" class="btn btn-outline-secondary bg-white" ' +
                'onclick="sharedTogglePass(\'sbQuickPass\', this)" title="Hiện / Ẩn mật khẩu">👁</button>' +
            '</div>' +
          '</div>' +
          '<div id="sbQuickAuthMsg" class="small text-danger mb-2 d-none" style="font-size:11.5px;"></div>' +
          '<div class="d-grid gap-1">' +
            '<button type="submit" id="btnSideQuickLogin" class="btn btn-sm btn-primary fw-bold">🔑 Đăng nhập</button>' +
            '<button type="button" id="btnSideOpenRegister" class="btn btn-sm btn-outline-primary bg-white fw-bold" ' +
              'onclick="openSharedRegisterModal()">📝 Đăng ký mới</button>' +
          '</div>' +
        '</form>' +
      '</div>' +
      '<div id="sidebarUserStatusBox" class="d-none mt-3 p-2 rounded-3 bg-success-subtle border border-success">' +
        '<div class="small fw-bold text-success mb-2" id="sidebarBadgeStation">🏢 Đã đăng nhập</div>' +
        '<div class="d-flex gap-1">' +
          (isDieuTra && typeof openPasswordModal === "function"
            ? '<button type="button" class="btn btn-sm btn-outline-primary flex-fill py-0 fw-bold" onclick="openPasswordModal()">🔑 Đổi MK</button>'
            : "") +
          '<button type="button" class="btn btn-sm btn-outline-danger flex-fill py-0 fw-bold" onclick="' + logoutExpr + '">Thoát</button>' +
        '</div>' +
      '</div>';

    aside.innerHTML =
      '<div class="portal-sidebar-card">' +
        '<div class="portal-sidebar-title">🗂️ DANH MỤC CÔNG CỤ</div>' +
        '<nav class="portal-nav-list">' + navHtml + '</nav>' +
        authBoxHtml +
        '<div class="portal-sidebar-note mt-2">🔗 Dùng chung cho Cơ sở chăn nuôi, 9 Trạm KV &amp; Phòng QLCN.</div>' +
      '</div>';
  }

  /**
   * Tự động nhận diện các khối quản lý/dashboard nội bộ trên trang để ẩn khi chưa đăng nhập cán bộ
   */
  function autoMarkStaffSections_() {
    const staffKeywords = [
      "DASHBOARD ĐIỀU TRA",
      "DASHBOARD QUẢN LÝ TỔNG ĐÀN",
      "QUẢN LÝ TỔNG ĐÀN & BÁO CÁO THÁNG",
      "CHI TIẾT TỔNG ĐÀN",
      "TỔNG HỢP 9 TRẠM KV",
      "BÁO CÁO THÁNG"
    ];

    const blocks = document.querySelectorAll("section, .card, .panel, .box, .row > div");
    blocks.forEach(function(el) {
      if (el.id === "sharedGuestWelcomeBox" || el.closest("#sharedGuestWelcomeBox")) return;
      if (el.closest(".portal-left-sidebar, #sharedSidebarMount, .app-header, .gov-topbar, footer.gov-footer")) return;
      if (el.querySelectorAll(".card, section").length > 2) return;

      const txt = String(el.textContent || "").toUpperCase();
      const isStaffBlock = staffKeywords.some(function(kw) { return txt.indexOf(kw) !== -1; });
      if (isStaffBlock) {
        const container = el.closest(".card, section") || el;
        container.setAttribute("data-staff-only", "true");
      }
    });
  }

  /**
   * Khung hướng dẫn truy cập hiển thị ở Trang chủ khi chưa đăng nhập (không lộ số liệu nội bộ)
   */
  function renderGuestWelcomeBanner_(curPage) {
    if (curPage !== "index.html" && curPage !== "") return;
    if (document.getElementById("sharedGuestWelcomeBox")) return;

    const mainArea =
      document.querySelector(".portal-main-content") ||
      document.querySelector(".portal-page-shell > main") ||
      document.querySelector(".portal-page-shell > div:last-child");

    if (!mainArea) return;

    const welcomeHtml =
      '<div id="sharedGuestWelcomeBox" class="card border-0 shadow-sm mb-3">' +
        '<div class="card-body p-4">' +
          '<div class="text-center mb-4">' +
            '<span class="badge bg-primary-subtle text-primary px-3 py-2 mb-2 fw-bold">CỔNG THÔNG TIN ĐIỀU TRA &amp; QUẢN LÝ CHĂN NUÔI TP.HCM</span>' +
            '<h5 class="fw-bold text-primary mb-1">Chào mừng đến với Hệ thống Quản lý &amp; Điều tra Chăn nuôi</h5>' +
            '<p class="text-muted small mb-0">Vui lòng đăng nhập hoặc đăng ký tài khoản ở khung bên trái để truy cập đúng phân hệ theo chức năng.</p>' +
          '</div>' +
          '<div class="row g-3">' +
            '<div class="col-md-6">' +
              '<div class="p-3 rounded-3 border border-success bg-success-subtle h-100 d-flex flex-column justify-content-between">' +
                '<div>' +
                  '<div class="fw-bold text-success mb-1">🏡 Dành cho Cơ sở chăn nuôi (Hộ / Trang trại / Doanh nghiệp)</div>' +
                  '<p class="small text-dark mb-3">Tự kê khai phiếu điều tra chăn nuôi hàng quý (Heo, Gia cầm, Trâu Bò Dê Cừu) và theo dõi trạng thái xác nhận của Trạm Khu vực.</p>' +
                '</div>' +
                '<div class="d-flex gap-2 flex-wrap">' +
                  '<button type="button" class="btn btn-sm btn-success fw-bold" onclick="openSharedRegisterModal(\'FACILITY\')">📝 Đăng ký Cơ sở mới</button>' +
                  '<button type="button" class="btn btn-sm btn-outline-success bg-white fw-bold" onclick="document.getElementById(\'sbQuickUser\')?.focus()">🔑 Đăng nhập Cơ sở</button>' +
                '</div>' +
              '</div>' +
            '</div>' +
            '<div class="col-md-6">' +
              '<div class="p-3 rounded-3 border border-primary bg-primary-subtle h-100 d-flex flex-column justify-content-between">' +
                '<div>' +
                  '<div class="fw-bold text-primary mb-1">🏢 Dành cho Cán bộ 09 Trạm Khu vực &amp; Phòng QLCN</div>' +
                  '<p class="small text-dark mb-3">Phê duyệt phiếu điều tra cơ sở, nhập liệu kiểm tra, tổng hợp số liệu tổng đàn, quy mô, CNC, VietGAHP và xuất báo cáo tháng.</p>' +
                '</div>' +
                '<div class="d-flex gap-2 flex-wrap">' +
                  '<button type="button" class="btn btn-sm btn-primary fw-bold" onclick="document.getElementById(\'sbQuickUser\')?.focus()">🔑 Đăng nhập Cán bộ</button>' +
                  '<button type="button" class="btn btn-sm btn-outline-primary bg-white fw-bold" onclick="openSharedRegisterModal(\'STAFF\')">📝 Đăng ký Cán bộ</button>' +
                '</div>' +
              '</div>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>';

    mainArea.insertAdjacentHTML("afterbegin", welcomeHtml);
  }

  function populateDiaBanSelect_(list) {
    const sel = document.getElementById("sharedRegXaPhuong");
    if (!sel || !Array.isArray(list) || list.length === 0) return;
    const currentVal = sel.value;
    const optsHtml = ['<option value="">-- Chọn Xã / Phường / Đặc khu --</option>'].concat(
      list.map(function(item) {
        const ward = String(item.xaPhuong || item[1] || "").trim();
        const kv = String(item.maTram || item[2] || "").trim();
        if (!ward) return "";
        return '<option value="' + ward.replace(/"/g, "&quot;") + '">' + ward + (kv ? " (" + kv + ")" : "") + "</option>";
      })
    ).join("");
    sel.innerHTML = optsHtml;
    if (currentVal) sel.value = currentVal;
    diaBanLoaded_ = true;
  }

  async function ensureDiaBanOptionsLoaded_() {
    if (diaBanLoaded_) return;
    try {
      const cached = sessionStorage.getItem("PMQL_DIABAN_168");
      if (cached) {
        populateDiaBanSelect_(JSON.parse(cached));
        return;
      }
    } catch (e) {}

    try {
      const list = await callAuthCodeGs_("getDiaBanList", []);
      if (Array.isArray(list) && list.length > 0) {
        populateDiaBanSelect_(list);
        try { sessionStorage.setItem("PMQL_DIABAN_168", JSON.stringify(list)); } catch (e) {}
      }
    } catch (err) {}
  }

  function ensureRegisterModalDom_() {
    if (document.getElementById("sharedRegisterAccountModal")) return;

    const modalHtml =
      '<div class="modal fade" id="sharedRegisterAccountModal" tabindex="-1" ' +
        'aria-labelledby="sharedRegisterModalTitle" aria-hidden="true">' +
        '<div class="modal-dialog modal-dialog-centered">' +
          '<div class="modal-content">' +
            '<div class="modal-header bg-primary text-white py-2">' +
              '<h6 class="modal-title fw-bold mb-0" id="sharedRegisterModalTitle">📝 Đăng ký tài khoản mới</h6>' +
              '<button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal" ' +
                'aria-label="Đóng" onclick="closeSharedRegisterModal()"></button>' +
            '</div>' +
            '<form id="sharedRegisterAccountForm" onsubmit="sharedSubmitRegisterAccount(event)">' +
              '<div class="modal-body">' +
                '<div class="mb-2">' +
                  '<label class="form-label small fw-bold mb-1">Đối tượng đăng ký</label>' +
                  '<div class="btn-group w-100 btn-group-sm" role="group">' +
                    '<input type="radio" class="btn-check" name="sharedRegType" id="regTypeFacility" value="FACILITY" checked onchange="sharedSwitchRegisterType()">' +
                    '<label class="btn btn-outline-primary fw-bold" for="regTypeFacility">🏡 Cơ sở chăn nuôi (Tự kê khai)</label>' +
                    '<input type="radio" class="btn-check" name="sharedRegType" id="regTypeStaff" value="STAFF" onchange="sharedSwitchRegisterType()">' +
                    '<label class="btn btn-outline-primary fw-bold" for="regTypeStaff">🏢 Cán bộ Trạm / Phòng</label>' +
                  '</div>' +
                '</div>' +

                '<div id="regFieldsFacility" class="row g-2">' +
                  '<div class="col-12">' +
                    '<label for="sharedRegOwnerName" class="form-label small fw-bold mb-1">Họ tên người cung cấp / Chủ cơ sở (*)</label>' +
                    '<input type="text" id="sharedRegOwnerName" class="form-control form-control-sm" placeholder="Nhập họ và tên" />' +
                  '</div>' +
                  '<div class="col-md-6">' +
                    '<label for="sharedRegFacilityName" class="form-label small fw-bold mb-1">Tên đơn vị / cơ sở</label>' +
                    '<input type="text" id="sharedRegFacilityName" class="form-control form-control-sm" placeholder="Mặc định lấy theo họ tên" />' +
                  '</div>' +
                  '<div class="col-md-6">' +
                    '<label for="sharedRegLoaiHinh" class="form-label small fw-bold mb-1">Loại hình hoạt động</label>' +
                    '<select id="sharedRegLoaiHinh" class="form-select form-select-sm">' +
                      '<option value="Hộ/Cá nhân">Hộ / Cá nhân</option>' +
                      '<option value="Trang trại">Trang trại</option>' +
                      '<option value="Doanh nghiệp/HTX">Doanh nghiệp / HTX</option>' +
                    '</select>' +
                  '</div>' +
                  '<div class="col-md-6">' +
                    '<label for="sharedRegPhone" class="form-label small fw-bold mb-1">Số điện thoại (*)</label>' +
                    '<input type="text" id="sharedRegPhone" class="form-control form-control-sm" placeholder="VD: 0909123456" />' +
                  '</div>' +
                  '<div class="col-md-6">' +
                    '<label for="sharedRegEmail" class="form-label small fw-bold mb-1">Gmail (nếu có)</label>' +
                    '<input type="email" id="sharedRegEmail" class="form-control form-control-sm" placeholder="ten@gmail.com" />' +
                  '</div>' +
                  '<div class="col-md-6">' +
                    '<label for="sharedRegXaPhuong" class="form-label small fw-bold mb-1">Xã / Phường / Đặc khu (*)</label>' +
                    '<select id="sharedRegXaPhuong" class="form-select form-select-sm">' +
                      '<option value="">-- Đang tải 168 địa bàn... --</option>' +
                    '</select>' +
                  '</div>' +
                  '<div class="col-md-6">' +
                    '<label for="sharedRegApDiaChi" class="form-label small fw-bold mb-1">Ấp/Khu phố, Số nhà, Đường</label>' +
                    '<input type="text" id="sharedRegApDiaChi" class="form-control form-control-sm" placeholder="VD: Ấp 2, số 15..." />' +
                  '</div>' +
                  '<div class="col-md-6">' +
                    '<label for="sharedRegMaSoHo" class="form-label small fw-bold mb-1">Mã số hộ (Chi cục)</label>' +
                    '<input type="text" id="sharedRegMaSoHo" class="form-control form-control-sm" placeholder="Nếu đã có" />' +
                  '</div>' +
                  '<div class="col-md-6">' +
                    '<label for="sharedRegMaCSCN" class="form-label small fw-bold mb-1">Mã định danh CSCN</label>' +
                    '<input type="text" id="sharedRegMaCSCN" class="form-control form-control-sm" placeholder="Nếu đã có" />' +
                  '</div>' +
                '</div>' +

                '<div id="regFieldsStaff" class="row g-2 d-none">' +
                  '<div class="col-md-6">' +
                    '<label for="sharedRegStation" class="form-label small fw-bold mb-1">Đơn vị (Trạm / Phòng) (*)</label>' +
                    '<select id="sharedRegStation" class="form-select form-select-sm">' +
                      '<option value="">-- Chọn đơn vị --</option>' +
                      '<option value="QLCN">Phòng Quản lý chăn nuôi (QLCN)</option>' +
                      '<option value="KV1">Trạm CNTY Khu vực 1 (KV1)</option>' +
                      '<option value="KV2">Trạm CNTY Khu vực 2 (KV2)</option>' +
                      '<option value="KV3">Trạm CNTY Khu vực 3 (KV3)</option>' +
                      '<option value="KV4">Trạm CNTY Khu vực 4 (KV4)</option>' +
                      '<option value="KV5">Trạm CNTY Khu vực 5 (KV5)</option>' +
                      '<option value="KV6">Trạm CNTY Khu vực 6 (KV6)</option>' +
                      '<option value="KV7">Trạm CNTY Khu vực 7 (KV7)</option>' +
                      '<option value="KV8">Trạm CNTY Khu vực 8 (KV8)</option>' +
                      '<option value="KV9">Trạm CNTY Khu vực 9 (KV9)</option>' +
                    '</select>' +
                  '</div>' +
                  '<div class="col-md-6">' +
                    '<label for="sharedRegRole" class="form-label small fw-bold mb-1">Chức vụ / Quyền hạn (*)</label>' +
                    '<select id="sharedRegRole" class="form-select form-select-sm">' +
                      '<option value="Chuyên viên trạm Khu vực">Chuyên viên trạm Khu vực</option>' +
                      '<option value="Lãnh đạo trạm Khu vực">Lãnh đạo trạm Khu vực</option>' +
                      '<option value="Nhân viên thú y">Nhân viên thú y</option>' +
                      '<option value="Phòng Quản lý chăn nuôi">Phòng Quản lý chăn nuôi</option>' +
                    '</select>' +
                  '</div>' +
                  '<div class="col-12">' +
                    '<label for="sharedRegFullName" class="form-label small fw-bold mb-1">Họ và tên cán bộ (*)</label>' +
                    '<input type="text" id="sharedRegFullName" class="form-control form-control-sm" placeholder="Nhập họ và tên đầy đủ" />' +
                  '</div>' +
                  '<div class="col-12">' +
                    '<label for="sharedRegUser" class="form-label small fw-bold mb-1">Tài khoản (SĐT / Mã NV) (*)</label>' +
                    '<input type="text" id="sharedRegUser" class="form-control form-control-sm" placeholder="VD: 0909123456 hoặc kv5_nv1" />' +
                  '</div>' +
                '</div>' +

                '<div class="row g-2 mt-1">' +
                  '<div class="col-md-6">' +
                    '<label for="sharedRegPass" class="form-label small fw-bold mb-1">Mật khẩu (*)</label>' +
                    '<input type="password" id="sharedRegPass" class="form-control form-control-sm" placeholder="Tối thiểu 4 ký tự" minlength="4" required />' +
                  '</div>' +
                  '<div class="col-md-6">' +
                    '<label for="sharedRegPassConfirm" class="form-label small fw-bold mb-1">Nhập lại mật khẩu (*)</label>' +
                    '<input type="password" id="sharedRegPassConfirm" class="form-control form-control-sm" placeholder="Nhập lại mật khẩu" minlength="4" required />' +
                  '</div>' +
                '</div>' +

                '<div id="sharedRegAlert" class="alert alert-danger py-2 px-3 small mt-3 mb-0 d-none"></div>' +
              '</div>' +
              '<div class="modal-footer py-2">' +
                '<button type="button" class="btn btn-secondary btn-sm" data-bs-dismiss="modal" onclick="closeSharedRegisterModal()">Hủy</button>' +
                '<button type="submit" id="btnSharedSubmitRegister" class="btn btn-primary btn-sm fw-bold">Gửi đăng ký</button>' +
              '</div>' +
            '</form>' +
          '</div>' +
        '</div>' +
      '</div>';

    document.body.insertAdjacentHTML("beforeend", modalHtml);
    window.sharedSwitchRegisterType();
  }

  window.sharedSwitchRegisterType = function() {
    const isStaff = Boolean(document.getElementById("regTypeStaff")?.checked);
    const facBox = document.getElementById("regFieldsFacility");
    const stfBox = document.getElementById("regFieldsStaff");
    if (facBox) facBox.classList.toggle("d-none", isStaff);
    if (stfBox) stfBox.classList.toggle("d-none", !isStaff);
    if (!isStaff) ensureDiaBanOptionsLoaded_();
  };

  window.sharedTogglePass = function(inputId, btnEl) {
    const inp = document.getElementById(inputId);
    if (!inp) return;
    const toText = (inp.type === "password");
    inp.type = toText ? "text" : "password";
    if (btnEl) btnEl.textContent = toText ? "🙈" : "👁";
  };

  function setSidebarQuickMsg_(text, isOk) {
    const el = document.getElementById("sbQuickAuthMsg");
    if (!el) return;
    if (!text) {
      el.textContent = "";
      el.classList.add("d-none");
      return;
    }
    el.textContent = text;
    el.classList.toggle("text-danger", !isOk);
    el.classList.toggle("text-success", Boolean(isOk));
    el.classList.remove("d-none");
  }

  function applyFacilityIsolationMode_(user) {
    autoMarkStaffSections_();

    const hasValidUser = Boolean(user && user.username);
    const isFac = hasValidUser && isFacilityAccount_(user);
    const mode = isFac ? "facility" : (hasValidUser ? "staff" : "guest");

    document.documentElement.setAttribute("data-portal-mode", mode);
    if (document.body) {
      document.body.setAttribute("data-portal-mode", mode);
    }

    const curPage = getCurrentPageName_();
    // Chặn người chưa đăng nhập hoặc tài khoản Cơ sở vào trang Quản lý tổng đàn
    if (curPage === "tongdan.html" && mode !== "staff") {
      window.location.replace(isFac ? "./dieutra.html" : "./index.html");
      return;
    }
    // Đưa tài khoản Cơ sở từ Trang chủ thẳng sang trang tự kê khai dieutra.html
    if (isFac && (curPage === "index.html" || curPage === "")) {
      window.location.replace("./dieutra.html");
      return;
    }

    const sidebarEl =
      document.querySelector(".portal-page-shell > aside.portal-left-sidebar") ||
      document.getElementById("sharedSidebarMount");
    const authActionsBox = document.getElementById("sidebarAuthActionsBox");
    const loggedBox = document.getElementById("sidebarUserStatusBox");
    const headerSub = document.getElementById("headerSub");
    const btnHome = document.getElementById("btnHeaderHome");
    const btnPwd = document.getElementById("btnHeaderChangePwd");

    if (isFac) {
      if (sidebarEl) sidebarEl.style.display = "none";
      if (authActionsBox) authActionsBox.classList.add("d-none");
      if (loggedBox) loggedBox.classList.add("d-none");
      if (btnHome) btnHome.classList.add("d-none");
      if (btnPwd) btnPwd.classList.add("d-none");
      if (headerSub) {
        headerSub.textContent = "Cổng Tự Kê Khai Thông Tin Chăn Nuôi Dành Cho Cơ Sở";
      }
    } else {
      if (sidebarEl) sidebarEl.style.display = "";
      if (btnHome) btnHome.classList.remove("d-none");
      if (btnPwd) btnPwd.classList.remove("d-none");
      const meta = PAGE_META_MAP[curPage] || PAGE_META_MAP["index.html"];
      if (headerSub) headerSub.textContent = meta.subPortal;
    }
  }

  function persistAndNotifyLogin_(userObj, passwordInputEl) {
    try {
      localStorage.setItem(getSessionStorageKey_(), JSON.stringify(userObj));
      sessionStorage.setItem("PMQL_CURRENT_USER", JSON.stringify(userObj));
    } catch (e) {}

    if (typeof applyLoggedInUser === "function") {
      applyLoggedInUser(userObj);
    } else if (typeof onPortalLoggedIn === "function") {
      onPortalLoggedIn(userObj);
    } else if (typeof onUserLoggedIn === "function") {
      onUserLoggedIn(userObj);
    }

    syncSharedAuthUI_();
    if (passwordInputEl) passwordInputEl.value = "";
    setSidebarQuickMsg_("");
  }

  window.sharedSidebarQuickLogin = async function(event) {
    if (event) event.preventDefault();
    setSidebarQuickMsg_("");

    const uEl = document.getElementById("sbQuickUser");
    const pEl = document.getElementById("sbQuickPass");
    const btn = document.getElementById("btnSideQuickLogin");

    const username = String(uEl ? uEl.value : "").trim();
    const password = String(pEl ? pEl.value : "").trim();

    if (!username || !password) {
      setSidebarQuickMsg_("Vui lòng nhập tài khoản và mật khẩu.");
      return;
    }

    if (btn) {
      btn.disabled = true;
      btn.textContent = "Đang đăng nhập...";
    }

    try {
      let res = null;
      const looksLikeEmail = username.indexOf("@") !== -1;

      if (looksLikeEmail) {
        res = await callAuthCodeGs_("loginFacilityUser", [username, password]);
      } else {
        res = await callAuthCodeGs_("loginUser", [username, password]);
        if (!res || !res.success || !res.user) {
          const facRes = await callAuthCodeGs_("loginFacilityUser", [username, password]);
          if (facRes && facRes.success && facRes.user) {
            res = facRes;
          }
        }
      }

      if (!res || !res.success || !res.user) {
        setSidebarQuickMsg_(res && res.message ? res.message : "Sai tài khoản hoặc mật khẩu!");
        return;
      }

      persistAndNotifyLogin_(res.user, pEl);
    } catch (err) {
      setSidebarQuickMsg_("Lỗi đăng nhập: " + (err.message || err));
    } finally {
      if (btn) {
        btn.disabled = false;
        btn.textContent = "🔑 Đăng nhập";
      }
    }
  };

  window.openSharedRegisterModal = function(defaultType) {
    ensureRegisterModalDom_();
    ensureDiaBanOptionsLoaded_();

    if (defaultType === "STAFF") {
      const stRadio = document.getElementById("regTypeStaff");
      if (stRadio) stRadio.checked = true;
    } else if (defaultType === "FACILITY") {
      const facRadio = document.getElementById("regTypeFacility");
      if (facRadio) facRadio.checked = true;
    }
    window.sharedSwitchRegisterType();

    const alertEl = document.getElementById("sharedRegAlert");
    if (alertEl) {
      alertEl.textContent = "";
      alertEl.classList.add("d-none");
    }

    const modalEl = document.getElementById("sharedRegisterAccountModal");
    if (!modalEl) return;

    if (window.bootstrap && window.bootstrap.Modal) {
      registerModalBS_ = window.bootstrap.Modal.getOrCreateInstance(modalEl);
      registerModalBS_.show();
    } else {
      modalEl.classList.add("show");
      modalEl.style.display = "block";
      modalEl.removeAttribute("aria-hidden");
    }
  };

  window.closeSharedRegisterModal = function() {
    const modalEl = document.getElementById("sharedRegisterAccountModal");
    if (!modalEl) return;

    if (registerModalBS_) {
      registerModalBS_.hide();
    } else if (window.bootstrap && window.bootstrap.Modal) {
      const inst = window.bootstrap.Modal.getInstance(modalEl);
      if (inst) inst.hide();
    } else {
      modalEl.classList.remove("show");
      modalEl.style.display = "none";
      modalEl.setAttribute("aria-hidden", "true");
    }
  };

  window.sharedSubmitRegisterAccount = async function(event) {
    if (event) event.preventDefault();

    const alertEl = document.getElementById("sharedRegAlert");
    const btn = document.getElementById("btnSharedSubmitRegister");
    const showErr = function(msg) {
      if (!alertEl) return;
      alertEl.textContent = msg;
      alertEl.classList.remove("d-none");
    };
    if (alertEl) alertEl.classList.add("d-none");

    const isStaff = Boolean(document.getElementById("regTypeStaff")?.checked);
    const password = String(document.getElementById("sharedRegPass")?.value || "").trim();
    const confirmPass = String(document.getElementById("sharedRegPassConfirm")?.value || "").trim();

    if (!password || password.length < 4) {
      showErr("Mật khẩu phải có ít nhất 4 ký tự!");
      return;
    }
    if (password !== confirmPass) {
      showErr("Mật khẩu nhập lại không khớp!");
      return;
    }

    let fnName = "registerFacilityUser";
    let payload = {};
    let loginAccountHint = "";

    if (!isStaff) {
      const ownerName = String(document.getElementById("sharedRegOwnerName")?.value || "").trim();
      const facilityName = String(document.getElementById("sharedRegFacilityName")?.value || "").trim();
      const loaiHinh = String(document.getElementById("sharedRegLoaiHinh")?.value || "Hộ/Cá nhân").trim();
      const phone = String(document.getElementById("sharedRegPhone")?.value || "").trim();
      const email = String(document.getElementById("sharedRegEmail")?.value || "").trim();
      const xaPhuong = String(document.getElementById("sharedRegXaPhuong")?.value || "").trim();
      const apDiaChi = String(document.getElementById("sharedRegApDiaChi")?.value || "").trim();
      const maSoHo = String(document.getElementById("sharedRegMaSoHo")?.value || "").trim();
      const maCSCN = String(document.getElementById("sharedRegMaCSCN")?.value || "").trim();

      if (!ownerName || !phone || !xaPhuong) {
        showErr("Vui lòng nhập đầy đủ Họ tên, Số điện thoại và Xã/Phường/Đặc khu!");
        return;
      }

      fnName = "registerFacilityUser";
      payload = {
        ownerName: ownerName,
        facilityName: facilityName || ownerName,
        loaiHinh: loaiHinh,
        phone: phone,
        email: email,
        xaPhuong: xaPhuong,
        apDiaChi: apDiaChi,
        maSoHo: maSoHo,
        maCSCN: maCSCN,
        password: password
      };
      loginAccountHint = email || phone;
    } else {
      const stationCode = String(document.getElementById("sharedRegStation")?.value || "").trim();
      const role = String(document.getElementById("sharedRegRole")?.value || "").trim();
      const fullName = String(document.getElementById("sharedRegFullName")?.value || "").trim();
      const username = String(document.getElementById("sharedRegUser")?.value || "").trim();

      if (!stationCode || !fullName || !username) {
        showErr("Vui lòng điền đầy đủ Đơn vị, Họ tên và Tài khoản!");
        return;
      }

      fnName = "registerUser";
      payload = {
        username: username,
        password: password,
        fullName: fullName,
        stationCode: stationCode,
        role: role,
        signature: ""
      };
      loginAccountHint = username;
    }

    if (btn) {
      btn.disabled = true;
      btn.textContent = "Đang gửi...";
    }

    try {
      const res = await callAuthCodeGs_(fnName, [payload]);
      if (!res || !res.success) {
        showErr(res && res.message ? res.message : "Đăng ký tài khoản không thành công.");
        return;
      }

      document.getElementById("sharedRegisterAccountForm")?.reset();
      window.sharedSwitchRegisterType();
      window.closeSharedRegisterModal();

      if (res.user && res.user.username) {
        persistAndNotifyLogin_(res.user, document.getElementById("sbQuickPass"));
      } else {
        const quickUser = document.getElementById("sbQuickUser");
        if (quickUser && loginAccountHint) quickUser.value = loginAccountHint;
        setSidebarQuickMsg_(res.message || "Đăng ký thành công!", true);
      }
    } catch (err) {
      showErr("Lỗi đăng ký: " + (err.message || err));
    } finally {
      if (btn) {
        btn.disabled = false;
        btn.textContent = "Gửi đăng ký";
      }
    }
  };

  window.sharedPortalLogout = function(pageName) {
    try {
      localStorage.removeItem(getSessionStorageKey_());
      sessionStorage.removeItem("PMQL_CURRENT_USER");
    } catch (e) {}

    if (pageName === "tongdan.html" && typeof logoutPortal === "function") {
      logoutPortal();
    } else if (pageName === "dieutra.html" && typeof logout === "function") {
      logout();
    } else if (typeof hubLogout === "function") {
      hubLogout();
    }

    syncSharedAuthUI_();
  };

  window.sharedClearCacheAndRefresh = async function(btnEl) {
    const originalText = btnEl ? btnEl.innerHTML : "🔄 Xóa cache";
    if (btnEl) {
      btnEl.disabled = true;
      btnEl.innerHTML = "⏳ Đang xóa...";
    }

    try {
      const keepSessionKey = getSessionStorageKey_();

      try {
        Object.keys(localStorage).forEach(function(k) {
          if (k === keepSessionKey) return;
          if (/cache|bundle|portal|tongdan|dieutra|ward|station|stats|csdl/i.test(k)) {
            localStorage.removeItem(k);
          }
        });
      } catch (e) {}

      try {
        Object.keys(sessionStorage).forEach(function(k) {
          if (k === "PMQL_CURRENT_USER") return;
          if (/cache|bundle|portal|tongdan|dieutra|ward|station|stats|csdl/i.test(k)) {
            sessionStorage.removeItem(k);
          }
        });
      } catch (e) {}

      if (window.caches && typeof window.caches.keys === "function") {
        try {
          const cacheNames = await window.caches.keys();
          await Promise.all(cacheNames.map(function(name) {
            return window.caches.delete(name);
          }));
        } catch (e) {}
      }

      if (typeof refreshPortalData === "function") {
        await refreshPortalData(true);
        return;
      }
      if (typeof loadConsolidatedPortalBundle === "function") {
        await loadConsolidatedPortalBundle(true);
        return;
      }
      if (typeof reloadDashboardData === "function") {
        await reloadDashboardData(true);
        return;
      }

      const url = new URL(window.location.href);
      url.searchParams.set("_refresh", String(Date.now()));
      window.location.replace(url.toString());
    } catch (err) {
      window.location.reload(true);
    } finally {
      if (btnEl) {
        btnEl.disabled = false;
        btnEl.innerHTML = originalText;
      }
    }
  };

  function renderSharedFooter_(curPage) {
    const meta = PAGE_META_MAP[curPage] || PAGE_META_MAP["index.html"];
    const footerHtml =
      '<footer class="gov-footer">' +
        '<div class="main-container py-0">' +
          '<div class="row g-3 align-items-center">' +
            '<div class="col-md-8">' +
              '<div class="gov-footer-title">' + meta.footerTitle + '</div>' +
              '<div class="gov-footer-sub">' + SHARED_ORG_CONFIG.mainOrg + '</div>' +
              '<div>📍 <b>Địa chỉ:</b> ' + SHARED_ORG_CONFIG.address + '</div>' +
              '<div>📍 <b>Liên hệ:</b> ' + SHARED_ORG_CONFIG.contactPerson + '</div>' +
              '<div>☎️ <b>Điện thoại:</b> ' + SHARED_ORG_CONFIG.contactPhone + '</div>' +
            '</div>' +
            '<div class="col-md-4 text-md-end">' +
              '<div class="badge bg-warning text-dark px-3 py-2 fw-bold mb-2" style="font-size:12.5px;">' + meta.footerBadge + '</div>' +
              '<div class="small text-light opacity-75">Phụ lục 1 &amp; Phụ lục 2: Biểu mẫu điều tra Heo (01-Heo), Gia cầm (02-GiaCầm), Trâu Bò Dê Cừu &amp; Vật nuôi khác (03-TrauBo).</div>' +
            '</div>' +
          '</div>' +
          '<div class="gov-footer-bottom d-flex justify-content-between flex-wrap gap-1">' +
            '<span>' + SHARED_ORG_CONFIG.copyrightOwner + '</span>' +
            '<span>' + SHARED_ORG_CONFIG.copyrightNote + '</span>' +
          '</div>' +
        '</div>' +
      '</footer>';

    const existingFooter = document.querySelector("footer.gov-footer");
    if (existingFooter) {
      existingFooter.outerHTML = footerHtml;
    } else {
      const mount = document.getElementById("sharedFooterMount");
      if (mount) mount.innerHTML = footerHtml;
    }
  }

  function syncSharedAuthUI_() {
    try {
      const user = getCurrentSessionUser_();
      applyFacilityIsolationMode_(user);

      const badgeArea = document.getElementById("userBadgeArea");
      const badgeText = document.getElementById("badgeStation");
      const authBox = document.getElementById("sidebarAuthActionsBox");
      const loggedBox = document.getElementById("sidebarUserStatusBox");
      const sideBadge = document.getElementById("sidebarBadgeStation");

      if (user && user.username) {
        const isFac = isFacilityAccount_(user);
        const label = isFac
          ? ("CS: " + (user.facilityName || user.fullName || user.username) + (user.xaPhuong ? " (" + user.xaPhuong + ")" : ""))
          : ((user.stationCode || "") + " - " + (user.fullName || user.username));

        if (badgeArea) badgeArea.classList.remove("d-none");
        if (badgeText) badgeText.innerText = "🏢 " + label;

        if (!isFac) {
          if (authBox) authBox.classList.add("d-none");
          if (loggedBox) loggedBox.classList.remove("d-none");
          if (sideBadge) sideBadge.innerText = "🏢 " + label;
        }
      } else {
        if (badgeArea) badgeArea.classList.add("d-none");
        if (authBox) authBox.classList.remove("d-none");
        if (loggedBox) loggedBox.classList.add("d-none");
      }
    } catch (e) {}
  }

  function bootstrapSharedLayout() {
    const curPage = getCurrentPageName_();
    renderSharedHeader_(curPage);
    renderSharedSidebar_(curPage);
    renderGuestWelcomeBanner_(curPage);
    renderSharedFooter_(curPage);
    ensureRegisterModalDom_();
    syncSharedAuthUI_();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bootstrapSharedLayout);
  } else {
    bootstrapSharedLayout();
  }
})();
