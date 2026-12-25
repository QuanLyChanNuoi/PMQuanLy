/**
 * HỆ THỐNG QUẢN LÝ TỔNG ĐÀN, QUY MÔ, CNC, VIETGAHP & GIÁ THỊ TRƯỜNG (09 TRẠM KHU VỰC)
 * CHI CỤC CHĂN NUÔI VÀ THÚ Y THÀNH PHỐ HỒ CHÍ MINH - PHÒNG QUẢN LÝ CHĂN NUÔI
 * Kết nối đồng thời 05 tệp Google Sheets báo cáo, 01 tệp CSDL Tổng đàn (7 sheet) & 01 tệp Hệ thống chung
 */

const PORTAL_CONFIG = {
  // 1. Tệp Hệ thống chung (Tai_Khoan & Danh_Muc_Dia_Ban 168 xã/phường/đặc khu)
  SYSTEM_SPREADSHEET_ID: "1GVFz2Gf3UWxxh_LHpV5WmxS0AjjLondLGVfn_6dr6iI",

  // 2. Đường dẫn /exec của Web App 1 (Điều tra chăn nuôi hàng quý)
  DIEU_TRA_WEBAPP_URL: "https://script.google.com/macros/s/AKfycbyjXvllZ_8hW2NjE27xtnTvs-HtjOAWVlw3dwtbuigFp_AWC67milLvXffbIEKkz1ml/exec",

  // 3. Tệp CSDL Tổng đàn 7 sheet (TAB2_CSDL_Tong_Dan_Thong_Ke_CNTY) phục vụ Tab 0 (168 Xã/Phường)
  CSDL_TONG_DAN_ID: "1p-QuLpqwClvJOh3042IVv8m3zg4CqTBfqCwoTNoP5bI",

  // 4. ID 05 tệp Google Sheets báo cáo (đã lưu dưới dạng Google Trang tính)
  REPORT_FILES: {
    THONG_KE_3CS_ID: "1KufRXfUYgdWOKVGRmOLDQwKFhCb6RM_jF1g4ELSkFlo",   // Capnhatthongke2026_3CS_2026 (15 sheets)
    QUY_MO_ID: "1mjHcQDy8zbdOB7oqfeuwLpBtby5ysBgjjjJmR4nFa_A",         // Phan loai Quy mo trang trai 2026 (4 sheets)
    CNC_3CS_ID: "1mBsHugY0I4E1Nt7PC-J_tiv0ORB1-WxdnObjQmFynCw",        // BC_CSCN_CNC_TONGHOP_3CS_2026 (18 sheets)
    VIETGAHP_ID: "1iyx3Cvm05rC1-cg-458NPWpMTB7ICoC4xqDN8djYLw8",       // Danh sach co so VietGAHP (6 sheets)
    GIA_THANH_ID: "1qi3QctNBtD7_pQ-MPA-RR-RFio2v2wv0joEMMXW8CWU"       // Thang 11. Tinh gia thanh heo hoi - 2026 (15 sheets)
  }
};

// Bản đồ định tuyến Trạm KV -> Cơ sở (CS1..CS3) & Tên Sheet tương ứng
const STATION_ROUTING = {
  KV1: { cs: "CS1", name: "Trạm CNTY Khu vực 1", tkHeo: "HEO CS1", tkBo: "BO-De-Cuu CS1", tkGc: "GIA CAM CS1", cncHeo: "Heo CS1", cncBo: "Bò CS1", cncGc: "Gia cầm CS1" },
  KV2: { cs: "CS1", name: "Trạm CNTY Khu vực 2", tkHeo: "HEO CS1", tkBo: "BO-De-Cuu CS1", tkGc: "GIA CAM CS1", cncHeo: "Heo CS1", cncBo: "Bò CS1", cncGc: "Gia cầm CS1" },
  KV3: { cs: "CS1", name: "Trạm CNTY Khu vực 3", tkHeo: "HEO CS1", tkBo: "BO-De-Cuu CS1", tkGc: "GIA CAM CS1", cncHeo: "Heo CS1", cncBo: "Bò CS1", cncGc: "Gia cầm CS1" },
  KV4: { cs: "CS2", name: "Trạm CNTY Khu vực 4", tkHeo: "HEO CS2", tkBo: "BO-De-Cuu CS2", tkGc: "GIA CAM CS2", cncHeo: "DS Heo CS2", cncBo: "DS Bò CS2", cncGc: "DS Gà CS2" },
  KV5: { cs: "CS2", name: "Trạm CNTY Khu vực 5", tkHeo: "HEO CS2", tkBo: "BO-De-Cuu CS2", tkGc: "GIA CAM CS2", cncHeo: "DS Heo CS2", cncBo: "DS Bò CS2", cncGc: "DS Gà CS2" },
  KV6: { cs: "CS2", name: "Trạm CNTY Khu vực 6", tkHeo: "HEO CS2", tkBo: "BO-De-Cuu CS2", tkGc: "GIA CAM CS2", cncHeo: "DS Heo CS2", cncBo: "DS Bò CS2", cncGc: "DS Gà CS2" },
  KV7: { cs: "CS3", name: "Trạm CNTY Khu vực 7", tkHeo: "HEO CS3", tkBo: "BO-De-Cuu CS3", tkGc: "GIA CAM CS3", cncHeo: "DS heo CS3", cncBo: "DS Bò CS3", cncGc: " DS gia cầm CS3" },
  KV8: { cs: "CS3", name: "Trạm CNTY Khu vực 8", tkHeo: "HEO CS3", tkBo: "BO-De-Cuu CS3", tkGc: "GIA CAM CS3", cncHeo: "DS heo CS3", cncBo: "DS Bò CS3", cncGc: " DS gia cầm CS3" },
  KV9: { cs: "CS3", name: "Trạm CNTY Khu vực 9", tkHeo: "HEO CS3", tkBo: "BO-De-Cuu CS3", tkGc: "GIA CAM CS3", cncHeo: "DS heo CS3", cncBo: "DS Bò CS3", cncGc: " DS gia cầm CS3" }
};

// ============================================================================
// ĐỒNG BỘ PHÂN QUYỀN 05 CẤP & ĐƠN VỊ QLCN VỚI WEB APP 1
// ============================================================================
const PORTAL_ROLE_DEFAULTS = {
  "Quản trị viên": {
    scope: "CITY",
    canInvestigate: true,
    canApproveNew: true,
    canApproveEdit: true,
    canDirectEditConfirmed: true,
    canManageUsers: true,
    canChiCucTools: true
  },
  "Phòng Quản lý chăn nuôi": {
    scope: "CITY",
    canInvestigate: true,
    canApproveNew: true,
    canApproveEdit: true,
    canDirectEditConfirmed: true,
    canManageUsers: false,
    canChiCucTools: false
  },
  "Lãnh đạo trạm Khu vực": {
    scope: "STATION",
    canInvestigate: true,
    canApproveNew: true,
    canApproveEdit: true,
    canDirectEditConfirmed: true,
    canManageUsers: false,
    canChiCucTools: false
  },
  "Chuyên viên trạm Khu vực": {
    scope: "STATION",
    canInvestigate: true,
    canApproveNew: true,
    canApproveEdit: true,
    canDirectEditConfirmed: false,
    canManageUsers: false,
    canChiCucTools: false
  },
  "Nhân viên thú y": {
    scope: "STATION",
    canInvestigate: true,
    canApproveNew: false,
    canApproveEdit: false,
    canDirectEditConfirmed: false,
    canManageUsers: false,
    canChiCucTools: false
  }
};

function normalizePortalRole_(rawRole, username, stationCode) {
  const u = String(username || "").trim().toLowerCase();
  const r = String(rawRole || "").trim().toLowerCase();
  const st = String(stationCode || "").trim().toUpperCase();

  if (u === "admin" || r.indexOf("quản trị") !== -1 || st === "ALL") return "Quản trị viên";
  if (r.indexOf("phòng") !== -1 || r.indexOf("qlcn") !== -1 || r.indexOf("quản lý chăn nuôi") !== -1 || st === "QLCN") {
    return "Phòng Quản lý chăn nuôi";
  }
  if (r.indexOf("lãnh đạo") !== -1 || r.indexOf("trưởng trạm") !== -1 || r.indexOf("phó trạm") !== -1) {
    return "Lãnh đạo trạm Khu vực";
  }
  if (r.indexOf("chuyên viên") !== -1) {
    return "Chuyên viên trạm Khu vực";
  }
  if (r.indexOf("nhân viên") !== -1 || r.indexOf("thú y") !== -1) {
    return "Nhân viên thú y";
  }
  return "Chuyên viên trạm Khu vực";
}

function resolvePortalPermissions_(user) {
  if (!user) return null;
  const canonicalRole = normalizePortalRole_(user.role, user.username, user.stationCode);
  const base = JSON.parse(JSON.stringify(PORTAL_ROLE_DEFAULTS[canonicalRole] || PORTAL_ROLE_DEFAULTS["Nhân viên thú y"]));
  base.canonicalRole = canonicalRole;

  if (user.customPerms && typeof user.customPerms === "object") {
    Object.keys(user.customPerms).forEach(function(k) {
      if (typeof user.customPerms[k] === "boolean") {
        base[k] = user.customPerms[k];
      }
    });
  }
  const st = String(user.stationCode || "").trim().toUpperCase();
  if (st === "ALL" || st === "QLCN") base.scope = "CITY";
  return base;
}

function isCityWidePortalUnit_(stationCode) {
  const st = String(stationCode || "").trim().toUpperCase();
  return (st === "" || st === "ALL" || st === "QLCN");
}

function resolvePortalStationDisplay_(stationCode, rawStationName) {
  const st = String(stationCode || "KV1").trim().toUpperCase();
  if (rawStationName && String(rawStationName).trim() !== "") {
    return String(rawStationName).trim();
  }
  if (st === "ALL") return "Chi cục Chăn nuôi và Thú y TP.HCM";
  if (st === "QLCN") return "Phòng Quản lý chăn nuôi - Chi cục Chăn nuôi và Thú y TP.HCM";
  return "Trạm Chăn nuôi và Thú y Khu vực " + st.replace("KV", "");
}

function canEditPortalData_(user) {
  if (!user) return true;
  const perms = resolvePortalPermissions_(user);
  if (!perms) return false;
  return Boolean(perms.canInvestigate || perms.canApproveNew || perms.canApproveEdit || perms.canDirectEditConfirmed);
}

// ============================================================================
// HÀM KIỂM THỬ TOÀN DIỆN (CHỌN HÀM NÀY VÀ BẤM "CHẠY" ĐỂ TEST & CẤP QUYỀN)
// ============================================================================
function runFullSelfTest() {
  Logger.log("=== BAT DAU KIEM THU KET NOI 07 TEP GOOGLE SHEETS ===");
  const checks = [
    { label: "0. He thong chung (Tai_Khoan & Danh_Muc_Dia_Ban)", id: PORTAL_CONFIG.SYSTEM_SPREADSHEET_ID },
    { label: "0B. CSDL Tong dan 7 sheet (TAB2)", id: PORTAL_CONFIG.CSDL_TONG_DAN_ID },
    { label: "1. Tong dan 3CS", id: PORTAL_CONFIG.REPORT_FILES.THONG_KE_3CS_ID },
    { label: "2. Phan loai Quy mo", id: PORTAL_CONFIG.REPORT_FILES.QUY_MO_ID },
    { label: "3. Chan nuoi CNC", id: PORTAL_CONFIG.REPORT_FILES.CNC_3CS_ID },
    { label: "4. Danh sach VietGAHP", id: PORTAL_CONFIG.REPORT_FILES.VIETGAHP_ID },
    { label: "5. Gia thanh heo hoi", id: PORTAL_CONFIG.REPORT_FILES.GIA_THANH_ID }
  ];

  checks.forEach(function(item) {
    try {
      const ss = SpreadsheetApp.openById(item.id);
      const names = ss.getSheets().map(function(s) { return s.getName(); }).join(", ");
      Logger.log("[OK] " + item.label + " -> [" + ss.getName() + "] (" + ss.getSheets().length + " sheets): " + names);
    } catch (e) {
      Logger.log("[LOI] " + item.label + " (ID: " + item.id + ") -> " + e.message);
    }
  });

  Logger.log("=== KIEM THU TONG HOP SO LIEU (getConsolidatedPortalBundle) ===");
  const bundle = getConsolidatedPortalBundle("ALL", "");
  if (bundle.errors && bundle.errors.length > 0) {
    Logger.log("[CANH BAO DU LIEU]: " + JSON.stringify(bundle.errors));
  } else {
    Logger.log("[OK] Khong co loi doc du lieu nao tu cac tep bao cao!");
  }

  if (bundle.wardBreakdown) {
    const reportedWards = bundle.wardBreakdown.filter(function(w) { return w.hasReport; }).length;
    Logger.log(" - Tab 0 (168 Xa/Phuong): Tong " + bundle.wardBreakdown.length + " dia ban | Da co BC: " + reportedWards);
    if (bundle.wardBreakdown.length > 0) {
      Logger.log("   Mau dong 1: " + JSON.stringify(bundle.wardBreakdown[0]));
    }
  }
  if (bundle.herdSummary) {
    Logger.log(" - Ky bao cao: " + bundle.periodLabel);
    Logger.log(" - Tong dan Heo: " + bundle.herdSummary.heo.total + " con (" + bundle.herdSummary.heo.farms + " co so)");
    Logger.log(" - Tong dan Trau, Bo: " + bundle.herdSummary.trauBo.total + " con | De, Cuu: " + bundle.herdSummary.deCuu.total + " con");
    Logger.log(" - Tong dan Gia cam: " + bundle.herdSummary.giaCam.total + " con (" + bundle.herdSummary.giaCam.farms + " co so)");
  }
  if (bundle.cncSummary) {
    Logger.log(" - CNC Heo: " + bundle.cncSummary.heo.farms + " CS / " + bundle.cncSummary.heo.herd + " con (" + bundle.cncSummary.heo.pctOfCityHerd + "%)");
    Logger.log(" - CNC Gia cam: " + bundle.cncSummary.giaCam.farms + " CS / " + bundle.cncSummary.giaCam.herd + " con (" + bundle.cncSummary.giaCam.pctOfCityHerd + "%)");
  }
  if (bundle.vietgahpSummary) {
    Logger.log(" - VietGAHP con han: " + bundle.vietgahpSummary.totalValid + " CS | Tong dan: " + bundle.vietgahpSummary.totalValidHerd + " con | Thieu dan: " + bundle.vietgahpSummary.validMissingHerd);
  }
  if (bundle.costMarketSummary) {
    Logger.log(" - Gia thanh heo hoi: " + bundle.costMarketSummary.costPerKg + " d/kg | Gia ban: " + bundle.costMarketSummary.sellLow + "-" + bundle.costMarketSummary.sellHigh + " d/kg");
  }
  Logger.log("=== KET THUC KIEM THU ===");
}

