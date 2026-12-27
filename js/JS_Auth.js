// ================= CÁC BIẾN TOÀN CỤC (GLOBAL) =================
let CURRENT_USER = null;
let SCHEMAS = {};
let DIA_BAN_LIST = [];
let ACTIVE_SHEET = "Heo";
let CURRENT_STEP = 1;
let FORM_STATE = {};
let SIG_PROVIDER = "";
let SIG_COLLECTOR = "";
let ACTIVE_SIG_TARGET = "provider";
let OFFICER_CONFIRM_ROW = null;
let IS_SURVEY_SAVED = false;
let SELECTED_GC_SPECIES = ["ga_mau"];
let SELECTED_TB_SPECIES = ["bo_thit"];

// ================= BỘ NHỚ ĐỆM (CACHE) =================
const CACHE_KEY = "CCCNTY_SURVEY_CACHE_V1";
const CACHE_TTL_MS = 5 * 60 * 1000; // 5 phút
let CACHE_EXPIRY_TIMER = null;

function getGlobalSessionKey_() {
  return (typeof PM_HUB_CONFIG !== "undefined" && PM_HUB_CONFIG.sessionKey)
    ? PM_HUB_CONFIG.sessionKey
    : "QLCN_GLOBAL_SESSION_V1";
}

function syncGlobalSessionStorage_(user) {
  try {
    const gKey = getGlobalSessionKey_();
    if (user) {
      localStorage.setItem(gKey, JSON.stringify(user));
    } else {
      localStorage.removeItem(gKey);
    }
  } catch (e) {}
}

function saveSessionCache() {
  try {
    if (!CURRENT_USER) return;
    const surveyScreenEl = document.getElementById("surveyScreen");
    const isSurveyOpen = surveyScreenEl ? !surveyScreenEl.classList.contains("d-none") : false;
    const cachePayload = {
      timestamp: Date.now(),
      user: CURRENT_USER,
      isSurveyOpen: isSurveyOpen,
      activeSheet: ACTIVE_SHEET,
      selectedGcSpecies: SELECTED_GC_SPECIES,
      selectedTbSpecies: SELECTED_TB_SPECIES,
      currentStep: CURRENT_STEP,
      formState: FORM_STATE,
      sigProvider: SIG_PROVIDER,
      sigCollector: SIG_COLLECTOR,
      selStation: document.getElementById("selStation") ? document.getElementById("selStation").value : "",
      selYear: document.getElementById("selYear") ? document.getElementById("selYear").value : "",
      selQuarter: document.getElementById("selQuarter") ? document.getElementById("selQuarter").value : "",
      selPoint: document.getElementById("selPoint") ? document.getElementById("selPoint").value : ""
    };

    try {
      localStorage.setItem(CACHE_KEY, JSON.stringify(cachePayload));
    } catch (quotaEx) {
      if (quotaEx.name === "QuotaExceededError" || quotaEx.name === "NS_ERROR_DOM_QUOTA_REACHED") {
        cachePayload.sigProvider = "";
        cachePayload.sigCollector = "";
        try { localStorage.setItem(CACHE_KEY, JSON.stringify(cachePayload)); } catch (e2) {}
      }
    }
    syncGlobalSessionStorage_(CURRENT_USER);
    showDraftSavedIndicator();
    resetCacheExpiryTimer();
  } catch (e) {}
}

function showDraftSavedIndicator() {
  const b = document.getElementById("draftStatusBadge");
  if (!b) return;
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, "0");
  const mm = String(now.getMinutes()).padStart(2, "0");
  const ss = String(now.getSeconds()).padStart(2, "0");
  b.innerText = `💾 Đã lưu tạm lúc ${hh}:${mm}:${ss} (tự hủy sau 5p)`;
  b.classList.remove("d-none");
}

function resetCacheExpiryTimer() {
  if (CACHE_EXPIRY_TIMER) clearTimeout(CACHE_EXPIRY_TIMER);
  CACHE_EXPIRY_TIMER = setTimeout(() => {
    localStorage.removeItem(CACHE_KEY);
    const b = document.getElementById("draftStatusBadge");
    if (b) {
      b.innerText = "⌛ Phiên lưu tạm đã hết hạn";
      b.className = "badge bg-secondary-subtle text-secondary border";
    }
  }, CACHE_TTL_MS);
}

function clearDraftCacheOnly() {
  try {
    if (!CURRENT_USER) {
      localStorage.removeItem(CACHE_KEY);
      return;
    }
    const cachePayload = {
      timestamp: Date.now(),
      user: CURRENT_USER,
      isSurveyOpen: false,
      activeSheet: ACTIVE_SHEET,
      selectedGcSpecies: SELECTED_GC_SPECIES,
      selectedTbSpecies: SELECTED_TB_SPECIES,
      currentStep: 1,
      formState: {},
      sigProvider: "",
      sigCollector: CURRENT_USER.savedSignature || ""
    };
    localStorage.setItem(CACHE_KEY, JSON.stringify(cachePayload));
  } catch (e) {}
}

function clearAllSessionCache() {
  try {
    localStorage.removeItem(CACHE_KEY);
    localStorage.removeItem(getGlobalSessionKey_());
    if (CACHE_EXPIRY_TIMER) clearTimeout(CACHE_EXPIRY_TIMER);
  } catch (e) {}
}

function tryRestoreSessionFromCache() {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (raw) {
      const cached = JSON.parse(raw);
      if (cached && cached.timestamp && (Date.now() - cached.timestamp) <= CACHE_TTL_MS && cached.user) {
        onAuthSuccess(cached.user, true);
        if (cached.selStation && document.getElementById("selStation")) document.getElementById("selStation").value = cached.selStation;
        if (cached.selYear && document.getElementById("selYear")) document.getElementById("selYear").value = cached.selYear;
        if (cached.selQuarter && document.getElementById("selQuarter")) document.getElementById("selQuarter").value = cached.selQuarter;
        if (cached.selPoint && document.getElementById("selPoint")) document.getElementById("selPoint").value = cached.selPoint;

        if (cached.isSurveyOpen && cached.activeSheet && SCHEMAS[cached.activeSheet]) {
          ACTIVE_SHEET = cached.activeSheet;
          if (Array.isArray(cached.selectedGcSpecies)) SELECTED_GC_SPECIES = cached.selectedGcSpecies;
          if (Array.isArray(cached.selectedTbSpecies)) SELECTED_TB_SPECIES = cached.selectedTbSpecies;
          FORM_STATE = cached.formState || {};
          SIG_PROVIDER = cached.sigProvider || "";
          SIG_COLLECTOR = cached.sigCollector || (cached.user.savedSignature || "");

          if (document.getElementById("currentFormBadge")) {
            document.getElementById("currentFormBadge").innerText =
              ACTIVE_SHEET === "Heo" ? "Mẫu: 01-Heo (Chăn nuôi Heo)" :
              ACTIVE_SHEET === "Gia cầm" ? "Mẫu: 02-GiaCầm (Chăn nuôi Gia cầm)" :
              "Mẫu: 03-TrauBo (Trâu, Bò, Dê, Cừu & Khác)";
          }

          if (document.getElementById("saveSuccessAlert")) document.getElementById("saveSuccessAlert").classList.add("d-none");
          updateTopMetaBadge();
          renderSurveyForm(ACTIVE_SHEET);

          const elMuc5 = document.querySelector(`[data-col="Tình trạng Mục 5"]`);
          if (elMuc5 && elMuc5.value === "Không thay đổi") {
            document.querySelectorAll(".muc5-detail-card").forEach(c => c.classList.add("d-none"));
          }
          if (ACTIVE_SHEET === "Heo") {
            const chk = document.getElementById("toggleHeoGiongBox");
            if (chk) {
              chk.checked = (FORM_STATE["Sản xuất giống"] === "Có");
              toggleHeoBreedSection(chk.checked);
            }
            updateHeoBreedSummary();
          }
          if (FORM_STATE["Người cung cấp thông tin"] && document.getElementById("lblProviderName")) {
            document.getElementById("lblProviderName").innerText = FORM_STATE["Người cung cấp thông tin"];
          }

          if (typeof configureSignatureBoxesByRole === "function") configureSignatureBoxesByRole();
          refreshSignaturePreviews();
          if (document.getElementById("homeScreen")) document.getElementById("homeScreen").classList.add("d-none");
          if (document.getElementById("surveyScreen")) document.getElementById("surveyScreen").classList.remove("d-none");
          if (document.getElementById("bottomNav")) document.getElementById("bottomNav").classList.remove("d-none");
          document.body.classList.add("survey-mode-active");
          goToStep(cached.currentStep || 1);
          showDraftSavedIndicator();
        }
        resetCacheExpiryTimer();
        return true;
      } else {
        localStorage.removeItem(CACHE_KEY);
      }
    }

    // Nếu chưa có cache riêng của survey, kiểm tra phiên đăng nhập chung từ Cổng Trang chủ / Tổng đàn
    const globalRaw = localStorage.getItem(getGlobalSessionKey_());
    if (globalRaw) {
      const globalUser = JSON.parse(globalRaw);
      if (globalUser && globalUser.username) {
        onAuthSuccess(globalUser, true);
        return true;
      }
    }
  } catch (e) {}
  return false;
}

