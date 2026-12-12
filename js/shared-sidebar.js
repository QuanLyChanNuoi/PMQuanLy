(function syncSharedSidebarFromIndex() {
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

  function renderSidebarIntoContainer_(container) {
    if (!container) return;
    const curPage = getCurrentPageName_();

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
      return '<a href="' + item.href + '" class="portal-nav-item' + activeCls + '">' +
        '<span class="portal-nav-icon">' + item.icon + '</span>' +
        '<div class="portal-nav-text">' + item.title +
        '<span class="portal-nav-sub">' + item.sub + '</span></div></a>';
    }).join("");

    const loginAction = (typeof openStaffAuthFromSidebar === "function")
      ? 'onclick="openStaffAuthFromSidebar(\'login\')"'
      : 'href="./dieutra.html?auth=login"';
    const regAction = (typeof openStaffAuthFromSidebar === "function")
      ? 'onclick="openStaffAuthFromSidebar(\'register\')"'
      : 'href="./dieutra.html?auth=register"';
    const loginTag = (typeof openStaffAuthFromSidebar === "function") ? "button type=\"button\"" : "a";
    const loginClose = (typeof openStaffAuthFromSidebar === "function") ? "</button>" : "</a>";

    container.innerHTML =
      '<div class="portal-sidebar-card">' +
        '<div class="portal-sidebar-title">🗂️ DANH MỤC CÔNG CỤ</div>' +
        '<nav class="portal-nav-list">' + navHtml + '</nav>' +
        '<div id="sidebarAuthActionsBox" class="mt-3 p-2 rounded-3 bg-primary-subtle border border-primary">' +
          '<div class="small fw-bold text-primary mb-2">🔐 Tài khoản Trạm / Phòng:</div>' +
          '<div class="d-grid gap-2">' +
            '<' + loginTag + ' id="btnSideOpenLogin" class="btn btn-sm btn-primary fw-bold" ' + loginAction + '>🔑 Đăng nhập' + loginClose +
            '<' + loginTag + ' id="btnSideOpenRegister" class="btn btn-sm btn-outline-primary bg-white fw-bold" ' + regAction + '>📝 Đăng ký mới' + loginClose +
          '</div>' +
        '</div>' +
        '<div id="sidebarUserStatusBox" class="d-none mt-3 p-2 rounded-3 bg-success-subtle border border-success">' +
          '<div class="small fw-bold text-success mb-2" id="sidebarBadgeStation">🏢 Đã đăng nhập</div>' +
          '<div class="d-flex gap-1">' +
            (typeof openPasswordModal === "function"
              ? '<button type="button" class="btn btn-sm btn-outline-primary flex-fill py-0 fw-bold" onclick="openPasswordModal()">🔑 Đổi MK</button>'
              : "") +
            '<button type="button" class="btn btn-sm btn-outline-danger flex-fill py-0 fw-bold" onclick="' +
              (typeof logout === "function" ? "logout()" : (typeof logoutPortal === "function" ? "logoutPortal()" : "location.reload()")) +
            '">Thoát</button>' +
          '</div>' +
        '</div>' +
        '<div class="portal-sidebar-note mt-2">🔗 Dùng chung tài khoản 9 Trạm KV &amp; Phòng QLCN.</div>' +
      '</div>';
  }

  function applySharedAuthState_() {
    try {
      const sKey = (typeof PM_HUB_CONFIG !== "undefined" && PM_HUB_CONFIG.sessionKey)
        ? PM_HUB_CONFIG.sessionKey
        : "QLCN_GLOBAL_SESSION_V1";
      const raw = localStorage.getItem(sKey);
      const user = raw ? JSON.parse(raw) : null;
      const authBox = document.getElementById("sidebarAuthActionsBox");
      const loggedBox = document.getElementById("sidebarUserStatusBox");
      const badgeEl = document.getElementById("sidebarBadgeStation");

      if (user && user.username) {
        if (authBox) authBox.classList.add("d-none");
        if (loggedBox) loggedBox.classList.remove("d-none");
        if (badgeEl) badgeEl.innerText = "🏢 " + (user.stationCode || "") + " - " + (user.fullName || user.username);
      } else {
        if (authBox) authBox.classList.remove("d-none");
        if (loggedBox) loggedBox.classList.add("d-none");
      }
    } catch (e) {}
  }

  function runSharedSidebarSync() {
    const page = getCurrentPageName_();
    if (page === "index.html") {
      applySharedAuthState_();
      return;
    }
    const targetAside = document.querySelector(".portal-page-shell > aside.portal-left-sidebar");
    if (targetAside) {
      renderSidebarIntoContainer_(targetAside);
      applySharedAuthState_();
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", runSharedSidebarSync);
  } else {
    runSharedSidebarSync();
  }
})();