function doGet(e) {
  const ssoUser = (e && e.parameter && e.parameter.ssoUser) ? String(e.parameter.ssoUser).trim() : "";
  let cssHtml = "";
  try {
    cssHtml = HtmlService.createHtmlOutputFromFile("CSS").getContent();
  } catch (err) {
    Logger.log("Khong tim thay tep CSS.html: " + err.message);
  }

  let rawHtml = HtmlService.createHtmlOutputFromFile("Index").getContent();
  const reInclude1 = new RegExp("<\\?!=\\s*include\\([^)]*\\);?\\s*\\?>", "gi");
  const reInclude2 = new RegExp("&lt;\\?!=\\s*include\\([^)]*\\);?\\s*\\?&gt;", "gi");

  rawHtml = rawHtml.replace(reInclude1, "").replace(reInclude2, "");
  if (cssHtml) {
    rawHtml = rawHtml.replace("</head>", cssHtml + "\n</head>");
  }

  rawHtml = rawHtml
    .split("<?= SSO_USER ?>").join(ssoUser)
    .split("&lt;?= SSO_USER ?&gt;").join(ssoUser)
    .split("<?= DIEU_TRA_URL ?>").join(PORTAL_CONFIG.DIEU_TRA_WEBAPP_URL)
    .split("&lt;?= DIEU_TRA_URL ?&gt;").join(PORTAL_CONFIG.DIEU_TRA_WEBAPP_URL);

  return HtmlService.createHtmlOutput(rawHtml)
    .setTitle("Quản lý Tổng đàn & Thống kê Chăn nuôi | Chi cục Chăn nuôi và Thú y TP.HCM")
    .setFaviconUrl("https://chicuccntyhcm.gov.vn/favicon.ico")
    .addMetaTag("viewport", "width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no")
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

function include(filename) {
  try {
    return HtmlService.createHtmlOutputFromFile(filename).getContent();
  } catch (e) {
    Logger.log("Canh bao include(" + filename + "): " + e.message);
    return "";
  }
}

function openReportSs_(key) {
  const props = PropertiesService.getScriptProperties();
  const id = (props.getProperty(key) || PORTAL_CONFIG.REPORT_FILES[key] || "").trim();
  if (!id || id.indexOf("DAN_ID_") !== -1) {
    throw new Error("Chưa cấu hình ID tệp Google Sheets cho: " + key);
  }
  try {
    return SpreadsheetApp.openById(id);
  } catch (e) {
    throw new Error("Không mở được Google Sheets (ID: " + id + "). Kiểm tra tệp đã lưu dưới dạng Google Trang tính chưa và tài khoản có quyền xem không. Chi tiết: " + e.message);
  }
}

function findSheetSmart_(ss, exactName, fallbackKeyword) {
  if (!ss) return null;
  const ws = ss.getSheetByName(exactName);
  if (ws) return ws;

  const targetNorm = String(exactName || "").trim().toLowerCase();
  const sheets = ss.getSheets();
  for (let i = 0; i < sheets.length; i++) {
    if (sheets[i].getName().trim().toLowerCase() === targetNorm) {
      return sheets[i];
    }
  }
  if (fallbackKeyword) {
    const kwNorm = String(fallbackKeyword).trim().toLowerCase();
    for (let i = 0; i < sheets.length; i++) {
      if (sheets[i].getName().trim().toLowerCase().indexOf(kwNorm) !== -1) {
        return sheets[i];
      }
    }
  }
  return null;
}

function toNum_(val) {
  if (typeof val === "number") return isNaN(val) ? 0 : val;
  const re = new RegExp("[^0-9.-]", "g");
  const s = String(val || "").replace(re, "");
  const n = parseFloat(s);
  return isNaN(n) ? 0 : n;
}

function colIndexToLetter_(colIdx) {
  let temp = colIdx;
  let letter = "";
  while (temp > 0) {
    let rem = (temp - 1) % 26;
    letter = String.fromCharCode(65 + rem) + letter;
    temp = Math.floor((temp - rem - 1) / 26);
  }
  return letter;
}

// ============================================================================
// 1. ĐĂNG NHẬP & ĐỒNG BỘ SSO TỪ TỆP HỆ THỐNG CHUNG (Tai_Khoan)
// ============================================================================
function loginPortalUser(username, password, isSsoBypass) {
  try {
    const sysSs = SpreadsheetApp.openById(PORTAL_CONFIG.SYSTEM_SPREADSHEET_ID);
    const ws = findSheetSmart_(sysSs, "Tai_Khoan", "tai_khoan");
    if (!ws) return { success: false, message: "Không tìm thấy bảng Tai_Khoan trong tệp Hệ thống!" };

    const lastCol = Math.max(ws.getLastColumn(), 10);
    const data = ws.getRange(1, 1, ws.getLastRow(), lastCol).getValues();
    const uClean = String(username || "").trim().toLowerCase();
    const pClean = String(password || "").trim();

    for (let i = 1; i < data.length; i++) {
      const rowUser = String(data[i][0] || "").trim().toLowerCase();
      const rowPass = String(data[i][1] || "").trim();
      const status = String(data[i][6] || "").trim();
      if (rowUser === uClean && (isSsoBypass === true || rowPass === pClean)) {
        if (status && status !== "Đang hoạt động") {
          return { success: false, message: "Tài khoản đang tạm khóa." };
        }
        let customPerms = null;
        const rawJson = String(data[i][9] || "").trim();
        if (rawJson && rawJson.indexOf("{") === 0) {
          try { customPerms = JSON.parse(rawJson); } catch (e) {}
        }
        const stCode = String(data[i][3] || "KV1").trim().toUpperCase();
        const canonicalRole = normalizePortalRole_(data[i][5], data[i][0], stCode);
        const userObj = {
          username: String(data[i][0]).trim(),
          fullName: String(data[i][2]).trim(),
          stationCode: stCode,
          stationName: resolvePortalStationDisplay_(stCode, data[i][4]),
          role: canonicalRole,
          customPerms: customPerms
        };
        userObj.effectivePerms = resolvePortalPermissions_(userObj);
        return { success: true, user: userObj };
      }
    }
    return { success: false, message: "Sai tên đăng nhập hoặc mật khẩu!" };
  } catch (e) {
    return { success: false, message: "Lỗi kết nối bảng Tài khoản: " + e.message };
  }
}

// ============================================================================
// 2. TỔNG HỢP DỮ LIỆU TỪ CẢ 05 TỆP BÁO CÁO & CSDL 168 XÃ/PHƯỜNG
// ============================================================================
function getAvailableCsdlPeriods_() {
  const periodSet = {};
  try {
    const ss = getCsdlSpreadsheet_();
    const sheetNames = ["CSDL_Heo", "CSDL_Trau_Bo", "CSDL_Gia_Cam", "CSDL_De_Cuu", "CSDL_Cho_Meo", "CSDL_Chim_Yen", "CSDL_Dong_Vat_Khac"];
    sheetNames.forEach(function(name) {
      const sh = ss.getSheetByName(name);
      if (!sh || sh.getLastRow() < 2) return;
      const vals = sh.getRange(2, 1, sh.getLastRow() - 1, 1).getDisplayValues();
      vals.forEach(function(r) {
        const p = String(r[0] || "").trim();
        if (/^\d{1,2}\/\d{4}$/.test(p)) {
          const parts = p.split("/");
          periodSet[parts[0].padStart(2, "0") + "/" + parts[1]] = true;
        }
      });
    });
  } catch (e) {}

  return Object.keys(periodSet).sort(function(a, b) {
    const pa = a.split("/");
    const pb = b.split("/");
    const valA = parseInt(pa[1], 10) * 100 + parseInt(pa[0], 10);
    const valB = parseInt(pb[1], 10) * 100 + parseInt(pb[0], 10);
    return valB - valA;
  });
}

function getConsolidatedPortalBundle(stationFilter, periodFilter) {
  const cleanPeriod = String(periodFilter || "").trim();
  const result = {
    success: true,
    updatedAt: Utilities.formatDate(new Date(), "GMT+7", "HH:mm:ss dd/MM/yyyy"),
    periodLabel: "",
    selectedPeriod: cleanPeriod,
    availablePeriods: getAvailableCsdlPeriods_(),
    errors: [],
    wardBreakdown: [],
    herdSummary: null,
    stationBreakdown: [],
    scaleSummary: [],
    cncSummary: null,
    vietgahpSummary: null,
    costMarketSummary: null
  };

  const rawFilter = String(stationFilter || "ALL").trim().toUpperCase();
  const stFilter = isCityWidePortalUnit_(rawFilter) ? "ALL" : rawFilter;

  // --- NGUỒN 0: TỔNG HỢP 168 XÃ / PHƯỜNG / ĐẶC KHU TỪ TAB2_CSDL_Tong_Dan_Thong_Ke_CNTY ---
  try {
    result.wardBreakdown = buildWardBreakdownFromCsdl_(stFilter, cleanPeriod);
  } catch (e0) {
    result.errors.push("CSDL 168 Xã/Phường: " + e0.message);
  }

  // --- NGUỒN 1: TỆP TỔNG ĐÀN 3 CƠ SỞ (15 SHEETS) ---
  try {
    const ss1 = openReportSs_("THONG_KE_3CS_ID");
    const wsHeo = findSheetSmart_(ss1, "HEO Gộp", "heo gộp");
    const wsTb = findSheetSmart_(ss1, "TRÂU, BÒ, DÊ, CỪU GỘP", "trâu, bò");
    const wsGc = findSheetSmart_(ss1, "GIA CẦM GỘP", "gia cầm gộp");
    const wsCm = findSheetSmart_(ss1, "CHÓ, MÈO GỘP", "chó, mèo");
    const wsYen = findSheetSmart_(ss1, "CHIM YẾN", "chim yến");
    const wsKhac = findSheetSmart_(ss1, "ĐV KHÁC", "đv khác");

    if (!wsHeo || !wsTb || !wsGc) {
      throw new Error("Thiếu sheet tổng hợp (HEO Gộp / TRÂU, BÒ, DÊ, CỪU GỘP / GIA CẦM GỘP) trong tệp Tổng đàn 3CS.");
    }

    result.periodLabel = String(wsHeo.getRange("A2").getDisplayValue() || "").trim() ||
      "Tuần thứ: 47 (từ ngày 18/11/2026 đến ngày 24/11/2026)";

    const hRow5 = wsHeo.getRange("A5:Q5").getValues()[0];
    const hHo = wsHeo.getRange("A6:Q6").getValues()[0];
    const hDn = wsHeo.getRange("A16:Q16").getValues()[0];

    const tbRow6 = wsTb.getRange("A6:V6").getValues()[0];
    const gcRow6 = wsGc.getRange("A6:T6").getValues()[0];
    const cmRow17 = wsCm ? wsCm.getRange("A17:N17").getValues()[0] : [];
    const yenRow17 = wsYen ? wsYen.getRange("A17:H17").getValues()[0] : [];

    result.herdSummary = {
      heo: {
        total: toNum_(hRow5[1]),
        noPiglet: toNum_(hRow5[2]),
        farms: toNum_(hRow5[3]),
        caiSua: toNum_(hRow5[4]),
        duc: toNum_(hRow5[5]) + toNum_(hRow5[7]),
        hauBiCai: toNum_(hRow5[6]),
        heoThit: toNum_(hRow5[8]),
        naiSinhSan: toNum_(hRow5[9]),
        theoMe: toNum_(hRow5[10]),
        samePeriod: toNum_(hRow5[11]),
        diffCon: toNum_(hRow5[12]),
        hoTotal: toNum_(hHo[1]),
        dnTotal: toNum_(hDn[1])
      },
      trauBo: {
        total: toNum_(tbRow6[1]),
        farms: toNum_(tbRow6[2]),
        trau: toNum_(tbRow6[6]),
        boTotal: toNum_(tbRow6[11]),
        boSuaCai: toNum_(tbRow6[7]),
        boSuaDuc: toNum_(tbRow6[8]),
        boLaiSind: toNum_(tbRow6[9]),
        boThit: toNum_(tbRow6[10]),
        samePeriod: toNum_(tbRow6[20])
      },
      deCuu: {
        total: toNum_(tbRow6[17]),
        farms: toNum_(tbRow6[16]),
        de: toNum_(tbRow6[14]),
        cuu: toNum_(tbRow6[15]),
        samePeriod: toNum_(tbRow6[21])
      },
      giaCam: {
        total: toNum_(gcRow6[1]),
        farms: toNum_(gcRow6[2]),
        ga: toNum_(gcRow6[4]) + toNum_(gcRow6[5]) + toNum_(gcRow6[6]) + toNum_(gcRow6[7]) + toNum_(gcRow6[8]),
        vit: toNum_(gcRow6[9]) + toNum_(gcRow6[10]) + toNum_(gcRow6[11]),
        cut: toNum_(gcRow6[13]),
        boCau: toNum_(gcRow6[3]),
        nganNgong: toNum_(gcRow6[12]),
        samePeriod: toNum_(gcRow6[15])
      },
      choMeo: {
        total: toNum_(cmRow17[3]),
        farms: toNum_(cmRow17[2]),
        cho: toNum_(cmRow17[5]),
        meo: toNum_(cmRow17[7])
      },
      chimYen: {
        owners: toNum_(yenRow17[2]),
        houses: toNum_(yenRow17[3]),
        yieldKg: toNum_(yenRow17[4])
      },
      dvKhac: readOtherAnimalsSummary_(wsKhac, stFilter)
    };

    const heoHoRows = wsHeo.getRange("A7:R15").getValues();
    const heoDnRows = wsHeo.getRange("A17:R25").getValues();
    const tbHoRows = wsTb.getRange("A8:R16").getValues();
    const tbDnRows = wsTb.getRange("A18:R26").getValues();
    const gcHoRows = wsGc.getRange("A8:T16").getValues();
    const gcDnRows = wsGc.getRange("A18:T26").getValues();
    const cmHoRows = wsCm ? wsCm.getRange("A8:N16").getValues() : [];
    const cmDnRows = wsCm ? wsCm.getRange("A18:N26").getValues() : [];
    const yenHoRows = wsYen ? wsYen.getRange("A8:H16").getValues() : [];
    const yenDnRows = wsYen ? wsYen.getRange("A18:H26").getValues() : [];
    const dvByStation = {};
    ((result.herdSummary.dvKhac && result.herdSummary.dvKhac.byStation) || []).forEach(function(d) {
      dvByStation[d.stationCode] = d;
    });
    function sum2_(a, b, idx) { return toNum_((a || [])[idx]) + toNum_((b || [])[idx]); }

    for (let i = 0; i < 9; i++) {
      const code = "KV" + (i + 1);
      if (stFilter !== "ALL" && stFilter !== code) continue;
      const cs = i < 3 ? "CS1" : (i < 6 ? "CS2" : "CS3");
      const progress = String(heoHoRows[i][17] || heoDnRows[i][17] || "").trim();

      result.stationBreakdown.push({
        stationCode: code,
        cs: cs,
        stationName: "Trạm CNTY Khu vực " + (i + 1),
        heoHo: toNum_(heoHoRows[i][1]),
        heoDn: toNum_(heoDnRows[i][1]),
        heoTotal: toNum_(heoHoRows[i][1]) + toNum_(heoDnRows[i][1]),
        trauBoTotal: toNum_(tbHoRows[i][1]) + toNum_(tbDnRows[i][1]),
        deCuuTotal: toNum_(tbHoRows[i][17]) + toNum_(tbDnRows[i][17]),
        giaCamTotal: toNum_(gcHoRows[i][1]) + toNum_(gcDnRows[i][1]),
        detail: {
          heo: { farms: sum2_(heoHoRows[i], heoDnRows[i], 3), caiSua: sum2_(heoHoRows[i], heoDnRows[i], 4),
                 duc: sum2_(heoHoRows[i], heoDnRows[i], 5) + sum2_(heoHoRows[i], heoDnRows[i], 7),
                 hauBiCai: sum2_(heoHoRows[i], heoDnRows[i], 6), heoThit: sum2_(heoHoRows[i], heoDnRows[i], 8),
                 naiSinhSan: sum2_(heoHoRows[i], heoDnRows[i], 9), theoMe: sum2_(heoHoRows[i], heoDnRows[i], 10) },
          trauBo: { farms: sum2_(tbHoRows[i], tbDnRows[i], 2), trau: sum2_(tbHoRows[i], tbDnRows[i], 6),
                    boSuaCai: sum2_(tbHoRows[i], tbDnRows[i], 7), boSuaDuc: sum2_(tbHoRows[i], tbDnRows[i], 8),
                    boLaiSind: sum2_(tbHoRows[i], tbDnRows[i], 9), boThit: sum2_(tbHoRows[i], tbDnRows[i], 10),
                    boTotal: sum2_(tbHoRows[i], tbDnRows[i], 11) },
          deCuu: { farms: sum2_(tbHoRows[i], tbDnRows[i], 16), de: sum2_(tbHoRows[i], tbDnRows[i], 14),
                   cuu: sum2_(tbHoRows[i], tbDnRows[i], 15) },
          giaCam: { farms: sum2_(gcHoRows[i], gcDnRows[i], 2), boCau: sum2_(gcHoRows[i], gcDnRows[i], 3),
                    ga: [4,5,6,7,8].reduce(function(a, c){ return a + sum2_(gcHoRows[i], gcDnRows[i], c); }, 0),
                    vit: [9,10,11].reduce(function(a, c){ return a + sum2_(gcHoRows[i], gcDnRows[i], c); }, 0),
                    nganNgong: sum2_(gcHoRows[i], gcDnRows[i], 12), cut: sum2_(gcHoRows[i], gcDnRows[i], 13) },
          choMeo: { farms: sum2_(cmHoRows[i], cmDnRows[i], 2), total: sum2_(cmHoRows[i], cmDnRows[i], 3),
                    choFarms: sum2_(cmHoRows[i], cmDnRows[i], 4), cho: sum2_(cmHoRows[i], cmDnRows[i], 5),
                    meoFarms: sum2_(cmHoRows[i], cmDnRows[i], 6), meo: sum2_(cmHoRows[i], cmDnRows[i], 7) },
          chimYen: { owners: sum2_(yenHoRows[i], yenDnRows[i], 2), houses: sum2_(yenHoRows[i], yenDnRows[i], 3),
                     yieldKg: sum2_(yenHoRows[i], yenDnRows[i], 4) },
          dvKhac: dvByStation[code] || { huouSao: 0, ngua: 0, tho: 0, khi: 0, vet: 0, ongMat: 0, ongDu: 0, ruoiLinhDen: 0, chon: 0 }
        },
        progress: progress || "Đang cập nhật"
      });
    }
  } catch (e1) {
    result.errors.push("Tệp Tổng đàn 3CS: " + e1.message);
  }

  // --- NGUỒN 2: TỆP PHÂN LOẠI QUY MÔ TRANG TRẠI (4 SHEETS) ---
  try {
    const ss2 = openReportSs_("QUY_MO_ID");
    const wsQm = findSheetSmart_(ss2, "PL QUY MÔ CHĂN NUÔI", "quy mô");
    if (!wsQm) throw new Error("Không tìm thấy sheet 'PL QUY MÔ CHĂN NUÔI'.");

    const qmRows = wsQm.getRange("B4:AP8").getValues();
    qmRows.forEach(function(r) {
      const species = String(r[0] || "").trim();
      if (!species) return;
      result.scaleSummary.push({
        species: species,
        nongHoFarms: toNum_(r[31]),   // AG
        nongHoHerd: toNum_(r[32]),    // AH
        nhoFarms: toNum_(r[33]),      // AI
        nhoHerd: toNum_(r[34]),       // AJ
        vuaFarms: toNum_(r[35]),      // AK
        vuaHerd: toNum_(r[36]),       // AL
        lonFarms: toNum_(r[37]),      // AM
        lonHerd: toNum_(r[38]),       // AN
        totalFarms: toNum_(r[39]),    // AO
        totalHerd: toNum_(r[40])      // AP
      });
    });
  } catch (e2) {
    result.errors.push("Tệp Phân loại Quy mô: " + e2.message);
  }

  // --- NGUỒN 3: TỆP CHĂN NUÔI CÔNG NGHỆ CAO (18 SHEETS) ---
  try {
    const ss3 = openReportSs_("CNC_3CS_ID");
    const wsCnc = findSheetSmart_(ss3, "CNC GỘP", "cnc gộp");
    if (!wsCnc) throw new Error("Không tìm thấy sheet 'CNC GỘP'.");

    const cncStations = wsCnc.getRange("A6:N14").getValues();
    const cncTotalRow = wsCnc.getRange("A15:N15").getValues()[0];

    const byStation = [];
    for (let i = 0; i < cncStations.length; i++) {
      const code = "KV" + (i + 1);
      if (stFilter !== "ALL" && stFilter !== code) continue;
      byStation.push({
        stationCode: code,
        heoFarms: toNum_(cncStations[i][2]),
        heoHerd: toNum_(cncStations[i][3]),
        boFarms: toNum_(cncStations[i][6]),
        boHerd: toNum_(cncStations[i][7]),
        gcFarms: toNum_(cncStations[i][10]),
        gcHerd: toNum_(cncStations[i][11])
      });
    }

    const baseHeo = result.herdSummary ? result.herdSummary.heo.total : 0;
    const baseBo = result.herdSummary ? result.herdSummary.trauBo.boTotal : 0;
    const baseGc = result.herdSummary ? result.herdSummary.giaCam.total : 0;

    const heoCncHerd = toNum_(cncTotalRow[3]);
    const boCncHerd = toNum_(cncTotalRow[7]);
    const gcCncHerd = toNum_(cncTotalRow[11]);

    result.cncSummary = {
      heo: {
        farms: toNum_(cncTotalRow[2]),
        herd: heoCncHerd,
        samePeriodFarms: toNum_(cncTotalRow[4]),
        samePeriodHerd: toNum_(cncTotalRow[5]),
        pctOfCityHerd: baseHeo > 0 ? Number(((heoCncHerd / baseHeo) * 100).toFixed(2)) : 0
      },
      bo: {
        farms: toNum_(cncTotalRow[6]),
        herd: boCncHerd,
        samePeriodFarms: toNum_(cncTotalRow[8]),
        samePeriodHerd: toNum_(cncTotalRow[9]),
        pctOfCityHerd: baseBo > 0 ? Number(((boCncHerd / baseBo) * 100).toFixed(2)) : 0
      },
      giaCam: {
        farms: toNum_(cncTotalRow[10]),
        herd: gcCncHerd,
        samePeriodFarms: toNum_(cncTotalRow[12]),
        samePeriodHerd: toNum_(cncTotalRow[13]),
        pctOfCityHerd: baseGc > 0 ? Number(((gcCncHerd / baseGc) * 100).toFixed(2)) : 0
      },
      byStation: byStation
    };
  } catch (e3) {
    result.errors.push("Tệp Chăn nuôi CNC: " + e3.message);
  }

  // --- NGUỒN 4: TỆP CHỨNG NHẬN VIETGAHP / HỮU CƠ (6 SHEETS) ---
  try {
    const ss4 = openReportSs_("VIETGAHP_ID");
    const wsVg = findSheetSmart_(ss4, "Rà soát cập nhật VietGAHP", "rà soát") || findSheetSmart_(ss4, "DANH SÁCH VIETGAHP", "danh sách vietgahp");
    if (!wsVg) throw new Error("Không tìm thấy sheet danh sách VietGAHP.");

    const lastRow = wsVg.getLastRow();
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const in30Days = new Date(today.getTime() + 30 * 24 * 3600 * 1000);

    let totalValid = 0, validHeo = 0, validGc = 0, validBo = 0;
    let validHeoHerd = 0, validGcHerd = 0, validMissingHerd = 0;
    let expiringSoonCount = 0, expiredCount = 0;
    const alertList = [];
    const digitRe = new RegExp("([0-9]+)");

    if (lastRow >= 5) {
      const rows = wsVg.getRange(5, 1, lastRow - 4, 17).getValues();
      rows.forEach(function(r, idx) {
        const name = String(r[2] || "").trim();
        if (!name) return;

        const kvRaw = String(r[6] || "").trim();
        const kvMatch = kvRaw.match(digitRe);
        const kvCode = kvMatch ? ("KV" + kvMatch[1]) : "";
        if (stFilter !== "ALL" && kvCode && stFilter !== kvCode) return;

        const expRaw = r[9];
        const product = String(r[10] || "").trim().toLowerCase();
        const herd = toNum_(r[14]);
        let expDate = null;
        if (expRaw instanceof Date) {
          expDate = new Date(expRaw.getFullYear(), expRaw.getMonth(), expRaw.getDate());
        } else if (expRaw) {
          const parsed = new Date(expRaw);
          if (!isNaN(parsed.getTime())) expDate = parsed;
        }

        const isExpired = expDate ? (expDate < today) : false;
        const isExpiringSoon = expDate ? (!isExpired && expDate <= in30Days) : false;

        if (isExpired) {
          expiredCount++;
        } else if (expDate) {
          totalValid++;
          if (product.indexOf("heo") !== -1) {
            validHeo++;
            validHeoHerd += herd;
          } else if (product.indexOf("gà") !== -1 || product.indexOf("vịt") !== -1 || product.indexOf("gia cầm") !== -1) {
            validGc++;
            validGcHerd += herd;
          } else if (product.indexOf("bò") !== -1) {
            validBo++;
          }

          if (herd <= 0) {
            validMissingHerd++;
            alertList.push({
              rowNum: idx + 5,
              name: name,
              station: kvCode || kvRaw,
              product: String(r[10] || ""),
              expDateStr: Utilities.formatDate(expDate, "GMT+7", "dd/MM/yyyy"),
              issue: "Còn hạn GCN nhưng chưa có tổng đàn"
            });
          } else if (isExpiringSoon) {
            expiringSoonCount++;
            alertList.push({
              rowNum: idx + 5,
              name: name,
              station: kvCode || kvRaw,
              product: String(r[10] || ""),
              expDateStr: Utilities.formatDate(expDate, "GMT+7", "dd/MM/yyyy"),
              issue: "Sắp hết hiệu lực (<= 30 ngày)"
            });
          }
        }
      });
    }

    result.vietgahpSummary = {
      totalValid: totalValid,
      validHeo: validHeo,
      validGc: validGc,
      validBo: validBo,
      validHeoHerd: validHeoHerd,
      validGcHerd: validGcHerd,
      totalValidHerd: validHeoHerd + validGcHerd,
      validMissingHerd: validMissingHerd,
      expiringSoonCount: expiringSoonCount,
      expiredCount: expiredCount,
      alertList: alertList.slice(0, 30)
    };
  } catch (e4) {
    result.errors.push("Tệp VietGAHP: " + e4.message);
  }

  // --- NGUỒN 5: TỆP TÍNH GIÁ THÀNH HEO HƠI & GIÁ THỊ TRƯỜNG (15 SHEETS) ---
  try {
    const ss5 = openReportSs_("GIA_THANH_ID");
    result.costMarketSummary = readCostAndMarketSummary_(ss5);
  } catch (e5) {
    result.errors.push("Tệp Giá thành heo hơi: " + e5.message);
  }

  return result;
}

// ============================================================================
// 2B. ĐỌC CHI TIẾT BÁO CÁO ĐỘNG VẬT KHÁC (SHEET "ĐV KHÁC" - 09 NHÓM & 09 TRẠM KV)
// ============================================================================
function readOtherAnimalsSummary_(wsKhac, stFilter) {
  if (!wsKhac) return null;
  const dateLabel = String(wsKhac.getRange("A2").getDisplayValue() || "").trim();
  const vals = wsKhac.getRange("A6:AF26").getValues();
  const disps = wsKhac.getRange("A6:AF26").getDisplayValues();

  const speciesDefs = [
    { key: "huouSao", name: "Hươu sao", unit: "con", herdCol: 2, farmCol: 3, prevHerdCol: 20, prevFarmCol: 21 },
    { key: "ngua", name: "Ngựa", unit: "con", herdCol: 4, farmCol: 5, prevHerdCol: 22, prevFarmCol: 23 },
    { key: "tho", name: "Thỏ", unit: "con", herdCol: 6, farmCol: 7, prevHerdCol: 24, prevFarmCol: 25 },
    { key: "khi", name: "Khỉ", unit: "con", herdCol: 8, farmCol: 9, prevHerdCol: 26, prevFarmCol: 27 },
    { key: "vet", name: "Vẹt", unit: "con", herdCol: 10, farmCol: 11, prevHerdCol: 28, prevFarmCol: 29 },
    { key: "ongMat", name: "Ong mật", unit: "đàn", herdCol: 12, farmCol: 13, prevHerdCol: 0, prevFarmCol: 0 },
    { key: "ongDu", name: "Ong dú", unit: "đàn", herdCol: 14, farmCol: 15, prevHerdCol: 0, prevFarmCol: 0 },
    { key: "ruoiLinhDen", name: "Ruồi lính đen", unit: "m²", herdCol: 16, farmCol: 17, prevHerdCol: 0, prevFarmCol: 0 },
    { key: "chon", name: "Chồn", unit: "con", herdCol: 18, farmCol: 19, prevHerdCol: 30, prevFarmCol: 31 }
  ];

  const speciesList = speciesDefs.map(function(sp) {
    const hc = sp.herdCol - 1;
    const fc = sp.farmCol - 1;
    let hoHerd = 0, hoFarms = 0, dnHerd = 0, dnFarms = 0, prevHerd = 0, prevFarms = 0;

    for (let i = 0; i < 9; i++) {
      const code = "KV" + (i + 1);
      if (stFilter !== "ALL" && stFilter !== code) continue;
      hoHerd += toNum_(vals[2 + i][hc]);
      hoFarms += toNum_(vals[2 + i][fc]);
      dnHerd += toNum_(vals[12 + i][hc]);
      dnFarms += toNum_(vals[12 + i][fc]);
      if (sp.prevHerdCol > 0) {
        prevHerd += toNum_(vals[2 + i][sp.prevHerdCol - 1]) + toNum_(vals[12 + i][sp.prevHerdCol - 1]);
        prevFarms += toNum_(vals[2 + i][sp.prevFarmCol - 1]) + toNum_(vals[12 + i][sp.prevFarmCol - 1]);
      }
    }

    return {
      key: sp.key,
      name: sp.name,
      unit: sp.unit,
      hoHerd: hoHerd,
      hoFarms: hoFarms,
      dnHerd: dnHerd,
      dnFarms: dnFarms,
      totalHerd: hoHerd + dnHerd,
      totalFarms: hoFarms + dnFarms,
      prevHerd: prevHerd,
      prevFarms: prevFarms
    };
  });

  const byStation = [];
  for (let i = 0; i < 9; i++) {
    const code = "KV" + (i + 1);
    if (stFilter !== "ALL" && stFilter !== code) continue;
    const rHo = vals[2 + i];
    const rDn = vals[12 + i];
    const progHo = String(disps[2 + i][31] || "").trim();
    const progDn = String(disps[12 + i][31] || "").trim();

    byStation.push({
      stationCode: code,
      stationName: "Trạm CNTY Khu vực " + (i + 1),
      huouSao: toNum_(rHo[1]) + toNum_(rDn[1]),
      ngua: toNum_(rHo[3]) + toNum_(rDn[3]),
      tho: toNum_(rHo[5]) + toNum_(rDn[5]),
      khi: toNum_(rHo[7]) + toNum_(rDn[7]),
      vet: toNum_(rHo[9]) + toNum_(rDn[9]),
      ongMat: toNum_(rHo[11]) + toNum_(rDn[11]),
      ongDu: toNum_(rHo[13]) + toNum_(rDn[13]),
      ruoiLinhDen: toNum_(rHo[15]) + toNum_(rDn[15]),
      chon: toNum_(rHo[17]) + toNum_(rDn[17]),
      progress: progHo || progDn || "Đang cập nhật"
    });
  }

  const byKey = {};
  speciesList.forEach(function(item) { byKey[item.key] = item; });

  return {
    dateLabel: dateLabel,
    huouSao: byKey.huouSao ? byKey.huouSao.totalHerd : 0,
    ngua: byKey.ngua ? byKey.ngua.totalHerd : 0,
    tho: byKey.tho ? byKey.tho.totalHerd : 0,
    khi: byKey.khi ? byKey.khi.totalHerd : 0,
    vet: byKey.vet ? byKey.vet.totalHerd : 0,
    ongMat: byKey.ongMat ? byKey.ongMat.totalHerd : 0,
    ongDu: byKey.ongDu ? byKey.ongDu.totalHerd : 0,
    ruoiLinhDen: byKey.ruoiLinhDen ? byKey.ruoiLinhDen.totalHerd : 0,
    chon: byKey.chon ? byKey.chon.totalHerd : 0,
    speciesList: speciesList,
    byStation: byStation
  };
}

// ============================================================================
// 2C. TỔNG HỢP THEO TỪNG "XÃ / PHƯỜNG / ĐẶC KHU" (168 ĐỊA BÀN) TỪ 7 SHEET CSDL_*
// ============================================================================
function getCsdlSpreadsheet_() {
  const props = PropertiesService.getScriptProperties();
  const id = (props.getProperty("CSDL_TONG_DAN_ID") || PORTAL_CONFIG.CSDL_TONG_DAN_ID || "").trim();
  if (id) {
    return SpreadsheetApp.openById(id);
  }
  return SpreadsheetApp.getActiveSpreadsheet();
}

function normWardKeyA_(val) {
  return String(val || "")
    .trim()
    .replace(/\s+/g, " ")
    .toLowerCase();
}

function normWardLabelA_(val) {
  const s = String(val || "").trim().replace(/\s+/g, " ");
  if (!s) return "";
  return s.replace(/(^|\s)\S/g, function(ch) {
    return ch.toUpperCase();
  });
}

function toNumA_(val) {
  if (val === null || val === undefined || val === "") return 0;
  if (typeof val === "number") return isNaN(val) ? 0 : val;
  let s = String(val).trim();
  if (/^\d{1,3}(\.\d{3})+(,\d+)?$/.test(s)) {
    s = s.replace(/\./g, "").replace(",", ".");
  } else {
    s = s.replace(/,/g, "");
  }
  const n = parseFloat(s);
  return isNaN(n) ? 0 : n;
}

function parseStationCodeStrict_(val) {
  const s = String(val || "").trim().toUpperCase();
  const m = s.match(/\bKV\s*([1-9])\b/) || s.match(/KHU\s*VỰC\s*([1-9])\b/);
  return m ? ("KV" + m[1]) : "";
}

function isLikelyWardText_(val) {
  const s = String(val || "").trim();
  if (!s || /^\d+$/.test(s)) return false;
  if (/^KV\s*[1-9]$/i.test(s)) return false;
  return true;
}

function loadMaster168Wards_() {
  const list = [];
  try {
    const sysSs = SpreadsheetApp.openById(PORTAL_CONFIG.SYSTEM_SPREADSHEET_ID);
    const ws = findSheetSmart_(sysSs, "Danh_Muc_Dia_Ban", "dia_ban");
    if (!ws || ws.getLastRow() < 2) return list;

    const lastCol = Math.min(ws.getLastColumn(), 10);
    const allRows = ws.getRange(1, 1, ws.getLastRow(), lastCol).getValues();
    const headerRow = allRows[0].map(function(h) { return String(h || "").trim().toLowerCase(); });

    let wardColIdx = -1;
    let stationColIdx = -1;

    for (let c = 0; c < headerRow.length; c++) {
      const h = headerRow[c];
      if (wardColIdx === -1 && (h.indexOf("phường") !== -1 || h.indexOf("xã") !== -1 || h.indexOf("địa bàn") !== -1 || h.indexOf("đặc khu") !== -1)) {
        wardColIdx = c;
      }
      if (stationColIdx === -1 && (h.indexOf("trạm") !== -1 || h.indexOf("khu vực") !== -1 || h === "kv" || h.indexOf("mã trạm") !== -1)) {
        stationColIdx = c;
      }
    }

    for (let i = 1; i < allRows.length; i++) {
      const r = allRows[i];
      let wardRaw = (wardColIdx !== -1 && isLikelyWardText_(r[wardColIdx])) ? String(r[wardColIdx]).trim() : "";
      let stCode = (stationColIdx !== -1) ? parseStationCodeStrict_(r[stationColIdx]) : "";

      if (!wardRaw || !stCode) {
        for (let c = 0; c < r.length; c++) {
          const cellStr = String(r[c] || "").trim();
          if (!cellStr) continue;
          const kv = parseStationCodeStrict_(cellStr);
          if (!stCode && kv) {
            stCode = kv;
          } else if (!wardRaw && isLikelyWardText_(cellStr) && !/^CS\s*[1-3]$/i.test(cellStr) && cellStr.indexOf("Trạm") === -1) {
            wardRaw = cellStr;
          }
        }
      }

      const wardName = normWardLabelA_(wardRaw);
      if (!wardName) continue;

      list.push({
        wardKey: normWardKeyA_(wardName),
        wardName: wardName,
        stationCode: stCode
      });
    }
  } catch (e) {
    Logger.log("Canh bao loadMaster168Wards_: " + e.message);
  }
  return list;
}

/**
 * Trả về mảng wardBreakdown đủ 168 Xã / Phường / Đặc khu (tổng hợp đủ cả 7 sheet CSDL_*)
 */
function buildWardBreakdownFromCsdl_(stationFilter, periodFilter) {
  const ss = getCsdlSpreadsheet_();
  if (!ss) return [];

  const stFilter = String(stationFilter || "ALL").trim().toUpperCase();
  const explicitPeriod = String(periodFilter || "").trim();
  let targetPeriod = explicitPeriod;

  const shHeo = ss.getSheetByName("CSDL_Heo");
  if (!targetPeriod) {
    // Kỳ mới nhất = kỳ lớn nhất còn lưu trong CSDL (không lấy dòng cuối:
    // dòng cuối có thể trống/khác định dạng làm bảng tụt về 0 khi đổi kỳ).
    const periods = getAvailableCsdlPeriods_();
    if (periods.length > 0) targetPeriod = periods[0];
  }

  function normPeriodToken_(val) {
    const s = String(val || "").trim().toLowerCase();
    if (!s) return "";
    const m = s.match(/^(\d{1,2})\/(\d{4})$/);
    if (m) return m[1].padStart(2, "0") + "/" + m[2];
    const mDate = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
    if (mDate) return mDate[2].padStart(2, "0") + "/" + mDate[3];
    return s;
  }

  let effectivePeriod = targetPeriod || "ALL";
  if (!explicitPeriod && effectivePeriod.toUpperCase() !== "ALL" && shHeo && shHeo.getLastRow() >= 2) {
    const pCol = shHeo.getRange(2, 1, shHeo.getLastRow() - 1, 1).getDisplayValues();
    const hasMatch = pCol.some(function(x) {
      return normPeriodToken_(x[0]) === normPeriodToken_(effectivePeriod);
    });
    if (!hasMatch) {
      effectivePeriod = "ALL";
    }
  }

  const wardMap = {};
  const masterList = loadMaster168Wards_();
  masterList.forEach(function(m) {
    if (stFilter !== "ALL" && m.stationCode && m.stationCode !== stFilter) return;
    wardMap[m.wardKey] = {
      wardName: m.wardName,
      stationCode: m.stationCode,
      hasReport: false,
      totalFarms: 0,
      heoTotal: 0,
      trauBoTotal: 0,
      deCuuTotal: 0,
      giaCamTotal: 0,
      choMeoTotal: 0,
      chimYenHouses: 0,
      dvKhacTotal: 0,
      heoFarms: 0, trauBoFarms: 0, deCuuFarms: 0, giaCamFarms: 0,
      choMeoFarms: 0, chimYenFarms: 0, dvKhacFarms: 0
    };
  });

  function getOrCreate_(rawWard, rawStation) {
    const key = normWardKeyA_(rawWard);
    if (!key) return null;
    const stCode = parseStationCodeStrict_(rawStation);
    if (stFilter !== "ALL" && stCode && stCode !== stFilter) return null;

    if (!wardMap[key]) {
      wardMap[key] = {
        wardName: normWardLabelA_(rawWard),
        stationCode: stCode || "",
        hasReport: false,
        totalFarms: 0,
        heoTotal: 0,
        trauBoTotal: 0,
        deCuuTotal: 0,
        giaCamTotal: 0,
        choMeoTotal: 0,
        chimYenHouses: 0,
        dvKhacTotal: 0
      };
    } else if (!wardMap[key].stationCode && stCode) {
      wardMap[key].stationCode = stCode;
    }
    return wardMap[key];
  }

  const targetPeriodNorm = normPeriodToken_(effectivePeriod);

  function matchPeriod_(cellDisp) {
    if (!targetPeriodNorm || targetPeriodNorm === "all") return true;
    const s = normPeriodToken_(cellDisp);
    return s !== "" && s === targetPeriodNorm; // dòng trống kỳ không tính vào kỳ cụ thể
  }

  // 1. CSDL_Heo
  if (shHeo && shHeo.getLastRow() >= 2) {
    const disps = shHeo.getRange(2, 1, shHeo.getLastRow() - 1, 8).getDisplayValues();
    disps.forEach(function(r) {
      if (!matchPeriod_(r[0])) return;
      const w = getOrCreate_(r[3], r[1]);
      if (!w) return;
      w.heoTotal += toNumA_(r[5]); // F tổng đàn
      w.heoFarms += toNumA_(r[6]); // G số hộ (không phải H heo nái)
      w.totalFarms += toNumA_(r[6]);
      w.hasReport = true;
    });
  }

  // 2. CSDL_Trau_Bo
  const shTb = ss.getSheetByName("CSDL_Trau_Bo");
  if (shTb && shTb.getLastRow() >= 2) {
    const disps = shTb.getRange(2, 1, shTb.getLastRow() - 1, 7).getDisplayValues();
    disps.forEach(function(r) {
      if (!matchPeriod_(r[0])) return;
      const w = getOrCreate_(r[3], r[1]);
      if (!w) return;
      w.trauBoTotal += toNumA_(r[5]);
      w.trauBoFarms += toNumA_(r[6]);
      w.totalFarms += toNumA_(r[6]);
      w.hasReport = true;
    });
  }

  // 3. CSDL_De_Cuu
  const shDc = ss.getSheetByName("CSDL_De_Cuu");
  if (shDc && shDc.getLastRow() >= 2) {
    const disps = shDc.getRange(2, 1, shDc.getLastRow() - 1, 7).getDisplayValues();
    disps.forEach(function(r) {
      if (!matchPeriod_(r[0])) return;
      const w = getOrCreate_(r[3], r[1]);
      if (!w) return;
      w.deCuuTotal += toNumA_(r[5]);
      w.deCuuFarms += toNumA_(r[6]);
      w.totalFarms += toNumA_(r[6]);
      w.hasReport = true;
    });
  }

  // 4. CSDL_Gia_Cam
  const shGc = ss.getSheetByName("CSDL_Gia_Cam");
  if (shGc && shGc.getLastRow() >= 2) {
    const disps = shGc.getRange(2, 1, shGc.getLastRow() - 1, 7).getDisplayValues();
    disps.forEach(function(r) {
      if (!matchPeriod_(r[0])) return;
      const w = getOrCreate_(r[3], r[1]);
      if (!w) return;
      w.giaCamTotal += toNumA_(r[5]);
      w.giaCamFarms += toNumA_(r[6]);
      w.totalFarms += toNumA_(r[6]);
      w.hasReport = true;
    });
  }

  // 5. CSDL_Cho_Meo (dò động theo tiêu đề dòng 1)
  const shCm = ss.getSheetByName("CSDL_Cho_Meo");
  if (shCm && shCm.getLastRow() >= 2) {
    const lastC = shCm.getLastColumn();
    const hdrCm = shCm.getRange(1, 1, 1, lastC).getDisplayValues()[0].map(function(h) { return String(h || "").trim().toLowerCase(); });
    let colHoCm = hdrCm.findIndex(function(h) { return h.indexOf("tổng số hộ") !== -1 || h.indexOf("hộ nuôi chó mèo") !== -1; });
    let colTdCm = hdrCm.findIndex(function(h) { return h.indexOf("tổng đàn chó mèo") !== -1; });
    if (colHoCm === -1) colHoCm = 6; // G số hộ
    if (colTdCm === -1) colTdCm = 5; // F tổng đàn

    const disps = shCm.getRange(2, 1, shCm.getLastRow() - 1, lastC).getDisplayValues();
    disps.forEach(function(r) {
      if (!matchPeriod_(r[0])) return;
      const w = getOrCreate_(r[3], r[1]);
      if (!w) return;
      w.choMeoTotal += toNumA_(r[colTdCm]);
      w.choMeoFarms += toNumA_(r[colHoCm]);
      w.totalFarms += toNumA_(r[colHoCm]);
      w.hasReport = true;
    });
  }

  // 6. CSDL_Chim_Yen (dò động theo tiêu đề dòng 1)
  const shCy = ss.getSheetByName("CSDL_Chim_Yen");
  if (shCy && shCy.getLastRow() >= 2) {
    const lastC = shCy.getLastColumn();
    const hdrCy = shCy.getRange(1, 1, 1, lastC).getDisplayValues()[0].map(function(h) { return String(h || "").trim().toLowerCase(); });
    let colChuYen = hdrCy.findIndex(function(h) { return h.indexOf("chủ nhà yến") !== -1 && h.indexOf("cùng kỳ") === -1; });
    let colNhaYen = hdrCy.findIndex(function(h) { return (h.indexOf("nhà nuôi") !== -1 || h.indexOf("số nhà yến") !== -1) && h.indexOf("cùng kỳ") === -1; });
    if (colNhaYen === -1) colNhaYen = 5; // F số nhà yến; không có cột chủ thì chủ = 0

    const disps = shCy.getRange(2, 1, shCy.getLastRow() - 1, lastC).getDisplayValues();
    disps.forEach(function(r) {
      if (!matchPeriod_(r[0])) return;
      const w = getOrCreate_(r[3], r[1]);
      if (!w) return;
      w.chimYenHouses += toNumA_(r[colNhaYen]);
      if (colChuYen !== -1) { w.chimYenFarms += toNumA_(r[colChuYen]); w.totalFarms += toNumA_(r[colChuYen]); }
      w.hasReport = true;
    });
  }

  // 7. CSDL_Dong_Vat_Khac (tổng hợp đủ cả đàn/số lượng và số hộ của 9 nhóm ĐV khác)
  const shDvk = ss.getSheetByName("CSDL_Dong_Vat_Khac");
  if (shDvk && shDvk.getLastRow() >= 2) {
    const disps = shDvk.getRange(2, 1, shDvk.getLastRow() - 1, 23).getDisplayValues();
    const herdColIdx = [5, 7, 9, 11, 13, 15, 17, 19, 21];
    const farmColIdx = [6, 8, 10, 12, 14, 16, 18, 20, 22];
    disps.forEach(function(r) {
      if (!matchPeriod_(r[0])) return;
      const w = getOrCreate_(r[3], r[1]);
      if (!w) return;
      let sumH = 0;
      let sumF = 0;
      herdColIdx.forEach(function(idx) { sumH += toNumA_(r[idx]); });
      farmColIdx.forEach(function(idx) { sumF += toNumA_(r[idx]); });
      w.dvKhacTotal += sumH;
      w.dvKhacFarms += sumF;
      w.totalFarms += sumF;
      w.hasReport = true;
    });
  }

  return Object.values(wardMap).sort(function(a, b) {
    return (a.stationCode || "").localeCompare(b.stationCode || "") ||
           a.wardName.localeCompare(b.wardName, "vi");
  });
}

// ============================================================================
// 3. ĐỌC & CẬP NHẬT GIÁ THÀNH SẢN XUẤT VÀ GIÁ THỊ TRƯỜNG HEO HƠI
// ============================================================================
function parseRangeMinMax_(rawStr) {
  const s = String(rawStr || "").trim();
  if (!s) return { min: 0, max: 0 };
  const parts = s.split("-");
  const p1 = toNum_(parts[0]);
  const p2 = parts.length > 1 ? toNum_(parts[1]) : p1;
  return { min: p1, max: p2 };
}

function readCostAndMarketSummary_(ss5) {
  const wsTrai1 = findSheetSmart_(ss5, "TRẠI 1", "trại 1");
  if (!wsTrai1) throw new Error("Không tìm thấy sheet 'TRẠI 1' trong tệp Giá thành heo hơi.");

  const wsPrev = findSheetSmart_(ss5, "TRẠI 1 (Tháng trước)", "tháng trước");

  const weekOrder = ["Tuần 4+", "Tuần 4", "Tuần 3", "Tuần 2", "Tuần 1"];
  let wsLatest = null;
  let wsPrevWeek = null;
  for (let i = 0; i < weekOrder.length; i++) {
    const candidate = findSheetSmart_(ss5, weekOrder[i], weekOrder[i]);
    if (candidate && String(candidate.getRange("D7").getDisplayValue() || "").trim() !== "") {
      if (!wsLatest) {
        wsLatest = candidate;
      } else if (!wsPrevWeek) {
        wsPrevWeek = candidate;
        break;
      }
    }
  }

  const breedRangeStr = String(wsTrai1.getRange("L63").getDisplayValue() || "2.600.000-3.200.000").trim();
  const breedMinMax = parseRangeMinMax_(breedRangeStr);
  const breedAvg = Math.round(toNum_(wsTrai1.getRange("K63").getValue()));
  const feedAvg = Math.round(toNum_(wsTrai1.getRange("K64").getValue()));
  const costPerKg = Math.round(toNum_(wsTrai1.getRange("D65").getValue()));
  const costPerPig = Math.round(toNum_(wsTrai1.getRange("D64").getValue()));

  const prevCostPerKg = wsPrev ? Math.round(toNum_(wsPrev.getRange("D65").getValue())) : 0;
  const prevFeedAvg = wsPrev ? Math.round(toNum_(wsPrev.getRange("W68").getValue() || wsPrev.getRange("K64").getValue())) : 0;
  const prevBreedAvg = wsPrev ? Math.round(toNum_(wsPrev.getRange("K63").getValue())) : 0;

  const curSellStr = wsLatest ? String(wsLatest.getRange("D7").getDisplayValue() || "").trim() : "";
  const prevSellStr = wsPrevWeek ? String(wsPrevWeek.getRange("D7").getDisplayValue() || "").trim() : "";
  const curSell = parseRangeMinMax_(curSellStr);
  const prevSell = parseRangeMinMax_(prevSellStr);

  const costRows = wsTrai1.getRange("B54:F61").getValues();
  const breakdown = [];
  const totalCost = toNum_(costRows[7][4]);
  for (let i = 0; i < 7; i++) {
    const amt = toNum_(costRows[i][4]);
    breakdown.push({
      item: String(costRows[i][0] || "").trim(),
      qty: toNum_(costRows[i][1]),
      unitPrice: Math.round(toNum_(costRows[i][2])),
      amount: Math.round(amt),
      pct: totalCost > 0 ? Number(((amt / totalCost) * 100).toFixed(2)) : 0
    });
  }

  const marketItems = [];
  if (wsLatest) {
    wsLatest.getRange("A4:D22").getDisplayValues().forEach(function(r) {
      if (String(r[1] || "").trim()) {
        marketItems.push({ stt: r[0], product: r[1], unit: r[2], price: r[3] });
      }
    });
  }

  return {
    reportDate: wsLatest ? String(wsLatest.getRange("A2").getDisplayValue() || "").trim() : "",
    breedMin: breedMinMax.min,
    breedMax: breedMinMax.max,
    breedAvg: breedAvg,
    prevBreedAvg: prevBreedAvg,
    feedAvg: feedAvg,
    prevFeedAvg: prevFeedAvg,
    costPerKg: costPerKg,
    prevCostPerKg: prevCostPerKg,
    costPerPig: costPerPig,
    sellLow: curSell.min,
    sellHigh: curSell.max,
    prevSellLow: prevSell.min,
    prevSellHigh: prevSell.max,
    lossAtLow: curSell.min > 0 ? (curSell.min - costPerKg) : 0,
    lossAtHigh: curSell.max > 0 ? (curSell.max - costPerKg) : 0,
    prevLossAtLow: prevSell.min > 0 ? (prevSell.min - prevCostPerKg) : 0,
    prevLossAtHigh: prevSell.max > 0 ? (prevSell.max - prevCostPerKg) : 0,
    totalCost: Math.round(totalCost),
    breakdown: breakdown,
    marketItems: marketItems
  };
}

function updateWeeklyMarketPrices(payload) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    if (payload && payload.user && !canEditPortalData_(payload.user)) {
      return { success: false, message: "🔒 Tài khoản của bạn không có quyền cập nhật bảng giá thị trường." };
    }
    const ss5 = openReportSs_("GIA_THANH_ID");
    const sheetName = payload.weekSheet || "Tuần 1";
    const ws = findSheetSmart_(ss5, sheetName, sheetName);
    if (!ws) return { success: false, message: "Không tìm thấy sheet: " + sheetName };

    if (payload.dateLabel) ws.getRange("A2").setValue(payload.dateLabel);
    if (payload.heoGiong) ws.getRange("D4").setValue(payload.heoGiong);
    if (payload.heoThitDn) ws.getRange("D6").setValue(payload.heoThitDn);
    if (payload.heoThitHo) ws.getRange("D7").setValue(payload.heoThitHo);
    if (payload.cam551) ws.getRange("D16").setValue(payload.cam551);
    if (payload.cam552) ws.getRange("D17").setValue(payload.cam552);
    if (payload.cam550) ws.getRange("D20").setValue(payload.cam550);

    SpreadsheetApp.flush();
    return {
      success: true,
      message: "Đã cập nhật bảng giá " + sheetName + "! Bảng tính giá thành TRẠI 1 đã tự động tính lại."
    };
  } catch (e) {
    return { success: false, message: "Lỗi cập nhật giá tuần: " + e.message };
  } finally {
    lock.releaseLock();
  }
}