// ================= KHỞI TẠO HỆ THỐNG =================
let globalLoadingTimer = null;

function showLoading(msg, timeoutMs) {
  const txtEl = document.getElementById("loadingText");
  const ovEl = document.getElementById("loadingOverlay");
  if (txtEl) txtEl.innerText = msg || "Đang xử lý...";
  if (ovEl) ovEl.style.display = "flex";
  if (globalLoadingTimer) clearTimeout(globalLoadingTimer);
  const maxWait = timeoutMs || 90000;
  globalLoadingTimer = setTimeout(() => {
    hideLoading();
    alert("⚠️ Thời gian kết nối máy chủ quá lâu. Vui lòng kiểm tra lại mạng hoặc thử lại sau!");
  }, maxWait);
}

function hideLoading() {
  const ovEl = document.getElementById("loadingOverlay");
  if (ovEl) ovEl.style.display = "none";
  if (globalLoadingTimer) clearTimeout(globalLoadingTimer);
}

window.addEventListener("DOMContentLoaded", () => {
  const days = ["Chủ Nhật", "Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy"];
  const now = new Date();
  const dStr = `${days[now.getDay()]}, ngày ${String(now.getDate()).padStart(2, "0")}/${String(now.getMonth() + 1).padStart(2, "0")}/${now.getFullYear()}`;
  const elDate = document.getElementById("govCurrentDate");
  if (elDate) elDate.innerText = dStr + " | Chi cục Chăn nuôi và Thú y TP.HCM";

  if (typeof initSignaturePad === "function") initSignaturePad();
  initGoogleAutoSync();

  showLoading("Đang tải Trang chủ & dữ liệu hệ thống...", 25000);
  const safetyTimer = setTimeout(() => { hideLoading(); }, 15000);

  if (typeof google !== "undefined" && google.script && google.script.run) {
    google.script.run
      .withSuccessHandler(bundle => {
        clearTimeout(safetyTimer);
        hideLoading();
        if (bundle && bundle.schemas && Object.keys(bundle.schemas).length > 0) {
          SCHEMAS = bundle.schemas || {};
          DIA_BAN_LIST = bundle.diaBanList || [];
          populateWardDropdown();
          if (bundle.dashStats && bundle.dashStats.success) {
            renderDashboardData(bundle.dashStats);
          } else {
            loadDashboardStats();
          }
          tryRestoreSessionFromCache();
        } else {
          fallbackLegacyInit();
        }
      })
      .withFailureHandler(() => {
        clearTimeout(safetyTimer);
        fallbackLegacyInit();
      })
      .getInitialHomeBundle("2026", "ALL");
  } else {
    clearTimeout(safetyTimer);
    hideLoading();
  }
});

function fallbackLegacyInit() {
  google.script.run
    .withSuccessHandler(schemas => {
      hideLoading();
      SCHEMAS = schemas || {};
      tryRestoreSessionFromCache();
    })
    .withFailureHandler(err => {
      hideLoading();
      alert("Lỗi tải cấu trúc biểu mẫu: " + err.message);
    })
    .getSheetSchemas();
  google.script.run
    .withSuccessHandler(list => {
      DIA_BAN_LIST = list || [];
      populateWardDropdown();
    })
    .getDiaBanList();
  loadDashboardStats();
}

// ================= XỬ LÝ AUTH TRẠM & CƠ SỞ =================
function switchAuthPortal(portal) {
  const cardFac = document.getElementById("cardNavFacility");
  const cardStaff = document.getElementById("cardNavStaff");
  const areaFac = document.getElementById("portalFacilityArea");
  const areaStaff = document.getElementById("portalStaffArea");

  if (portal === "facility" && areaFac && !areaFac.classList.contains("d-none")) portal = "none";
  else if (portal === "staff" && areaStaff && !areaStaff.classList.contains("d-none")) portal = "none";

  if (cardFac) cardFac.className = "border rounded-3 p-3 h-100 shadow-sm bg-white";
  if (cardStaff) cardStaff.className = "border rounded-3 p-3 h-100 shadow-sm bg-white";
  if (areaFac) areaFac.classList.add("d-none");
  if (areaStaff) areaStaff.classList.add("d-none");

  if (portal === "facility") {
    if (cardFac) cardFac.className = "border border-success rounded-3 p-3 h-100 shadow bg-success-subtle";
    if (areaFac) areaFac.classList.remove("d-none");
  } else if (portal === "staff") {
    if (cardStaff) cardStaff.className = "border border-primary rounded-3 p-3 h-100 shadow bg-primary-subtle";
    if (areaStaff) areaStaff.classList.remove("d-none");
  }
}

function switchAuthTab(tab) {
  const btns = document.querySelectorAll("#authTabs .nav-link");
  if (btns.length >= 2) {
    if (tab === "login") {
      btns[0].classList.add("active"); btns[1].classList.remove("active");
    } else {
      btns[1].classList.add("active"); btns[0].classList.remove("active");
    }
  }
  if (tab === "login") {
    document.getElementById("loginBox")?.classList.remove("d-none");
    document.getElementById("registerBox")?.classList.add("d-none");
  } else {
    document.getElementById("registerBox")?.classList.remove("d-none");
    document.getElementById("loginBox")?.classList.add("d-none");
  }
}

