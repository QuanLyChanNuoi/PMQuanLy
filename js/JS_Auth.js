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
  document.getElementById("btnHeaderLogin")?.classList.add("d-none");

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


function logout() {
  clearAllSessionCache();
  CURRENT_USER = null;
  document.getElementById("homeScreen")?.classList.add("d-none");
  document.getElementById("surveyScreen")?.classList.add("d-none");
  document.getElementById("bottomNav")?.classList.add("d-none");
  document.body.classList.remove("survey-mode-active");
  document.getElementById("userBadgeArea")?.classList.add("d-none");
  document.getElementById("btnHeaderLogin")?.classList.remove("d-none");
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

// ================= DASHBOARD ĐIỀU TRA CHĂN NUÔI HÀNG QUÝ =================
// Tổng hợp từ dữ liệu phiếu thật (3 sheet Heo / Gia cầm / Trâu Bò Dê Cừu qua
// getAdminReportData) + tiến độ 9 trạm (getStationDashboardStats).
// Thiếu cột/dữ liệu thì ghi rõ "chưa có dữ liệu", không suy diễn số.
let DASH_RECORDS_ = null;      // null = chưa tải xong dữ liệu phiếu chi tiết
let DASH_RECORDS_ERR_ = "";
let DASH_LOADING_ = false;
let DASH_SECTION_ = "overview";
const DASH_SHEETS_ = ["Heo", "Gia cầm", "Trâu Bò Dê Cừu"];

function dashNorm_(s) {
  return String(s == null ? "" : s).normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d").replace(/Đ/g, "D").toLowerCase().replace(/\s+/g, " ").trim();
}
function dashNum_(v) {
  if (typeof v === "number") return isFinite(v) ? v : 0;
  const s = String(v == null ? "" : v).trim().replace(/\./g, "").replace(",", ".");
  const n = parseFloat(s.replace(/[^0-9.\-]/g, ""));
  return isFinite(n) ? n : 0;
}
function dashFmt_(n) {
  if (n === null || n === undefined || !isFinite(n)) return "—";
  return Math.round(n).toLocaleString("vi-VN");
}
function dashEsc_(v) { return escHtml_(v); }
function dashFilters_() {
  const g = id => { const e = document.getElementById(id); return e ? e.value : "ALL"; };
  return { year: g("dashFilterYear"), quarter: g("dashFilterQuarter"), station: g("dashFilterStation"), ward: g("dashFilterWard") };
}
function dashCall_(fn, args) {
  return new Promise(function(resolve, reject) {
    try {
      google.script.run.withSuccessHandler(resolve).withFailureHandler(reject)[fn].apply(null, args);
    } catch (e) { reject(e); }
  });
}

function loadDashboardStats() {
  const f = dashFilters_();
  dashCall_("getStationDashboardStats", [f.year, f.quarter])
    .then(function(res) { renderDashboardData(res); })
    .catch(function(err) {
      const tb = document.getElementById("dashboardTableBody");
      if (tb) tb.innerHTML = '<tr><td colspan="8" class="text-center text-danger py-2">Lỗi tải tiến độ trạm: ' + dashEsc_(err && err.message) + "</td></tr>";
    });
  if (DASH_RECORDS_ === null && !DASH_LOADING_) dashLoadRecords_();
  else dashRenderAll_();
}

function dashLoadRecords_() {
  DASH_LOADING_ = true;
  const jobs = DASH_SHEETS_.map(function(sheet) {
    const cols = (typeof SCHEMAS !== "undefined" && SCHEMAS[sheet]) ? SCHEMAS[sheet] : [];
    const idx = cols.map(function(c, i) { return c.colIndex ? c.colIndex - 1 : i; });
    return dashCall_("getAdminReportData", [sheet, idx]).then(function(res) {
      return { sheet: sheet, res: res };
    }).catch(function(err) { return { sheet: sheet, err: err }; });
  });
  Promise.all(jobs).then(function(out) {
    DASH_LOADING_ = false;
    const records = [], errs = [];
    out.forEach(function(o) {
      if (o.err || !o.res || !o.res.success) {
        errs.push(o.sheet + ": " + ((o.err && o.err.message) || (o.res && o.res.message) || "không nhận được dữ liệu"));
        return;
      }
      const headers = o.res.colHeaders || [];
      (o.res.dataRows || []).forEach(function(row) {
        if (!row || !row.some(function(c) { return String(c == null ? "" : c).trim() !== ""; })) return;
        records.push(dashParseRecord_(o.sheet, headers, row));
      });
    });
    DASH_RECORDS_ = records;
    DASH_RECORDS_ERR_ = errs.join("; ");
    dashPopulateWardFilter_();
    dashRenderAll_();
  });
}

function dashFindCol_(normHeaders, patterns, exclude) {
  for (let p = 0; p < patterns.length; p++) {
    for (let i = 0; i < normHeaders.length; i++) {
      if (exclude && exclude.test(normHeaders[i])) continue;
      if (patterns[p].test(normHeaders[i])) return i;
    }
  }
  return -1;
}
function dashParseRecord_(sheet, headers, row) {
  const nh = headers.map(dashNorm_);
  const get = function(patterns, exclude) {
    const i = dashFindCol_(nh, patterns, exclude);
    return i >= 0 ? row[i] : "";
  };
  const stationRaw = String(get([/^ma tram/, /tram khu vuc/, /^tram/]) || "");
  const kv = stationRaw.toUpperCase().match(/KV\s*([1-9])/);
  const rec = {
    sheet: sheet,
    year: String(get([/^nam/]) || "").replace(/[^0-9]/g, ""),
    quarter: String(get([/^quy/]) || "").replace(/[^0-9]/g, ""),
    station: kv ? "KV" + kv[1] : "",
    ward: String(get([/xa\/phuong/, /xa phuong/, /^xa/, /^phuong/, /dia ban/]) || "").trim(),
    facility: String(get([/ten co so/, /ten don vi/, /chu co so/, /ho va ten/, /^ho ten/]) || "").trim(),
    status: String(get([/trang thai/]) || "").trim(),
    dateRaw: String(get([/ngay dieu tra/, /ngay bao cao/, /thoi gian/, /ngay tao/, /^ngay/]) || "").trim(),
    herd: 0, species: {}, breeds: {}, breedText: []
  };
  // Tổng đàn + chi tiết loài: cột "Tổng đàn X (con)" / "Tổng X (con)", tránh cột con chi tiết.
  const totalCols = [];
  nh.forEach(function(h, i) {
    if (/^tong dan /.test(h) || /^tong (trau|bo|de|cuu|gia cam|heo)( \(con\))?$/.test(h)) {
      totalCols.push({ header: headers[i], norm: h, value: dashNum_(row[i]) });
    }
  });
  if (sheet === "Heo") {
    const t = totalCols.filter(function(c) { return /heo/.test(c.norm); })[0];
    rec.herd = t ? t.value : 0;
    rec.species["Heo"] = rec.herd;
  } else {
    totalCols.forEach(function(c) {
      const label = String(c.header).replace(/^Tổng đàn\s*/i, "").replace(/^Tổng\s*/i, "").replace(/\s*\(con\)\s*$/i, "").trim();
      if (label) rec.species[label] = (rec.species[label] || 0) + c.value;
      rec.herd += c.value;
    });
  }
  // Giống: cột số có chữ "giống" cộng theo tên cột; cột chữ ghi tên giống đếm cơ sở.
  nh.forEach(function(h, i) {
    if (!/giong|yorkshire|landrace|pietrain|duroc|2 mau|3 mau|4 mau|thuan|thuong pham|boer|saanen|alpine|bach thao|phan rang|dorper|beetal|jumnapari|barbari/.test(h)) return;
    const v = row[i];
    if (typeof v === "number" || /^[\d.,\s]+$/.test(String(v || "").trim())) {
      const n = dashNum_(v);
      if (n > 0) rec.breeds[headers[i]] = (rec.breeds[headers[i]] || 0) + n;
    } else if (String(v || "").trim()) {
      String(v).split(/[,;]/).forEach(function(t) {
        t = t.trim(); if (t) rec.breedText.push(t);
      });
    }
  });
  rec.confirmed = /xac nhan|da duyet|hoan thanh/i.test(dashNorm_(rec.status)) && !/cho|chua/i.test(dashNorm_(rec.status));
  rec.pending = !rec.confirmed;
  return rec;
}

function dashFiltered_(periodOverride) {
  const f = dashFilters_();
  const year = periodOverride ? periodOverride.year : f.year;
  const quarter = periodOverride ? periodOverride.quarter : f.quarter;
  return (DASH_RECORDS_ || []).filter(function(r) {
    if (year !== "ALL" && r.year && r.year !== String(year)) return false;
    if (year !== "ALL" && !r.year) return false;
    if (quarter !== "ALL" && r.quarter !== String(quarter)) return false;
    if (f.station !== "ALL" && r.station !== f.station) return false;
    if (f.ward !== "ALL" && dashNorm_(r.ward) !== dashNorm_(f.ward)) return false;
    return true;
  });
}
function dashHerdBySheet_(records) {
  const out = { "Heo": 0, "Gia cầm": 0, "Trâu Bò Dê Cừu": 0 };
  records.forEach(function(r) { out[r.sheet] = (out[r.sheet] || 0) + r.herd; });
  return out;
}
function dashPopulateWardFilter_() {
  const sel = document.getElementById("dashFilterWard");
  if (!sel) return;
  const cur = sel.value;
  const wards = {};
  (DASH_RECORDS_ || []).forEach(function(r) { if (r.ward) wards[r.ward] = 1; });
  if (typeof DIA_BAN_LIST !== "undefined") DIA_BAN_LIST.forEach(function(d) { if (d.xaPhuong) wards[d.xaPhuong] = 1; });
  const list = Object.keys(wards).sort(function(a, b) { return a.localeCompare(b, "vi"); });
  sel.innerHTML = '<option value="ALL">Tất cả xã/phường</option>' + list.map(function(w) {
    return '<option value="' + dashEsc_(w) + '">' + dashEsc_(w) + "</option>";
  }).join("");
  sel.value = list.indexOf(cur) >= 0 ? cur : "ALL";
}
function switchDashSection_(name, btn) {
  DASH_SECTION_ = name;
  document.querySelectorAll(".dash-nav-btn").forEach(function(b) {
    const on = b.getAttribute("data-dash-section") === name;
    b.classList.toggle("btn-primary", on);
    b.classList.toggle("btn-outline-primary", !on);
  });
  ["overview", "progress", "species", "breed", "compare", "quality"].forEach(function(s) {
    const el = document.getElementById("dashSection_" + s);
    if (el) el.classList.toggle("d-none", s !== name);
  });
}
function dashNoData_(msg) {
  return '<div class="alert alert-warning py-2 px-3 small mb-0">⚠️ ' + dashEsc_(msg) + "</div>";
}
function dashDeltaHtml_(cur, prev, label) {
  if (prev === null || prev === undefined) return '<span class="text-muted">' + label + ": chưa có dữ liệu kỳ so sánh</span>";
  if (!prev) return '<span class="text-muted">' + label + ": kỳ so sánh bằng 0, không tính %</span>";
  const pct = ((cur - prev) / prev) * 100;
  const cls = pct > 0 ? "text-success" : (pct < 0 ? "text-danger" : "text-muted");
  const sign = pct > 0 ? "+" : "";
  return '<span class="' + cls + ' fw-bold">' + label + ": " + sign + pct.toFixed(1).replace(".", ",") + "%</span>" +
    ' <span class="text-muted">(' + dashFmt_(prev) + " → " + dashFmt_(cur) + ")</span>";
}
function dashPrevPeriods_() {
  const f = dashFilters_();
  if (f.year === "ALL" || f.quarter === "ALL") return null;
  const y = parseInt(f.year, 10), q = parseInt(f.quarter, 10);
  return {
    prevQ: q > 1 ? { year: String(y), quarter: String(q - 1) } : { year: String(y - 1), quarter: "4" },
    sameQ: { year: String(y - 1), quarter: String(q) }
  };
}

function dashRenderAll_() {
  const note = document.getElementById("dashDataNote");
  if (DASH_RECORDS_ === null) {
    if (note) note.innerHTML = "⏳ Đang tải dữ liệu phiếu chi tiết để tính tổng đàn, giống và chất lượng...";
    return;
  }
  if (note) {
    note.innerHTML = DASH_RECORDS_ERR_
      ? "⚠️ Chưa tải đủ dữ liệu phiếu chi tiết (" + dashEsc_(DASH_RECORDS_ERR_) + "). Phần tiến độ phiếu theo trạm vẫn hiển thị; tổng đàn/giống/chất lượng chỉ tính trên phiếu đã tải được (" + dashFmt_(DASH_RECORDS_.length) + " phiếu)."
      : "Dữ liệu tính trực tiếp từ " + dashFmt_(DASH_RECORDS_.length) + " phiếu điều tra đã lưu (Heo, Gia cầm, Trâu Bò Dê Cừu).";
  }
  const records = dashFiltered_();
  dashRenderOverview_(records);
  dashRenderSpecies_(records);
  dashRenderBreed_(records);
  dashRenderCompare_(records);
  dashRenderQuality_(records);
}

function dashRenderOverview_(records) {
  const el = document.getElementById("dashOverviewBody");
  if (!el) return;
  const total = records.length;
  const confirmed = records.filter(function(r) { return r.confirmed; }).length;
  const pending = total - confirmed;
  const facilities = {};
  records.forEach(function(r) { if (r.facility) facilities[dashNorm_(r.facility) + "|" + dashNorm_(r.ward)] = 1; });
  const herd = dashHerdBySheet_(records);
  const periods = dashPrevPeriods_();
  let deltaHtml = '<span class="text-muted">Chọn Năm và Quý cụ thể để xem biến động quý trước và cùng kỳ.</span>';
  if (periods) {
    const prevHerd = dashHerdBySheet_(dashFiltered_(periods.prevQ));
    const sameHerd = dashHerdBySheet_(dashFiltered_(periods.sameQ));
    const curAll = herd["Heo"] + herd["Gia cầm"] + herd["Trâu Bò Dê Cừu"];
    deltaHtml = dashDeltaHtml_(curAll, prevHerd["Heo"] + prevHerd["Gia cầm"] + prevHerd["Trâu Bò Dê Cừu"], "So với quý trước") +
      "<br>" + dashDeltaHtml_(curAll, sameHerd["Heo"] + sameHerd["Gia cầm"] + sameHerd["Trâu Bò Dê Cừu"], "So với cùng kỳ năm trước");
  }
  const card = function(label, value, cls) {
    return '<div class="col-6 col-md-3"><div class="p-2 rounded-3 border text-center h-100 ' + cls + '">' +
      '<div class="small fw-semibold">' + label + '</div><div class="fs-5 fw-bold">' + value + "</div></div></div>";
  };
  el.innerHTML =
    '<div class="row g-2 mb-2">' +
    card("Tổng số phiếu", dashFmt_(total), "bg-primary text-white") +
    card("✅ Đã duyệt", dashFmt_(confirmed), "bg-light text-success") +
    card("⏳ Chờ duyệt", dashFmt_(pending), "bg-light text-danger") +
    card("Tỷ lệ hoàn thành", total ? Math.round(confirmed / total * 100) + "%" : "—", "bg-light text-primary") +
    card("Cơ sở đã kê khai", dashFmt_(Object.keys(facilities).length), "bg-light") +
    card("🐖 Tổng đàn heo (con)", dashFmt_(herd["Heo"]), "bg-primary-subtle text-primary border-primary-subtle") +
    card("🐓 Tổng đàn gia cầm (con)", dashFmt_(herd["Gia cầm"]), "bg-success-subtle text-success border-success-subtle") +
    card("🐂 Trâu bò dê cừu (con)", dashFmt_(herd["Trâu Bò Dê Cừu"]), "bg-warning-subtle text-dark border-warning-subtle") +
    "</div>" +
    '<div class="small border rounded-3 p-2 bg-white"><b>Biến động tổng đàn:</b><br>' + deltaHtml + "</div>" +
    (total === 0 ? '<div class="mt-2">' + dashNoData_("Không có phiếu nào khớp bộ lọc hiện tại.") + "</div>" : "");
  // Đồng bộ thẻ KPI cũ ở mục Tiến độ
  const set = function(id, v) { const e = document.getElementById(id); if (e) e.innerText = dashFmt_(v); };
  if (total > 0) {
    set("kpiTotalAll", total); set("kpiTotalConfirmed", confirmed); set("kpiTotalPending", pending);
    set("kpiTotalHeo", records.filter(function(r) { return r.sheet === "Heo"; }).length);
    set("kpiTotalGiaCam", records.filter(function(r) { return r.sheet === "Gia cầm"; }).length);
    set("kpiTotalTrauBo", records.filter(function(r) { return r.sheet === "Trâu Bò Dê Cừu"; }).length);
  }
}

function dashRenderSpecies_(records) {
  const el = document.getElementById("dashSpeciesBody");
  if (!el) return;
  const bySpecies = {}, byStationSpecies = {};
  records.forEach(function(r) {
    Object.keys(r.species).forEach(function(sp) {
      bySpecies[sp] = (bySpecies[sp] || 0) + r.species[sp];
      const k = (r.station || "Chưa ghi trạm") + "|" + sp;
      byStationSpecies[k] = (byStationSpecies[k] || 0) + r.species[sp];
    });
  });
  const species = Object.keys(bySpecies).sort(function(a, b) { return bySpecies[b] - bySpecies[a]; });
  if (!species.length) { el.innerHTML = dashNoData_("Chưa có dữ liệu tổng đàn theo loài trong bộ lọc hiện tại."); return; }
  const grand = species.reduce(function(s, sp) { return s + bySpecies[sp]; }, 0);
  let html = '<div class="table-responsive"><table class="table table-sm table-bordered table-hover align-middle mb-2" style="font-size:13.5px">' +
    '<thead class="table-light text-center"><tr><th class="text-start">Loài / nhóm đàn</th><th>Tổng đàn (con)</th><th>Tỷ trọng</th></tr></thead><tbody>';
  species.forEach(function(sp) {
    html += "<tr><td class='fw-semibold'>" + dashEsc_(sp) + "</td><td class='text-end fw-bold'>" + dashFmt_(bySpecies[sp]) +
      "</td><td class='text-center'>" + (grand ? (bySpecies[sp] / grand * 100).toFixed(1).replace(".", ",") + "%" : "—") + "</td></tr>";
  });
  html += "</tbody></table></div>";
  html += '<div class="fw-bold text-primary small mb-1">Chi tiết theo trạm</div><div class="table-responsive">' +
    '<table class="table table-sm table-bordered align-middle mb-0" style="font-size:13px"><thead class="table-light text-center"><tr><th>Trạm</th>' +
    species.map(function(sp) { return "<th>" + dashEsc_(sp) + "</th>"; }).join("") + "</tr></thead><tbody>";
  ["KV1","KV2","KV3","KV4","KV5","KV6","KV7","KV8","KV9","Chưa ghi trạm"].forEach(function(st) {
    const vals = species.map(function(sp) { return byStationSpecies[st + "|" + sp] || 0; });
    if (!vals.some(function(v) { return v > 0; })) return;
    html += "<tr><td class='text-center fw-bold text-primary'>" + st + "</td>" +
      vals.map(function(v) { return "<td class='text-end'>" + dashFmt_(v) + "</td>"; }).join("") + "</tr>";
  });
  el.innerHTML = html + "</tbody></table></div>";
}

function dashRenderBreed_(records) {
  const el = document.getElementById("dashBreedBody");
  if (!el) return;
  const numeric = {}, textCount = {};
  let missing = 0;
  records.forEach(function(r) {
    const hasNum = Object.keys(r.breeds).length > 0;
    Object.keys(r.breeds).forEach(function(k) { numeric[k] = (numeric[k] || 0) + r.breeds[k]; });
    r.breedText.forEach(function(t) { textCount[t] = (textCount[t] || 0) + 1; });
    if (!hasNum && !r.breedText.length) missing++;
  });
  const numKeys = Object.keys(numeric).sort(function(a, b) { return numeric[b] - numeric[a]; });
  const txtKeys = Object.keys(textCount).sort(function(a, b) { return textCount[b] - textCount[a]; });
  if (!numKeys.length && !txtKeys.length) {
    el.innerHTML = dashNoData_("Phiếu trong bộ lọc chưa ghi giống (" + dashFmt_(missing) + " phiếu chưa ghi giống).");
    return;
  }
  let html = "";
  if (numKeys.length) {
    const grand = numKeys.reduce(function(s, k) { return s + numeric[k]; }, 0);
    html += '<div class="fw-bold text-primary small mb-1">Cơ cấu giống theo số con ghi trong phiếu</div>' +
      '<div class="table-responsive"><table class="table table-sm table-bordered table-hover align-middle mb-2" style="font-size:13.5px">' +
      '<thead class="table-light text-center"><tr><th class="text-start">Giống / nhóm giống</th><th>Số con</th><th>Tỷ trọng</th></tr></thead><tbody>' +
      numKeys.map(function(k) {
        return "<tr><td class='fw-semibold'>" + dashEsc_(k) + "</td><td class='text-end fw-bold'>" + dashFmt_(numeric[k]) +
          "</td><td class='text-center'>" + (grand ? (numeric[k] / grand * 100).toFixed(1).replace(".", ",") + "%" : "—") + "</td></tr>";
      }).join("") + "</tbody></table></div>";
  }
  if (txtKeys.length) {
    html += '<div class="fw-bold text-primary small mb-1">Tên giống ghi trong phiếu (số phiếu có ghi)</div>' +
      '<div class="table-responsive"><table class="table table-sm table-bordered align-middle mb-2" style="font-size:13.5px">' +
      '<thead class="table-light text-center"><tr><th class="text-start">Tên giống</th><th>Số phiếu</th></tr></thead><tbody>' +
      txtKeys.slice(0, 30).map(function(k) {
        return "<tr><td class='fw-semibold'>" + dashEsc_(k) + "</td><td class='text-center fw-bold'>" + dashFmt_(textCount[k]) + "</td></tr>";
      }).join("") + "</tbody></table></div>";
  }
  html += '<div class="small text-muted">Phiếu chưa ghi giống: <b>' + dashFmt_(missing) + "</b> / " + dashFmt_(records.length) + " phiếu.</div>";
  el.innerHTML = html;
}

function dashRenderCompare_(records) {
  const el = document.getElementById("dashCompareBody");
  if (!el) return;
  const periods = dashPrevPeriods_();
  if (!periods) { el.innerHTML = dashNoData_("Chọn Năm và Quý cụ thể ở bộ lọc để so sánh quý trước và cùng kỳ năm trước."); return; }
  const cur = dashHerdBySheet_(records);
  const prev = dashHerdBySheet_(dashFiltered_(periods.prevQ));
  const same = dashHerdBySheet_(dashFiltered_(periods.sameQ));
  const prevCount = dashFiltered_(periods.prevQ).length;
  const sameCount = dashFiltered_(periods.sameQ).length;
  const rows = ["Heo", "Gia cầm", "Trâu Bò Dê Cừu"].map(function(sheet) {
    return "<tr><td class='fw-semibold'>" + sheet + "</td><td class='text-end fw-bold'>" + dashFmt_(cur[sheet]) + "</td>" +
      "<td class='small'>" + (prevCount ? dashDeltaHtml_(cur[sheet], prev[sheet], "Quý trước") : '<span class="text-muted">Quý trước: chưa có phiếu</span>') + "</td>" +
      "<td class='small'>" + (sameCount ? dashDeltaHtml_(cur[sheet], same[sheet], "Cùng kỳ") : '<span class="text-muted">Cùng kỳ: chưa có phiếu</span>') + "</td></tr>";
  }).join("");
  el.innerHTML = '<div class="table-responsive"><table class="table table-sm table-bordered align-middle mb-0" style="font-size:13.5px">' +
    '<thead class="table-light text-center"><tr><th class="text-start">Nhóm đàn</th><th>Kỳ này (con)</th><th>So với quý trước</th><th>So với cùng kỳ năm trước</th></tr></thead>' +
    "<tbody>" + rows + "</tbody></table></div>" +
    '<div class="small text-muted mt-1">Số phiếu kỳ so sánh: quý trước ' + dashFmt_(prevCount) + " phiếu, cùng kỳ " + dashFmt_(sameCount) + " phiếu. Kỳ nào chưa có phiếu thì không tính biến động.</div>";
}

function dashRenderQuality_(records) {
  const el = document.getElementById("dashQualityBody");
  if (!el) return;
  if (!records.length) { el.innerHTML = dashNoData_("Không có phiếu nào khớp bộ lọc để kiểm tra chất lượng."); return; }
  const missingFacility = records.filter(function(r) { return !r.facility; }).length;
  const missingWard = records.filter(function(r) { return !r.ward; }).length;
  const missingStation = records.filter(function(r) { return !r.station; }).length;
  const zeroHerd = records.filter(function(r) { return !(r.herd > 0); }).length;
  const seen = {}, dup = [];
  records.forEach(function(r) {
    const k = [r.sheet, dashNorm_(r.facility), dashNorm_(r.ward), r.year, r.quarter].join("|");
    if (r.facility && seen[k]) dup.push(r); else seen[k] = 1;
  });
  const herds = records.map(function(r) { return r.herd; }).filter(function(v) { return v > 0; }).sort(function(a, b) { return a - b; });
  const median = herds.length ? herds[Math.floor(herds.length / 2)] : 0;
  const anomaly = median ? records.filter(function(r) { return r.herd > median * 20; }) : [];
  const now = Date.now();
  const oldPending = records.filter(function(r) {
    if (!r.pending || !r.dateRaw) return false;
    const m = r.dateRaw.match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/);
    const d = m ? new Date(+m[3], +m[2] - 1, +m[1]).getTime() : Date.parse(r.dateRaw);
    return isFinite(d) && (now - d) > 14 * 24 * 3600 * 1000;
  });
  const wardsWith = {};
  records.forEach(function(r) { if (r.ward) wardsWith[dashNorm_(r.ward)] = 1; });
  let wardNote = "Chưa đủ danh mục địa bàn để đối chiếu xã/phường chưa kê khai.";
  if (typeof DIA_BAN_LIST !== "undefined" && DIA_BAN_LIST.length) {
    const missingWards = DIA_BAN_LIST.filter(function(d) { return d.xaPhuong && !wardsWith[dashNorm_(d.xaPhuong)]; });
    wardNote = "Địa bàn chưa có phiếu trong bộ lọc: <b>" + dashFmt_(missingWards.length) + "</b> / " + dashFmt_(DIA_BAN_LIST.length) +
      (missingWards.length ? " (ví dụ: " + missingWards.slice(0, 8).map(function(d) { return dashEsc_(d.xaPhuong); }).join(", ") + (missingWards.length > 8 ? "..." : "") + ")" : "");
  }
  const item = function(label, n, cls) {
    return '<div class="col-6 col-md-4"><div class="p-2 rounded-3 border text-center h-100 ' + (n > 0 ? cls : "bg-light text-success") + '">' +
      '<div class="small fw-semibold">' + label + '</div><div class="fs-5 fw-bold">' + dashFmt_(n) + "</div></div></div>";
  };
  el.innerHTML = '<div class="row g-2 mb-2">' +
    item("Phiếu thiếu tên cơ sở", missingFacility, "bg-warning-subtle text-dark") +
    item("Phiếu thiếu xã/phường", missingWard, "bg-warning-subtle text-dark") +
    item("Phiếu thiếu trạm KV", missingStation, "bg-warning-subtle text-dark") +
    item("Phiếu tổng đàn bằng 0 / trống", zeroHerd, "bg-warning-subtle text-dark") +
    item("Phiếu nghi trùng cơ sở + kỳ", dup.length, "bg-danger-subtle text-danger") +
    item("Chờ duyệt trên 14 ngày", oldPending.length, "bg-danger-subtle text-danger") +
    item("Tổng đàn bất thường (>20 lần trung vị)", anomaly.length, "bg-danger-subtle text-danger") +
    "</div>" +
    '<div class="small border rounded-3 p-2 bg-white">' + wardNote + "</div>" +
    (dup.length ? '<div class="small mt-2"><b>Nghi trùng:</b> ' + dup.slice(0, 10).map(function(r) {
      return dashEsc_(r.facility) + " (" + dashEsc_(r.sheet) + ", " + dashEsc_(r.ward || "chưa ghi xã") + ")";
    }).join("; ") + "</div>" : "") +
    (anomaly.length ? '<div class="small mt-1"><b>Bất thường:</b> ' + anomaly.slice(0, 10).map(function(r) {
      return dashEsc_(r.facility || "Chưa ghi tên cơ sở") + " — " + dashFmt_(r.herd) + " con (" + dashEsc_(r.sheet) + ")";
    }).join("; ") + "</div>" : "");
}