// ============================================================================
// 4. CẬP NHẬT KỲ BÁO CÁO (TUẦN / TỪ NGÀY - ĐẾN NGÀY) ĐỒNG BỘ TRÊN CÁC TỆP
// ============================================================================
function updateReportPeriodAcrossFiles(payload) {
  const lock = LockService.getScriptLock();
  lock.waitLock(25000);
  try {
    if (payload && payload.user && !canEditPortalData_(payload.user)) {
      return { success: false, message: "🔒 Tài khoản của bạn không có quyền cập nhật kỳ báo cáo." };
    }
    const periodText = String(payload.periodText || "").trim();
    const weekNum = String(payload.weekNum || "").trim();
    const toDate = String(payload.toDate || "").trim();
    const scope = String(payload.scope || "ALL_FILES").trim();

    if (!periodText) {
      return { success: false, message: "Vui lòng nhập nội dung Kỳ báo cáo (VD: Tuần thứ: 47 (từ ngày 18/11/2026 đến ngày 24/11/2026))." };
    }

    const updatedLog = [];

    if (scope === "ALL_FILES" || scope === "THONG_KE_3CS_ID") {
      const ss1 = openReportSs_("THONG_KE_3CS_ID");
      const wsHeoGop = findSheetSmart_(ss1, "HEO Gộp", "heo gộp");
      if (wsHeoGop) {
        wsHeoGop.getRange("A2").setValue(periodText);
        updatedLog.push("HEO Gộp!A2");
      }
      const wsHeoCs2 = findSheetSmart_(ss1, "HEO CS2", "heo cs2");
      if (wsHeoCs2 && !wsHeoCs2.getRange("A2").getFormula()) {
        wsHeoCs2.getRange("A2").setValue(periodText);
        updatedLog.push("HEO CS2!A2");
      }
      if (weekNum) {
        const wsYen = findSheetSmart_(ss1, "CHIM YẾN", "chim yến");
        if (wsYen && !wsYen.getRange("A2").getFormula()) {
          wsYen.getRange("A2").setValue("(Tuần " + weekNum + "/2026)");
        }
      }
      if (toDate) {
        const wsKhac = findSheetSmart_(ss1, "ĐV KHÁC", "đv khác");
        if (wsKhac && !wsKhac.getRange("A2").getFormula()) {
          wsKhac.getRange("A2").setValue("(Tính đến ngày " + toDate + ")");
        }
      }
    }

    if (scope === "ALL_FILES" || scope === "CNC_3CS_ID") {
      const ss3 = openReportSs_("CNC_3CS_ID");
      const wsCncGop = findSheetSmart_(ss3, "CNC GỘP", "cnc gộp");
      const shortCncLabel = weekNum ? ("TUẦN " + weekNum + " - 2026") : periodText;
      if (wsCncGop && !wsCncGop.getRange("D2").getFormula()) {
        wsCncGop.getRange("D2").setValue(shortCncLabel);
        updatedLog.push("CNC GỘP!D2");
      }
    }

    if (scope === "ALL_FILES" || scope === "VIETGAHP_ID") {
      const ss4 = openReportSs_("VIETGAHP_ID");
      const shortVgLabel = weekNum ? ("Tuần " + weekNum + "/2026") : periodText;
      ["DANH SÁCH VIETGAHP", "Rà soát cập nhật VietGAHP"].forEach(function(sName) {
        const wsVg = findSheetSmart_(ss4, sName, sName);
        if (wsVg && !wsVg.getRange("C2").getFormula()) {
          wsVg.getRange("C2").setValue(shortVgLabel);
          updatedLog.push(sName + "!C2");
        }
      });
    }

    if (scope === "ALL_FILES" || scope === "QUY_MO_ID") {
      const ss2 = openReportSs_("QUY_MO_ID");
      const wsQm = findSheetSmart_(ss2, "PL QUY MÔ CHĂN NUÔI", "quy mô");
      if (wsQm && weekNum && !wsQm.getRange("A9").getFormula()) {
        const monthPart = toDate && toDate.split("/").length >= 2 ? toDate.split("/")[1] : "";
        wsQm.getRange("A9").setValue("Tuần " + weekNum + (monthPart ? (" . THÁNG " + monthPart) : ""));
        updatedLog.push("PL QUY MÔ CHĂN NUÔI!A9");
      }
    }

    SpreadsheetApp.flush();
    return {
      success: true,
      periodLabel: periodText,
      message: "Đã cập nhật Kỳ báo cáo [" + periodText + "] thành công (" + updatedLog.join(", ") + ")!"
    };
  } catch (e) {
    return { success: false, message: "Lỗi cập nhật Kỳ báo cáo: " + e.message };
  } finally {
    lock.releaseLock();
  }
}