function switchFacilityAuthTab(tab) {
  const btns = document.querySelectorAll("#facAuthTabs .nav-link");
  if (btns.length >= 2) {
    if (tab === "login") {
      btns[0].classList.add("active"); btns[1].classList.remove("active");
    } else {
      btns[1].classList.add("active"); btns[0].classList.remove("active");
    }
  }
  if (tab === "login") {
    document.getElementById("facLoginBox")?.classList.remove("d-none");
    document.getElementById("facRegisterBox")?.classList.add("d-none");
  } else {
    document.getElementById("facRegisterBox")?.classList.remove("d-none");
    document.getElementById("facLoginBox")?.classList.add("d-none");
  }
}

function handleLogin() {
  const u = document.getElementById("loginUser").value;
  const p = document.getElementById("loginPass").value;
  showLoading("Đang kiểm tra tài khoản...");
  google.script.run
    .withSuccessHandler(res => {
      hideLoading();
      if (!res.success) { alert(res.message); return; }
      onAuthSuccess(res.user);
      if (String(p).trim() === "123456") {
        setTimeout(() => {
          if (confirm("🔒 Bạn đang sử dụng mật khẩu mặc định (123456). Để bảo mật dữ liệu, bạn có muốn đổi mật khẩu mới ngay không?")) {
            openPasswordModal();
            document.getElementById("txtCurrentPwd").value = "123456";
          }
        }, 300);
      }
    })
    .withFailureHandler(e => { hideLoading(); alert(e.message); })
    .loginUser(u, p);
}

function handleRegister() {
  const payload = {
    username: document.getElementById("regUser").value,
    password: document.getElementById("regPass").value,
    fullName: document.getElementById("regName").value,
    stationCode: document.getElementById("regStation").value
  };
  showLoading("Đang đăng ký tài khoản chuyên viên...");
  google.script.run
    .withSuccessHandler(res => {
      hideLoading();
      if (!res.success) { alert(res.message); return; }
      alert(res.message);
      onAuthSuccess(res.user);
    })
    .withFailureHandler(e => { hideLoading(); alert(e.message); })
    .registerUser(payload);
}

function handleFacilityLogin() {
  const id = document.getElementById("facLoginId").value.trim();
  const pass = document.getElementById("facLoginPass").value.trim();
  if (!id || !pass) {
    alert("Vui lòng nhập Số điện thoại/Gmail và mật khẩu!");
    return;
  }
  showLoading("Đang đăng nhập tài khoản cơ sở chăn nuôi...");
  google.script.run
    .withSuccessHandler(res => {
      hideLoading();
      if (!res.success) { alert(res.message); return; }
      onAuthSuccess(res.user);
    })
    .withFailureHandler(err => { hideLoading(); alert(err.message); })
    .loginFacilityUser(id, pass);
}

function handleFacilityRegister() {
  const payload = {
    ownerName: document.getElementById("facRegOwner").value.trim(),
    facilityName: document.getElementById("facRegFacilityName").value.trim(),
    phone: document.getElementById("facRegPhone").value.trim(),
    email: document.getElementById("facRegEmail").value.trim(),
    xaPhuong: document.getElementById("facRegWard").value.trim(),
    apDiaChi: document.getElementById("facRegHamlet").value.trim(),
    loaiHinh: document.getElementById("facRegType").value,
    password: document.getElementById("facRegPass").value.trim()
  };
  if (!payload.ownerName || !payload.phone || !payload.xaPhuong || !payload.apDiaChi || !payload.password) {
    alert("Vui lòng điền đầy đủ Họ tên, Số điện thoại, Chọn Xã/Phường, Ấp/Địa chỉ và Mật khẩu!");
    return;
  }
  showLoading("Đang đăng ký tài khoản cơ sở & phân tuyến về Trạm CNTY...");
  google.script.run
    .withSuccessHandler(res => {
      hideLoading();
      if (!res.success) { alert(res.message); return; }
      alert(res.message);
      try { if (res.user && res.user.email) localStorage.setItem(SAVED_GMAIL_KEY, res.user.email); } catch (e) {}
      onAuthSuccess(res.user);
    })
    .withFailureHandler(err => { hideLoading(); alert(err.message); })
    .registerFacilityUser(payload);
}

function onAuthSuccess(user, isRestoring) {
  CURRENT_USER = user;
  OFFICER_CONFIRM_ROW = null;
  syncGlobalSessionStorage_(user);

  document.getElementById("authScreen")?.classList.add("d-none");
  document.getElementById("homeScreen")?.classList.remove("d-none");
  document.getElementById("userBadgeArea")?.classList.remove("d-none");

  const isFac = (user.accountType === "FACILITY");
  const badgeEmail = document.getElementById("badgeUserEmail");
  if (badgeEmail) {
    const em = user.email || (String(user.username || "").indexOf("@") !== -1 ? user.username : "");
    badgeEmail.innerText = em ? ("✉️ " + em) : "";
    badgeEmail.classList.toggle("d-none", !em);
  }
  const badgeSt = document.getElementById("badgeStation");
  if (badgeSt) {
    badgeSt.innerText = isFac
      ? ("🏡 Cơ sở: " + (user.facilityName || user.fullName) + " (" + user.stationCode + ")")
      : ("🏢 " + user.stationCode + " - " + user.fullName);
  }

  const selSt = document.getElementById("selStation");
  if (selSt) {
    const stUpper = String(user.stationCode || "").toUpperCase();
    if (stUpper && stUpper !== "ALL" && stUpper !== "QLCN") {
      selSt.value = stUpper;
    }
    selSt.disabled = isFac;
  }

  const pendingCard = document.getElementById("officerPendingCard");
  const scanUploadCard = document.getElementById("scanUploadCard");
  const scanStationBox = document.getElementById("scanStationBox");
  const adminReportCard = document.getElementById("adminReportCard");
  const adminMenu = document.getElementById("globalAdminMenu");
  const toolsPanel = document.getElementById("adminChiCucToolsPanel");

  if (isFac) {
    pendingCard?.classList.add("d-none");
    scanUploadCard?.classList.add("d-none");
    adminReportCard?.classList.add("d-none");
    adminMenu?.classList.add("d-none");
    toolsPanel?.classList.add("d-none");

    SIG_PROVIDER = user.savedSignature || "";
    SIG_COLLECTOR = "";
  } else {
    pendingCard?.classList.remove("d-none");
    scanUploadCard?.classList.remove("d-none");

    adminMenu?.classList.remove("d-none");
    if (isCurrentUserAdmin()) {
      if (scanStationBox) scanStationBox.style.display = "block";
      if (adminReportCard) {
        adminReportCard.classList.remove("d-none");
        if (typeof updateExportColumns === "function") updateExportColumns();
      }
    } else {
      if (scanStationBox) scanStationBox.style.display = "none";
      adminReportCard?.classList.add("d-none");
      toolsPanel?.classList.add("d-none");
    }

    if (typeof syncAdminChiCucToolsCard_ === "function") syncAdminChiCucToolsCard_();
    if (typeof loadPendingFacilityList === "function") loadPendingFacilityList();
  }

  if (typeof loadRecentList === "function") loadRecentList(1);
  if (!isRestoring) saveSessionCache();
  if (typeof window.syncSharedAuthUI === "function") window.syncSharedAuthUI();
}