function dashExportRows_() {
  const records = dashFiltered_();
  const herd = dashHerdBySheet_(records);
  const confirmed = records.filter(function(r) { return r.confirmed; }).length;
  const f = dashFilters_();
  const rows = [
    ["DASHBOARD ĐIỀU TRA CHĂN NUÔI HÀNG QUÝ"],
    ["Bộ lọc", "Năm: " + f.year, "Quý: " + f.quarter, "Trạm: " + f.station, "Xã/phường: " + f.ward],
    ["Tổng số phiếu", records.length, "Đã duyệt", confirmed, "Chờ duyệt", records.length - confirmed],
    ["Tổng đàn heo (con)", herd["Heo"], "Tổng đàn gia cầm (con)", herd["Gia cầm"], "Trâu bò dê cừu (con)", herd["Trâu Bò Dê Cừu"]],
    [],
    ["Mẫu phiếu", "Cơ sở", "Xã/phường", "Trạm", "Năm", "Quý", "Trạng thái", "Tổng đàn (con)"]
  ];
  records.forEach(function(r) {
    rows.push([r.sheet, r.facility, r.ward, r.station, r.year, r.quarter, r.status, r.herd]);
  });
  return rows;
}
function exportDashExcel_() {
  if (DASH_RECORDS_ === null) { alert("Dữ liệu phiếu đang tải, vui lòng chờ rồi xuất lại."); return; }
  const rows = dashExportRows_();
  const f = dashFilters_();
  const name = "Dashboard_DieuTra_" + f.year + "_Q" + f.quarter + "_" + f.station + ".xlsx";
  if (typeof XLSX !== "undefined") {
    const ws = XLSX.utils.aoa_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Dashboard");
    XLSX.writeFile(wb, name);
  } else {
    const csv = rows.map(function(r) {
      return r.map(function(c) { return '"' + String(c == null ? "" : c).replace(/"/g, '""') + '"'; }).join(",");
    }).join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8" }));
    a.download = name.replace(".xlsx", ".csv");
    a.click();
    URL.revokeObjectURL(a.href);
  }
}
function printDashReport_() {
  const area = document.getElementById("portalDashboardArea");
  if (!area) return;
  const w = window.open("", "_blank");
  if (!w) { alert("Trình duyệt chặn cửa sổ in. Vui lòng cho phép mở cửa sổ mới rồi thử lại."); return; }
  const f = dashFilters_();
  w.document.write("<html><head><meta charset='utf-8'><title>Dashboard điều tra chăn nuôi hàng quý</title>" +
    "<link href='https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/css/bootstrap.min.css' rel='stylesheet'>" +
    "<style>body{font-family:Arial,sans-serif;padding:16px} .d-none{display:block !important} button,select{display:none !important}</style></head><body>" +
    "<h4>DASHBOARD ĐIỀU TRA CHĂN NUÔI HÀNG QUÝ THEO TRẠM KHU VỰC (KV1 – KV9)</h4>" +
    "<p>Năm: " + dashEsc_(f.year) + " · Quý: " + dashEsc_(f.quarter) + " · Trạm: " + dashEsc_(f.station) +
    " · Xã/phường: " + dashEsc_(f.ward) + " · In lúc: " + new Date().toLocaleString("vi-VN") + "</p>" +
    area.innerHTML + "</body></html>");
  w.document.close();
  setTimeout(function() { w.focus(); w.print(); }, 600);
}

function renderDashboardData(res) {
  const tbody = document.getElementById("dashboardTableBody");
  if (!res || !res.success) {
    if (tbody) tbody.innerHTML = '<tr><td colspan="8" class="text-center text-danger py-3">Lỗi tải dữ liệu tiến độ trạm.</td></tr>';
    return;
  }
  const s = res.summary || {};
  if (DASH_RECORDS_ === null || !DASH_RECORDS_.length) {
    const set = function(id, v) { const e = document.getElementById(id); if (e) e.innerText = dashFmt_(v || 0); };
    set("kpiTotalAll", s.totalAll); set("kpiTotalHeo", s.totalHeo); set("kpiTotalGiaCam", s.totalGiaCam);
    set("kpiTotalTrauBo", s.totalTrauBo); set("kpiTotalConfirmed", s.totalConfirmed); set("kpiTotalPending", s.totalPending);
  }
  const lblTime = document.getElementById("dashUpdatedTime");
  if (lblTime) lblTime.innerText = "Cập nhật lúc: " + (res.updatedAt || "");
  const list = res.stations || [];
  const maxStationTotal = Math.max(1, ...list.map(function(it) { return it.total || 0; }));
  const grandTotal = Math.max(1, s.totalAll || 0);
  if (tbody) {
    tbody.innerHTML = list.map(function(st) {
      const pctOfGrand = s.totalAll > 0 ? Math.round((st.total / grandTotal) * 100) : 0;
      const barWidth = st.total > 0 ? Math.max(8, Math.round((st.total / maxStationTotal) * 100)) : 0;
      const slowest = st.total === 0;
      return "<tr" + (slowest ? ' class="table-warning"' : "") + ">" +
        '<td class="text-center fw-bold text-primary">' + dashEsc_(st.stationCode) + "</td>" +
        '<td class="fw-semibold">' + dashEsc_(st.stationName) + (slowest ? ' <span class="badge bg-warning text-dark">Chưa có phiếu</span>' : "") + "</td>" +
        '<td class="text-center">' + dashFmt_(st.heo) + '</td><td class="text-center">' + dashFmt_(st.giaCam) + "</td>" +
        '<td class="text-center">' + dashFmt_(st.trauBo) + "</td>" +
        '<td class="text-center fw-bold fs-6 text-primary bg-light">' + dashFmt_(st.total) + "</td>" +
        '<td class="text-center"><span class="badge bg-success-subtle text-success border border-success-subtle">' + dashFmt_(st.confirmed) + " duyệt</span>" +
        (st.pending > 0 ? ' <span class="badge bg-warning text-dark">' + dashFmt_(st.pending) + " chờ</span>" : "") + "</td>" +
        '<td><div class="d-flex align-items-center gap-2"><div class="progress flex-grow-1" style="height:10px">' +
        '<div class="progress-bar bg-primary" role="progressbar" style="width:' + barWidth + '%"></div></div>' +
        '<span class="small fw-bold text-secondary" style="min-width:34px;text-align:right">' + pctOfGrand + "%</span></div></td></tr>";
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