function writeNonFormulaCells_(ws, row, startCol, values) {
  const range = ws.getRange(row, startCol, 1, values.length);
  const formulas = range.getFormulas()[0];
  const currentVals = range.getValues()[0];
  const merged = values.map(function(val, idx) {
    return formulas[idx] ? currentVals[idx] : val;
  });
  range.setValues([merged]);
}

// ============================================================================
// 5. DANH MỤC & TRÌNH ĐỌC/GHI TRỰC TIẾP TẤT CẢ SHEET CHI TIẾT (TRỪ SHEET GỘP)
// ============================================================================
const EDITABLE_SHEETS_CATALOG = {
  THONG_KE_3CS_ID: [
    { sheet: "HEO CS1", label: "Tổng đàn Heo — Cơ sở 1 (KV1–KV3)", headerRows: [4], dataStartRow: 5, maxDataRow: 25, kvCol: 1, canAddRow: false },
    { sheet: "HEO CS2", label: "Tổng đàn Heo — Cơ sở 2 (KV4–KV6)", headerRows: [4], dataStartRow: 5, maxDataRow: 25, kvCol: 1, canAddRow: false },
    { sheet: "HEO CS3", label: "Tổng đàn Heo — Cơ sở 3 (KV7–KV9)", headerRows: [4], dataStartRow: 5, maxDataRow: 25, kvCol: 1, canAddRow: false },
    { sheet: "BO-De-Cuu CS1", label: "Trâu, Bò, Dê, Cừu — Cơ sở 1 (KV1–KV3)", headerRows: [4, 5], dataStartRow: 6, maxDataRow: 26, kvCol: 1, canAddRow: false },
    { sheet: "BO-De-Cuu CS2", label: "Trâu, Bò, Dê, Cừu — Cơ sở 2 (KV4–KV6)", headerRows: [4, 5], dataStartRow: 6, maxDataRow: 26, kvCol: 1, canAddRow: false },
    { sheet: "BO-De-Cuu CS3", label: "Trâu, Bò, Dê, Cừu — Cơ sở 3 (KV7–KV9)", headerRows: [4, 5], dataStartRow: 6, maxDataRow: 26, kvCol: 1, canAddRow: false },
    { sheet: "GIA CAM CS1", label: "Tổng đàn Gia cầm — Cơ sở 1 (KV1–KV3)", headerRows: [4, 5], dataStartRow: 6, maxDataRow: 26, kvCol: 1, canAddRow: false },
    { sheet: "GIA CAM CS2", label: "Tổng đàn Gia cầm — Cơ sở 2 (KV4–KV6)", headerRows: [4, 5], dataStartRow: 6, maxDataRow: 26, kvCol: 1, canAddRow: false },
    { sheet: "GIA CAM CS3", label: "Tổng đàn Gia cầm — Cơ sở 3 (KV7–KV9)", headerRows: [4, 5], dataStartRow: 6, maxDataRow: 26, kvCol: 1, canAddRow: false },
    { sheet: "CHÓ, MÈO GỘP", label: "Đàn Chó, Mèo (9 Trạm KV1–KV9)", headerRows: [5, 6, 7], dataStartRow: 8, maxDataRow: 17, kvCol: 2, canAddRow: false },
    { sheet: "CHIM YẾN", label: "Nhà nuôi Chim Yến (9 Trạm KV & Côn Đảo)", headerRows: [5, 6], dataStartRow: 7, maxDataRow: 17, kvCol: 2, canAddRow: false },
    { sheet: "ĐV KHÁC", label: "Động vật khác (Hươu, Ngựa, Thỏ, Ong, Chồn...)", headerRows: [4, 5], dataStartRow: 6, maxDataRow: 26, kvCol: 1, canAddRow: false }
  ],
  CNC_3CS_ID: [
    { sheet: "CNC CS2", label: "Tổng hợp CNC — Cơ sở 2 (KV4, KV5, KV6)", headerRows: [2, 3], dataStartRow: 4, maxDataRow: 14, kvCol: 0, canAddRow: false },
    { sheet: "CNC CS3", label: "Tổng hợp CNC — Cơ sở 3 (KV7, KV8, KV9)", headerRows: [4, 5], dataStartRow: 6, maxDataRow: 19, kvCol: 0, canAddRow: false },
    { sheet: "Heo CS1", label: "DS Cơ sở Heo CNC — Cơ sở 1 (KV1–KV3)", headerRows: [2], dataStartRow: 3, maxDataRow: 0, kvCol: 2, canAddRow: true },
    { sheet: "Bò CS1", label: "DS Cơ sở Bò CNC — Cơ sở 1 (KV1–KV3)", headerRows: [3, 4], dataStartRow: 5, maxDataRow: 0, kvCol: 2, canAddRow: true },
    { sheet: "Gia cầm CS1", label: "DS Cơ sở Gia cầm CNC — Cơ sở 1 (KV1–KV3)", headerRows: [3, 4], dataStartRow: 5, maxDataRow: 0, kvCol: 2, canAddRow: true },
    { sheet: "DS Heo CS2", label: "DS Cơ sở Heo CNC — Cơ sở 2 (KV4–KV6)", headerRows: [2, 3], dataStartRow: 4, maxDataRow: 0, kvCol: 13, canAddRow: true },
    { sheet: "DS Bò CS2", label: "DS Cơ sở Bò CNC — Cơ sở 2 (KV4–KV6)", headerRows: [2, 3], dataStartRow: 4, maxDataRow: 0, kvCol: 0, canAddRow: true },
    { sheet: "DS Gà CS2", label: "DS Cơ sở Gà CNC — Cơ sở 2 (KV4–KV6)", headerRows: [2, 3], dataStartRow: 4, maxDataRow: 0, kvCol: 10, canAddRow: true },
    { sheet: "DS Vịt CS2", label: "DS Cơ sở Vịt CNC — Cơ sở 2 (KV4–KV6)", headerRows: [2, 3], dataStartRow: 4, maxDataRow: 0, kvCol: 8, canAddRow: true },
    { sheet: "DS heo CS3", label: "DS Cơ sở Heo CNC — Cơ sở 3 (KV7–KV9)", headerRows: [4], dataStartRow: 5, maxDataRow: 0, kvCol: 6, canAddRow: true },
    { sheet: "DS Bò CS3", label: "DS Cơ sở Bò CNC — Cơ sở 3 (KV7–KV9)", headerRows: [3], dataStartRow: 4, maxDataRow: 0, kvCol: 2, canAddRow: true },
    { sheet: " DS gia cầm CS3", label: "DS Cơ sở Gia cầm CNC — Cơ sở 3 (KV7–KV9)", headerRows: [3], dataStartRow: 4, maxDataRow: 0, kvCol: 6, canAddRow: true }
  ],
  VIETGAHP_ID: [
    { sheet: "DANH SÁCH VIETGAHP", label: "Danh sách VietGAHP gốc (Nguồn tổng hợp VIETGAHP GOP)", headerRows: [3], dataStartRow: 5, maxDataRow: 0, kvCol: 7, canAddRow: true },
    { sheet: "Rà soát cập nhật VietGAHP", label: "Bảng Rà soát cập nhật VietGAHP hàng tháng", headerRows: [3], dataStartRow: 5, maxDataRow: 0, kvCol: 7, canAddRow: true },
    { sheet: "Bản sao của DANH SÁCH VIETGAHP", label: "Bản lưu đối chiếu Danh sách VietGAHP", headerRows: [3], dataStartRow: 5, maxDataRow: 0, kvCol: 6, canAddRow: false }
  ],
  QUY_MO_ID: [
    { sheet: "PL QUY MÔ CHĂN NUÔI", label: "Bảng Phân loại Quy mô chăn nuôi (TP.HCM)", headerRows: [1, 2, 3], dataStartRow: 4, maxDataRow: 9, kvCol: 0, canAddRow: false },
    { sheet: "BD số liệu", label: "Chi tiết Quy mô theo KV4, KV5, KV6 (BD số liệu)", headerRows: [2, 3], dataStartRow: 4, maxDataRow: 35, kvCol: 1, canAddRow: false }
  ],
  GIA_THANH_ID: [
    { sheet: "Tuần 1", label: "Bảng giá thị trường — Tuần 1", headerRows: [3], dataStartRow: 4, maxDataRow: 22, kvCol: 0, canAddRow: false },
    { sheet: "Tuần 2", label: "Bảng giá thị trường — Tuần 2", headerRows: [3], dataStartRow: 4, maxDataRow: 22, kvCol: 0, canAddRow: false },
    { sheet: "Tuần 3", label: "Bảng giá thị trường — Tuần 3", headerRows: [3], dataStartRow: 4, maxDataRow: 22, kvCol: 0, canAddRow: false },
    { sheet: "Tuần 4", label: "Bảng giá thị trường — Tuần 4", headerRows: [3], dataStartRow: 4, maxDataRow: 22, kvCol: 0, canAddRow: false },
    { sheet: "Tuần 4+", label: "Bảng giá thị trường — Tuần 4+", headerRows: [3], dataStartRow: 4, maxDataRow: 22, kvCol: 0, canAddRow: false },
    { sheet: "TRẠI 1", label: "Chi phí & Năng suất tính giá thành (TRẠI 1)", headerRows: [53], dataStartRow: 54, maxDataRow: 61, kvCol: 0, canAddRow: false }
  ]
};