function backToPortalChoice() {
  // Quay lai chon hinh thuc ke khai, khong dang xuat: giu nguyen phien dang nhap.
  document.getElementById("homeScreen")?.classList.add("d-none");
  document.getElementById("surveyScreen")?.classList.add("d-none");
  document.getElementById("bottomNav")?.classList.add("d-none");
  document.body.classList.remove("survey-mode-active");
  document.getElementById("dashBackToSurveyBar")?.classList.add("d-none");
  document.getElementById("dualPortalCardsRow")?.classList.remove("d-none");
  document.getElementById("portalDashboardArea")?.classList.add("d-none");
  document.getElementById("authScreen")?.classList.remove("d-none");
  if (typeof switchAuthPortal === "function") switchAuthPortal("none");
  const bar = document.getElementById("portalChoiceStatusBar");
  if (bar) {
    const who = CURRENT_USER ? (CURRENT_USER.facilityName || CURRENT_USER.fullName || CURRENT_USER.username || "") : "";
    bar.className = "alert alert-success py-2 px-3 mb-3 small fw-bold";
    bar.textContent = "✅ Đang đăng nhập" + (who ? ": " + who : "");
  }
  if (typeof window.syncSharedAuthUI === "function") window.syncSharedAuthUI();
  document.getElementById("dualPortalCardsRow")?.scrollIntoView({ behavior: "smooth", block: "start" });
}

function logout() {
  clearAllSessionCache();
  CURRENT_USER = null;
  document.getElementById("homeScreen")?.classList.add("d-none");
  document.getElementById("surveyScreen")?.classList.add("d-none");
  document.getElementById("bottomNav")?.classList.add("d-none");
  document.body.classList.remove("survey-mode-active");
  document.getElementById("userBadgeArea")?.classList.add("d-none");
  document.getElementById("authScreen")?.classList.remove("d-none");
  document.getElementById("globalAdminMenu")?.classList.add("d-none");
  document.getElementById("adminChiCucToolsPanel")?.classList.add("d-none");
  document.getElementById("dualPortalCardsRow")?.classList.remove("d-none");
  document.getElementById("dashBackToSurveyBar")?.classList.add("d-none");
  document.getElementById("portalDashboardArea")?.classList.remove("d-none");
  if (typeof switchAuthPortal === "function") switchAuthPortal("none");
  const bar = document.getElementById("portalChoiceStatusBar");
  if (bar) {
    bar.className = "alert alert-secondary py-2 px-3 mb-3 small fw-bold";
    bar.textContent = "Đã đăng xuất. Vui lòng đăng nhập để kê khai.";
  }

  if (typeof window.syncSharedAuthUI === "function") window.syncSharedAuthUI();
  loadDashboardStats();
}

// ================= DANH MỤC XÃ PHƯỜNG =================
function populateWardDropdown() {
  const sel = document.getElementById("facRegWard");
  if (!sel || !DIA_BAN_LIST || DIA_BAN_LIST.length === 0) return;

  const getPriority = (name) => {
    const s = String(name || "").trim();
    if (s.indexOf("Xã") === 0) return 1;
    if (s.indexOf("Phường") === 0) return 2;
    if (s.indexOf("Đặc khu") === 0) return 3;
    return 4;
  };

  const getShortName = (name) => {
    return String(name || "").replace(/^(Xã|Phường|Đặc khu)\s+/i, "").trim();
  };

  const sortedList = [...DIA_BAN_LIST].sort((a, b) => {
    const pA = getPriority(a.xaPhuong);
    const pB = getPriority(b.xaPhuong);
    if (pA !== pB) return pA - pB;
    return getShortName(a.xaPhuong).localeCompare(getShortName(b.xaPhuong), "vi");
  });

  let html = '<option value="">-- Chọn Xã / Phường / Đặc khu --</option>';
  const groupLabels = { 1: "CÁC XÃ (A - Z)", 2: "CÁC PHƯỜNG (A - Z)", 3: "ĐẶC KHU", 4: "ĐƠN VỊ KHÁC" };

  let currentGroup = 0;
  sortedList.forEach(item => {
    const p = getPriority(item.xaPhuong);
    if (p !== currentGroup) {
      if (currentGroup !== 0) html += "</optgroup>";
      html += `<optgroup label="${groupLabels[p]}">`;
      currentGroup = p;
    }
    html += `<option value="${item.xaPhuong}">${item.xaPhuong} (${item.maTram})</option>`;
  });
  if (currentGroup !== 0) html += "</optgroup>";

  sel.innerHTML = html;
}

function onFacilityWardChange() {
  const sel = document.getElementById("facRegWard");
  const preview = document.getElementById("facAutoStationPreview");
  if (!sel || !preview) return;
  const val = sel.value;
  if (!val) { preview.innerText = ""; return; }
  const found = DIA_BAN_LIST.find(d => d.xaPhuong === val);
  if (found) {
    preview.innerText = `📍 Hệ thống tự động phân về: ${found.tenTram} (${found.maTram})`;
  }
}

// ================= MODAL MẬT KHẨU & QUÊN MK =================
function isCurrentUserAdmin() {
  if (!CURRENT_USER) return false;
  const u = String(CURRENT_USER.username || "").trim().toLowerCase();
  const role = String(CURRENT_USER.role || "").trim().toLowerCase();
  const st = String(CURRENT_USER.stationCode || "").trim().toUpperCase();
  return u === "admin" || role.indexOf("quản trị") !== -1 || st === "ALL";
}

function openPasswordModal() {
  if (!CURRENT_USER) return;
  document.getElementById("txtCurrentPwd").value = "";
  document.getElementById("txtNewPwd").value = "";
  document.getElementById("txtConfirmNewPwd").value = "";

  const adminBox = document.getElementById("adminTargetUserBox");
  const targetSel = document.getElementById("pwdTargetSelect");
  const lblActor = document.getElementById("lblCurrentActorPwd");

  if (isCurrentUserAdmin()) {
    adminBox?.classList.remove("d-none");
    if (lblActor) lblActor.innerText = "Mật khẩu xác nhận của Admin (" + CURRENT_USER.username + ") (*)";
    if (targetSel) {
      targetSel.innerHTML = `<option value="${CURRENT_USER.username}">${CURRENT_USER.username} - ${CURRENT_USER.fullName} (Chính tôi)</option>`;
      google.script.run
        .withSuccessHandler(list => {
          if (list && list.length > 0) {
            targetSel.innerHTML = list.map(item => `
              <option value="${item.username}" ${item.username.toLowerCase() === CURRENT_USER.username.toLowerCase() ? "selected" : ""}>
                [${item.stationCode}] ${item.username} – ${item.fullName} (${item.role})
              </option>
            `).join("");
          }
        })
        .getAccountListForAdmin(CURRENT_USER.username);
    }
  } else {
    adminBox?.classList.add("d-none");
    if (lblActor) lblActor.innerText = "Mật khẩu hiện tại của tài khoản (" + CURRENT_USER.username + ") (*)";
  }
  const modal = document.getElementById("pwdModal");
  if (modal) modal.style.display = "flex";
}

function closePasswordModal() {
  const modal = document.getElementById("pwdModal");
  if (modal) modal.style.display = "none";
}

