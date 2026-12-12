/**
 * KHUNG GIAO DIỆN DÙNG CHUNG TOÀN HỆ THỐNG (HEADER + SIDEBAR TRÁI + FOOTER)
 * CHI CỤC CHĂN NUÔI VÀ THÚ Y THÀNH PHỐ HỒ CHÍ MINH - PHÒNG QUẢN LÝ CHĂN NUÔI
 * Quy định tập trung 1 nơi, tự động đồng bộ sang index.html, dieutra.html, tongdan.html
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
    copyrightNote: "Phát triển phục vụ công tác thống kê, quản lý nhà nước về chăn nuôi và thú y."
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

  function getCurrentPageName_() {
    const path = (window.location.pathname || "").split("/").pop().toLowerCase();
    return path || "index.html";
  }

  function formatVietnameseDate_() {
    const days = ["Chủ Nhật", "Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy"];
    const now = new Date();
    return days[now.getDay()] + ", ngày " +
      String(now.getDate()).padStart(2, "0") + "/" +
      String(now.getMonth() + 1).padStart(2, "0") + "/" +
      now.getFullYear() + " | Chi cục Chăn nuôi và Thú y TP.HCM";
  }

  // 1. DỰNG KHUNG HEADER DÙNG CHUNG (TOPBAR + APP-HEADER)
  function renderSharedHeader_(curPage) {
    const meta = PAGE_META_MAP[curPage] || PAGE_META_MAP["index.html"];
    const isDieuTra = (curPage === "dieutra.html");

    const rightControlsHtml = isDieuTra
      ? '<a href="./index.html" class="btn btn-sm btn-warning fw-bold shadow-sm">🏠 Trang chủ</a>' +
        '<div id="userBadgeArea" class="d-none text-end">' +
          '<span id="badgeStation" class="badge bg-light text-dark d-block d-sm-inline mb-1 mb-sm-0">KV1</span>' +
          '<button type="button" class="btn btn-sm btn-light text-primary fw-bold ms-sm-1 py-0 px-2" onclick="openPasswordModal()" title="Đổi mật khẩu">🔑 Đổi MK</button>' +
          '<button type="button" class="btn btn-sm btn-outline-light ms-1 py-0 px-2" onclick="logout()">Thoát</button>' +
        '</div>'
      : '<a href="./index.html" class="btn btn-sm btn-warning fw-bold shadow-sm">🏠 Trang chủ</a>' +
        '<div id="userBadgeArea" class="d-none text-end">' +
          '<span id="badgeStation" class="badge bg-light text-dark d-block d-sm-inline mb-1 mb-sm-0">ALL</span>' +
          '<button type="button" class="btn btn-sm btn-outline-light ms-1 py-0 px-2" onclick="' +
            (curPage === "tongdan.html" ? "logoutPortal()" : "hubLogout()") +
          '">Thoát</button>' +
        '</div>';

    const headerHtml =
      '<div class="gov-topbar">' +
        '<div class="main-container py-0 d-flex justify-content-between align-items-center flex-wrap gap-1">' +
          '<span id="govCurrentDate">' + formatVietnameseDate_() + '</span>' +
          '<div class="d-flex align-items-center gap-3">' +
            '<a href="' + SHARED_ORG_CONFIG.homeHref + '">🏠 Trang chủ Hệ thống</a>' +
            '<a href="' + SHARED_ORG_CONFIG.govPortalUrl + '" target="_blank" rel="noopener">🌐 Cổng TTĐT chicuccntyhcm.gov.vn</a>' +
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

  // 2. DỰNG KHUNG SIDEBAR DÙNG CHUNG (DANH MỤC CÔNG CỤ BÊN TRÁI)
  function renderSharedSidebar_(curPage) {
    const aside = document.querySelector(".portal-page-shell > aside.portal-left-sidebar") ||
                  document.getElementById("sharedSidebarMount");
    if (!aside) return;

    const navHtml = SHARED_MENU_ITEMS.map(function(item) {
      const isActive = item.matchPages.indexOf(curPage) !== -1;
      const activeCls = isActive ? " active" : "";
      if (item.isDvvn) {
        const clickHandler = (typeof openExternalDvvnTab === "function")
          ? "openExternalDvvnTab(this)"
          : (typeof openHubDvvnTab === "function" ? "openHubDvvnTab(this)" : "");
        return '<a href="javascript:void(0)" id="navTabTinhDvvn" class="portal-nav-item' + activeCls + '"' +
          (clickHandler ? ' onclick="' + clickHandler + '"' : "") + '>' +
          '<span class="portal-nav-icon">' + item.icon + '</span>' +
          '<div class="portal-nav-text">' + item.title +
          '<span class="portal-nav-sub">' + item.sub + '</span></div></a>';
      }
      const idAttr = item.id === "dieutra" ? ' id="navTabDieuTra"' : (item.id === "tongdan" ? ' id="navTabTongDan"' : "");
      return '<a href="' + item.href + '"' + idAttr + ' class="portal-nav-item' + activeCls + '">' +
        '<span class="portal-nav-icon">' + item.icon + '</span>' +
        '<div class="portal-nav-text">' + item.title +
        '<span class="portal-nav-sub">' + item.sub + '</span></div></a>';
    }).join("");

    let authBoxHtml = "";
    if (curPage === "dieutra.html") {
      authBoxHtml =
        '<div id="sidebarAuthActionsBox" class="mt-3 p-2 rounded-3 bg-primary-subtle border border-primary">' +
          '<div class="small fw-bold text-primary mb-2">🔐 Tài khoản Trạm / Phòng:</div>' +
          '<div class="d-grid gap-2">' +
            '<button type="button" id="btnSideOpenLogin" class="btn btn-sm btn-primary fw-bold" onclick="openStaffAuthFromSidebar(\'login\')">🔑 Đăng nhập</button>' +
            '<button type="button" id="btnSideOpenRegister" class="btn btn-sm btn-outline-primary bg-white fw-bold" onclick="openStaffAuthFromSidebar(\'register\')">📝 Đăng ký mới</button>' +
          '</div>' +
        '</div>' +
        '<div id="sidebarUserStatusBox" class="d-none mt-3 p-2 rounded-3 bg-success-subtle border border-success">' +
          '<div class="small fw-bold text-success mb-2" id="sidebarBadgeStation">🏢 Đã đăng nhập</div>' +
          '<div class="d-flex gap-1">' +
            '<button type="button" class="btn btn-sm btn-outline-primary flex-fill py-0 fw-bold" onclick="openPasswordModal()">🔑 Đổi MK</button>' +
            '<button type="button" class="btn btn-sm btn-outline-danger flex-fill py-0 fw-bold" onclick="logout()">Thoát</button>' +
          '</div>' +
        '</div>';
    } else if (curPage === "tongdan.html") {
      authBoxHtml =
        '<div id="portalLoginBar" class="mt-3 p-2 rounded-3 bg-primary-subtle border border-primary">' +
          '<div class="small fw-bold text-primary mb-2">🔐 Đăng nhập tài khoản:</div>' +
          '<div class="d-grid gap-2">' +
            '<input type="text" id="pLoginUser" class="form-control form-control-sm" placeholder="Tài khoản (admin, kv1..kv9)">' +
            '<input type="password" id="pLoginPass" class="form-control form-control-sm" placeholder="Mật khẩu" onkeydown="if(event.key===\'Enter\') handlePortalLogin()">' +
            '<button type="button" class="btn btn-sm btn-primary fw-bold" onclick="handlePortalLogin()">Đăng nhập</button>' +
          '</div>' +
        '</div>' +
        '<div id="sidebarUserStatusBox" class="d-none mt-3 p-2 rounded-3 bg-success-subtle border border-success">' +
          '<div class="small fw-bold text-success mb-2" id="sidebarBadgeStation">🏢 Đã đăng nhập</div>' +
          '<button type="button" class="btn btn-sm btn-outline-danger w-100 py-0 fw-bold" onclick="logoutPortal()">Đăng xuất</button>' +
        '</div>';
    } else {
      authBoxHtml =
        '<div id="sidebarAuthActionsBox" class="mt-3 p-2 rounded-3 bg-primary-subtle border border-primary">' +
          '<div class="small fw-bold text-primary mb-2">🔐 Tài khoản Trạm / Phòng:</div>' +
          '<div class="d-grid gap-2">' +
            '<a href="./dieutra.html?auth=login" class="btn btn-sm btn-primary fw-bold">🔑 Đăng nhập</a>' +
            '<a href="./dieutra.html?auth=register" class="btn btn-sm btn-outline-primary bg-white fw-bold">📝 Đăng ký mới</a>' +
          '</div>' +
        '</div>' +
        '<div id="sidebarUserStatusBox" class="d-none mt-3 p-2 rounded-3 bg-success-subtle border border-success">' +
          '<div class="small fw-bold text-success mb-2" id="sidebarBadgeStation">🏢 Đã đăng nhập</div>' +
          '<button type="button" class="btn btn-sm btn-outline-danger w-100 py-0 fw-bold" onclick="hubLogout()">Đăng xuất</button>' +
        '</div>';
    }

    aside.innerHTML =
      '<div class="portal-sidebar-card">' +
        '<div class="portal-sidebar-title">🗂️ DANH MỤC CÔNG CỤ</div>' +
        '<nav class="portal-nav-list">' + navHtml + '</nav>' +
        authBoxHtml +
        '<div class="portal-sidebar-note mt-2">🔗 Dùng chung tài khoản 9 Trạm KV &amp; Phòng QLCN.</div>' +
      '</div>';
  }

  // 3. DỰNG KHUNG FOOTER DÙNG CHUNG (CHÂN TRANG)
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

  // 4. ĐỒNG BỘ TRẠNG THÁI ĐĂNG NHẬP TRÊN HEADER & SIDEBAR
  function syncSharedAuthUI_() {
    try {
      const sKey = (typeof PM_HUB_CONFIG !== "undefined" && PM_HUB_CONFIG.sessionKey)
        ? PM_HUB_CONFIG.sessionKey
        : "QLCN_GLOBAL_SESSION_V1";
      const raw = localStorage.getItem(sKey);
      const user = raw ? JSON.parse(raw) : null;

      const badgeArea = document.getElementById("userBadgeArea");
      const badgeText = document.getElementById("badgeStation");
      const authBox = document.getElementById("sidebarAuthActionsBox") || document.getElementById("portalLoginBar");
      const loggedBox = document.getElementById("sidebarUserStatusBox");
      const sideBadge = document.getElementById("sidebarBadgeStation");

      if (user && user.username) {
        const label = (user.stationCode || "") + " - " + (user.fullName || user.username);
        if (badgeArea) badgeArea.classList.remove("d-none");
        if (badgeText) badgeText.innerText = "🏢 " + label;
        if (authBox) authBox.classList.add("d-none");
        if (loggedBox) loggedBox.classList.remove("d-none");
        if (sideBadge) sideBadge.innerText = "🏢 " + label;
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
    renderSharedFooter_(curPage);
    syncSharedAuthUI_();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bootstrapSharedLayout);
  } else {
    bootstrapSharedLayout();
  }
})();