function getEditableSheetsCatalog() {
  return EDITABLE_SHEETS_CATALOG;
}

function getEditableSheetGrid(fileKey, sheetName, stationFilter, searchKeyword) {
  try {
    const list = EDITABLE_SHEETS_CATALOG[fileKey] || [];
    const meta = list.find(function(x) { return x.sheet === sheetName; }) || {
      sheet: sheetName, headerRows: [3], dataStartRow: 4, maxDataRow: 0, kvCol: 0, canAddRow: true
    };

    const ss = openReportSs_(fileKey);
    const ws = findSheetSmart_(ss, meta.sheet, meta.sheet.trim());
    if (!ws) return { success: false, message: "Không tìm thấy sheet: " + meta.sheet };

    const lastRow = ws.getLastRow();
    const lastCol = Math.min(ws.getLastColumn(), 36);
    if (lastRow < meta.dataStartRow || lastCol < 1) {
      return { success: false, message: "Sheet chưa có dữ liệu cấu trúc." };
    }

    const sheetPeriod = String(ws.getRange("A2").getDisplayValue() || "").trim();

    const headers = [];
    const hdrValues = meta.headerRows.map(function(r) {
      return ws.getRange(r, 1, 1, lastCol).getDisplayValues()[0];
    });
    const lastParentByRow = meta.headerRows.map(function() { return ""; });

    for (let c = 0; c < lastCol; c++) {
      const parts = [];
      for (let h = 0; h < hdrValues.length; h++) {
        let cellTxt = String(hdrValues[h][c] || "").replace(/\s+/g, " ").trim();
        if (cellTxt) {
          lastParentByRow[h] = cellTxt;
        } else if (h < hdrValues.length - 1 && lastParentByRow[h]) {
          cellTxt = lastParentByRow[h];
        }
        if (cellTxt && parts.indexOf(cellTxt) === -1) {
          parts.push(cellTxt);
        }
      }
      const colLetter = colIndexToLetter_(c + 1);
      headers.push({
        colIndex: c + 1,
        colLetter: colLetter,
        title: parts.length > 0 ? parts.join(" — ") : ("Cột " + colLetter)
      });
    }

    const endRow = meta.maxDataRow > 0 ? Math.min(lastRow, meta.maxDataRow) : lastRow;
    const numRows = endRow - meta.dataStartRow + 1;
    const rawVals = ws.getRange(meta.dataStartRow, 1, numRows, lastCol).getValues();
    const dispVals = ws.getRange(meta.dataStartRow, 1, numRows, lastCol).getDisplayValues();
    const formulas = ws.getRange(meta.dataStartRow, 1, numRows, lastCol).getFormulas();

    const rawFilter = String(stationFilter || "ALL").trim().toUpperCase();
    const stFilter = isCityWidePortalUnit_(rawFilter) ? "ALL" : rawFilter;
    const kvDigit = stFilter.indexOf("KV") === 0 ? stFilter.replace("KV", "") : "";
    const kwClean = String(searchKeyword || "").trim().toLowerCase();

    const rowsOut = [];
    let currentGroupKv = "";

    for (let i = 0; i < numRows; i++) {
      const sheetRowNum = meta.dataStartRow + i;
      const rVal = rawVals[i];
      const rDisp = dispVals[i];
      const rFrm = formulas[i];

      const hasAnyContent = rDisp.some(function(v) { return String(v || "").trim() !== ""; });
      if (!hasAnyContent) continue;

      const firstCell = String(rDisp[0] || "").trim();
      const isSectionRow = (firstCell === "TC" || firstCell === "Tổng" || firstCell === "Tổng cộng" ||
        firstCell.indexOf("I/.") === 0 || firstCell.indexOf("II/") === 0);

      if (meta.kvCol > 0 && kvDigit && !isSectionRow) {
        const kvCell = String(rDisp[meta.kvCol - 1] || "").trim().toUpperCase();
        if (meta.sheet === "BD số liệu") {
          if (kvCell.indexOf("KV") === 0) currentGroupKv = kvCell;
          if (currentGroupKv && currentGroupKv !== stFilter) continue;
        } else if (kvCell) {
          const matchKv = (kvCell === kvDigit) ||
            (kvCell.indexOf("KV" + kvDigit) !== -1) ||
            (kvCell.indexOf("KHU VỰC " + kvDigit) !== -1);
          if (!matchKv) continue;
        }
      }

      if (kwClean && !isSectionRow) {
        const rowJoined = rDisp.join(" ").toLowerCase();
        if (rowJoined.indexOf(kwClean) === -1) continue;
      }

      const cells = [];
      for (let c = 0; c < lastCol; c++) {
        let outVal = rVal[c];
        if (outVal instanceof Date) {
          outVal = Utilities.formatDate(outVal, "GMT+7", "yyyy-MM-dd");
        }
        cells.push({
          colIndex: c + 1,
          value: outVal === null || outVal === undefined ? "" : outVal,
          display: rDisp[c],
          isFormula: Boolean(rFrm[c]),
          isDate: (rVal[c] instanceof Date)
        });
      }

      rowsOut.push({
        rowNum: sheetRowNum,
        isSectionRow: isSectionRow,
        cells: cells
      });

      if (rowsOut.length >= 120) break;
    }

    return {
      success: true,
      fileKey: fileKey,
      sheetName: ws.getName(),
      sheetPeriod: sheetPeriod,
      canAddRow: meta.canAddRow,
      headers: headers,
      rows: rowsOut,
      totalMatched: rowsOut.length
    };
  } catch (e) {
    return { success: false, message: "Lỗi tải dữ liệu sheet: " + e.message };
  }
}

function saveEditableSheetGrid(payload) {
  const lock = LockService.getScriptLock();
  lock.waitLock(25000);
  try {
    if (payload && payload.user && !canEditPortalData_(payload.user)) {
      return { success: false, message: "🔒 Tài khoản của bạn không có quyền chỉnh sửa/ghi dữ liệu trên bảng này." };
    }
    const fileKey = String(payload.fileKey || "").trim();
    const sheetName = String(payload.sheetName || "").trim();
    const edits = payload.edits || [];
    const newRows = payload.newRows || [];
    const syncVietgahp = Boolean(payload.syncVietgahp);

    const ss = openReportSs_(fileKey);
    const ws = findSheetSmart_(ss, sheetName, sheetName);
    if (!ws) return { success: false, message: "Không tìm thấy sheet: " + sheetName };

    let updatedCells = 0;
    const touchedRows = {};

    edits.forEach(function(ed) {
      const r = parseInt(ed.rowNum, 10);
      const c = parseInt(ed.colIndex, 10);
      if (!r || !c) return;
      const cell = ws.getRange(r, c);
      if (cell.getFormula()) return;
      cell.setValue(ed.value);
      updatedCells++;
      touchedRows[r] = true;
    });

    let addedRowsCount = 0;
    if (newRows.length > 0) {
      const lastCol = Math.min(ws.getLastColumn(), 36);
      const templateRow = ws.getLastRow();
      const templateFormulas = templateRow >= 3 ? ws.getRange(templateRow, 1, 1, lastCol).getFormulas()[0] : [];

      newRows.forEach(function(nrCells) {
        const hasVal = nrCells.some(function(v) { return String(v || "").trim() !== ""; });
        if (!hasVal) return;
        const targetRow = ws.getLastRow() + 1;
        const rowValues = [];
        for (let c = 0; c < lastCol; c++) {
          if (templateFormulas[c]) {
            rowValues.push(templateFormulas[c]);
          } else {
            rowValues.push(nrCells[c] !== undefined ? nrCells[c] : "");
          }
        }
        ws.getRange(targetRow, 1, 1, lastCol).setValues([rowValues]);
        addedRowsCount++;
        touchedRows[targetRow] = true;
      });
    }

    let syncedNote = "";
    if (syncVietgahp && fileKey === "VIETGAHP_ID") {
      const partnerName = (ws.getName() === "DANH SÁCH VIETGAHP")
        ? "Rà soát cập nhật VietGAHP"
        : "DANH SÁCH VIETGAHP";
      const wsPartner = findSheetSmart_(ss, partnerName, partnerName);
      if (wsPartner) {
        const pLastRow = wsPartner.getLastRow();
        const pNames = pLastRow >= 5 ? wsPartner.getRange(5, 3, pLastRow - 4, 1).getDisplayValues().map(function(x) { return String(x[0] || "").trim().toLowerCase(); }) : [];
        let syncCount = 0;

        Object.keys(touchedRows).forEach(function(rStr) {
          const rNum = parseInt(rStr, 10);
          const rowVals = ws.getRange(rNum, 1, 1, 17).getValues()[0];
          const facName = String(rowVals[2] || "").trim().toLowerCase();
          if (!facName) return;

          const foundIdx = pNames.indexOf(facName);
          if (foundIdx !== -1) {
            writeNonFormulaCells_(wsPartner, 5 + foundIdx, 1, rowVals);
            syncCount++;
          } else {
            const appendR = wsPartner.getLastRow() + 1;
            wsPartner.getRange(appendR, 1, 1, 17).setValues([rowVals]);
            syncCount++;
          }
        });
        if (syncCount > 0) {
          syncedNote = " (Đã đồng bộ " + syncCount + " cơ sở sang sheet '" + partnerName + "')";
        }
      }
    }

    SpreadsheetApp.flush();
    return {
      success: true,
      message: "Đã lưu thành công " + updatedCells + " ô dữ liệu" +
        (addedRowsCount > 0 ? (" và thêm mới " + addedRowsCount + " dòng") : "") +
        " vào sheet '" + ws.getName() + "'" + syncedNote + "!"
    };
  } catch (e) {
    return { success: false, message: "Lỗi khi lưu dữ liệu sheet: " + e.message };
  } finally {
    lock.releaseLock();
  }
}

// ============================================================================
// 6. XUẤT BỘ BÁO CÁO THÁNG (5 FILE EXCEL MẪU + 1 FILE WORD) VÀO THƯ MỤC DRIVE
// ============================================================================
function getOrCreateMonthlyExportFolder_(rootFolderId, monthStr, yearStr) {
  let rootFolder = null;
  const cleanRootId = String(rootFolderId || "").trim();
  if (cleanRootId) {
    try {
      rootFolder = DriveApp.getFolderById(cleanRootId);
    } catch (e) {
      throw new Error("Không mở được Thư mục Google Drive gốc (ID: " + cleanRootId + "). Chi tiết: " + e.message);
    }
  } else {
    const defaultRootName = "BAO_CAO_CHAN_NUOI_HANG_THANG_QLCN";
    const it = DriveApp.getFoldersByName(defaultRootName);
    rootFolder = it.hasNext() ? it.next() : DriveApp.createFolder(defaultRootName);
  }

  const mm = String(monthStr).padStart(2, "0");
  const monthFolderName = "Bao_cao_Chan_nuoi_Thang_" + mm + "_" + yearStr;
  const subIt = rootFolder.getFoldersByName(monthFolderName);
  const monthFolder = subIt.hasNext() ? subIt.next() : rootFolder.createFolder(monthFolderName);

  return {
    rootFolder: rootFolder,
    monthFolder: monthFolder,
    monthFolderName: monthFolderName
  };
}

function saveBlobReplaceInFolder_(folder, fileName, blob) {
  const existing = folder.getFilesByName(fileName);
  while (existing.hasNext()) {
    existing.next().setTrashed(true);
  }
  blob.setName(fileName);
  return folder.createFile(blob);
}