function submitChangePassword() {
  if (!CURRENT_USER) return;
  const curPwd = document.getElementById("txtCurrentPwd").value.trim();
  const newPwd = document.getElementById("txtNewPwd").value.trim();
  const confirmPwd = document.getElementById("txtConfirmNewPwd").value.trim();

  if (!curPwd || !newPwd || !confirmPwd) { alert("Vui lòng nhập đầy đủ mật khẩu hiện tại và mật khẩu mới!"); return; }
  if (newPwd.length < 4) { alert("Mật khẩu mới phải có ít nhất 4 ký tự!"); return; }
  if (newPwd !== confirmPwd) { alert("Mật khẩu mới và phần nhập lại không khớp nhau!"); return; }

  let targetUser = CURRENT_USER.username;
  if (isCurrentUserAdmin()) {
    const selVal = document.getElementById("pwdTargetSelect")?.value;
    if (selVal) targetUser = selVal;
  }

  showLoading("Đang cập nhật mật khẩu mới...");
  google.script.run
    .withSuccessHandler(res => {
      hideLoading();
      alert(res.message);
      if (res.success) closePasswordModal();
    })
    .withFailureHandler(err => { hideLoading(); alert("Lỗi hệ thống: " + err.message); })
    .changeUserPassword({ actorUsername: CURRENT_USER.username, actorPassword: curPwd, targetUsername: targetUser, newPassword: newPwd });
}

function openForgotModal() {
  const curLoginUser = document.getElementById("loginUser")?.value.trim() || "";
  if (document.getElementById("fgUsername")) document.getElementById("fgUsername").value = curLoginUser;
  if (document.getElementById("fgFullName")) document.getElementById("fgFullName").value = "";
  if (document.getElementById("fgAdminPwd")) document.getElementById("fgAdminPwd").value = "";
  if (document.getElementById("fgNewPwd")) document.getElementById("fgNewPwd").value = "";
  if (document.getElementById("fgConfirmPwd")) document.getElementById("fgConfirmPwd").value = "";
  if (/^kv[1-9]$/i.test(curLoginUser)) {
    const st = curLoginUser.toUpperCase();
    if (document.getElementById("fgStation")) document.getElementById("fgStation").value = st;
    if (document.getElementById("fgFullName")) document.getElementById("fgFullName").value = "Chuyên viên điều tra " + st;
  }
  const modal = document.getElementById("forgotPwdModal");
  if (modal) modal.style.display = "flex";
}

function closeForgotModal() {
  const modal = document.getElementById("forgotPwdModal");
  if (modal) modal.style.display = "none";
}

function submitForgotPassword() {
  const u = document.getElementById("fgUsername").value.trim(),
        st = document.getElementById("fgStation").value.trim(),
        fn = document.getElementById("fgFullName").value.trim(),
        ap = document.getElementById("fgAdminPwd").value.trim(),
        np = document.getElementById("fgNewPwd").value.trim(),
        cp = document.getElementById("fgConfirmPwd").value.trim();
  if (!u || !np || !cp) { alert("Vui lòng nhập Tài khoản cần khôi phục và Mật khẩu mới!"); return; }
  if (np.length < 4) { alert("Mật khẩu mới phải có ít nhất 4 ký tự!"); return; }
  if (np !== cp) { alert("Mật khẩu mới và phần xác nhận không khớp nhau!"); return; }

  showLoading("Đang xác minh và đặt lại mật khẩu...");
  google.script.run
    .withSuccessHandler(res => {
      hideLoading();
      alert(res.message);
      if (res.success) {
        closeForgotModal();
        if (document.getElementById("loginUser")) document.getElementById("loginUser").value = u;
        if (document.getElementById("loginPass")) document.getElementById("loginPass").value = np;
      }
    })
    .withFailureHandler(err => { hideLoading(); alert("Lỗi hệ thống: " + err.message); })
    .resetForgotPassword({ username: u, stationCode: st, fullName: fn, adminPassword: ap, newPassword: np });
}

// ================= ĐỒNG BỘ GMAIL =================
const SAVED_GMAIL_KEY = "CCCNTY_SAVED_DEVICE_GMAIL";
const GOOGLE_OAUTH_CLIENT_ID = "497963581185-rq78luh2k0i7n5h9i4g8f61j0k9p4o3m.apps.googleusercontent.com";
let DETECTED_BROWSER_GMAIL = "";
let DETECTED_BROWSER_NAME = "";

function initGoogleAutoSync() {
  try {
    const savedMail = localStorage.getItem(SAVED_GMAIL_KEY);
    if (savedMail && savedMail.indexOf("@") !== -1) {
      setDetectedGmailUI(savedMail, "");
    }
  } catch (e) {}

  if (typeof google !== "undefined" && google.script && google.script.run) {
    google.script.run
      .withSuccessHandler(res => {
        if (res && res.email && res.email.indexOf("@") !== -1) {
          setDetectedGmailUI(res.email, "");
        }
      })
      .detectBrowserGoogleEmail();
  }

  if (GOOGLE_OAUTH_CLIENT_ID && window.google && google.accounts && google.accounts.id) {
    try {
      google.accounts.id.initialize({ client_id: GOOGLE_OAUTH_CLIENT_ID, callback: handleGoogleCredentialResponse, auto_select: false, cancel_on_tap_outside: true });
      const btnBox = document.getElementById("googleGsiButtonContainer");
      if (btnBox) google.accounts.id.renderButton(btnBox, { theme: "outline", size: "large", text: "continue_with", width: 320 });
    } catch (errGsi) { console.warn("GSI init error:", errGsi); }
  }
}

function decodeJwtPayload(token) {
  try {
    const base64Url = token.split(".")[1];
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    const jsonPayload = decodeURIComponent(atob(base64).split("").map(c => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2)).join(""));
    return JSON.parse(jsonPayload);
  } catch (e) { return null; }
}

function handleGoogleCredentialResponse(response) {
  const info = decodeJwtPayload(response.credential);
  if (info && info.email) {
    // Chỉ hiện email trên nút; không tự đăng nhập khi Google trả credential.
    // Đăng nhập chỉ chạy khi người dùng đã bấm nút Gmail.
    setDetectedGmailUI(info.email, info.name || "");
    if (window.__GMAIL_LOGIN_USER_CLICKED) {
      window.__GMAIL_LOGIN_USER_CLICKED = false;
      showGmailConfirm_(info.email, info.name || "");
    }
  }
}

function setDetectedGmailUI(email, displayName) {
  DETECTED_BROWSER_GMAIL = String(email || "").trim().toLowerCase();
  if (displayName) DETECTED_BROWSER_NAME = displayName;
  const box = document.getElementById("autoDetectedGmailBox");
  const lbl = document.getElementById("lblAutoDetectedGmail");
  const inputQuick = document.getElementById("txtQuickSyncGmail");
  if (box && lbl && DETECTED_BROWSER_GMAIL) {
    lbl.innerText = "Đăng nhập nhanh bằng: " + DETECTED_BROWSER_GMAIL;
    box.classList.remove("d-none");
  }
  if (inputQuick && !inputQuick.value) {
    inputQuick.value = DETECTED_BROWSER_GMAIL;
  }
  document.querySelectorAll(".shared-gmail-login-label").forEach(function(el) {
    el.textContent = DETECTED_BROWSER_GMAIL ? ("Đăng nhập bằng " + DETECTED_BROWSER_GMAIL) : "Đăng nhập bằng Gmail";
  });
}

