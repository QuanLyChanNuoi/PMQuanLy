/**
 * KHUNG GIAO DIỆN DÙNG CHUNG TOÀN HỆ THỐNG (HEADER + SIDEBAR TRÁI + FOOTER)
 * CHI CỤC CHĂN NUÔI VÀ THÚ Y THÀNH PHỐ HỒ CHÍ MINH - PHÒNG QUẢN LÝ CHĂN NUÔI
 * - Co giãn Header & Topbar chuẩn điện thoại (iOS/Android), không bóp chữ dọc
 * - Tự động chuyển sang JSONP (<script>) và mở khung iframe trực tiếp khi Safari chặn
 * - Lớp phủ chào mừng toàn màn hình khi chưa đăng nhập; tách biệt Cơ sở (FACILITY) & Chuyên viên (STAFF)
 */
(function initSharedPortalLayout() {
  // Phiên bản phần mềm hiển thị ở chân trang: tăng số này mỗi lần cập nhật giao diện/chức năng
  const PM_SOFTWARE_VERSION = "2026.12.27.45";
  const PM_SOFTWARE_UPDATED = "27/12/2026";
  window.PM_SOFTWARE_VERSION = PM_SOFTWARE_VERSION;

  const SHARED_ORG_CONFIG = {
    parentOrg: "CHI CỤC CHĂN NUÔI VÀ THÚ Y THÀNH PHỐ HỒ CHÍ MINH",
    mainOrg: "PHÒNG QUẢN LÝ CHĂN NUÔI",
    logoUrl: "./assets/logo-quan-ly-chan-nuoi-tron.svg?v=20261217c",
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
    },
    "taoqr.html": {
      subPortal: "Công cụ Tạo mã QR — Phòng Quản lý chăn nuôi",
      footerTitle: "Công cụ Tạo mã QR phục vụ công tác chuyên môn",
      footerBadge: "TẠO MÃ QR"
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
    },
    {
      id: "taoqr",
      href: "./TaoQR.html",
      icon: "🔳",
      title: "Tạo mã QR",
      sub: "Tạo mã QR cho cơ sở, biểu mẫu, liên kết",
      isQr: true,
      matchPages: ["taoqr.html"]
    }
  ];

  let authActionModalBS_ = null;
  let changePwdModalBS_ = null;
  let activeAuthAccountType_ = "FACILITY";
  let activeAuthTabMode_ = "login";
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

  /**
   * Mở khung iframe nhúng trực tiếp Web App Apps Script khi Safari chặn kết nối chéo tên miền
   */
  window.openDirectGasFallbackModal = function(endpointUrl) {
    const targetUrl = endpointUrl || resolveAuthGasUrl_();
    let wrap = document.getElementById("sharedGasDirectIframeModal");
    if (!wrap) {
      const html =
        '<div id="sharedGasDirectIframeModal" style="position:fixed;inset:0;z-index:1080;background:#005baa;display:flex;flex-direction:column;">' +
          '<div style="background:#004482;color:#fff;padding:8px 12px;display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">' +
            '<span style="font-size:12.5px;font-weight:700;">🔒 Chế độ kết nối trực tiếp (Vượt chặn Safari iOS)</span>' +
            '<div style="display:flex;gap:6px;">' +
              '<a id="btnOpenGasNewTab" href="' + targetUrl + '" target="_blank" rel="noopener" class="btn btn-sm btn-warning fw-bold py-0 px-2">↗ Mở tab riêng</a>' +
              '<button type="button" class="btn btn-sm btn-outline-light py-0 px-2" onclick="document.getElementById(\'sharedGasDirectIframeModal\').remove()">✕ Đóng</button>' +
            '</div>' +
          '</div>' +
          '<iframe id="sharedGasDirectFrame" src="' + targetUrl + '" allow="geolocation; microphone; camera; clipboard-read; clipboard-write" style="flex:1;width:100%;border:0;background:#fff;"></iframe>' +
        '</div>';
      document.body.insertAdjacentHTML("beforeend", html);
    } else {
      const fr = document.getElementById("sharedGasDirectFrame");
      const lnk = document.getElementById("btnOpenGasNewTab");
      if (fr) fr.src = targetUrl;
      if (lnk) lnk.href = targetUrl;
      wrap.style.display = "flex";
    }
  };

  /**
   * Kênh dự phòng JSONP qua thẻ <script> — vượt qua lỗi Safari "Load failed" & Trình chặn nội dung
   */
  function callAuthViaJsonp_(endpoint, fnName, args, timeoutMs) {
    return new Promise(function(resolve, reject) {
      const cbName = "__qlcnJsonpCb_" + Date.now() + "_" + Math.floor(Math.random() * 100000);
      const script = document.createElement("script");
      let done = false;

      const cleanup = function() {
        clearTimeout(timer);
        try { delete window[cbName]; } catch (e) { window[cbName] = undefined; }
        if (script.parentNode) script.parentNode.removeChild(script);
      };

      const timer = setTimeout(function() {
        if (done) return;
        done = true;
        cleanup();
        reject(new Error("SAFARI_BLOCKED"));
      }, timeoutMs || 10000);

      window[cbName] = function(payload) {
        if (done) return;
        done = true;
        cleanup();
        if (payload && payload.__apiError) {
          reject(new Error(payload.message || ("Lỗi thực thi hàm " + fnName)));
        } else {
          resolve(payload && Object.prototype.hasOwnProperty.call(payload, "data") ? payload.data : payload);
        }
      };

      script.onerror = function() {
        if (done) return;
        done = true;
        cleanup();
        reject(new Error("SAFARI_BLOCKED"));
      };

      const sep = endpoint.indexOf("?") === -1 ? "?" : "&";
      script.src = endpoint + sep +
        "fn=" + encodeURIComponent(fnName) +
        "&args=" + encodeURIComponent(JSON.stringify(Array.isArray(args) ? args : [])) +
        "&callback=" + encodeURIComponent(cbName) +
        "&_t=" + Date.now();

      (document.head || document.documentElement).appendChild(script);
    });
  }

  async function callAuthCodeGs_(fnName, args) {
    const endpoint = resolveAuthGasUrl_();
    if (!endpoint || endpoint.indexOf("/exec") === -1) {
      throw new Error("Chưa cấu hình URL /exec của Web App Điều tra.");
    }

    const safeArgs = Array.isArray(args) ? args : [];

    try {
      const response = await fetch(endpoint, {
        method: "POST",
        mode: "cors",
        credentials: "omit",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({ fn: fnName, args: safeArgs })
      });

      if (!response.ok) {
        throw new Error("HTTP_" + response.status);
      }

      const payload = await response.json();
      if (payload && payload.__apiError) {
        throw new Error(payload.message || ("Lỗi thực thi hàm " + fnName));
      }
      return (payload && Object.prototype.hasOwnProperty.call(payload, "data")) ? payload.data : payload;
    } catch (fetchErr) {
      try {
        return await callAuthViaJsonp_(endpoint, fnName, safeArgs, 10000);
      } catch (jsonpErr) {
        if (String(jsonpErr.message || "") === "SAFARI_BLOCKED") {
          window.closeSharedAuthPopup();
          window.openDirectGasFallbackModal(endpoint);
          throw new Error("Safari đang chặn kết nối chéo tên miền — đã tự động mở giao diện kết nối trực tiếp.");
        }
        throw jsonpErr;
      }
    }
  }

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
      'select.form-select, select.form-control { padding-right: 2.6rem !important; background-position: right 0.8rem center !important; background-size: 14px 10px !important; text-overflow: ellipsis; }' +
      'select.form-select-sm { min-height: 32px; padding-top: 0.25rem; padding-bottom: 0.25rem; }' +
      '.dash-toolbar { display:flex; flex-wrap:wrap; gap:0.5rem; align-items:stretch; }' +
      '.dash-toolbar .form-select { flex:1 1 160px; min-width:150px; }' +
      '.dash-nav { display:flex; flex-wrap:wrap; gap:0.5rem; }' +
      '.dash-nav .btn { flex:1 1 140px; white-space:normal; }' +
      '.dash-head-actions .btn { min-height:32px; }' +
      '@media (max-width: 767px) { .dash-toolbar .form-select { flex:1 1 46%; min-width:0; } .dash-nav .btn { flex:1 1 46%; } }' +
      '@media (min-width: 768px) { #sharedGuestWelcomeBox .row { flex-wrap: nowrap; } #sharedGuestWelcomeBox .col-md-6 { flex: 0 0 50%; max-width: 50%; } }' +
      '#sharedGuestWelcomeBox .pm-reg-btn-green { color:#146c43 !important; background:#fff !important; }' +
      '#sharedGuestWelcomeBox .pm-reg-btn-green:hover, #sharedGuestWelcomeBox .pm-reg-btn-green:focus { color:#0f5132 !important; background:#d1e7dd !important; }' +
      '#sharedGuestWelcomeBox .pm-reg-btn-blue { color:#0b5fa5 !important; background:#fff !important; }' +
      '#sharedGuestWelcomeBox .pm-reg-btn-blue:hover, #sharedGuestWelcomeBox .pm-reg-btn-blue:focus { color:#084a82 !important; background:#cfe3f5 !important; }' +
      '#sharedGuestWelcomeBox {' +
      '  position: fixed;' +
      '  inset: 0;' +
      '  z-index: 1050;' +
      '  background: rgba(8, 38, 76, 0.72);' +
      '  backdrop-filter: blur(3px);' +
      '  display: flex;' +
      '  align-items: center;' +
      '  justify-content: center;' +
      '  padding: 16px;' +
      '  overflow-y: auto;' +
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
      '}' +
      '.gov-header-inner {' +
      '  display: flex;' +
      '  justify-content: space-between;' +
      '  align-items: center;' +
      '  gap: 10px;' +
      '}' +
      '.gov-brand-wrap {' +
      '  display: flex;' +
      '  align-items: center;' +
      '  gap: 10px;' +
      '  min-width: 0;' +
      '  flex: 1 1 auto;' +
      '}' +
      '.gov-brand-texts {' +
      '  min-width: 0;' +
      '  flex: 1 1 auto;' +
      '}' +
      '.gov-header-actions {' +
      '  display: flex;' +
      '  align-items: center;' +
      '  gap: 6px;' +
      '  flex-shrink: 0;' +
      '}' +
      '@media (max-width: 768px) {' +
      '  .gov-topbar .main-container {' +
      '    flex-direction: column;' +
      '    align-items: flex-start !important;' +
      '    gap: 4px !important;' +
      '    padding-top: 4px !important;' +
      '    padding-bottom: 4px !important;' +
      '    font-size: 11.5px;' +
      '  }' +
      '  .gov-topbar-links {' +
      '    display: flex;' +
      '    flex-wrap: wrap;' +
      '    align-items: center;' +
      '    gap: 8px !important;' +
      '    width: 100%;' +
      '  }' +
      '  header.app-header {' +
      '    padding-top: 8px !important;' +
      '    padding-bottom: 8px !important;' +
      '  }' +
      '  .gov-header-inner {' +
      '    flex-direction: column;' +
      '    align-items: stretch;' +
      '    gap: 8px;' +
      '  }' +
      '  .gov-logo-circle {' +
      '    width: 42px !important;' +
      '    height: 42px !important;' +
      '    min-width: 42px !important;' +
      '  }' +
      '  .gov-parent-org {' +
      '    font-size: 11px !important;' +
      '    line-height: 1.25 !important;' +
      '    word-break: normal;' +
      '  }' +
      '  .gov-main-org {' +
      '    font-size: 14.5px !important;' +
      '    line-height: 1.25 !important;' +
      '  }' +
      '  .gov-sub-portal {' +
      '    font-size: 11.5px !important;' +
      '    line-height: 1.3 !important;' +
      '  }' +
      '  .gov-header-actions {' +
      '    width: 100%;' +
      '    justify-content: space-between;' +
      '    flex-wrap: wrap;' +
      '    padding-top: 6px;' +
      '    border-top: 1px solid rgba(255, 255, 255, 0.18);' +
      '  }' +
      '  #userBadgeArea {' +
      '    display: flex !important;' +
      '    flex-wrap: wrap;' +
      '    align-items: center;' +
      '    justify-content: flex-end;' +
      '    gap: 4px;' +
      '    flex: 1 1 auto;' +
      '  }' +
      '  #userBadgeArea.d-none {' +
      '    display: none !important;' +
      '  }' +
      '  #badgeStation {' +
      '    max-width: 100%;' +
      '    white-space: normal;' +
      '    text-align: left;' +
      '    font-size: 11px;' +
      '  }' +
      '}';
    (document.head || document.documentElement).appendChild(styleEl);

    // Danh mục công cụ bên trái đứng yên (sticky) khi cột phải cuộn lên/xuống
    const stickyStyleEl = document.createElement("style");
    stickyStyleEl.id = "sharedStickySidebarCss";
    stickyStyleEl.textContent =
      'html, body { overflow-x: clip !important; }' +
      '@media (min-width: 992px) {' +
      '  .portal-page-shell { align-items: flex-start; }' +
      '  .portal-page-shell > aside.portal-left-sidebar {' +
      '    position: sticky;' +
      '    top: 12px;' +
      '    align-self: flex-start;' +
      '    max-height: calc(100vh - 24px);' +
      '    overflow-y: auto;' +
      '    overflow-x: hidden;' +
      '    scrollbar-width: thin;' +
      '    transition: flex-basis .25s ease, width .25s ease, max-width .25s ease, opacity .2s ease, margin .25s ease;' +
      '  }' +
      '  .portal-page-shell > .main-container {' +
      '    flex: 1 1 0 !important;' +
      '    width: auto !important;' +
      '    min-width: 0 !important;' +
      '  }' +
      '  body.pm-sidebar-collapsed .portal-page-shell > aside.portal-left-sidebar {' +
      '    flex: 0 0 0 !important;' +
      '    width: 0 !important;' +
      '    max-width: 0 !important;' +
      '    margin-right: -18px !important;' +
      '    opacity: 0;' +
      '    pointer-events: none;' +
      '  }' +
      '  #pmSidebarHoverZone {' +
      '    position: fixed; left: 0; top: 0; bottom: 0; width: 16px;' +
      '    z-index: 1040; cursor: pointer;' +
      '  }' +
      '  #pmSidebarHoverZone::after {' +
      '    content: "»"; position: absolute; left: 0; top: 50%;' +
      '    transform: translateY(-50%); width: 16px; height: 72px;' +
      '    display: flex; align-items: center; justify-content: center;' +
      '    background: #005baa; color: #fff; font-size: 15px; font-weight: 700;' +
      '    border-radius: 0 8px 8px 0; box-shadow: 2px 2px 8px rgba(0,0,0,.25);' +
      '    opacity: 0; transition: opacity .2s ease;' +
      '  }' +
      '  body.pm-sidebar-collapsed #pmSidebarHoverZone::after { opacity: 1; }' +
      '}' +
      '@media (max-width: 991.98px) { #pmSidebarHoverZone { display: none !important; } }' +
      'html[data-portal-mode="facility"] #pmSidebarHoverZone,' +
      'body[data-portal-mode="facility"] #pmSidebarHoverZone { display: none !important; }';
    (document.head || document.documentElement).appendChild(stickyStyleEl);

    // Tự ẩn danh mục bên trái trên máy tính; rê chuột vào cạnh trái để hiện lại
    function setupSidebarAutoHide_() {
      if (document.getElementById("pmSidebarHoverZone")) return;
      const aside = document.querySelector(".portal-page-shell > aside.portal-left-sidebar");
      if (!aside || !document.body) return;
      const zone = document.createElement("div");
      zone.id = "pmSidebarHoverZone";
      zone.title = "Rê chuột vào đây để hiện Danh mục công cụ";
      document.body.appendChild(zone);
      let hideTimer = null;
      function showSidebar() {
        if (hideTimer) { clearTimeout(hideTimer); hideTimer = null; }
        document.body.classList.remove("pm-sidebar-collapsed");
      }
      function scheduleHide() {
        if (hideTimer) clearTimeout(hideTimer);
        hideTimer = setTimeout(function() {
          if (aside.contains(document.activeElement)) return;
          document.body.classList.add("pm-sidebar-collapsed");
        }, 350);
      }
      zone.addEventListener("mouseenter", showSidebar);
      aside.addEventListener("mouseenter", showSidebar);
      aside.addEventListener("mouseleave", scheduleHide);
      if (window.innerWidth >= 992) {
        document.body.classList.add("pm-sidebar-collapsed");
      }
    }
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", setupSidebarAutoHide_);
    } else {
      setupSidebarAutoHide_();
    }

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
    const logoutExpr = "sharedPortalLogout('" + curPage + "')";

    const rightControlsHtml =
      '<a id="btnHeaderHome" href="./index.html" class="btn btn-sm btn-warning fw-bold shadow-sm" style="height:32px;display:inline-flex;align-items:center;justify-content:center;line-height:1.2;">🏠 Trang chủ</a>' +
      '<div id="userBadgeArea" class="d-none text-end">' +
        '<span id="badgeStation" class="badge bg-light text-dark mb-1 mb-sm-0" style="height:32px;display:inline-flex;align-items:center;justify-content:center;line-height:1.2;">ALL</span>' +
        '<span id="badgeUserEmail" class="badge bg-warning text-dark ms-1 mb-1 mb-sm-0 d-none" style="height:32px;display:inline-flex;align-items:center;justify-content:center;line-height:1.2;"></span>' +
        '<button type="button" id="btnHeaderChangePwd" class="btn btn-sm btn-light text-primary fw-bold ms-sm-1 py-0 px-2" style="height:32px;display:inline-flex;align-items:center;justify-content:center;line-height:1.2;" onclick="openSharedChangePasswordModal()" title="Đổi mật khẩu">🔑 Đổi MK</button>' +
        '<button type="button" class="btn btn-sm btn-outline-light ms-1 py-0 px-2" style="height:32px;display:inline-flex;align-items:center;justify-content:center;line-height:1.2;" onclick="' + logoutExpr + '">Đăng xuất</button>' +
      '</div>' +
      '<button type="button" id="btnHeaderLogin" class="btn btn-sm btn-light text-primary fw-bold ms-sm-1 py-0 px-2" style="height:32px;display:inline-flex;align-items:center;justify-content:center;line-height:1.2;" onclick="openSharedAuthPopup(\'FACILITY\', \'login\')">Đăng nhập</button>';

    const headerHtml =
      '<div class="gov-topbar">' +
        '<div class="main-container py-0 d-flex justify-content-between align-items-center flex-wrap gap-1">' +
          '<span id="govCurrentDate">' + formatVietnameseDate_() + '</span>' +
          '<div class="gov-topbar-links d-flex align-items-center gap-3 flex-wrap">' +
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
        '<div class="main-container py-0 gov-header-inner">' +
          '<div class="gov-brand-wrap">' +
            '<a href="' + SHARED_ORG_CONFIG.homeHref + '" class="gov-logo-circle text-decoration-none" title="Về Trang chủ Hệ thống">' +
              '<img src="' + SHARED_ORG_CONFIG.logoUrl + '" alt="Logo Phần mềm Quản lý Chăn nuôi" onerror="this.style.display=\'none\'; this.nextElementSibling.style.display=\'block\';">' +
              '<svg style="display:none; width:28px; height:28px;" viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">' +
                '<circle cx="32" cy="32" r="30" fill="#005baa"/>' +
                '<path d="M18 36c6-12 22-12 28 0" stroke="#ffd700" stroke-width="4" fill="none" stroke-linecap="round"/>' +
                '<circle cx="32" cy="24" r="6" fill="#ffd700"/>' +
                '<text x="32" y="51" font-size="11" font-weight="bold" text-anchor="middle" fill="#ffffff">QLCN</text>' +
              '</svg>' +
            '</a>' +
            '<div class="gov-brand-texts">' +
              '<div class="gov-parent-org">' + SHARED_ORG_CONFIG.parentOrg + '</div>' +
              '<div class="gov-main-org">' + SHARED_ORG_CONFIG.mainOrg + '</div>' +
              '<div id="headerSub" class="gov-sub-portal">' + meta.subPortal + '</div>' +
            '</div>' +
          '</div>' +
          '<div class="gov-header-actions">' + rightControlsHtml + '</div>' +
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
      const staffOnlyAttr = (item.id === "dvvn") ? ' data-staff-only="true"' : "";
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
      if (item.isQr) {
        const qrClick = (typeof openHubQrTab === "function") ? ' onclick="openHubQrTab(this)"' : "";
        const qrHref = qrClick ? "javascript:void(0)" : item.href;
        return '<a href="' + qrHref + '" id="navTabTaoQr" class="portal-nav-item' + activeCls + '"' + qrClick + '>' +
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
            '<div class="d-flex gap-1">' +
              '<button type="button" id="btnSideOpenRegister" class="btn btn-sm btn-outline-primary bg-white fw-bold flex-fill" ' +
                'onclick="openSharedAuthPopup(\'FACILITY\', \'register\')">📝 Đăng ký</button>' +
              '<button type="button" id="btnSideForgotPwd" class="btn btn-sm btn-outline-secondary bg-white fw-bold" ' +
                'onclick="openSharedAuthPopup(\'STAFF\', \'forgot\')" title="Khôi phục mật khẩu">❓ Quên MK</button>' +
            '</div>' +
          '</div>' +
        '</form>' +
      '</div>' +
      '<div id="sidebarUserStatusBox" class="d-none mt-3 p-2 rounded-3 bg-success-subtle border border-success">' +
        '<div class="small fw-bold text-success mb-2" id="sidebarBadgeStation">🏢 Đã đăng nhập</div>' +
        '<button type="button" id="btnToggleAdminPanel" class="btn btn-sm btn-outline-dark w-100 fw-bold py-0 mb-2 d-none" onclick="toggleAdminPanelVisibility_()">Ẩn bảng quản trị</button>' +
        '<div class="d-flex gap-1">' +
          '<button type="button" class="btn btn-sm btn-outline-primary flex-fill py-0 fw-bold" onclick="openSharedChangePasswordModal()">🔑 Đổi MK</button>' +
          '<button type="button" class="btn btn-sm btn-outline-danger flex-fill py-0 fw-bold" onclick="' + logoutExpr + '">Đăng xuất</button>' +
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


  // Khung nhắc ngày lễ & lịch nghỉ chuyên viên, công chức + hiệu ứng theo mùa (bổ sung, không đổi thiết kế mặt tiền)
  var PM_HOLIDAYS_ = [
    ["Tết Dương lịch", "2026-01-01", "2026-01-04", "Nghỉ 01–04/01/2026, làm bù thứ Bảy 10/01/2026 (theo thông báo chính thức)"],
    ["Tết Nguyên đán Bính Ngọ", "2026-02-14", "2026-02-22", "Nghỉ 14–22/02/2026 (27 tháng Chạp – mùng 6 tháng Giêng)"],
    ["Giỗ Tổ Hùng Vương", "2026-04-25", "2026-04-27", "Nghỉ 25–27/04/2026 (10/3 âm lịch vào Chủ nhật 26/04, nghỉ bù thứ Hai)"],
    ["Ngày Chiến thắng 30/4 & Quốc tế Lao động 1/5", "2026-04-30", "2026-05-03", "Nghỉ 30/04–03/05/2026"],
    ["Quốc khánh 2/9", "2026-08-29", "2026-09-02", "Nghỉ 29/08–02/09/2026, hoán đổi làm thứ Bảy 22/08/2026"],
    ["Lễ Giáng sinh (Noel)", "2026-12-25", "2026-12-25", "Dịp lễ hội, không phải ngày nghỉ lễ"],
    ["Tết Dương lịch", "2027-01-01", "2027-01-01", "Nghỉ 01/01/2027 theo quy định"],
    ["Tết Nguyên đán Đinh Mùi", "2027-02-04", "2027-02-10", "Nghỉ 04–10/02/2027 (28 tháng Chạp – mùng 5 tháng Giêng), Thông báo 11483/TB-BNV"],
    ["Giỗ Tổ Hùng Vương", "2027-04-16", "2027-04-16", "Nghỉ 16/04/2027 (10/3 âm lịch) theo quy định"],
    ["Ngày Chiến thắng 30/4 & Quốc tế Lao động 1/5", "2027-04-30", "2027-05-01", "Nghỉ 30/04 và 01/05/2027 theo quy định"],
    ["Quốc khánh 2/9", "2027-09-02", "2027-09-05", "Nghỉ 02–05/09/2027, Thông báo 11483/TB-BNV"],
    ["Lễ Giáng sinh (Noel)", "2027-12-25", "2027-12-25", "Dịp lễ hội, không phải ngày nghỉ lễ"]
  ];
  var PM_TET_WINDOWS_ = [["2026-02-10","2026-02-21"],["2027-01-30","2027-02-10"]];

  function pmSeason_() {
    var now = new Date(); var y = now.getFullYear(), m = now.getMonth() + 1, d = now.getDate();
    var iso = y + "-" + String(m).padStart(2,"0") + "-" + String(d).padStart(2,"0");
    if ((m === 12 && d >= 18 && d <= 31)) return { type: "noel", label: "tuyết Noel" };
    for (var i = 0; i < PM_TET_WINDOWS_.length; i++) {
      if (iso >= PM_TET_WINDOWS_[i][0] && iso <= PM_TET_WINDOWS_[i][1]) return { type: "tet", label: "hoa mai, hoa đào Tết" };
    }
    return null;
  }
  function pmEffectOff_() {
    try { if (localStorage.getItem("PMQL_SEASON_EFFECT") === "off") return true; } catch (e) {}
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return true;
    if ((navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2) || (navigator.deviceMemory && navigator.deviceMemory <= 2)) return true;
    return false;
  }
  function pmWelcomeVisible_() {
    // Hiệu ứng theo mùa chỉ ở trang chào mừng: trang chủ, chưa đăng nhập, khung chào mừng đang hiện.
    var page = getCurrentPageName_();
    if (page !== "index.html" && page !== "") return false;
    var mode = document.documentElement.getAttribute("data-portal-mode");
    if (mode && mode !== "guest") return false;
    var box = document.getElementById("sharedGuestWelcomeBox");
    if (!box) return false;
    var st = window.getComputedStyle ? window.getComputedStyle(box) : null;
    return !st || (st.display !== "none" && st.visibility !== "hidden");
  }
  function pmStopSeasonEffect_() {
    var old = document.getElementById("pmSeasonEffectLayer"); if (old) old.remove();
  }
  function pmStartSeasonEffect_() {
    pmStopSeasonEffect_();
    if (!pmWelcomeVisible_()) return;
    var season = pmSeason_(); if (!season || pmEffectOff_()) return;
    var layer = document.createElement("div"); layer.id = "pmSeasonEffectLayer"; layer.setAttribute("aria-hidden","true");
    layer.style.cssText = "position:fixed;inset:0;z-index:1060;pointer-events:none;overflow:hidden;";
    var glyphs = season.type === "noel" ? ["❄","❅","•"] : ["🌸","🌼","✿"];
    var css = document.createElement("style");
    css.textContent = "@keyframes pmSeasonFall{0%{transform:translateY(-5vh) rotate(0deg)}100%{transform:translateY(105vh) rotate(320deg)}}";
    layer.appendChild(css);
    for (var i = 0; i < 28; i++) {
      var sp = document.createElement("span");
      sp.textContent = glyphs[i % glyphs.length];
      var size = 10 + Math.round(Math.random() * 14);
      sp.style.cssText = "position:absolute;top:-5vh;left:" + (Math.random()*100).toFixed(1) + "%;font-size:" + size + "px;opacity:" + (0.45 + Math.random()*0.5).toFixed(2) + ";animation:pmSeasonFall " + (9 + Math.random()*9).toFixed(1) + "s linear " + (-Math.random()*12).toFixed(1) + "s infinite;";
      layer.appendChild(sp);
    }
    document.body.appendChild(layer);
  }
  window.togglePmSeasonEffect_ = function() {
    var off = false;
    try { off = localStorage.getItem("PMQL_SEASON_EFFECT") === "off"; localStorage.setItem("PMQL_SEASON_EFFECT", off ? "on" : "off"); } catch (e) {}
    pmStartSeasonEffect_();
    var btn = document.getElementById("pmSeasonToggleBtn");
    if (btn) btn.textContent = pmEffectOff_() ? "Bật hiệu ứng theo mùa" : "Tắt hiệu ứng theo mùa";
  };
  function pmHolidayFrameHtml_() {
    var today = new Date(); today.setHours(0,0,0,0);
    var upcoming = PM_HOLIDAYS_.filter(function(h){ return new Date(h[2] + "T23:59:59") >= today; }).slice(0, 3);
    if (!upcoming.length) return "";
    function fmt(iso){ var p = iso.split("-"); return p[2] + "/" + p[1] + "/" + p[0]; }
    var items = upcoming.map(function(h){
      var start = new Date(h[1] + "T00:00:00");
      var days = Math.round((start - today) / 86400000);
      var when = days <= 0 ? "đang diễn ra" : ("còn " + days + " ngày");
      var range = h[1] === h[2] ? fmt(h[1]) : (fmt(h[1]) + " – " + fmt(h[2]));
      return '<li style="margin-bottom:2px;"><strong>' + h[0] + '</strong> (' + range + ', ' + when + '): ' + h[3] + '.</li>';
    }).join("");
    var season = pmSeason_();
    var toggle = season ? '<button type="button" id="pmSeasonToggleBtn" class="btn btn-sm btn-outline-secondary py-0" style="font-size:.75rem;" onclick="togglePmSeasonEffect_()">' + (pmEffectOff_() ? "Bật hiệu ứng theo mùa" : "Tắt hiệu ứng theo mùa") + '</button>' : "";
    return '<div class="mt-3 p-3 rounded-3" style="background:#f4f8fc;border:1px solid #cfe3f5;">' +
      '<div class="d-flex justify-content-between align-items-center gap-2 mb-1"><span class="fw-bold small" style="color:#0b5fa5;">🗓️ Ngày lễ sắp tới &amp; lịch nghỉ chuyên viên, công chức</span>' + toggle + '</div>' +
      '<ul class="small text-dark mb-1" style="padding-left:1.1rem;">' + items + '</ul>' +
      '<div class="text-muted" style="font-size:.72rem;">Lịch nghỉ theo thông báo chính thức của cơ quan có thẩm quyền.</div>' +
    '</div>';
  }


  /* Lien ket cai dat Android / iPhone / PC */
  window.pmInstallApp_ = function (platform) {
    if (platform === "android") {
      var d = window.__pmDeferredInstall;
      if (d) { d.prompt(); d.userChoice.then(function () { window.__pmDeferredInstall = null; }); return; }
      alert("Cài trên Android: mở trang này bằng Chrome, bấm menu ⋮ rồi chọn “Cài đặt ứng dụng” hoặc “Thêm vào màn hình chính”.");
    } else if (platform === "iphone") {
      alert("Cài trên iPhone: mở trang này bằng Safari, bấm nút Chia sẻ rồi chọn “Thêm vào Màn hình chính”.");
    }
  };
  function pmInstallLinksHtml_(light) {
    var color = light ? "#ffffff" : "#0b5fa5";
    var sep = light ? "rgba(255,255,255,.6)" : "#9db9d4";
    function link(label, action) {
      return '<a href="#" onclick="' + action + 'return false;" style="color:' + color + ';font-weight:700;text-decoration:none;">' + label + '</a>';
    }
    return '<span class="pm-install-links" style="display:inline-block;line-height:1.7;">📲 ' +
      link("Cài Android từ webapp", "pmInstallApp_('android');") +
      ' <span style="color:' + sep + ';">|</span> ' +
      '<a href="https://github.com/QuanLyChanNuoi/PMQuanLy/releases/download/android-latest/PMQuanLy-Android.apk" style="color:' + color + ';font-weight:700;text-decoration:none;">Tải APK Android</a>' +
      ' <span style="color:' + sep + ';">|</span> ' +
      link("Cài iPhone", "pmInstallApp_('iphone');") +
      ' <span style="color:' + sep + ';">|</span> ' +
      '<a href="https://github.com/QuanLyChanNuoi/PMQuanLy/releases/latest" target="_blank" rel="noopener" style="color:' + color + ';font-weight:700;text-decoration:none;">Tải bản PC</a>' +
      '</span>';
  }

  function renderGuestWelcomeBanner_(curPage) {
    if (curPage !== "index.html" && curPage !== "") return;
    if (document.getElementById("sharedGuestWelcomeBox")) return;

    const overlayHtml =
      '<div id="sharedGuestWelcomeBox" role="dialog" aria-modal="true" aria-labelledby="guestOverlayTitle">' +
        '<div class="card border-0 shadow-lg" style="max-width: 860px; width: 100%; border-radius: 16px; background:#fff;">' +
          '<div class="card-body p-4 p-md-5">' +
            '<div class="text-center mb-4">' +
              '<span class="badge rounded-pill px-3 py-2 mb-3" style="background:#e3f0fb;color:#0b5fa5;font-size:.78rem;letter-spacing:.02em;">CHI CỤC CHĂN NUÔI VÀ THÚ Y TP.HCM — PHÒNG QUẢN LÝ CHĂN NUÔI</span>' +
              '<h4 id="guestOverlayTitle" class="fw-bold mb-2" style="color:#0b6fbd;">Chào mừng đến với Hệ thống Quản lý &amp; Điều tra Chăn nuôi</h4>' +
              '<p class="small text-muted mb-0">Chọn nhóm đối tượng bên dưới để mở cửa sổ đăng nhập hoặc đăng ký tài khoản.</p>' +
            '</div>' +
            '<div class="row g-3">' +
              '<div class="col-md-6">' +
                '<div class="p-4 rounded-3 h-100 d-flex flex-column" style="background:#eaf6ee;border:1.5px solid #198754;">' +
                  '<div class="fw-bold mb-2" style="color:#146c43;">🏡 Cơ sở chăn nuôi (Hộ / Trang trại / Doanh nghiệp)</div>' +
                  '<p class="small text-dark mb-3">Tự kê khai phiếu điều tra chăn nuôi hàng quý (Heo, Gia cầm, Trâu Bò Dê Cừu) và theo dõi trạng thái xác nhận của Trạm Khu vực.</p>' +
                  '<div class="d-flex gap-2 mt-auto" style="align-items:stretch;">' +
                    '<button type="button" class="btn btn-success fw-bold" style="flex:1 1 0;min-width:0;min-height:46px;display:inline-flex;align-items:center;justify-content:center;padding-left:.5rem;padding-right:.5rem;font-size:.94rem;line-height:1.2;white-space:normal;text-align:center;" onclick="openSharedAuthPopup(\'FACILITY\', \'login\')">🔑 Đăng nhập Cơ sở</button>' +
                    '<button type="button" class="btn btn-outline-success fw-bold pm-reg-btn-green" style="flex:1 1 0;min-width:0;min-height:46px;display:inline-flex;align-items:center;justify-content:center;padding-left:.5rem;padding-right:.5rem;font-size:.94rem;line-height:1.2;white-space:normal;text-align:center;" onclick="openSharedAuthPopup(\'FACILITY\', \'register\')">📝 Đăng ký Cơ sở mới</button>' +
                  '</div>' +
                '</div>' +
              '</div>' +
              '<div class="col-md-6">' +
                '<div class="p-4 rounded-3 h-100 d-flex flex-column" style="background:#e8f2fc;border:1.5px solid #0b6fbd;">' +
                  '<div class="fw-bold mb-2" style="color:#0b5fa5;">🏢 Trạm Khu vực &amp; Phòng QLCN</div>' +
                  '<p class="small text-dark mb-3">Phê duyệt phiếu điều tra cơ sở, nhập liệu kiểm tra, tổng hợp số liệu tổng đàn, quy mô, CNC, VietGAHP và xuất báo cáo tháng.</p>' +
                  '<div class="d-flex gap-2 mt-auto" style="align-items:stretch;">' +
                    '<button type="button" class="btn btn-primary fw-bold" style="flex:1 1 0;min-width:0;min-height:46px;display:inline-flex;align-items:center;justify-content:center;padding-left:.5rem;padding-right:.5rem;font-size:.94rem;line-height:1.2;white-space:normal;text-align:center;" onclick="openSharedAuthPopup(\'STAFF\', \'login\')">🔑 Đăng nhập</button>' +
                    '<button type="button" class="btn btn-outline-primary fw-bold pm-reg-btn-blue" style="flex:1 1 0;min-width:0;min-height:46px;display:inline-flex;align-items:center;justify-content:center;padding-left:.5rem;padding-right:.5rem;font-size:.94rem;line-height:1.2;white-space:normal;text-align:center;" onclick="openSharedAuthPopup(\'STAFF\', \'register\')">📝 Đăng ký</button>' +
                  '</div>' +
                '</div>' +
              '</div>' +
            '</div>' +
            pmHolidayFrameHtml_() +
            '<div class="text-center mt-3 small">' + pmInstallLinksHtml_(false) + '</div>' +
          '</div>' +
        '</div>' +
      '</div>';

    document.body.insertAdjacentHTML("beforeend", overlayHtml);
    pmStartSeasonEffect_();
    if (window.refreshSharedGmailLabels_) window.refreshSharedGmailLabels_();
  }

  function populateDiaBanSelect_(list) {
    const sel = document.getElementById("popRegXaPhuong");
    if (!sel || !Array.isArray(list) || list.length === 0) return;
    const currentVal = sel.value;
    const optsHtml = ['<option value="">-- Chọn xã / phường --</option>'].concat(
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

  function ensureAuthActionModalDom_() {
    if (document.getElementById("sharedAuthActionModal")) return;

    const modalHtml =
      '<div class="modal fade" id="sharedAuthActionModal" data-bs-backdrop="false" tabindex="-1" aria-labelledby="sharedAuthActionTitle" aria-hidden="true" style="z-index: 1070;">' +
        '<div class="modal-dialog modal-dialog-centered">' +
          '<div class="modal-content">' +
            '<div class="modal-header bg-primary text-white py-2">' +
              '<h6 class="modal-title fw-bold mb-0" id="sharedAuthActionTitle">🔐 Xác thực tài khoản</h6>' +
              '<button type="button" class="btn-close btn-close-white" onclick="closeSharedAuthPopup()" aria-label="Đóng"></button>' +
            '</div>' +
            '<div class="modal-body">' +
              '<div class="btn-group w-100 btn-group-sm mb-3" role="group">' +
                '<button type="button" id="tabAuthLogin" class="btn btn-primary fw-bold" onclick="switchSharedAuthTab(\'login\')">🔑 Đăng nhập</button>' +
                '<button type="button" id="tabAuthRegister" class="btn btn-outline-primary fw-bold" onclick="switchSharedAuthTab(\'register\')">📝 Đăng ký mới</button>' +
                '<button type="button" id="tabAuthForgot" class="btn btn-outline-primary fw-bold" onclick="switchSharedAuthTab(\'forgot\')">❓ Quên mật khẩu</button>' +
              '</div>' +

              '<form id="sharedPopupLoginForm" onsubmit="sharedSubmitAuthPopupLogin(event)">' +
                '<div id="popGmailLoginBox" class="mb-3">' +
                  '<button type="button" class="btn btn-outline-danger w-100 fw-bold py-2 shadow-sm" onclick="sharedGmailLogin_()"><span class="shared-gmail-login-label">Đăng nhập bằng Gmail</span></button>' +
                  '<div class="small text-muted text-center mt-1">Quên mật khẩu Gmail vui lòng khôi phục qua Google; đổi Gmail liên hệ trạm khu vực.</div>' +
                  '<div class="d-flex align-items-center gap-2 my-3"><hr class="flex-fill m-0" /><span class="small text-muted fw-bold">Tài khoản do Chi cục cấp</span><hr class="flex-fill m-0" /></div>' +
                '</div>' +
                '<div class="mb-2">' +
                  '<label id="lblPopupLoginUser" for="popLoginUser" class="form-label small fw-bold mb-1">Tài khoản</label>' +
                  '<input type="text" id="popLoginUser" class="form-control form-control-sm" required />' +
                '</div>' +
                '<div class="mb-2">' +
                  '<div class="d-flex justify-content-between align-items-center mb-1">' +
                    '<label for="popLoginPass" class="form-label small fw-bold mb-0">Mật khẩu</label>' +
                    '<a href="javascript:void(0)" class="small text-decoration-none fw-semibold" onclick="switchSharedAuthTab(\'forgot\')">Quên mật khẩu?</a>' +
                  '</div>' +
                  '<div class="input-group input-group-sm">' +
                    '<input type="password" id="popLoginPass" class="form-control" required />' +
                    '<button type="button" class="btn btn-outline-secondary" onclick="sharedTogglePass(\'popLoginPass\', this)">👁</button>' +
                  '</div>' +
                '</div>' +
                '<div id="popAuthAlert" class="alert alert-danger py-2 px-3 small mb-2 mt-2 d-none"></div>' +
                '<button type="submit" id="btnPopLoginSubmit" class="btn btn-primary btn-sm w-100 fw-bold mt-2">Đăng nhập</button>' +
              '</form>' +

              '<form id="sharedPopupRegisterForm" class="d-none" onsubmit="sharedSubmitAuthPopupRegister(event)">' +
                '<div id="popRegMethodBox" class="mb-3">' +
                  '<div class="small fw-bold mb-2">Cách đăng nhập sau này</div>' +
                  '<div class="row g-2">' +
                    '<div class="col-md-6"><label class="border rounded p-2 d-flex gap-2 align-items-start w-100 h-100" style="cursor:pointer"><input type="radio" name="popRegMethod" value="GMAIL" checked onchange="sharedRegMethodChange_()" class="form-check-input mt-1" /><span><b>Đăng nhập bằng Gmail</b> <span class="badge text-bg-success">Khuyên dùng</span><br /><span class="small text-muted">Không cần tạo mật khẩu.</span></span></label></div>' +
                    '<div class="col-md-6"><label class="border rounded p-2 d-flex gap-2 align-items-start w-100 h-100" style="cursor:pointer"><input type="radio" name="popRegMethod" value="ISSUED" onchange="sharedRegMethodChange_()" class="form-check-input mt-1" /><span><b>Tài khoản do Chi cục cấp</b><br /><span class="small text-muted">Đăng nhập bằng số điện thoại và mật khẩu.</span></span></label></div>' +
                  '</div>' +
                  '<div id="popRegMethodNote" class="alert alert-info py-2 px-3 small mt-2 mb-0"></div>' +
                '</div>' +
                '<div id="popRegFacFields" class="row g-2">' +
                  '<div class="col-12">' +
                    '<label for="popRegOwnerName" class="form-label small fw-bold mb-1">Họ tên người cung cấp / Chủ cơ sở (*)</label>' +
                    '<input type="text" id="popRegOwnerName" class="form-control form-control-sm" />' +
                  '</div>' +
                  '<div class="col-md-6">' +
                    '<label for="popRegFacilityName" class="form-label small fw-bold mb-1">Tên đơn vị / cơ sở</label>' +
                    '<input type="text" id="popRegFacilityName" class="form-control form-control-sm" />' +
                  '</div>' +
                  '<div class="col-md-6">' +
                    '<label for="popRegLoaiHinh" class="form-label small fw-bold mb-1">Loại hình hoạt động</label>' +
                    '<select id="popRegLoaiHinh" class="form-select form-select-sm">' +
                      '<option value="Hộ/Cá nhân">Hộ / Cá nhân</option>' +
                      '<option value="Trang trại">Trang trại</option>' +
                      '<option value="Doanh nghiệp/HTX">Doanh nghiệp / HTX</option>' +
                    '</select>' +
                  '</div>' +
                  '<div class="col-md-6">' +
                    '<label for="popRegPhone" class="form-label small fw-bold mb-1">Số điện thoại (*)</label>' +
                    '<input type="text" id="popRegPhone" class="form-control form-control-sm" />' +
                  '</div>' +
                  '<div class="col-md-6">' +
                    '<label id="lblPopRegEmail" for="popRegEmail" class="form-label small fw-bold mb-1">Gmail (*)</label>' +
                    '<input type="email" id="popRegEmail" class="form-control form-control-sm" placeholder="VD: tencoso@gmail.com" />' +
                  '</div>' +
                  '<div class="col-12">' +
                    '<label for="popRegXaPhuong" class="form-label small fw-bold mb-1">Xã / Phường / Đặc khu (*)</label>' +
                    '<select id="popRegXaPhuong" class="form-select form-select-sm w-100"><option value="">-- Chọn xã / phường --</option></select>' +
                  '</div>' +
                  '<div class="col-12">' +
                    '<label for="popRegApDiaChi" class="form-label small fw-bold mb-1">Ấp/Khu phố, Số nhà, Đường</label>' +
                    '<input type="text" id="popRegApDiaChi" class="form-control form-control-sm" />' +
                  '</div>' +
                '</div>' +

                '<div id="popRegStaffFields" class="row g-2 d-none">' +
                  '<div class="col-md-6">' +
                    '<label for="popRegStation" class="form-label small fw-bold mb-1">Đơn vị (Trạm / Phòng) (*)</label>' +
                    '<select id="popRegStation" class="form-select form-select-sm">' +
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
                    '<label for="popRegRole" class="form-label small fw-bold mb-1">Chức vụ / Quyền hạn (*)</label>' +
                    '<select id="popRegRole" class="form-select form-select-sm">' +
                      '<option value="Chuyên viên trạm Khu vực">Chuyên viên trạm Khu vực</option>' +
                      '<option value="Lãnh đạo trạm Khu vực">Lãnh đạo trạm Khu vực</option>' +
                      '<option value="Nhân viên thú y">Nhân viên thú y</option>' +
                      '<option value="Phòng Quản lý chăn nuôi">Phòng Quản lý chăn nuôi</option>' +
                    '</select>' +
                  '</div>' +
                  '<div class="col-12">' +
                    '<label for="popRegFullName" class="form-label small fw-bold mb-1">Họ và tên chuyên viên (*)</label>' +
                    '<input type="text" id="popRegFullName" class="form-control form-control-sm" />' +
                  '</div>' +
                  '<div class="col-12">' +
                    '<label for="popRegUser" class="form-label small fw-bold mb-1">Tài khoản (SĐT / Mã NV) (*)</label>' +
                    '<input type="text" id="popRegUser" class="form-control form-control-sm" />' +
                  '</div>' +
                '</div>' +

                '<div id="popRegPassRow" class="row g-2 mt-1 d-none">' +
                  '<div class="col-md-6">' +
                    '<label for="popRegPass" class="form-label small fw-bold mb-1">Mật khẩu (*)</label>' +
                    '<input type="password" id="popRegPass" class="form-control form-control-sm" minlength="4" />' +
                  '</div>' +
                  '<div class="col-md-6">' +
                    '<label for="popRegPassConfirm" class="form-label small fw-bold mb-1">Nhập lại mật khẩu (*)</label>' +
                    '<input type="password" id="popRegPassConfirm" class="form-control form-control-sm" minlength="4" />' +
                  '</div>' +
                '</div>' +

                '<div id="popRegAlert" class="alert alert-danger py-2 px-3 small mt-2 mb-0 d-none"></div>' +
                '<button type="submit" id="btnPopRegSubmit" class="btn btn-primary btn-sm w-100 fw-bold mt-3">Gửi đăng ký</button>' +
              '</form>' +

              '<form id="sharedPopupForgotForm" class="d-none" onsubmit="sharedSubmitForgotPassword(event)">' +
                '<div id="popForgotFacHint" class="alert alert-info py-2 px-3 small mb-2">' +
                  'Quên mật khẩu chỉ áp dụng <b>tài khoản do Chi cục cấp</b>: vui lòng liên hệ Chuyên viên Trạm CNTY phụ trách địa bàn hoặc Phòng Quản lý chăn nuôi để được đặt lại mật khẩu tạm. Đăng nhập bằng Gmail thì khôi phục mật khẩu qua Google.' +
                '</div>' +
                '<div id="popForgotStaffFields">' +
                  '<div class="mb-2">' +
                    '<label for="popForgotUser" class="form-label small fw-bold mb-1">Tài khoản chuyên viên cần khôi phục (*)</label>' +
                    '<input type="text" id="popForgotUser" class="form-control form-control-sm" placeholder="VD: kv1 hoặc SĐT đăng ký" />' +
                  '</div>' +
                  '<div class="row g-2 mb-2">' +
                    '<div class="col-md-6">' +
                      '<label for="popForgotFullName" class="form-label small fw-bold mb-1">Họ tên chuyên viên xác minh (*)</label>' +
                      '<input type="text" id="popForgotFullName" class="form-control form-control-sm" placeholder="Nhập đúng họ tên đã ĐK" />' +
                    '</div>' +
                    '<div class="col-md-6">' +
                      '<label for="popForgotStation" class="form-label small fw-bold mb-1">Đơn vị / Trạm KV (*)</label>' +
                      '<select id="popForgotStation" class="form-select form-select-sm">' +
                        '<option value="">-- Chọn đơn vị --</option>' +
                        '<option value="QLCN">Phòng QLCN</option>' +
                        '<option value="KV1">KV1</option><option value="KV2">KV2</option><option value="KV3">KV3</option>' +
                        '<option value="KV4">KV4</option><option value="KV5">KV5</option><option value="KV6">KV6</option>' +
                        '<option value="KV7">KV7</option><option value="KV8">KV8</option><option value="KV9">KV9</option>' +
                      '</select>' +
                    '</div>' +
                  '</div>' +
                  '<div class="row g-2 mb-2">' +
                    '<div class="col-md-6">' +
                      '<label for="popForgotNewPass" class="form-label small fw-bold mb-1">Mật khẩu mới (*)</label>' +
                      '<input type="password" id="popForgotNewPass" class="form-control form-control-sm" minlength="4" placeholder="Tối thiểu 4 ký tự" />' +
                    '</div>' +
                    '<div class="col-md-6">' +
                      '<label for="popForgotConfirmPass" class="form-label small fw-bold mb-1">Nhập lại mật khẩu mới (*)</label>' +
                      '<input type="password" id="popForgotConfirmPass" class="form-control form-control-sm" minlength="4" />' +
                    '</div>' +
                  '</div>' +
                  '<div id="popForgotAlert" class="alert alert-danger py-2 px-3 small mt-2 mb-2 d-none"></div>' +
                  '<button type="submit" id="btnPopForgotSubmit" class="btn btn-warning text-dark btn-sm w-100 fw-bold">Khôi phục mật khẩu</button>' +
                '</div>' +
              '</form>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>';

    document.body.insertAdjacentHTML("beforeend", modalHtml);
  }

  function ensureChangePasswordModalDom_() {
    if (document.getElementById("sharedChangePasswordModal")) return;

    const modalHtml =
      '<div class="modal fade" id="sharedChangePasswordModal" tabindex="-1" aria-labelledby="sharedChangePwdTitle" aria-hidden="true" style="z-index: 1065;">' +
        '<div class="modal-dialog modal-dialog-centered">' +
          '<div class="modal-content">' +
            '<div class="modal-header bg-primary text-white py-2">' +
              '<h6 class="modal-title fw-bold mb-0" id="sharedChangePwdTitle">🔑 Đổi mật khẩu tài khoản</h6>' +
              '<button type="button" class="btn-close btn-close-white" onclick="closeSharedChangePasswordModal()" aria-label="Đóng"></button>' +
            '</div>' +
            '<form id="sharedChangePwdForm" onsubmit="sharedSubmitChangePassword(event)">' +
              '<div class="modal-body">' +
                '<div class="mb-2">' +
                  '<label for="chgPwdUsername" class="form-label small fw-bold mb-1">Tài khoản đang đăng nhập</label>' +
                  '<input type="text" id="chgPwdUsername" class="form-control form-control-sm bg-light" readonly />' +
                '</div>' +
                '<div class="mb-2">' +
                  '<label for="chgPwdOld" class="form-label small fw-bold mb-1">Mật khẩu hiện tại (*)</label>' +
                  '<input type="password" id="chgPwdOld" class="form-control form-control-sm" required />' +
                '</div>' +
                '<div class="mb-2">' +
                  '<label for="chgPwdNew" class="form-label small fw-bold mb-1">Mật khẩu mới (*)</label>' +
                  '<input type="password" id="chgPwdNew" class="form-control form-control-sm" minlength="4" placeholder="Tối thiểu 4 ký tự" required />' +
                '</div>' +
                '<div class="mb-2">' +
                  '<label for="chgPwdConfirm" class="form-label small fw-bold mb-1">Nhập lại mật khẩu mới (*)</label>' +
                  '<input type="password" id="chgPwdConfirm" class="form-control form-control-sm" minlength="4" required />' +
                '</div>' +
                '<div id="chgPwdAlert" class="alert alert-danger py-2 px-3 small mt-2 mb-0 d-none"></div>' +
              '</div>' +
              '<div class="modal-footer py-2">' +
                '<button type="button" class="btn btn-secondary btn-sm" onclick="closeSharedChangePasswordModal()">Hủy</button>' +
                '<button type="submit" id="btnChgPwdSubmit" class="btn btn-primary btn-sm fw-bold">Lưu mật khẩu mới</button>' +
              '</div>' +
            '</form>' +
          '</div>' +
        '</div>' +
      '</div>';

    document.body.insertAdjacentHTML("beforeend", modalHtml);
  }

  window.openSharedChangePasswordModal = function() {
    if (typeof openPasswordModal === "function" && document.getElementById("passwordModal")) {
      openPasswordModal();
      return;
    }
    ensureChangePasswordModalDom_();
    const user = getCurrentSessionUser_();
    if (!user || !user.username) return;

    const uInp = document.getElementById("chgPwdUsername");
    const alertEl = document.getElementById("chgPwdAlert");
    if (alertEl) { alertEl.textContent = ""; alertEl.classList.add("d-none"); }
    document.getElementById("sharedChangePwdForm")?.reset();
    if (uInp) uInp.value = user.username;

    const modalEl = document.getElementById("sharedChangePasswordModal");
    if (!modalEl) return;
    if (window.bootstrap && window.bootstrap.Modal) {
      changePwdModalBS_ = window.bootstrap.Modal.getOrCreateInstance(modalEl);
      changePwdModalBS_.show();
    } else {
      modalEl.classList.add("show");
      modalEl.style.display = "block";
      modalEl.removeAttribute("aria-hidden");
    }
  };

  window.closeSharedChangePasswordModal = function() {
    const modalEl = document.getElementById("sharedChangePasswordModal");
    if (!modalEl) return;
    if (changePwdModalBS_) {
      changePwdModalBS_.hide();
    } else if (window.bootstrap && window.bootstrap.Modal) {
      const inst = window.bootstrap.Modal.getInstance(modalEl);
      if (inst) inst.hide();
    } else {
      modalEl.classList.remove("show");
      modalEl.style.display = "none";
      modalEl.setAttribute("aria-hidden", "true");
    }
  };

  window.sharedSubmitChangePassword = async function(event) {
    if (event) event.preventDefault();
    const alertEl = document.getElementById("chgPwdAlert");
    const btn = document.getElementById("btnChgPwdSubmit");
    const showMsg = function(msg, isOk) {
      if (!alertEl) return;
      alertEl.textContent = msg;
      alertEl.className = "alert py-2 px-3 small mt-2 mb-0 " + (isOk ? "alert-success" : "alert-danger");
      alertEl.classList.remove("d-none");
    };

    const user = getCurrentSessionUser_();
    if (!user || !user.username) {
      showMsg("Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại.", false);
      return;
    }

    const oldPass = String(document.getElementById("chgPwdOld")?.value || "").trim();
    const newPass = String(document.getElementById("chgPwdNew")?.value || "").trim();
    const confirmPass = String(document.getElementById("chgPwdConfirm")?.value || "").trim();

    if (!oldPass || !newPass || newPass.length < 4) {
      showMsg("Mật khẩu mới phải có ít nhất 4 ký tự!", false);
      return;
    }
    if (newPass !== confirmPass) {
      showMsg("Mật khẩu nhập lại không khớp!", false);
      return;
    }

    if (btn) { btn.disabled = true; btn.textContent = "Đang cập nhật..."; }
    try {
      const res = await callAuthCodeGs_("changeUserPassword", [{
        actorUsername: user.username,
        actorPassword: oldPass,
        targetUsername: user.username,
        newPassword: newPass
      }]);

      if (!res || !res.success) {
        showMsg(res && res.message ? res.message : "Đổi mật khẩu không thành công.", false);
        return;
      }

      showMsg(res.message || "Đã đổi mật khẩu thành công!", true);
      setTimeout(function() {
        window.closeSharedChangePasswordModal();
      }, 1100);
    } catch (err) {
      showMsg("Lỗi đổi mật khẩu: " + (err.message || err), false);
    } finally {
      if (btn) { btn.disabled = false; btn.textContent = "Lưu mật khẩu mới"; }
    }
  };

  window.refreshSharedGmailLabels_ = function() {
    let email = "";
    try { email = String(localStorage.getItem("CCCNTY_SAVED_DEVICE_GMAIL") || "").trim().toLowerCase(); } catch (e) {}
    if (!email && typeof DETECTED_BROWSER_GMAIL !== "undefined") email = String(DETECTED_BROWSER_GMAIL || "").trim().toLowerCase();
    document.querySelectorAll(".shared-gmail-login-label").forEach(function(el) {
      el.textContent = email ? ("Đăng nhập bằng " + email) : "Đăng nhập bằng Gmail";
    });
    return email;
  };

  window.sharedGmailLogin_ = function() {
    const email = window.refreshSharedGmailLabels_();
    window.__GMAIL_LOGIN_USER_CLICKED = true;
    if (email && typeof showGmailConfirm_ === "function") {
      showGmailConfirm_(email, typeof DETECTED_BROWSER_NAME !== "undefined" ? DETECTED_BROWSER_NAME : "");
      return;
    }
    if (typeof handleSingleGmailLogin === "function") { handleSingleGmailLogin(); return; }
    window.location.href = "dieutra.html?gmailLogin=1";
  };


  window.sharedRegMethodChange_ = function() {
    const isFacility = activeAuthAccountType_ === "FACILITY";
    const checked = document.querySelector('input[name="popRegMethod"]:checked');
    const method = isFacility ? (checked ? checked.value : "GMAIL") : "ISSUED";
    const isGmail = method === "GMAIL";
    const box = document.getElementById("popRegMethodBox");
    const note = document.getElementById("popRegMethodNote");
    const passRow = document.getElementById("popRegPassRow");
    const lblEmail = document.getElementById("lblPopRegEmail");
    const inpEmail = document.getElementById("popRegEmail");
    const inpPass = document.getElementById("popRegPass");
    const inpPass2 = document.getElementById("popRegPassConfirm");
    if (box) box.classList.toggle("d-none", !isFacility);
    if (passRow) passRow.classList.toggle("d-none", isGmail);
    if (lblEmail) lblEmail.textContent = isGmail ? "Gmail (*)" : "Gmail (nếu có)";
    if (inpEmail) inpEmail.required = isGmail;
    if (inpPass) inpPass.required = !isGmail;
    if (inpPass2) inpPass2.required = !isGmail;
    if (note) note.innerHTML = isGmail
      ? "Không cần tạo mật khẩu. Sau khi gửi đăng ký, tài khoản ở trạng thái <b>chờ trạm/Phòng duyệt gắn cơ sở</b>; duyệt xong đăng nhập bằng Gmail này."
      : "Quên mật khẩu vui lòng liên hệ trạm/Phòng để được đặt lại mật khẩu tạm. Gmail không bắt buộc.";
    return method;
  };

  window.switchSharedAuthTab = function(mode) {
    activeAuthTabMode_ = (mode === "register" || mode === "forgot") ? mode : "login";
    const isReg = activeAuthTabMode_ === "register";
    const isForgot = activeAuthTabMode_ === "forgot";
    const isLogin = activeAuthTabMode_ === "login";

    const btnLogin = document.getElementById("tabAuthLogin");
    const btnReg = document.getElementById("tabAuthRegister");
    const btnForgot = document.getElementById("tabAuthForgot");

    const formLogin = document.getElementById("sharedPopupLoginForm");
    const formReg = document.getElementById("sharedPopupRegisterForm");
    const formForgot = document.getElementById("sharedPopupForgotForm");

    const facFields = document.getElementById("popRegFacFields");
    const staffFields = document.getElementById("popRegStaffFields");
    const forgotFacHint = document.getElementById("popForgotFacHint");
    const forgotStaffFields = document.getElementById("popForgotStaffFields");

    const titleEl = document.getElementById("sharedAuthActionTitle");
    const lblUser = document.getElementById("lblPopupLoginUser");
    const inpUser = document.getElementById("popLoginUser");

    if (btnLogin) btnLogin.className = isLogin ? "btn btn-primary fw-bold" : "btn btn-outline-primary fw-bold";
    if (btnReg) btnReg.className = isReg ? "btn btn-primary fw-bold" : "btn btn-outline-primary fw-bold";
    if (btnForgot) btnForgot.className = isForgot ? "btn btn-primary fw-bold" : "btn btn-outline-primary fw-bold";

    if (formLogin) formLogin.classList.toggle("d-none", !isLogin);
    if (formReg) formReg.classList.toggle("d-none", !isReg);
    if (formForgot) formForgot.classList.toggle("d-none", !isForgot);

    const isFacility = activeAuthAccountType_ === "FACILITY";
    if (facFields) facFields.classList.toggle("d-none", !isFacility);
    if (staffFields) staffFields.classList.toggle("d-none", isFacility);
    if (forgotFacHint) forgotFacHint.classList.toggle("d-none", !isFacility);
    if (forgotStaffFields) forgotStaffFields.classList.toggle("d-none", isFacility);
    const gmailBox = document.getElementById("popGmailLoginBox");
    if (gmailBox) gmailBox.classList.toggle("d-none", !isFacility);

    if (titleEl) {
      const prefix = isForgot ? "❓ Quên mật khẩu — " : (isReg ? "📝 Đăng ký — " : "🔑 Đăng nhập — ");
      titleEl.textContent = prefix + (isFacility ? "Cơ sở chăn nuôi" : "Chuyên viên Trạm / Phòng");
    }
    if (lblUser) lblUser.textContent = isFacility ? "Số điện thoại hoặc tên đăng nhập (*)" : "Tài khoản SĐT / Mã NV (*)";
    if (inpUser) inpUser.placeholder = isFacility ? "VD: 0909123456" : "VD: kv1 hoặc admin";

    if (isReg) window.sharedRegMethodChange_();
    if (isFacility && isReg) ensureDiaBanOptionsLoaded_();
  };

  window.openSharedAuthPopup = function(accountType, initialMode) {
    ensureAuthActionModalDom_();
    activeAuthAccountType_ = (accountType === "STAFF") ? "STAFF" : "FACILITY";

    ["popAuthAlert", "popRegAlert", "popForgotAlert"].forEach(function(id) {
      const el = document.getElementById(id);
      if (el) { el.textContent = ""; el.classList.add("d-none"); }
    });

    window.switchSharedAuthTab(initialMode || "login");
    if (window.refreshSharedGmailLabels_) window.refreshSharedGmailLabels_();

    const modalEl = document.getElementById("sharedAuthActionModal");
    if (!modalEl) return;

    // Popup đăng nhập/đăng ký chồng lên trang chào mừng như phiên bản cũ:
    // không ẩn chào mừng, hai thẻ vẫn dàn ngang phía sau.
    const welcomeBox = document.getElementById("sharedGuestWelcomeBox");
    if (welcomeBox) { welcomeBox.style.display = "flex"; welcomeBox.style.visibility = "visible"; welcomeBox.removeAttribute("aria-hidden"); }
    if (window.bootstrap && window.bootstrap.Modal) {
      authActionModalBS_ = window.bootstrap.Modal.getOrCreateInstance(modalEl);
      authActionModalBS_.show();
    } else {
      modalEl.classList.add("show");
      modalEl.style.display = "block";
      modalEl.removeAttribute("aria-hidden");
    }
  };

  window.closeSharedAuthPopup = function() {
    const modalEl = document.getElementById("sharedAuthActionModal");
    if (!modalEl) return;

    if (authActionModalBS_) {
      authActionModalBS_.hide();
    } else if (window.bootstrap && window.bootstrap.Modal) {
      const inst = window.bootstrap.Modal.getInstance(modalEl);
      if (inst) inst.hide();
    } else {
      modalEl.classList.remove("show");
      modalEl.style.display = "none";
      modalEl.setAttribute("aria-hidden", "true");
    }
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
    const hasValidUser = Boolean(user && user.username);
    const isFac = hasValidUser && isFacilityAccount_(user);
    const mode = isFac ? "facility" : (hasValidUser ? "staff" : "guest");

    document.documentElement.setAttribute("data-portal-mode", mode);
    if (document.body) {
      document.body.setAttribute("data-portal-mode", mode);
    }
    // Rời trang chào mừng (đã đăng nhập) thì gỡ hiệu ứng theo mùa ngay.
    if (mode !== "guest") pmStopSeasonEffect_();

    const curPage = getCurrentPageName_();
    if (curPage === "tongdan.html" && mode !== "staff") {
      window.location.replace(isFac ? "./dieutra.html" : "./index.html");
      return;
    }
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
      if (headerSub) headerSub.textContent = "Cổng Tự Kê Khai Thông Tin Chăn Nuôi Dành Cho Cơ Sở";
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
      if (username.indexOf("@") !== -1) {
        res = await callAuthCodeGs_("loginFacilityUser", [username, password]);
      } else {
        res = await callAuthCodeGs_("loginUser", [username, password]);
        if (!res || !res.success || !res.user) {
          const facRes = await callAuthCodeGs_("loginFacilityUser", [username, password]);
          if (facRes && facRes.success && facRes.user) res = facRes;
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

  window.sharedSubmitAuthPopupLogin = async function(event) {
    if (event) event.preventDefault();
    const alertEl = document.getElementById("popAuthAlert");
    const btn = document.getElementById("btnPopLoginSubmit");
    const uVal = String(document.getElementById("popLoginUser")?.value || "").trim();
    const pVal = String(document.getElementById("popLoginPass")?.value || "").trim();

    if (alertEl) { alertEl.textContent = ""; alertEl.classList.add("d-none"); }
    if (!uVal || !pVal) {
      if (alertEl) { alertEl.textContent = "Vui lòng nhập đầy đủ tài khoản và mật khẩu."; alertEl.classList.remove("d-none"); }
      return;
    }

    if (btn) { btn.disabled = true; btn.textContent = "Đang đăng nhập..."; }
    try {
      const fnName = (activeAuthAccountType_ === "FACILITY") ? "loginFacilityUser" : "loginUser";
      const res = await callAuthCodeGs_(fnName, [uVal, pVal]);
      if (!res || !res.success || !res.user) {
        if (alertEl) {
          alertEl.textContent = (res && res.message) ? res.message : "Sai tài khoản hoặc mật khẩu!";
          alertEl.classList.remove("d-none");
        }
        return;
      }
      document.getElementById("sharedPopupLoginForm")?.reset();
      window.closeSharedAuthPopup();
      persistAndNotifyLogin_(res.user, document.getElementById("sbQuickPass"));
    } catch (err) {
      if (alertEl) {
        alertEl.textContent = "Lỗi đăng nhập: " + (err.message || err);
        alertEl.classList.remove("d-none");
      }
    } finally {
      if (btn) { btn.disabled = false; btn.textContent = "Đăng nhập"; }
    }
  };

  window.sharedSubmitAuthPopupRegister = async function(event) {
    if (event) event.preventDefault();
    const alertEl = document.getElementById("popRegAlert");
    const btn = document.getElementById("btnPopRegSubmit");
    const showErr = function(msg) {
      if (!alertEl) return;
      alertEl.textContent = msg;
      alertEl.classList.remove("d-none");
    };
    if (alertEl) { alertEl.textContent = ""; alertEl.classList.add("d-none"); }

    const regMethod = (activeAuthAccountType_ === "FACILITY") ? window.sharedRegMethodChange_() : "ISSUED";
    const isGmailReg = regMethod === "GMAIL";
    const pass = isGmailReg ? "" : String(document.getElementById("popRegPass")?.value || "").trim();
    const pass2 = String(document.getElementById("popRegPassConfirm")?.value || "").trim();
    if (!isGmailReg) {
      if (!pass || pass.length < 4) { showErr("Mật khẩu phải có ít nhất 4 ký tự!"); return; }
      if (pass !== pass2) { showErr("Mật khẩu nhập lại không khớp!"); return; }
    }

    let fnName = "registerFacilityUser";
    let payload = {};

    if (activeAuthAccountType_ === "FACILITY") {
      const ownerName = String(document.getElementById("popRegOwnerName")?.value || "").trim();
      const facilityName = String(document.getElementById("popRegFacilityName")?.value || "").trim();
      const loaiHinh = String(document.getElementById("popRegLoaiHinh")?.value || "Hộ/Cá nhân").trim();
      const phone = String(document.getElementById("popRegPhone")?.value || "").trim();
      const email = String(document.getElementById("popRegEmail")?.value || "").trim();
      const xaPhuong = String(document.getElementById("popRegXaPhuong")?.value || "").trim();
      const apDiaChi = String(document.getElementById("popRegApDiaChi")?.value || "").trim();

      if (!ownerName || !phone || !xaPhuong) {
        showErr("Vui lòng nhập đầy đủ Họ tên, Số điện thoại và Xã/Phường/Đặc khu!");
        return;
      }
      if (isGmailReg && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        showErr("Đăng nhập bằng Gmail: vui lòng nhập đúng địa chỉ Gmail!");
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
        loginMethod: regMethod,
        password: pass
      };
    } else {
      const stationCode = String(document.getElementById("popRegStation")?.value || "").trim();
      const role = String(document.getElementById("popRegRole")?.value || "").trim();
      const fullName = String(document.getElementById("popRegFullName")?.value || "").trim();
      const username = String(document.getElementById("popRegUser")?.value || "").trim();
      if (!stationCode || !fullName || !username) {
        showErr("Vui lòng điền đầy đủ Đơn vị, Họ tên và Tài khoản!");
        return;
      }
      fnName = "registerUser";
      payload = {
        username: username,
        password: pass,
        fullName: fullName,
        stationCode: stationCode,
        role: role,
        signature: ""
      };
    }

    if (btn) { btn.disabled = true; btn.textContent = "Đang gửi..."; }
    try {
      const res = await callAuthCodeGs_(fnName, [payload]);
      if (!res || !res.success) {
        showErr(res && res.message ? res.message : "Đăng ký không thành công.");
        return;
      }
      document.getElementById("sharedPopupRegisterForm")?.reset();
      window.sharedRegMethodChange_();
      window.closeSharedAuthPopup();
      if (res.user && res.user.username) {
        persistAndNotifyLogin_(res.user, document.getElementById("sbQuickPass"));
      }
    } catch (err) {
      showErr("Lỗi đăng ký: " + (err.message || err));
    } finally {
      if (btn) { btn.disabled = false; btn.textContent = "Gửi đăng ký"; }
    }
  };

  window.sharedSubmitForgotPassword = async function(event) {
    if (event) event.preventDefault();
    const alertEl = document.getElementById("popForgotAlert");
    const btn = document.getElementById("btnPopForgotSubmit");
    const showMsg = function(msg, isOk) {
      if (!alertEl) return;
      alertEl.textContent = msg;
      alertEl.className = "alert py-2 px-3 small mt-2 mb-2 " + (isOk ? "alert-success" : "alert-danger");
      alertEl.classList.remove("d-none");
    };

    const username = String(document.getElementById("popForgotUser")?.value || "").trim();
    const fullName = String(document.getElementById("popForgotFullName")?.value || "").trim();
    const stationCode = String(document.getElementById("popForgotStation")?.value || "").trim();
    const newPassword = String(document.getElementById("popForgotNewPass")?.value || "").trim();
    const confirmPassword = String(document.getElementById("popForgotConfirmPass")?.value || "").trim();

    if (!username || !fullName || !stationCode || !newPassword) {
      showMsg("Vui lòng nhập đầy đủ Tài khoản, Họ tên chuyên viên, Đơn vị và Mật khẩu mới!", false);
      return;
    }
    if (newPassword.length < 4) {
      showMsg("Mật khẩu mới phải có ít nhất 4 ký tự!", false);
      return;
    }
    if (newPassword !== confirmPassword) {
      showMsg("Mật khẩu nhập lại không khớp!", false);
      return;
    }

    if (btn) { btn.disabled = true; btn.textContent = "Đang khôi phục..."; }
    try {
      const res = await callAuthCodeGs_("resetForgotPassword", [{
        username: username,
        fullName: fullName,
        stationCode: stationCode,
        newPassword: newPassword
      }]);

      if (!res || !res.success) {
        showMsg(res && res.message ? res.message : "Khôi phục mật khẩu không thành công.", false);
        return;
      }

      showMsg(res.message || "Khôi phục mật khẩu thành công!", true);
      document.getElementById("sharedPopupForgotForm")?.reset();
      setTimeout(function() {
        const loginU = document.getElementById("popLoginUser");
        if (loginU) loginU.value = username;
        window.switchSharedAuthTab("login");
      }, 1200);
    } catch (err) {
      showMsg("Lỗi khôi phục mật khẩu: " + (err.message || err), false);
    } finally {
      if (btn) { btn.disabled = false; btn.textContent = "Khôi phục mật khẩu"; }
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
    initPwaInstall_();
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
            pmInstallLinksHtml_(true) +
            '<span>Phiên bản: v' + PM_SOFTWARE_VERSION + ' (cập nhật ' + PM_SOFTWARE_UPDATED + ') &nbsp;·&nbsp; <span id="pmVersionCheckStatus">Đang kiểm tra bản mới nhất trên GitHub...</span></span>' +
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
    checkLatestSoftwareVersion_();
  }

  // Tự động kiểm tra bản mới nhất trên GitHub (commit mới nhất của nhánh main)
  function checkLatestSoftwareVersion_() {
    const statusEl = document.getElementById("pmVersionCheckStatus");
    // Chỉ kiểm tra 1 lần trong mỗi phiên mở trình duyệt, tránh gọi GitHub
    // ở mọi lần chuyển trang và tránh banner lặp lại liên tục.
    try {
      const cachedStatus = sessionStorage.getItem("PMQL_VERSION_CHECK_STATUS");
      if (cachedStatus) {
        if (statusEl) statusEl.textContent = cachedStatus;
        return;
      }
    } catch (e) {}
    fetch("https://api.github.com/repos/QuanLyChanNuoi/PMQuanLy/commits/main", {
      headers: { "Accept": "application/vnd.github+json" }
    })
      .then(function(res) { if (!res.ok) throw new Error("HTTP " + res.status); return res.json(); })
      .then(function(data) {
        const sha = String(data.sha || "");
        const shortSha = sha.slice(0, 7);
        const commitDate = data.commit && data.commit.committer ? new Date(data.commit.committer.date) : null;
        const dateText = commitDate
          ? commitDate.toLocaleString("vi-VN", { hour: "2-digit", minute: "2-digit", day: "2-digit", month: "2-digit", year: "numeric" })
          : "";
        const seenSha = localStorage.getItem("PMQL_SEEN_COMMIT_SHA") || "";

        const statusText = "Bản mới nhất trên GitHub: " + shortSha + (dateText ? " (" + dateText + ")" : "");
        if (statusEl) statusEl.textContent = statusText;
        try { sessionStorage.setItem("PMQL_VERSION_CHECK_STATUS", statusText); } catch (e) {}

        if (!seenSha) {
          localStorage.setItem("PMQL_SEEN_COMMIT_SHA", sha);
          return;
        }
        if (seenSha !== sha) {
          showNewVersionBanner_(shortSha, dateText, sha);
        }
      })
      .catch(function() {
        if (statusEl) statusEl.textContent = "";
      });
  }

  function showNewVersionBanner_(shortSha, dateText, sha) {
    if (document.getElementById("pmNewVersionBanner")) return;
    const banner = document.createElement("div");
    banner.id = "pmNewVersionBanner";
    banner.className = "alert alert-warning shadow d-flex align-items-center gap-2 flex-wrap";
    banner.style.cssText = "position:fixed;right:16px;bottom:16px;z-index:9999;max-width:min(92vw,430px);margin:0;";
    banner.innerHTML =
      '<div class="fw-bold">🔔 Có bản phần mềm mới' + (dateText ? " (" + dateText + ")" : "") + '</div>' +
      '<div class="small w-100">Máy bạn đang chạy bản cũ. Nhấn cập nhật để tải bản mới nhất.</div>' +
      '<button type="button" class="btn btn-sm btn-primary fw-bold" id="pmBtnUpdateNow">Cập nhật ngay</button>' +
      '<button type="button" class="btn btn-sm btn-outline-secondary" id="pmBtnUpdateLater">Để sau</button>';
    document.body.appendChild(banner);

    document.getElementById("pmBtnUpdateNow").addEventListener("click", function() {
      localStorage.setItem("PMQL_SEEN_COMMIT_SHA", sha);
      const url = new URL(window.location.href);
      url.searchParams.set("v", Date.now().toString());
      window.location.replace(url.toString());
    });
    document.getElementById("pmBtnUpdateLater").addEventListener("click", function() {
      // Nhớ là đã xem bản này, nếu không banner sẽ hiện lại ở mọi lần mở trang
      // dù GitHub không có chỉnh sửa mới nào.
      localStorage.setItem("PMQL_SEEN_COMMIT_SHA", sha);
      banner.remove();
    });
  }


  function isAdminSessionUser_(user) {
    if (!user || isFacilityAccount_(user)) return false;
    var code = String(user.stationCode || "").toUpperCase();
    var role = String(user.role || user.chucDanh || user.title || "").toLowerCase();
    var name = String(user.fullName || "").toLowerCase();
    return code === "ALL" || role.indexOf("admin") !== -1 || role.indexOf("quản trị") !== -1 || name.indexOf("quản trị viên") !== -1;
  }
  function adminPanelHidden_() {
    try { return localStorage.getItem("PMQL_ADMIN_PANEL_HIDDEN") === "1"; } catch (e) { return false; }
  }
  function ensureSharedAdminPanel_() {
    if (document.getElementById("globalAdminMenu") || document.getElementById("adminDashboardPanel") || document.getElementById("sharedAdminPanel")) return;
    var main = document.querySelector("main") || document.querySelector(".portal-main-content") || document.querySelector(".main-container");
    if (!main) return;
    var panel = document.createElement("div");
    panel.id = "sharedAdminPanel";
    panel.className = "card border-primary shadow-sm mb-3";
    panel.innerHTML = '<div class="card-body py-2 px-3 d-flex justify-content-between align-items-center flex-wrap gap-2 bg-primary-subtle rounded-3">' +
      '<div class="fw-bold text-primary">⚙️ BẢNG ĐIỀU KHIỂN QUẢN TRỊ &amp; THỐNG KÊ</div>' +
      '<div class="d-flex flex-wrap gap-2">' +
      '<a class="btn btn-sm btn-primary fw-bold shadow-sm" href="./dieutra.html">🏢 Quản lý tài khoản cơ sở</a>' +
      '<a class="btn btn-sm btn-warning text-dark fw-bold shadow-sm" href="./dieutra.html">👥 Tài khoản &amp; Phân quyền</a>' +
      '<a class="btn btn-sm btn-success fw-bold shadow-sm" href="./tongdan.html">📊 Tổng đàn &amp; quét tự động</a>' +
      '</div></div>';
    main.insertBefore(panel, main.firstChild);
  }
  function applyAdminPanelVisibility_() {
    var user = getCurrentSessionUser_();
    var isAdmin = isAdminSessionUser_(user);
    var btn = document.getElementById("btnToggleAdminPanel");
    if (btn) {
      btn.classList.toggle("d-none", !isAdmin);
      btn.textContent = adminPanelHidden_() ? "Hiện bảng quản trị" : "Ẩn bảng quản trị";
    }
    if (!isAdmin) return;
    ensureSharedAdminPanel_();
    var hidden = adminPanelHidden_();
    ["globalAdminMenu", "adminDashboardPanel", "sharedAdminPanel"].forEach(function(id) {
      var el = document.getElementById(id);
      if (el) el.classList.toggle("d-none", hidden);
    });
  }
  window.toggleAdminPanelVisibility_ = function() {
    try { localStorage.setItem("PMQL_ADMIN_PANEL_HIDDEN", adminPanelHidden_() ? "0" : "1"); } catch (e) {}
    applyAdminPanelVisibility_();
  };

  function syncSharedAuthUI_() {
    try {
      const user = getCurrentSessionUser_();
      applyFacilityIsolationMode_(user);

      const badgeArea = document.getElementById("userBadgeArea");
      const badgeText = document.getElementById("badgeStation");
      const authBox = document.getElementById("sidebarAuthActionsBox");
      const loggedBox = document.getElementById("sidebarUserStatusBox");
      const btnHeaderLogin = document.getElementById("btnHeaderLogin");
      const sideBadge = document.getElementById("sidebarBadgeStation");

      if (user && (user.username || user.fullName || user.stationCode || user.facilityName)) {
        const isFac = isFacilityAccount_(user);
        const label = isFac
          ? ("CS: " + (user.facilityName || user.fullName || user.username) + (user.xaPhuong ? " (" + user.xaPhuong + ")" : ""))
          : ((user.stationCode || "") + " - " + (user.fullName || user.username));

        if (badgeArea) badgeArea.classList.remove("d-none");
        if (btnHeaderLogin) btnHeaderLogin.classList.add("d-none");
        if (badgeText) badgeText.innerText = "🏢 " + label;
        const badgeEmail = document.getElementById("badgeUserEmail");
        if (badgeEmail) {
          const em = user.email || (String(user.username || "").indexOf("@") !== -1 ? user.username : "");
          badgeEmail.innerText = em ? ("✉️ " + em) : "";
          badgeEmail.classList.toggle("d-none", !em);
        }

        if (authBox) authBox.classList.add("d-none");
        if (loggedBox) loggedBox.classList.remove("d-none");
        if (sideBadge) sideBadge.innerText = "🏢 " + label;
      } else {
        if (badgeArea) badgeArea.classList.add("d-none");
        if (btnHeaderLogin) btnHeaderLogin.classList.remove("d-none");
        if (authBox) authBox.classList.remove("d-none");
        if (loggedBox) loggedBox.classList.add("d-none");
      }
      applyAdminPanelVisibility_();
    } catch (e) {}
  }


  /* PWA: cai tren dien thoai Android/iPhone tu webapp, khong qua cua hang */
  function initPwaInstall_() {
    try {
      if ("serviceWorker" in navigator && location.protocol.indexOf("http") === 0) {
        navigator.serviceWorker.register("./sw.js").catch(function () {});
      }
      var standalone = window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
      if (standalone) return;
      try { if (localStorage.getItem("pmPwaInstallDismissed") === "1") return; } catch (e) {}
      var isIos = /iphone|ipad|ipod/i.test(navigator.userAgent);
      var deferred = null;
      function showBar(html, withInstall) {
        if (document.getElementById("pmPwaInstallBar")) return;
        var bar = document.createElement("div");
        bar.id = "pmPwaInstallBar";
        bar.style.cssText = "position:fixed;left:12px;right:12px;bottom:12px;z-index:9998;max-width:520px;margin:0 auto;background:#ffffff;border:1px solid #cfe3f5;border-radius:12px;box-shadow:0 8px 28px rgba(0,0,0,.18);padding:10px 12px;display:flex;align-items:center;gap:10px;font-size:13.5px;color:#123;";
        bar.innerHTML = '<img src="./assets/icon-pwa.svg" alt="" style="width:38px;height:38px;border-radius:9px;flex:0 0 auto;">' +
          '<div style="flex:1;line-height:1.35;">' + html + '</div>' +
          (withInstall ? '<button type="button" id="pmPwaInstallBtn" style="background:#0b5fa5;color:#fff;border:0;border-radius:8px;padding:8px 12px;font-weight:700;white-space:nowrap;">Cài đặt</button>' : '') +
          '<button type="button" id="pmPwaInstallClose" aria-label="Đóng" style="background:transparent;border:0;font-size:18px;line-height:1;color:#567;padding:4px;">×</button>';
        document.body.appendChild(bar);
        document.getElementById("pmPwaInstallClose").onclick = function () {
          try { localStorage.setItem("pmPwaInstallDismissed", "1"); } catch (e) {}
          bar.remove();
        };
        var btn = document.getElementById("pmPwaInstallBtn");
        if (btn) btn.onclick = function () {
          if (!deferred) return;
          deferred.prompt();
          deferred.userChoice.then(function () { deferred = null; bar.remove(); });
        };
      }
      window.addEventListener("beforeinstallprompt", function (e) {
        e.preventDefault();
        deferred = e;
        window.__pmDeferredInstall = e;
        showBar("<b>Cài Quản lý Chăn nuôi</b> lên màn hình chính để mở như ứng dụng.", true);
      });
      if (isIos) {
        setTimeout(function () {
          showBar("<b>Thêm vào Màn hình chính:</b> bấm nút <b>Chia sẻ</b> rồi chọn <b>Thêm vào Màn hình chính</b>.", false);
        }, 1200);
      }
    } catch (e) {}
  }

  window.syncSharedAuthUI = syncSharedAuthUI_;

  function bootstrapSharedLayout() {
    const curPage = getCurrentPageName_();
    renderSharedHeader_(curPage);
    renderSharedSidebar_(curPage);
    renderGuestWelcomeBanner_(curPage);
    renderSharedFooter_(curPage);
    ensureAuthActionModalDom_();
    ensureChangePasswordModalDom_();
    syncSharedAuthUI_();
    // Cot trai luon theo trang thai dang nhap, ke ca dang nhap tu tab Dieu tra.
    setInterval(syncSharedAuthUI_, 1000);
    window.addEventListener("storage", syncSharedAuthUI_);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bootstrapSharedLayout);
  } else {
    bootstrapSharedLayout();
  }
})();