function exportSpreadsheetAsXlsxBlob_(spreadsheetId, outputFileName) {
  const url = "https://docs.google.com/spreadsheets/d/" + encodeURIComponent(spreadsheetId) + "/export?format=xlsx";
  const res = UrlFetchApp.fetch(url, {
    headers: {
      Authorization: "Bearer " + ScriptApp.getOAuthToken()
    },
    muteHttpExceptions: true
  });
  const code = res.getResponseCode();
  if (code !== 200) {
    throw new Error("Không xuất được Excel cho ID " + spreadsheetId + " (HTTP " + code + ")");
  }
  const blob = res.getBlob();
  blob.setName(outputFileName);
  return blob;
}

function convertHtmlToDocxBlob_(htmlString, docxFileName) {
  const boundary = "-------314159265358979323846";
  const metadata = JSON.stringify({
    name: docxFileName.replace(new RegExp("\\.docx$", "i"), "") + "_TEMP",
    mimeType: "application/vnd.google-apps.document"
  });

  const body =
    "--" + boundary + "\r\n" +
    "Content-Type: application/json; charset=UTF-8\r\n\r\n" +
    metadata + "\r\n" +
    "--" + boundary + "\r\n" +
    "Content-Type: text/html; charset=UTF-8\r\n\r\n" +
    htmlString + "\r\n" +
    "--" + boundary + "--";

  const createRes = UrlFetchApp.fetch("https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart", {
    method: "post",
    contentType: "multipart/related; boundary=" + boundary,
    headers: {
      Authorization: "Bearer " + ScriptApp.getOAuthToken()
    },
    payload: body,
    muteHttpExceptions: true
  });

  if (createRes.getResponseCode() !== 200) {
    throw new Error("Lỗi khởi tạo tài liệu Word trung gian: " + createRes.getContentText());
  }

  const tempDoc = JSON.parse(createRes.getContentText());
  const tempDocId = tempDoc.id;

  try {
    const exportUrl = "https://docs.google.com/document/d/" + encodeURIComponent(tempDocId) + "/export?format=docx";
    const exportRes = UrlFetchApp.fetch(exportUrl, {
      headers: {
        Authorization: "Bearer " + ScriptApp.getOAuthToken()
      },
      muteHttpExceptions: true
    });
    if (exportRes.getResponseCode() !== 200) {
      throw new Error("Lỗi kết xuất tệp .docx (HTTP " + exportRes.getResponseCode() + ")");
    }
    const docxBlob = exportRes.getBlob();
    docxBlob.setName(docxFileName);
    return docxBlob;
  } finally {
    try {
      DriveApp.getFileById(tempDocId).setTrashed(true);
    } catch (ignore) {}
  }
}

function fmtViInt_(n) {
  const num = Math.round(toNum_(n));
  return num.toString().replace(new RegExp("\\B(?=(\\d{3})+(?!\\d))", "g"), ".");
}

function fmtViDec_(n, digits) {
  const d = digits === undefined ? 2 : digits;
  const val = Number(toNum_(n)).toFixed(d);
  const parts = val.split(".");
  parts[0] = parts[0].replace(new RegExp("\\B(?=(\\d{3})+(?!\\d))", "g"), ".");
  return parts.length > 1 ? (parts[0] + "," + parts[1]) : parts[0];
}

function pad2_(v) {
  return String(v).padStart(2, "0");
}

function escapeHtml_(s) {
  return String(s || "")
    .split("&").join("&amp;")
    .split("<").join("&lt;")
    .split(">").join("&gt;")
    .split('"').join("&quot;");
}