function triggerAutoDetectedGmail() {
  // Bấm nút chỉ mở xác nhận, chưa đăng nhập ngay.
  showGmailConfirm_(DETECTED_BROWSER_GMAIL, DETECTED_BROWSER_NAME);
}

let PENDING_GMAIL_LOGIN_ = null;
function ensureGmailConfirmDom_() {
  if (document.getElementById("gmailConfirmOverlay")) return;
  const wrap = document.createElement("div");
  wrap.id = "gmailConfirmOverlay";
  wrap.setAttribute("role", "dialog");
  wrap.style.cssText = "position:fixed;inset:0;z-index:20000;background:rgba(0,0,0,.45);display:none;align-items:center;justify-content:center;padding:16px;";
  wrap.innerHTML =
    '<div style="background:#fff;border-radius:14px;max-width:430px;width:100%;padding:22px;box-shadow:0 12px 40px rgba(0,0,0,.25);text-align:center;">' +
      '<div style="font-size:17px;font-weight:700;margin-bottom:8px;">Đăng nhập bằng Gmail này?</div>' +
      '<div id="gmailConfirmEmail" style="font-size:16px;font-weight:700;color:#0d6efd;word-break:break-all;margin-bottom:6px;"></div>' +
      '<div id="gmailConfirmName" class="small text-muted mb-2"></div>' +
      '<div id="gmailConfirmChangeBox" class="d-none text-start mb-2">' +
        '<label class="form-label small fw-bold">Nhập Gmail muốn dùng</label>' +
        '<input type="email" id="gmailConfirmInput" class="form-control" autocomplete="email" placeholder="ten@gmail.com">' +
        '<div class="small text-muted mt-1">Chạm vào ô để trình duyệt gợi ý tài khoản Gmail đã lưu trên máy.</div>' +
      '</div>' +
      '<div class="d-flex gap-2 mt-3">' +
        '<button type="button" class="btn btn-outline-secondary fw-bold flex-fill" onclick="changeGmailAccount_()">Đổi tài khoản</button>' +
        '<button type="button" class="btn btn-primary fw-bold flex-fill" onclick="confirmGmailLogin_()">Tiếp tục</button>' +
      '</div>' +
      '<button type="button" class="btn btn-link btn-sm text-muted mt-2" onclick="closeGmailConfirm_()">Hủy</button>' +
    '</div>';
  document.body.appendChild(wrap);
}
function showGmailConfirm_(email, displayName) {
  ensureGmailConfirmDom_();
  const clean = String(email || "").trim().toLowerCase();
  PENDING_GMAIL_LOGIN_ = { email: clean, name: displayName || "" };
  const elEmail = document.getElementById("gmailConfirmEmail");
  const elName = document.getElementById("gmailConfirmName");
  const changeBox = document.getElementById("gmailConfirmChangeBox");
  const input = document.getElementById("gmailConfirmInput");
  if (elEmail) elEmail.innerText = clean || "Chưa chọn Gmail";
  if (elName) elName.innerText = displayName || "";
  if (changeBox) changeBox.classList.toggle("d-none", !!clean);
  if (input) input.value = clean;
  const ov = document.getElementById("gmailConfirmOverlay");
  if (ov) ov.style.display = "flex";
  if (!clean && input) setTimeout(function(){ input.focus(); }, 50);
}
function changeGmailAccount_() {
  // Xóa Gmail lưu sẵn để không lặng lẽ dùng lại, cho chọn/nhập tài khoản khác.
  try { localStorage.removeItem(SAVED_GMAIL_KEY); } catch (e) {}
  DETECTED_BROWSER_GMAIL = ""; DETECTED_BROWSER_NAME = "";
  const lbl = document.getElementById("lblAutoDetectedGmail");
  if (lbl) lbl.innerText = "Đăng nhập bằng Gmail";
  if (window.google && google.accounts && google.accounts.id && GOOGLE_OAUTH_CLIENT_ID) {
    closeGmailConfirm_();
    window.__GMAIL_LOGIN_USER_CLICKED = true;
    try { google.accounts.id.prompt(); return; } catch (e) {}
  }
  const changeBox = document.getElementById("gmailConfirmChangeBox");
  const input = document.getElementById("gmailConfirmInput");
  const elEmail = document.getElementById("gmailConfirmEmail");
  if (changeBox) changeBox.classList.remove("d-none");
  if (elEmail) elEmail.innerText = "Chọn Gmail khác";
  if (input) { input.value = ""; input.focus(); }
}
function closeGmailConfirm_() {
  const ov = document.getElementById("gmailConfirmOverlay");
  if (ov) ov.style.display = "none";
  PENDING_GMAIL_LOGIN_ = null;
}
function confirmGmailLogin_() {
  const input = document.getElementById("gmailConfirmInput");
  const typed = input ? String(input.value || "").trim().toLowerCase() : "";
  const email = typed || (PENDING_GMAIL_LOGIN_ && PENDING_GMAIL_LOGIN_.email) || "";
  if (!email || email.indexOf("@") === -1) { alert("Vui lòng nhập đúng địa chỉ Gmail!"); if (input) input.focus(); return; }
  const name = (PENDING_GMAIL_LOGIN_ && PENDING_GMAIL_LOGIN_.name) || "";
  closeGmailConfirm_();
  executeGmailSyncLogin(email, name);
}

function handleQuickGmailSync() {
  const emailInput = document.getElementById("txtQuickSyncGmail");
  const email = emailInput ? emailInput.value.trim().toLowerCase() : "";
  if (!email || email.indexOf("@") === -1) {
    alert("Vui lòng chạm vào ô Gmail để chọn tài khoản Gmail trên máy của bạn (ví dụ: tenban@gmail.com)!");
    if (emailInput) emailInput.focus();
    return;
  }
  showGmailConfirm_(email, DETECTED_BROWSER_NAME);
}

function executeGmailSyncLogin(email, displayName) {
  const cleanMail = String(email || "").trim().toLowerCase();
  try { localStorage.setItem(SAVED_GMAIL_KEY, cleanMail); } catch (e) {}

  showLoading("Đang đồng bộ tài khoản Gmail (" + cleanMail + ")...");
  google.script.run
    .withSuccessHandler(res => {
      hideLoading();
      if (!res || !res.success) { alert(res ? res.message : "Không thể đồng bộ Gmail!"); return; }
      if (res.isExisting && res.user) {
        if (!res.user.email) res.user.email = cleanMail;
        onAuthSuccess(res.user);
        return;
      }
      switchFacilityAuthTab("register");
      document.getElementById("facSyncNoticeBanner")?.classList.remove("d-none");
      const elEmail = document.getElementById("facRegEmail");
      if (elEmail) elEmail.value = cleanMail;
      const elOwner = document.getElementById("facRegOwner");
      if (elOwner && displayName && !elOwner.value) elOwner.value = displayName;
      document.getElementById("facRegPhone")?.focus();
    })
    .withFailureHandler(err => { hideLoading(); alert("Lỗi đồng bộ Gmail: " + err.message); })
    .syncLoginWithGoogleEmail({ email: cleanMail, displayName: displayName || "" });
}