function buildMonthlyReportSections_(params) {
  const bundle = getConsolidatedPortalBundle("ALL", "");
  if (!bundle || !bundle.herdSummary) {
    throw new Error("Không tổng hợp được số liệu từ các tệp Google Sheets: " + (bundle && bundle.errors ? bundle.errors.join("; ") : ""));
  }

  const mm = pad2_(params.month || (new Date().getMonth() + 1));
  const yyyy = String(params.year || new Date().getFullYear());
  const prevYear = String(parseInt(yyyy, 10) - 1);
  const prevMonthNum = parseInt(mm, 10) === 1 ? 12 : (parseInt(mm, 10) - 1);
  const prevMonthLabel = parseInt(mm, 10) === 1 ? ("tháng 12/" + prevYear) : ("tháng " + pad2_(prevMonthNum) + "/" + yyyy);

  const pLabel = String(bundle.periodLabel || "");
  const mWeek = pLabel.match(new RegExp("Tuần\\s*(?:thứ)?\\s*:?\\s*(\\d+)", "i"));
  const mDates = pLabel.match(new RegExp("(\\d{1,2}\\/\\d{1,2}\\/\\d{4})", "g"));
  const weekNumStr = mWeek ? mWeek[1] : "";
  const cutoffDateStr = (mDates && mDates.length >= 2) ? mDates[1] : (params.reportDate || (pad2_(new Date().getDate()) + "/" + mm + "/" + yyyy));
  const cutoffParts = cutoffDateStr.split("/");
  const cutoffLongStr = cutoffParts.length === 3
    ? ("ngày " + cutoffParts[0] + " tháng " + cutoffParts[1] + " năm " + cutoffParts[2])
    : cutoffDateStr;

  const repDateStr = String(params.reportDate || cutoffDateStr).trim();
  const repParts = repDateStr.split("/");
  const repDay = repParts[0] || "30";
  const repMonth = repParts[1] || mm;
  const repYear = repParts[2] || yyyy;

  const recipient = String(params.recipient || "Bà Võ Lâm Chiêu Dương - Phó trưởng Phòng HCTH").trim();
  const signerTitle = String(params.signerTitle || "PHÓ TRƯỞNG PHÒNG").trim().toUpperCase();
  const signerName = String(params.signerName || "").trim();

  const h = bundle.herdSummary;
  const heo = h.heo;
  const tb = h.trauBo;
  const dc = h.deCuu;
  const gc = h.giaCam;
  const cm = h.choMeo;
  const yen = h.chimYen;

  const prevHeo = toNum_(params.prevMonthHeo);
  const prevTb = toNum_(params.prevMonthTrauBo);
  const prevDc = toNum_(params.prevMonthDeCuu);
  const prevGc = toNum_(params.prevMonthGiaCam);

  let momClause = "";
  const momParts = [];
  if (prevHeo > 0) {
    const pct = ((heo.total - prevHeo) / prevHeo) * 100;
    momParts.push("đàn heo " + (pct >= 0 ? "tăng " : "giảm ") + fmtViDec_(Math.abs(pct), 2) + "%");
  }
  if (prevDc > 0) {
    const pct = ((dc.total - prevDc) / prevDc) * 100;
    momParts.push("dê, cừu " + (pct >= 0 ? "tăng " : "giảm ") + fmtViDec_(Math.abs(pct), 2) + "%");
  }
  if (prevGc > 0) {
    const pct = ((gc.total - prevGc) / prevGc) * 100;
    momParts.push("gia cầm " + (pct >= 0 ? "tăng " : "giảm ") + fmtViDec_(Math.abs(pct), 2) + "%");
  }
  if (prevTb > 0) {
    const pct = ((tb.total - prevTb) / prevTb) * 100;
    momParts.push("riêng đàn trâu, bò " + (pct >= 0 ? "tăng " : "giảm ") + fmtViDec_(Math.abs(pct), 2) + "%");
  }
  if (momParts.length > 0) {
    momClause = " So với kỳ báo cáo " + prevMonthLabel + ", " + momParts.join("; ") + ".";
  }

  const heoDiffCon = heo.total - heo.samePeriod;
  const heoDiffPct = heo.samePeriod > 0 ? (Math.abs(heoDiffCon) / heo.samePeriod) * 100 : 0;
  const heoOther = heo.duc + heo.hauBiCai;

  const tbDiffCon = tb.total - tb.samePeriod;
  const tbDiffPct = tb.samePeriod > 0 ? (Math.abs(tbDiffCon) / tb.samePeriod) * 100 : 0;

  const dcDiffCon = dc.total - dc.samePeriod;
  const dcDiffPct = dc.samePeriod > 0 ? (Math.abs(dcDiffCon) / dc.samePeriod) * 100 : 0;

  const gcDiffCon = gc.total - gc.samePeriod;
  const gcDiffPct = gc.samePeriod > 0 ? (Math.abs(gcDiffCon) / gc.samePeriod) * 100 : 0;

  const ss1 = openReportSs_("THONG_KE_3CS_ID");
  const wsCm = findSheetSmart_(ss1, "CHÓ, MÈO GỘP", "chó, mèo");
  const kv4Unseparated = wsCm ? toNum_(wsCm.getRange("D11").getValue()) : 0;

  const wsYen = findSheetSmart_(ss1, "CHIM YẾN", "chim yến");
  let yenKv9Owners = 0, yenKv9Houses = 0, yenConDaoOwners = 0, yenConDaoHouses = 0;
  const yenYieldNotes = [];
  let yenYieldSum = 0;
  if (wsYen) {
    const yRows = wsYen.getRange("B7:E16").getValues();
    yRows.forEach(function(r) {
      const kvName = String(r[0] || "").trim();
      const chu = toNum_(r[1]);
      const nha = toNum_(r[2]);
      const sl = toNum_(r[3]);
      if (kvName.indexOf("9") !== -1) {
        yenKv9Owners = chu;
        yenKv9Houses = nha;
      } else if (kvName.toLowerCase().indexOf("côn đảo") !== -1) {
        yenConDaoOwners = chu;
        yenConDaoHouses = nha;
      }
      if (sl > 0) {
        yenYieldNotes.push(kvName + " (" + fmtViDec_(sl, 1) + " kg)");
        yenYieldSum += sl;
      }
    });
  }

  const qm = bundle.scaleSummary || [];
  const qmMap = {};
  qm.forEach(function(item) { qmMap[item.species] = item; });
  const qmHeo = qmMap["Heo"] || { nongHoFarms:0, nongHoHerd:0, nhoFarms:0, nhoHerd:0, vuaFarms:0, vuaHerd:0, lonFarms:0, lonHerd:0, totalFarms:0, totalHerd:0 };
  const qmTb = qmMap["Trâu, Bò"] || { nongHoFarms:0, nongHoHerd:0, nhoFarms:0, nhoHerd:0, vuaFarms:0, vuaHerd:0, lonFarms:0, lonHerd:0, totalFarms:0, totalHerd:0 };
  const qmGa = qmMap["Gà"] || { nongHoFarms:0, nongHoHerd:0, nhoFarms:0, nhoHerd:0, vuaFarms:0, vuaHerd:0, lonFarms:0, lonHerd:0, totalFarms:0, totalHerd:0 };
  const qmVit = qmMap["Vịt"] || { nongHoFarms:0, nongHoHerd:0, nhoFarms:0, nhoHerd:0, vuaFarms:0, vuaHerd:0, lonFarms:0, lonHerd:0, totalFarms:0, totalHerd:0 };
  const qmDc = qmMap["Dê+cừu"] || { nongHoFarms:0, nongHoHerd:0, nhoFarms:0, nhoHerd:0, vuaFarms:0, vuaHerd:0, lonFarms:0, lonHerd:0, totalFarms:0, totalHerd:0 };

  const sumNhFarms = qmHeo.nongHoFarms + qmTb.nongHoFarms + qmGa.nongHoFarms + qmVit.nongHoFarms + qmDc.nongHoFarms;
  const sumNhHerd = qmHeo.nongHoHerd + qmTb.nongHoHerd + qmGa.nongHoHerd + qmVit.nongHoHerd + qmDc.nongHoHerd;
  const sumNhoFarms = qmHeo.nhoFarms + qmTb.nhoFarms + qmGa.nhoFarms + qmVit.nhoFarms + qmDc.nhoFarms;
  const sumNhoHerd = qmHeo.nhoHerd + qmTb.nhoHerd + qmGa.nhoHerd + qmVit.nhoHerd + qmDc.nhoHerd;
  const sumVuaFarms = qmHeo.vuaFarms + qmTb.vuaFarms + qmGa.vuaFarms + qmVit.vuaFarms + qmDc.vuaFarms;
  const sumVuaHerd = qmHeo.vuaHerd + qmTb.vuaHerd + qmGa.vuaHerd + qmVit.vuaHerd + qmDc.vuaHerd;
  const sumLonFarms = qmHeo.lonFarms + qmTb.lonFarms + qmGa.lonFarms + qmVit.lonFarms + qmDc.lonFarms;
  const sumLonHerd = qmHeo.lonHerd + qmTb.lonHerd + qmGa.lonHerd + qmVit.lonHerd + qmDc.lonHerd;

  const grandQmFarms = sumNhFarms + sumNhoFarms + sumVuaFarms + sumLonFarms;
  const grandQmHerd = sumNhHerd + sumNhoHerd + sumVuaHerd + sumLonHerd;
  const pctVuaLonHerd = grandQmHerd > 0 ? ((sumVuaHerd + sumLonHerd) / grandQmHerd) * 100 : 0;
  const pctHeoLonFarms = qmHeo.totalFarms > 0 ? (qmHeo.lonFarms / qmHeo.totalFarms) * 100 : 0;
  const pctHeoLonHerd = qmHeo.totalHerd > 0 ? (qmHeo.lonHerd / qmHeo.totalHerd) * 100 : 0;
  const pctTbNhHerd = qmTb.totalHerd > 0 ? (qmTb.nongHoHerd / qmTb.totalHerd) * 100 : 0;
  const pctDcNhHerd = qmDc.totalHerd > 0 ? (qmDc.nongHoHerd / qmDc.totalHerd) * 100 : 0;

  const cnc = bundle.cncSummary;
  const cncHeoDiffFarms = cnc.heo.farms - cnc.heo.samePeriodFarms;
  const cncHeoDiffFarmsPct = cnc.heo.samePeriodFarms > 0 ? (Math.abs(cncHeoDiffFarms) / cnc.heo.samePeriodFarms) * 100 : 0;
  const cncHeoDiffHerd = cnc.heo.herd - cnc.heo.samePeriodHerd;
  const cncHeoDiffHerdPct = cnc.heo.samePeriodHerd > 0 ? (Math.abs(cncHeoDiffHerd) / cnc.heo.samePeriodHerd) * 100 : 0;

  const cncBoDiffFarms = cnc.bo.farms - cnc.bo.samePeriodFarms;
  const cncBoDiffHerd = cnc.bo.herd - cnc.bo.samePeriodHerd;
  const cncBoDiffHerdPct = cnc.bo.samePeriodHerd > 0 ? (Math.abs(cncBoDiffHerd) / cnc.bo.samePeriodHerd) * 100 : 0;
  const cncBoPctTrauBo = tb.total > 0 ? (cnc.bo.herd / tb.total) * 100 : 0;

  const cncGcDiffFarms = cnc.giaCam.farms - cnc.giaCam.samePeriodFarms;
  const cncGcDiffFarmsPct = cnc.giaCam.samePeriodFarms > 0 ? (Math.abs(cncGcDiffFarms) / cnc.giaCam.samePeriodFarms) * 100 : 0;
  const cncGcDiffHerd = cnc.giaCam.herd - cnc.giaCam.samePeriodHerd;
  const cncGcDiffHerdPct = cnc.giaCam.samePeriodHerd > 0 ? (Math.abs(cncGcDiffHerd) / cnc.giaCam.samePeriodHerd) * 100 : 0;

  const vg = bundle.vietgahpSummary;
  const vgUpdatedCount = vg.totalValid - vg.validMissingHerd;

  const cmkt = bundle.costMarketSummary;
  const diffCost = cmkt.costPerKg - cmkt.prevCostPerKg;
  const diffLow = cmkt.sellLow - cmkt.prevSellLow;
  const diffHigh = cmkt.sellHigh - cmkt.prevSellHigh;
  const pctLow = cmkt.prevSellLow > 0 ? (Math.abs(diffLow) / cmkt.prevSellLow) * 100 : 0;
  const pctHigh = cmkt.prevSellHigh > 0 ? (Math.abs(diffHigh) / cmkt.prevSellHigh) * 100 : 0;
  const lossLow = Math.abs(cmkt.lossAtLow);
  const lossHigh = Math.abs(cmkt.lossAtHigh);
  const prevLossLow = Math.abs(cmkt.prevLossAtLow);
  const prevLossHigh = Math.abs(cmkt.prevLossAtHigh);
  const redLossLow = prevLossLow - lossLow;
  const redLossHigh = prevLossHigh - lossHigh;

  const weekTag = weekNumStr ? ("Tuần " + weekNumStr + "/" + yyyy) : ("tháng " + mm + "/" + yyyy);

  return {
    mm: mm,
    yyyy: yyyy,
    repDay: repDay,
    repMonth: repMonth,
    repYear: repYear,
    recipient: recipient,
    signerTitle: signerTitle,
    signerName: signerName,
    intro: "Thực hiện chế độ báo cáo định kỳ phục vụ tổng hợp tình hình hoạt động của Chi cục Chăn nuôi và Thú y (Chi cục), Phòng Quản lý chăn nuôi báo cáo tình hình chăn nuôi, kết quả phân loại quy mô trang trại, chăn nuôi ứng dụng công nghệ cao, chứng nhận VietGAHP và phân tích giá thành, giá bán thị trường heo hơi tính đến hết tháng " + mm + " năm " + yyyy + " (" + weekTag + " - tính đến " + cutoffLongStr + "; danh sách VietGAHP rà soát đến ngày " + repDay + " tháng " + repMonth + " năm " + repYear + ") với các nội dung cụ thể như sau:",
    sec1Lead: "Đến " + cutoffLongStr + " (" + weekTag + "), tổng đàn heo trên địa bàn Thành phố là " + fmtViInt_(heo.total) + " con; trâu, bò " + fmtViInt_(tb.total) + " con; dê, cừu " + fmtViInt_(dc.total) + " con và gia cầm " + fmtViInt_(gc.total) + " con." + momClause + " Cụ thể:",
    sec1Heo: "Có " + fmtViInt_(heo.farms) + " hộ/cơ sở chăn nuôi với tổng đàn " + fmtViInt_(heo.total) + " con, " + (heoDiffCon >= 0 ? "tăng " : "giảm ") + fmtViInt_(Math.abs(heoDiffCon)) + " con, tương ứng " + (heoDiffCon >= 0 ? "tăng " : "giảm ") + fmtViDec_(heoDiffPct, 2) + "% so với cùng kỳ năm " + prevYear + ". Tổng đàn không tính heo con theo mẹ là " + fmtViInt_(heo.noPiglet) + " con, gồm " + fmtViInt_(heo.heoThit) + " con heo thịt, " + fmtViInt_(heo.naiSinhSan) + " con nái sinh sản, " + fmtViInt_(heo.caiSua) + " con heo cai sữa và " + fmtViInt_(heoOther) + " con thuộc các nhóm heo khác (đực làm việc, hậu bị). Heo con theo mẹ là " + fmtViInt_(heo.theoMe) + " con.",
    sec1TrauBo: "Có " + fmtViInt_(tb.farms) + " hộ/cơ sở chăn nuôi với tổng đàn " + fmtViInt_(tb.total) + " con, " + (tbDiffCon >= 0 ? "tăng " : "giảm ") + fmtViInt_(Math.abs(tbDiffCon)) + " con, tương ứng " + (tbDiffCon >= 0 ? "tăng " : "giảm ") + fmtViDec_(tbDiffPct, 2) + "% so với cùng kỳ năm " + prevYear + ". Trong tổng đàn có " + fmtViInt_(tb.trau) + " con trâu và " + fmtViInt_(tb.boTotal) + " con bò; đàn bò sữa gồm " + fmtViInt_(tb.boSuaCai) + " con cái và " + fmtViInt_(tb.boSuaDuc) + " con đực.",
    sec1DeCuu: "Có " + fmtViInt_(dc.farms) + " hộ/cơ sở chăn nuôi với tổng đàn " + fmtViInt_(dc.total) + " con, gồm " + fmtViInt_(dc.de) + " con dê và " + fmtViInt_(dc.cuu) + " con cừu. So với cùng kỳ năm " + prevYear + ", tổng đàn " + (dcDiffCon >= 0 ? "tăng " : "giảm ") + fmtViInt_(Math.abs(dcDiffCon)) + " con, tương ứng " + (dcDiffCon >= 0 ? "tăng " : "giảm ") + fmtViDec_(dcDiffPct, 2) + "%.",
    sec1GiaCam: "Có " + fmtViInt_(gc.farms) + " hộ/cơ sở chăn nuôi với tổng đàn " + fmtViInt_(gc.total) + " con, " + (gcDiffCon >= 0 ? "tăng " : "giảm ") + fmtViInt_(Math.abs(gcDiffCon)) + " con, tương ứng " + (gcDiffCon >= 0 ? "tăng " : "giảm ") + fmtViDec_(gcDiffPct, 2) + "% so với cùng kỳ năm " + prevYear + ". Tổng đàn gồm " + fmtViInt_(gc.ga) + " con gà, " + fmtViInt_(gc.vit) + " con vịt, " + fmtViInt_(gc.cut) + " con chim cút, " + fmtViInt_(gc.boCau) + " con bồ câu và " + fmtViInt_(gc.nganNgong) + " con ngan, ngỗng.",
    sec1ChoMeo: "Có " + fmtViInt_(cm.farms) + " hộ nuôi với tổng đàn " + fmtViInt_(cm.total) + " con (gồm " + fmtViInt_(cm.cho) + " con chó, " + fmtViInt_(cm.meo) + " con mèo" + (kv4Unseparated > 0 ? (" và " + fmtViInt_(kv4Unseparated) + " con chưa phân tách chi tiết chó, mèo tại Khu vực 4") : "") + ").",
    sec1ChimYen: "Ghi nhận " + fmtViInt_(yen.owners) + " chủ nhà yến với " + fmtViInt_(yen.houses) + " nhà nuôi yến trên địa bàn Thành phố, bao gồm Đặc khu Côn Đảo. Trong đó, Khu vực 9 có " + fmtViInt_(yenKv9Owners) + " chủ nhà yến với " + fmtViInt_(yenKv9Houses) + " nhà nuôi yến; Đặc khu Côn Đảo có " + pad2_(yenConDaoOwners) + " chủ nhà yến với " + pad2_(yenConDaoHouses) + " nhà nuôi yến." + (yenYieldNotes.length > 0 ? (" Sản lượng tổ yến được ghi nhận tại " + yenYieldNotes.join(", ") + " là " + fmtViDec_(yenYieldSum, 1) + " kg.") : ""),
    sec2Lead: "Theo biểu tổng hợp phân loại quy mô chăn nuôi tháng " + mm + "/" + yyyy + " (" + weekTag + "), các nhóm heo, trâu bò, gà, vịt và dê cừu có tổng cộng " + fmtViInt_(grandQmFarms) + " lượt hộ/trang trại với tổng đàn " + fmtViInt_(grandQmHerd) + " con. Số lượt hộ/trang trại được tổng hợp theo từng nhóm vật nuôi, có thể bao gồm một cơ sở chăn nuôi nhiều nhóm vật nuôi. Kết quả như sau:",
    sec2Nh: "Có " + fmtViInt_(sumNhFarms) + " lượt hộ, chiếm " + fmtViDec_(grandQmFarms > 0 ? (sumNhFarms / grandQmFarms) * 100 : 0, 2) + "% tổng số lượt hộ/trang trại, với tổng đàn " + fmtViInt_(sumNhHerd) + " con, chiếm " + fmtViDec_(grandQmHerd > 0 ? (sumNhHerd / grandQmHerd) * 100 : 0, 2) + "% tổng đàn được phân loại. Trong đó, chăn nuôi heo có " + fmtViInt_(qmHeo.nongHoFarms) + " hộ với " + fmtViInt_(qmHeo.nongHoHerd) + " con; trâu, bò có " + fmtViInt_(qmTb.nongHoFarms) + " hộ với " + fmtViInt_(qmTb.nongHoHerd) + " con; gà có " + fmtViInt_(qmGa.nongHoFarms) + " hộ với " + fmtViInt_(qmGa.nongHoHerd) + " con; vịt có " + fmtViInt_(qmVit.nongHoFarms) + " hộ với " + fmtViInt_(qmVit.nongHoHerd) + " con; dê, cừu có " + fmtViInt_(qmDc.nongHoFarms) + " hộ với " + fmtViInt_(qmDc.nongHoHerd) + " con.",
    sec2Nho: "Có " + fmtViInt_(sumNhoFarms) + " lượt trang trại, chiếm " + fmtViDec_(grandQmFarms > 0 ? (sumNhoFarms / grandQmFarms) * 100 : 0, 2) + "%, với tổng đàn " + fmtViInt_(sumNhoHerd) + " con, chiếm " + fmtViDec_(grandQmHerd > 0 ? (sumNhoHerd / grandQmHerd) * 100 : 0, 2) + "%. Trong đó, chăn nuôi heo có " + fmtViInt_(qmHeo.nhoFarms) + " trang trại với " + fmtViInt_(qmHeo.nhoHerd) + " con; trâu, bò có " + fmtViInt_(qmTb.nhoFarms) + " trang trại với " + fmtViInt_(qmTb.nhoHerd) + " con; gà có " + fmtViInt_(qmGa.nhoFarms) + " trang trại với " + fmtViInt_(qmGa.nhoHerd) + " con; vịt có " + fmtViInt_(qmVit.nhoFarms) + " trang trại với " + fmtViInt_(qmVit.nhoHerd) + " con; dê, cừu có " + pad2_(qmDc.nhoFarms) + " trang trại với " + fmtViInt_(qmDc.nhoHerd) + " con.",
    sec2Vua: "Có " + fmtViInt_(sumVuaFarms) + " lượt trang trại, chiếm " + fmtViDec_(grandQmFarms > 0 ? (sumVuaFarms / grandQmFarms) * 100 : 0, 2) + "%, với tổng đàn " + fmtViInt_(sumVuaHerd) + " con, chiếm " + fmtViDec_(grandQmHerd > 0 ? (sumVuaHerd / grandQmHerd) * 100 : 0, 2) + "%. Trong đó, chăn nuôi heo có " + fmtViInt_(qmHeo.vuaFarms) + " trang trại với " + fmtViInt_(qmHeo.vuaHerd) + " con; trâu, bò có " + fmtViInt_(qmTb.vuaFarms) + " trang trại với " + fmtViInt_(qmTb.vuaHerd) + " con; gà có " + fmtViInt_(qmGa.vuaFarms) + " trang trại với " + fmtViInt_(qmGa.vuaHerd) + " con; vịt có " + fmtViInt_(qmVit.vuaFarms) + " trang trại với " + fmtViInt_(qmVit.vuaHerd) + " con.",
    sec2Lon: "Có " + fmtViInt_(sumLonFarms) + " lượt trang trại, chiếm " + fmtViDec_(grandQmFarms > 0 ? (sumLonFarms / grandQmFarms) * 100 : 0, 2) + "%, với tổng đàn " + fmtViInt_(sumLonHerd) + " con, chiếm " + fmtViDec_(grandQmHerd > 0 ? (sumLonHerd / grandQmHerd) * 100 : 0, 2) + "%. Trong đó, chăn nuôi heo có " + fmtViInt_(qmHeo.lonFarms) + " trang trại với " + fmtViInt_(qmHeo.lonHerd) + " con; trâu, bò có " + pad2_(qmTb.lonFarms) + " trang trại với " + fmtViInt_(qmTb.lonHerd) + " con; gà có " + fmtViInt_(qmGa.lonFarms) + " trang trại với " + fmtViInt_(qmGa.lonHerd) + " con; vịt có " + pad2_(qmVit.lonFarms) + " trang trại với " + fmtViInt_(qmVit.lonHerd) + " con.",
    sec2Concl: "Chăn nuôi nông hộ chiếm phần lớn số lượt hộ/trang trại, trong khi tổng đàn tập trung chủ yếu tại các trang trại quy mô vừa và lớn (chiếm " + fmtViDec_(pctVuaLonHerd, 2) + "% tổng đàn). Riêng chăn nuôi heo, trang trại quy mô lớn chiếm " + fmtViDec_(pctHeoLonFarms, 2) + "% số hộ/trang trại nhưng chiếm " + fmtViDec_(pctHeoLonHerd, 2) + "% tổng đàn. Chăn nuôi trâu, bò và dê, cừu vẫn chủ yếu ở quy mô nông hộ, lần lượt chiếm " + fmtViDec_(pctTbNhHerd, 2) + "% và " + fmtViDec_(pctDcNhHerd, 2) + "% tổng đàn từng nhóm.",
    sec3Lead: "Đến " + weekTag + ", tình hình chăn nuôi ứng dụng công nghệ cao trên địa bàn Thành phố như sau:",
    sec3Heo: "Có " + fmtViInt_(cnc.heo.farms) + " cơ sở với tổng đàn " + fmtViInt_(cnc.heo.herd) + " con, chiếm " + fmtViDec_(cnc.heo.pctOfCityHerd, 2) + "% tổng đàn heo toàn Thành phố tháng " + mm + "/" + yyyy + ". So với cùng kỳ năm " + prevYear + ", " + (cncHeoDiffFarms >= 0 ? "tăng " : "giảm ") + fmtViInt_(Math.abs(cncHeoDiffFarms)) + " cơ sở, tương ứng " + (cncHeoDiffFarms >= 0 ? "tăng " : "giảm ") + fmtViDec_(cncHeoDiffFarmsPct, 2) + "%; tổng đàn " + (cncHeoDiffHerd >= 0 ? "tăng " : "giảm ") + fmtViInt_(Math.abs(cncHeoDiffHerd)) + " con, tương ứng " + (cncHeoDiffHerd >= 0 ? "tăng " : "giảm ") + fmtViDec_(cncHeoDiffHerdPct, 2) + "%.",
    sec3Bo: "Có " + fmtViInt_(cnc.bo.farms) + " cơ sở với tổng đàn " + fmtViInt_(cnc.bo.herd) + " con, chiếm " + fmtViDec_(cnc.bo.pctOfCityHerd, 2) + "% tổng đàn bò, tương đương " + fmtViDec_(cncBoPctTrauBo, 2) + "% tổng đàn trâu, bò toàn Thành phố. So với cùng kỳ năm " + prevYear + ", " + (cncBoDiffFarms === 0 ? "số cơ sở không thay đổi" : ((cncBoDiffFarms > 0 ? "tăng " : "giảm ") + fmtViInt_(Math.abs(cncBoDiffFarms)) + " cơ sở")) + "; tổng đàn " + (cncBoDiffHerd >= 0 ? "tăng " : "giảm ") + fmtViInt_(Math.abs(cncBoDiffHerd)) + " con, tương ứng " + (cncBoDiffHerd >= 0 ? "tăng " : "giảm ") + fmtViDec_(cncBoDiffHerdPct, 2) + "%.",
    sec3Gc: "Có " + fmtViInt_(cnc.giaCam.farms) + " cơ sở với tổng đàn " + fmtViInt_(cnc.giaCam.herd) + " con, chiếm " + fmtViDec_(cnc.giaCam.pctOfCityHerd, 2) + "% tổng đàn gia cầm toàn Thành phố tháng " + mm + "/" + yyyy + ". So với cùng kỳ năm " + prevYear + ", " + (cncGcDiffFarms >= 0 ? "tăng " : "giảm ") + fmtViInt_(Math.abs(cncGcDiffFarms)) + " cơ sở, tương ứng " + (cncGcDiffFarms >= 0 ? "tăng " : "giảm ") + fmtViDec_(cncGcDiffFarmsPct, 2) + "%; tổng đàn " + (cncGcDiffHerd >= 0 ? "tăng " : "giảm ") + fmtViInt_(Math.abs(cncGcDiffHerd)) + " con, tương ứng " + (cncGcDiffHerd >= 0 ? "tăng " : "giảm ") + fmtViDec_(cncGcDiffHerdPct, 2) + "%.",
    sec3Concl: "Chăn nuôi ứng dụng công nghệ cao tiếp tục chiếm tỷ trọng lớn trong tổng đàn heo và gia cầm. Đối với chăn nuôi bò, số cơ sở duy trì ổn định và tổng đàn tăng so với cùng kỳ.",
    sec4Lead: "Qua rà soát danh sách đến ngày " + repDay + " tháng " + repMonth + " năm " + repYear + ", toàn Thành phố có " + fmtViInt_(vg.totalValid) + " cơ sở có chứng nhận VietGAHP còn hiệu lực (ngày hết hiệu lực sau ngày " + repDateStr + "), gồm " + fmtViInt_(vg.validHeo) + " cơ sở chăn nuôi heo và " + fmtViInt_(vg.validGc) + " cơ sở chăn nuôi gia cầm" + (vg.validBo > 0 ? (" và " + fmtViInt_(vg.validBo) + " cơ sở chăn nuôi bò") : "") + ".",
    sec4Sub: "Trong số này, " + fmtViInt_(vgUpdatedCount) + " cơ sở đã cập nhật tổng đàn hiện tại với " + fmtViInt_(vg.totalValidHerd) + " con; còn " + pad2_(vg.validMissingHerd) + " cơ sở chưa có số liệu tổng đàn. Cụ thể:",
    sec4Heo: "Có " + fmtViInt_(vg.validHeo) + " cơ sở có chứng nhận còn hiệu lực với tổng đàn đã cập nhật " + fmtViInt_(vg.validHeoHerd) + " con.",
    sec4Gc: "Có " + fmtViInt_(vg.validGc) + " cơ sở có chứng nhận còn hiệu lực với tổng đàn đã cập nhật " + fmtViInt_(vg.validGcHerd) + " con.",
    sec4Concl: "Cần tiếp tục cập nhật số liệu tại các cơ sở chưa đầy đủ thông tin; theo dõi thời hạn chứng nhận, hướng dẫn cơ sở duy trì thực hành chăn nuôi tốt và thực hiện đánh giá chứng nhận lại khi có nhu cầu.",
    sec5Lead: "Trong tháng " + mm + "/" + yyyy + ", giá heo giống bình quân đạt " + fmtViInt_(cmkt.breedAvg) + " đồng/con và giá thức ăn chăn nuôi bình quân đạt " + fmtViInt_(cmkt.feedAvg) + " đồng/kg, trong khi giá thành sản xuất heo hơi " + (diffCost === 0 ? "giữ ổn định" : ((diffCost > 0 ? "tăng " : "giảm ") + fmtViInt_(Math.abs(diffCost)) + " đồng/kg")) + " so với tháng trước. Giá bán heo hơi trên thị trường đạt " + fmtViInt_(cmkt.sellLow) + " - " + fmtViInt_(cmkt.sellHigh) + " đồng/kg (" + (diffLow >= 0 ? "tăng " : "giảm ") + fmtViInt_(Math.abs(diffLow)) + " - " + fmtViInt_(Math.abs(diffHigh)) + " đồng/kg so với tháng trước). Tuy nhiên, giá bán vẫn thấp hơn nhiều so với giá thành sản xuất nên người chăn nuôi tiếp tục thua lỗ.",
    sec5a: "Giá heo giống dao động từ " + fmtViInt_(cmkt.breedMin) + " đến " + fmtViInt_(cmkt.breedMax) + " đồng/con, bình quân " + fmtViInt_(cmkt.breedAvg) + " đồng/con. Giá thức ăn chăn nuôi bình quân đạt " + fmtViInt_(cmkt.feedAvg) + " đồng/kg. Giá thành sản xuất heo hơi đạt " + fmtViInt_(cmkt.costPerKg) + " đồng/kg, " + (diffCost >= 0 ? "tăng " : "giảm ") + fmtViInt_(Math.abs(diffCost)) + " đồng/kg so với mức " + fmtViInt_(cmkt.prevCostPerKg) + " đồng/kg của tháng trước.",
    sec5b: "Giá bán heo hơi thấp nhất đạt " + fmtViInt_(cmkt.sellLow) + " đồng/kg, " + (diffLow >= 0 ? "tăng " : "giảm ") + fmtViInt_(Math.abs(diffLow)) + " đồng/kg (" + (diffLow >= 0 ? "tăng " : "giảm ") + fmtViDec_(pctLow, 1) + "%) so với mức " + fmtViInt_(cmkt.prevSellLow) + " đồng/kg của tháng trước; giá bán cao nhất đạt " + fmtViInt_(cmkt.sellHigh) + " đồng/kg, " + (diffHigh >= 0 ? "tăng " : "giảm ") + fmtViInt_(Math.abs(diffHigh)) + " đồng/kg (" + (diffHigh >= 0 ? "tăng " : "giảm ") + fmtViDec_(pctHigh, 1) + "%) so với mức " + fmtViInt_(cmkt.prevSellHigh) + " đồng/kg của tháng trước.",
    sec5c: "Căn cứ giá thành sản xuất bình quân " + fmtViInt_(cmkt.costPerKg) + " đồng/kg, tại mức giá bán thấp (" + fmtViInt_(cmkt.sellLow) + " đồng/kg) người chăn nuôi lỗ " + fmtViInt_(lossLow) + " đồng/kg (giảm lỗ " + fmtViInt_(Math.max(0, redLossLow)) + " đồng/kg so với mức lỗ " + fmtViInt_(prevLossLow) + " đồng/kg của tháng trước); tại mức giá bán cao (" + fmtViInt_(cmkt.sellHigh) + " đồng/kg) lỗ " + fmtViInt_(lossHigh) + " đồng/kg (giảm lỗ " + fmtViInt_(Math.max(0, redLossHigh)) + " đồng/kg so với mức lỗ " + fmtViInt_(prevLossHigh) + " đồng/kg của tháng trước). Như vậy, người chăn nuôi vẫn đang chịu mức lỗ từ " + fmtViInt_(lossHigh) + " - " + fmtViInt_(lossLow) + " đồng/kg, tiếp tục gây áp lực lớn đến nguồn vốn.",
    sec5Rec: "Cơ quan chuyên môn tiếp tục theo dõi sát diễn biến giá con giống, thức ăn chăn nuôi và cung cầu thị trường để kịp thời thông tin, khuyến cáo; tăng cường hướng dẫn chăn nuôi an toàn sinh học, kiểm soát dịch bệnh và các giải pháp tiết giảm chi phí sản xuất. Đối với cơ sở chăn nuôi, cần thận trọng trong kế hoạch tái đàn theo tín hiệu thị trường; quản lý chặt chẽ chi phí đầu vào, nâng cao hiệu quả sử dụng thức ăn để hạ giá thành sản xuất và cân nhắc thời điểm xuất bán phù hợp nhằm hạn chế thua lỗ."
  };
}

function buildOfficialWordHtml_(sec) {
  return '<!DOCTYPE html><html><head><meta charset="UTF-8"><style>' +
    '@page { size: A4; margin: 2cm 1.8cm 2cm 3cm; }' +
    'body { font-family: "Times New Roman", Times, serif; font-size: 13pt; line-height: 1.38; color: #000000; }' +
    'p { margin: 0 0 6pt 0; text-align: justify; text-indent: 1cm; }' +
    'p.no-indent { text-indent: 0; }' +
    'p.center { text-align: center; text-indent: 0; }' +
    'table.hdr { width: 100%; border-collapse: collapse; margin-bottom: 10pt; }' +
    'table.hdr td { vertical-align: top; text-align: center; padding: 2pt; border: none; font-size: 12.5pt; }' +
    'table.sig { width: 100%; border-collapse: collapse; margin-top: 14pt; }' +
    'table.sig td { vertical-align: top; padding: 2pt; border: none; }' +
    '</style></head><body>' +
    '<table class="hdr">' +
      '<tr>' +
        '<td style="width:45%; line-height:1.25;">CHI CỤC CHĂN NUÔI VÀ THÚ Y<br>THÀNH PHỐ HỒ CHÍ MINH<br><b>PHÒNG QUẢN LÝ CHĂN NUÔI</b><br>_______________</td>' +
        '<td style="width:55%; line-height:1.25;"><b>CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM</b><br><b>Độc lập - Tự do - Hạnh phúc</b><br>_______________________</td>' +
      '</tr>' +
      '<tr>' +
        '<td style="padding-top:6pt;">Số: &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;/BC-CCCNTY-QLCN</td>' +
        '<td style="padding-top:6pt; font-style:italic;">Thành phố Hồ Chí Minh, ngày ' + escapeHtml_(sec.repDay) + ' tháng ' + escapeHtml_(sec.repMonth) + ' năm ' + escapeHtml_(sec.repYear) + '</td>' +
      '</tr>' +
    '</table>' +

    '<p class="center" style="font-size:14pt; font-weight:bold; margin-bottom:2pt;">BÁO CÁO</p>' +
    '<p class="center" style="font-weight:bold; margin-bottom:2pt;">Tình hình chăn nuôi và kết quả thực hiện công tác quản lý chăn nuôi<br>tháng ' + escapeHtml_(sec.mm) + ', năm ' + escapeHtml_(sec.yyyy) + '</p>' +
    '<p class="center" style="font-size:10pt; font-weight:bold; margin-bottom:8pt;">__________________</p>' +
    '<p class="center" style="margin-bottom:10pt;">Kính gửi: ' + escapeHtml_(sec.recipient) + '</p>' +

    '<p>' + escapeHtml_(sec.intro) + '</p>' +

    '<p class="no-indent" style="font-weight:bold; margin-top:6pt;">1. Tình hình chăn nuôi trên địa bàn Thành phố</p>' +
    '<p>' + escapeHtml_(sec.sec1Lead) + '</p>' +
    '<p><b>- Đàn heo:</b> ' + escapeHtml_(sec.sec1Heo) + '</p>' +
    '<p><b>- Đàn trâu, bò:</b> ' + escapeHtml_(sec.sec1TrauBo) + '</p>' +
    '<p><b>- Đàn dê, cừu:</b> ' + escapeHtml_(sec.sec1DeCuu) + '</p>' +
    '<p><b>- Đàn gia cầm:</b> ' + escapeHtml_(sec.sec1GiaCam) + '</p>' +
    '<p><b>- Đàn chó, mèo:</b> ' + escapeHtml_(sec.sec1ChoMeo) + '</p>' +
    '<p><b>- Chim yến:</b> ' + escapeHtml_(sec.sec1ChimYen) + ' <i>(Số liệu chi tiết theo biểu tổng đàn đính kèm.)</i></p>' +

    '<p class="no-indent" style="font-weight:bold; margin-top:6pt;">2. Kết quả phân loại quy mô chăn nuôi</p>' +
    '<p>' + escapeHtml_(sec.sec2Lead) + '</p>' +
    '<p><b>- Chăn nuôi nông hộ:</b> ' + escapeHtml_(sec.sec2Nh) + '</p>' +
    '<p><b>- Trang trại quy mô nhỏ:</b> ' + escapeHtml_(sec.sec2Nho) + '</p>' +
    '<p><b>- Trang trại quy mô vừa:</b> ' + escapeHtml_(sec.sec2Vua) + '</p>' +
    '<p><b>- Trang trại quy mô lớn:</b> ' + escapeHtml_(sec.sec2Lon) + '</p>' +
    '<p>' + escapeHtml_(sec.sec2Concl) + ' <i>(Số liệu chi tiết theo biểu phân loại quy mô chăn nuôi đính kèm.)</i></p>' +

    '<p class="no-indent" style="font-weight:bold; margin-top:6pt;">3. Tình hình chăn nuôi ứng dụng công nghệ cao</p>' +
    '<p>' + escapeHtml_(sec.sec3Lead) + '</p>' +
    '<p><b>- Chăn nuôi heo:</b> ' + escapeHtml_(sec.sec3Heo) + '</p>' +
    '<p><b>- Chăn nuôi bò:</b> ' + escapeHtml_(sec.sec3Bo) + '</p>' +
    '<p><b>- Chăn nuôi gia cầm:</b> ' + escapeHtml_(sec.sec3Gc) + '</p>' +
    '<p>' + escapeHtml_(sec.sec3Concl) + ' <i>(Số liệu chi tiết theo biểu chăn nuôi ứng dụng công nghệ cao đính kèm.)</i></p>' +

    '<p class="no-indent" style="font-weight:bold; margin-top:6pt;">4. Kết quả chứng nhận VietGAHP/hữu cơ hoặc tương đương</p>' +
    '<p>' + escapeHtml_(sec.sec4Lead) + '</p>' +
    '<p>' + escapeHtml_(sec.sec4Sub) + '</p>' +
    '<p><b>- Chăn nuôi heo:</b> ' + escapeHtml_(sec.sec4Heo) + '</p>' +
    '<p><b>- Chăn nuôi gia cầm:</b> ' + escapeHtml_(sec.sec4Gc) + '</p>' +
    '<p>' + escapeHtml_(sec.sec4Concl) + ' <i>(Danh sách cơ sở và số liệu chi tiết theo biểu VietGAHP đính kèm.)</i></p>' +

    '<p class="no-indent" style="font-weight:bold; margin-top:6pt;">5. Phân tích giá thành và giá bán thị trường heo hơi tháng ' + escapeHtml_(sec.mm) + '/' + escapeHtml_(sec.yyyy) + '</p>' +
    '<p>' + escapeHtml_(sec.sec5Lead) + '</p>' +
    '<p><b>a) Giá con giống, thức ăn chăn nuôi và giá thành sản xuất:</b> ' + escapeHtml_(sec.sec5a) + '</p>' +
    '<p><b>b) Diễn biến giá bán heo hơi:</b> ' + escapeHtml_(sec.sec5b) + '</p>' +
    '<p><b>c) Hiệu quả kinh tế và khuyến nghị:</b> ' + escapeHtml_(sec.sec5c) + '</p>' +
    '<p>' + escapeHtml_(sec.sec5Rec) + '</p>' +
    '<p>Trên đây là báo cáo tình hình chăn nuôi và kết quả thực hiện công tác quản lý chăn nuôi tháng ' + escapeHtml_(sec.mm) + ' năm ' + escapeHtml_(sec.yyyy) + ' của Phòng Quản lý chăn nuôi./.</p>' +

    '<table class="sig">' +
      '<tr>' +
        '<td style="width:52%; font-size:11pt; line-height:1.3;"><b><i>Nơi nhận:</i></b><br>- Như trên;<br>- Lãnh đạo Chi cục (để b/c);<br>- Lưu: VT, QLCN.</td>' +
        '<td style="width:48%; text-align:center; font-weight:bold; line-height:1.35;">KT. TRƯỞNG PHÒNG<br>' + escapeHtml_(sec.signerTitle) + '<br><br><br><br>' + escapeHtml_(sec.signerName) + '</td>' +
      '</tr>' +
    '</table>' +
    '</body></html>';
}

function previewMonthlyWordReport(params) {
  try {
    const sec = buildMonthlyReportSections_(params || {});
    const plainText = [
      "BÁO CÁO TÌNH HÌNH CHĂN NUÔI VÀ KẾT QUẢ THỰC HIỆN CÔNG TÁC QUẢN LÝ CHĂN NUÔI THÁNG " + sec.mm + ", NĂM " + sec.yyyy,
      "Kính gửi: " + sec.recipient,
      "",
      sec.intro,
      "",
      "1. Tình hình chăn nuôi trên địa bàn Thành phố",
      sec.sec1Lead,
      "- Đàn heo: " + sec.sec1Heo,
      "- Đàn trâu, bò: " + sec.sec1TrauBo,
      "- Đàn dê, cừu: " + sec.sec1DeCuu,
      "- Đàn gia cầm: " + sec.sec1GiaCam,
      "- Đàn chó, mèo: " + sec.sec1ChoMeo,
      "- Chim yến: " + sec.sec1ChimYen,
      "",
      "2. Kết quả phân loại quy mô chăn nuôi",
      sec.sec2Lead,
      "- Chăn nuôi nông hộ: " + sec.sec2Nh,
      "- Trang trại quy mô nhỏ: " + sec.sec2Nho,
      "- Trang trại quy mô vừa: " + sec.sec2Vua,
      "- Trang trại quy mô lớn: " + sec.sec2Lon,
      sec.sec2Concl,
      "",
      "3. Tình hình chăn nuôi ứng dụng công nghệ cao",
      sec.sec3Lead,
      "- Chăn nuôi heo: " + sec.sec3Heo,
      "- Chăn nuôi bò: " + sec.sec3Bo,
      "- Chăn nuôi gia cầm: " + sec.sec3Gc,
      sec.sec3Concl,
      "",
      "4. Kết quả chứng nhận VietGAHP/hữu cơ hoặc tương đương",
      sec.sec4Lead,
      sec.sec4Sub,
      "- Chăn nuôi heo: " + sec.sec4Heo,
      "- Chăn nuôi gia cầm: " + sec.sec4Gc,
      sec.sec4Concl,
      "",
      "5. Phân tích giá thành và giá bán thị trường heo hơi tháng " + sec.mm + "/" + sec.yyyy,
      sec.sec5Lead,
      "a) Giá con giống, thức ăn chăn nuôi và giá thành sản xuất: " + sec.sec5a,
      "b) Diễn biến giá bán heo hơi: " + sec.sec5b,
      "c) Hiệu quả kinh tế và khuyến nghị: " + sec.sec5c,
      sec.sec5Rec
    ].join("\n");

    return { success: true, previewText: plainText };
  } catch (e) {
    return { success: false, message: "Lỗi tạo bản xem trước Báo cáo tháng: " + e.message };
  }
}

function exportMonthlyReportPackage(params) {
  const lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    if (params && params.user && !canEditPortalData_(params.user)) {
      return { success: false, message: "🔒 Tài khoản của bạn không có quyền xuất gói báo cáo tháng." };
    }
    const p = params || {};
    const mm = pad2_(p.month || (new Date().getMonth() + 1));
    const yyyy = String(p.year || new Date().getFullYear());
    const suffix = "Thang_" + mm + "." + yyyy;

    const folderInfo = getOrCreateMonthlyExportFolder_(p.rootFolderId, mm, yyyy);
    const monthFolder = folderInfo.monthFolder;
    const props = PropertiesService.getScriptProperties();

    const excelSpecs = [
      { key: "THONG_KE_3CS_ID", name: "1_Capnhatthongke2026_3CS_" + suffix + ".xlsx", label: "Biểu 1: Tổng đàn chăn nuôi 3 Cơ sở (15 sheet)" },
      { key: "QUY_MO_ID", name: "2_Phan_loai_Quy_mo_trang_trai_" + suffix + ".xlsx", label: "Biểu 2: Phân loại Quy mô trang trại (4 sheet)" },
      { key: "CNC_3CS_ID", name: "3_BC_CSCN_CNC_TONGHOP_3CS_" + suffix + ".xlsx", label: "Biểu 3: Chăn nuôi Công nghệ cao CNC (18 sheet)" },
      { key: "VIETGAHP_ID", name: "4_Danh_sach_co_so_VietGAHP_" + suffix + ".xlsx", label: "Biểu 4: Danh sách cơ sở VietGAHP (6 sheet)" },
      { key: "GIA_THANH_ID", name: "5_Tinh_gia_thanh_heo_hoi_" + suffix + ".xlsx", label: "Biểu 5: Tính giá thành & Giá thị trường heo hơi (15 sheet)" }
    ];

    const exportedFiles = [];

    for (let i = 0; i < excelSpecs.length; i++) {
      const spec = excelSpecs[i];
      const fileId = (props.getProperty(spec.key) || PORTAL_CONFIG.REPORT_FILES[spec.key] || "").trim();
      const xlsxBlob = exportSpreadsheetAsXlsxBlob_(fileId, spec.name);
      const savedFile = saveBlobReplaceInFolder_(monthFolder, spec.name, xlsxBlob);
      exportedFiles.push({
        type: "EXCEL",
        label: spec.label,
        fileName: savedFile.getName(),
        fileUrl: savedFile.getUrl(),
        downloadUrl: "https://drive.google.com/uc?export=download&id=" + savedFile.getId()
      });
    }

    const sec = buildMonthlyReportSections_(p);
    const wordHtml = buildOfficialWordHtml_(sec);
    const wordFileName = "BC_Tinh_hinh_chan_nuoi_" + suffix + "_QLCN.docx";
    const docxBlob = convertHtmlToDocxBlob_(wordHtml, wordFileName);
    const savedWord = saveBlobReplaceInFolder_(monthFolder, wordFileName, docxBlob);

    exportedFiles.unshift({
      type: "WORD",
      label: "Báo cáo tổng hợp tháng " + mm + "/" + yyyy + " (Word chuẩn NĐ 30)",
      fileName: savedWord.getName(),
      fileUrl: savedWord.getUrl(),
      downloadUrl: "https://drive.google.com/uc?export=download&id=" + savedWord.getId()
    });

    return {
      success: true,
      folderName: folderInfo.monthFolderName,
      folderUrl: monthFolder.getUrl(),
      rootFolderName: folderInfo.rootFolder.getName(),
      rootFolderUrl: folderInfo.rootFolder.getUrl(),
      files: exportedFiles,
      message: "Đã xuất thành công 01 file Word Báo cáo tháng và 05 file Excel mẫu vào thư mục [" + folderInfo.monthFolderName + "] trên Google Drive!"
    };
  } catch (e) {
    return { success: false, message: "Lỗi khi xuất gói Báo cáo tháng: " + e.message };
  } finally {
    lock.releaseLock();
  }
}

// ============================================================================
// CẦU NỐI API CHO GITHUB PAGES (https://quanlychannuoi.github.io/PMQuanLy/)
// ============================================================================
function doPost(e) {
  try {
    const raw = (e && e.postData && e.postData.contents) ? e.postData.contents : "{}";
    const body = JSON.parse(raw);
    const fnName = String(body.fn || "").trim();
    const args = Array.isArray(body.args) ? body.args : [];

    const FN_MAP = {
      loginPortalUser: typeof loginPortalUser === "function" ? loginPortalUser : null,
      getConsolidatedPortalBundle: typeof getConsolidatedPortalBundle === "function" ? getConsolidatedPortalBundle : null,
      syncAllStationReportsFromDrive: typeof syncAllStationReportsFromDrive === "function" ? syncAllStationReportsFromDrive : null,
      step1BackupCsdlExcel: typeof step1BackupCsdlExcel === "function" ? step1BackupCsdlExcel : null,
      step2ClearAllCsdlSheets: typeof step2ClearAllCsdlSheets === "function" ? step2ClearAllCsdlSheets : null,
      step3ScanAndPopulateCsdl: typeof step3ScanAndPopulateCsdl === "function" ? step3ScanAndPopulateCsdl : null,
      getAutoScanConfig: typeof getAutoScanConfig === "function" ? getAutoScanConfig : null,
      saveAutoScanConfig: typeof saveAutoScanConfig === "function" ? saveAutoScanConfig : null,
      updateWeeklyMarketPrices: typeof updateWeeklyMarketPrices === "function" ? updateWeeklyMarketPrices : null,
      updateReportPeriodAcrossFiles: typeof updateReportPeriodAcrossFiles === "function" ? updateReportPeriodAcrossFiles : null,
      getEditableSheetsCatalog: typeof getEditableSheetsCatalog === "function" ? getEditableSheetsCatalog : null,
      getEditableSheetGrid: typeof getEditableSheetGrid === "function" ? getEditableSheetGrid : null,
      saveEditableSheetGrid: typeof saveEditableSheetGrid === "function" ? saveEditableSheetGrid : null,
      previewMonthlyWordReport: typeof previewMonthlyWordReport === "function" ? previewMonthlyWordReport : null,
      exportMonthlyReportPackage: typeof exportMonthlyReportPackage === "function" ? exportMonthlyReportPackage : null
    };

    if (!Object.prototype.hasOwnProperty.call(FN_MAP, fnName)) {
      return ContentService.createTextOutput(JSON.stringify({
        __apiError: true,
        message: "Hàm chưa được khai báo trong danh sách API: " + fnName
      })).setMimeType(ContentService.MimeType.JSON);
    }

    const targetFn = FN_MAP[fnName];
    if (typeof targetFn !== "function") {
      return ContentService.createTextOutput(JSON.stringify({
        __apiError: true,
        message: "Chưa tìm thấy định nghĩa hàm '" + fnName + "' trong dự án Apps Script (kiểm tra tệp StationFolderAggregator.gs)."
      })).setMimeType(ContentService.MimeType.JSON);
    }

    const result = targetFn.apply(null, args);
    return ContentService.createTextOutput(JSON.stringify({
      __apiError: false,
      data: result
    })).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({
      __apiError: true,
      message: err.message || err.toString()
    })).setMimeType(ContentService.MimeType.JSON);
  }
}