// ================= DASHBOARD LOGIC =================
function loadDashboardStats() {
  const tbody = document.getElementById("dashboardTableBody");
  const yEl = document.getElementById("dashFilterYear");
  const qEl = document.getElementById("dashFilterQuarter");
  const filterYear = yEl ? yEl.value : "ALL";
  const filterQuarter = qEl ? qEl.value : "ALL";

  if (tbody) {
    tbody.innerHTML = `<tr><td colspan="8" class="text-center text-muted py-3">⏳ Đang tổng hợp số liệu thực hiện của 9 Trạm Khu vực...</td></tr>`;
  }

  google.script.run
    .withSuccessHandler(res => {
      renderDashboardData(res);
    })
    .withFailureHandler(err => {
      if (tbody) {
        tbody.innerHTML = `<tr><td colspan="8" class="text-center text-danger py-2">Lỗi tải Dashboard: ${err.message}</td></tr>`;
      }
    })
    .getStationDashboardStats(filterYear, filterQuarter);
}

function renderDashboardData(res) {
  const tbody = document.getElementById("dashboardTableBody");
  if (!res || !res.success) {
    if (tbody) tbody.innerHTML = `<tr><td colspan="8" class="text-center text-danger py-3">Lỗi tải dữ liệu.</td></tr>`;
    return;
  }
  const s = res.summary || {};
  if (document.getElementById("kpiTotalAll")) document.getElementById("kpiTotalAll").innerText = s.totalAll || 0;
  if (document.getElementById("kpiTotalHeo")) document.getElementById("kpiTotalHeo").innerText = s.totalHeo || 0;
  if (document.getElementById("kpiTotalGiaCam")) document.getElementById("kpiTotalGiaCam").innerText = s.totalGiaCam || 0;
  if (document.getElementById("kpiTotalTrauBo")) document.getElementById("kpiTotalTrauBo").innerText = s.totalTrauBo || 0;
  if (document.getElementById("kpiTotalConfirmed")) document.getElementById("kpiTotalConfirmed").innerText = s.totalConfirmed || 0;
  if (document.getElementById("kpiTotalPending")) document.getElementById("kpiTotalPending").innerText = s.totalPending || 0;

  const lblTime = document.getElementById("dashUpdatedTime");
  if (lblTime) lblTime.innerText = "Cập nhật lúc: " + (res.updatedAt || "");

  const list = res.stations || [];
  const maxStationTotal = Math.max(1, ...list.map(it => it.total || 0));
  const grandTotal = Math.max(1, s.totalAll || 0);

  if (tbody) {
    tbody.innerHTML = list.map(st => {
      const pctOfGrand = s.totalAll > 0 ? Math.round((st.total / grandTotal) * 100) : 0;
      const barWidth = st.total > 0 ? Math.max(8, Math.round((st.total / maxStationTotal) * 100)) : 0;
      return `
        <tr>
          <td class="text-center fw-bold text-primary">${st.stationCode}</td>
          <td class="fw-semibold">${st.stationName}</td>
          <td class="text-center">${st.heo}</td>
          <td class="text-center">${st.giaCam}</td>
          <td class="text-center">${st.trauBo}</td>
          <td class="text-center fw-bold fs-6 text-primary bg-light">${st.total}</td>
          <td class="text-center">
            <span class="badge bg-success-subtle text-success border border-success-subtle" title="Đã xác nhận">${st.confirmed} duyệt</span>
            ${st.pending > 0 ? `<span class="badge bg-warning text-dark ms-1" title="Chờ Trạm xác nhận">${st.pending} chờ</span>` : ""}
          </td>
          <td>
            <div class="d-flex align-items-center gap-2">
              <div class="progress flex-grow-1" style="height: 10px;">
                <div class="progress-bar bg-primary" role="progressbar" style="width: ${barWidth}%"></div>
              </div>
              <span class="small fw-bold text-secondary" style="min-width:34px; text-align:right;">${pctOfGrand}%</span>
            </div>
          </td>
        </tr>
      `;
    }).join("");
  }
}

function navigateExternalWebApp(targetUrl) {
  const cleanUrl = String(targetUrl || "").trim();
  if (!cleanUrl) return true;
  if (cleanUrl.indexOf("./") === 0 || cleanUrl.indexOf("http") === 0) {
    window.location.href = cleanUrl;
    return false;
  }
  return true;
}


// ================= QUẢN LÝ TÀI KHOẢN CƠ SỞ: ĐẶT LẠI MẬT KHẨU TÀI KHOẢN CẤP =================
let FACILITY_ACCOUNTS_CACHE_ = [];
let PENDING_RESET_FACILITY_ = null;

function isStaffUser_() {
  return !!CURRENT_USER && CURRENT_USER.accountType !== "FACILITY";
}
function staffStationScope_() {
  const st = String((CURRENT_USER && CURRENT_USER.stationCode) || "").trim().toUpperCase();
  const role = String((CURRENT_USER && CURRENT_USER.role) || "").toLowerCase();
  if (isCurrentUserAdmin() || st === "ALL" || st === "QLCN" || role.indexOf("phòng quản lý") !== -1) return "";
  return st;
}
function escHtml_(v) {
  return String(v == null ? "" : v).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
}
function facilityLoginMethod_(acc) {
  const m = String(acc.loginMethod || acc.method || "").trim().toUpperCase();
  if (m === "GMAIL") return "GMAIL";
  if (m === "ISSUED") return "ISSUED";
  const email = String(acc.email || acc.gmail || "").trim();
  return email && !acc.hasPassword ? "GMAIL" : "ISSUED";
}
function toggleFacilityAccountManagerPanel(forceState) {
  if (!isStaffUser_()) { alert("🔒 Chức năng này chỉ dành cho admin, chuyên viên Phòng và chuyên viên trạm!"); return; }
  const panel = document.getElementById("facilityAccountManagerPanel");
  if (!panel) return;
  const shouldShow = (typeof forceState === "boolean") ? forceState : panel.classList.contains("d-none");
  panel.classList.toggle("d-none", !shouldShow);
  if (shouldShow) { panel.scrollIntoView({ behavior: "smooth", block: "nearest" }); loadFacilityAccountsTable(); }
}
function loadFacilityAccountsTable() {
  if (!isStaffUser_()) return;
  const tbody = document.getElementById("facilityAccountsTableBody");
  if (!tbody) return;
  tbody.innerHTML = '<tr><td colspan="5" class="text-center text-muted py-3">⏳ Đang tải danh sách cơ sở...</td></tr>';
  const runner = google.script.run
    .withSuccessHandler(function(res) {
      const list = (res && (res.accounts || res.facilities || res.data)) || (Array.isArray(res) ? res : null);
      if (!list) {
        tbody.innerHTML = '<tr><td colspan="5" class="text-center text-danger py-3">❌ ' + escHtml_((res && res.message) || "Backend chưa trả danh sách cơ sở. Cần thêm hàm getFacilityAccountsForStaff trong Apps Script.") + '</td></tr>';
        return;
      }
      FACILITY_ACCOUNTS_CACHE_ = list;
      renderFacilityAccountsTable_();
    })
    .withFailureHandler(function(err) {
      tbody.innerHTML = '<tr><td colspan="5" class="text-center text-danger py-3">❌ Chưa tải được danh sách cơ sở: ' + escHtml_(err && err.message) + '<br>Cần thêm hàm <code>getFacilityAccountsForStaff</code> và <code>resetFacilityPassword</code> trong Apps Script.</td></tr>';
    });
  if (typeof runner.getFacilityAccountsForStaff === "function") {
    runner.getFacilityAccountsForStaff({ user: CURRENT_USER, stationCode: staffStationScope_() });
  } else {
    tbody.innerHTML = '<tr><td colspan="5" class="text-center text-danger py-3">❌ Backend chưa có hàm <code>getFacilityAccountsForStaff</code>.</td></tr>';
  }
}
function renderFacilityAccountsTable_() {
  const tbody = document.getElementById("facilityAccountsTableBody");
  if (!tbody) return;
  const scope = staffStationScope_();
  const q = String((document.getElementById("txtFacilityAccountSearch") || {}).value || "").trim().toLowerCase();
  const list = FACILITY_ACCOUNTS_CACHE_.filter(function(acc) {
    const st = String(acc.stationCode || acc.maTram || "").trim().toUpperCase();
    if (scope && st !== scope) return false;
    if (!q) return true;
    return [acc.facilityName, acc.fullName, acc.ownerName, acc.phone, acc.email, acc.gmail, acc.username]
      .join(" ").toLowerCase().indexOf(q) !== -1;
  });
  if (!list.length) {
    tbody.innerHTML = '<tr><td colspan="5" class="text-center text-muted py-3">Không có cơ sở nào trong phạm vi phụ trách.</td></tr>';
    return;
  }
  tbody.innerHTML = list.map(function(acc, idx) {
    const method = facilityLoginMethod_(acc);
    const name = acc.facilityName || acc.fullName || acc.ownerName || acc.username || "";
    const action = method === "GMAIL"
      ? '<span class="badge bg-success">✉️ Đăng nhập Gmail</span><div class="small text-muted">Không đặt lại mật khẩu</div>'
      : '<button type="button" class="btn btn-sm btn-outline-danger fw-bold" onclick="openResetFacilityPasswordModal_(' + FACILITY_ACCOUNTS_CACHE_.indexOf(acc) + ')">🔑 Đặt lại mật khẩu</button>';
    return '<tr><td><div class="fw-bold">' + escHtml_(name) + '</div><div class="small text-muted">' + escHtml_(acc.email || acc.gmail || "") + '</div></td>' +
      '<td class="text-center">' + escHtml_(acc.phone || acc.dienThoai || "") + '</td>' +
      '<td class="text-center fw-bold">' + escHtml_(acc.stationCode || acc.maTram || "") + '</td>' +
      '<td class="text-center">' + (method === "GMAIL" ? "Đăng nhập bằng Gmail" : "Tài khoản do Chi cục cấp") + '</td>' +
      '<td class="text-center">' + action + '</td></tr>';
  }).join("");
}
function openResetFacilityPasswordModal_(index) {
  const acc = FACILITY_ACCOUNTS_CACHE_[index];
  if (!acc || facilityLoginMethod_(acc) === "GMAIL") return;
  PENDING_RESET_FACILITY_ = acc;
  const name = acc.facilityName || acc.fullName || acc.ownerName || acc.username || "";
  document.getElementById("resetFacilityPasswordInfo").innerHTML =
    "Cơ sở: <b>" + escHtml_(name) + "</b><br>Số điện thoại: <b>" + escHtml_(acc.phone || acc.dienThoai || "") +
    "</b><br>Trạm phụ trách: <b>" + escHtml_(acc.stationCode || acc.maTram || "") + "</b>" +
    "<br><span class='text-danger'>Mật khẩu cũ sẽ hết hiệu lực. Mật khẩu tạm hiện một lần để chuyên viên gửi cơ sở; cơ sở phải đổi mật khẩu khi đăng nhập lần đầu.</span>";
  const result = document.getElementById("resetFacilityPasswordResult");
  result.classList.add("d-none"); result.innerHTML = "";
  document.getElementById("btnConfirmResetFacilityPassword").classList.remove("d-none");
  const modal = document.getElementById("resetFacilityPasswordModal");
  modal.classList.remove("d-none"); modal.style.display = "flex";
}
function closeResetFacilityPasswordModal_() {
  const modal = document.getElementById("resetFacilityPasswordModal");
  if (modal) { modal.classList.add("d-none"); modal.style.display = "none"; }
  PENDING_RESET_FACILITY_ = null;
}
function confirmResetFacilityPassword_() {
  const acc = PENDING_RESET_FACILITY_;
  if (!acc || !isStaffUser_()) return;
  const scope = staffStationScope_();
  const st = String(acc.stationCode || acc.maTram || "").trim().toUpperCase();
  if (scope && st !== scope) { alert("Cơ sở này không thuộc trạm phụ trách của bạn."); return; }
  showLoading("Đang đặt lại mật khẩu cơ sở...");
  google.script.run
    .withSuccessHandler(function(res) {
      hideLoading();
      if (!res || !res.success) { alert((res && res.message) || "Đặt lại mật khẩu thất bại. Backend cần hàm resetFacilityPassword."); return; }
      const temp = res.tempPassword || res.temporaryPassword || res.newPassword || "";
      const facilityName = acc.facilityName || acc.fullName || acc.ownerName || "";
      const loginName = res.username || acc.username || acc.phone || acc.dienThoai || "";
      window.__RESET_FACILITY_COPY_TEXT = (facilityName ? "Cơ sở: " + facilityName + "\n" : "") +
        "Tên đăng nhập: " + loginName + "\nMật khẩu tạm: " + temp +
        "\nVui lòng đổi mật khẩu khi đăng nhập lần đầu.";
      const result = document.getElementById("resetFacilityPasswordResult");
      result.classList.remove("d-none");
      result.innerHTML = '<div class="alert alert-success py-2 mb-0">✅ Đã đặt lại mật khẩu.' +
        (temp ? '<br>Tên đăng nhập: <b>' + escHtml_(loginName) + '</b>' +
          '<br>Mật khẩu tạm (chỉ hiện một lần): <b style="font-size:18px">' + escHtml_(temp) + '</b> ' +
          '<button type="button" class="btn btn-sm btn-outline-success fw-bold" onclick="copyResetFacilityPassword_()">Sao chép</button>' : '') +
        '<br><span class="small">Nhấn Sao chép để copy tên đăng nhập và mật khẩu tạm gửi cơ sở. Cơ sở phải đổi mật khẩu khi đăng nhập lần đầu.</span></div>';
      document.getElementById("btnConfirmResetFacilityPassword").classList.add("d-none");
    })
    .withFailureHandler(function(err) {
      hideLoading();
      alert("Chưa đặt lại được: " + (err && err.message) + "\nBackend Apps Script cần thêm hàm resetFacilityPassword.");
    })
    .resetFacilityPassword({
      actor: CURRENT_USER,
      actorUsername: CURRENT_USER.username,
      facilityId: acc.facilityId || acc.id || "",
      username: acc.username || "",
      phone: acc.phone || acc.dienThoai || "",
      stationCode: st,
      mustChangePassword: true
    });
}
function copyResetFacilityPassword_() {
  const text = window.__RESET_FACILITY_COPY_TEXT || "";
  if (!text) return;
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(function(){ alert("Đã sao chép tên đăng nhập và mật khẩu tạm."); });
  } else {
    prompt("Sao chép nội dung gửi cơ sở:", text);
  }
}
