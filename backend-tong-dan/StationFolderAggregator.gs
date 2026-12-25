/**
 * TỰ ĐỘNG QUÉT THƯ MỤC BÁO CÁO 9 TRẠM KHU VỰC (KV1..KV9) THEO CẤU TRÚC:
 * Thư mục gốc -> Nam_2026 (hoặc Nam_2027) -> Thang_1 .. Thang_12 -> KV1..KV9 / .zip
 * BÓC TÁCH DỮ LIỆU THEO TỪNG "XÃ / PHƯỜNG / ĐẶC KHU" CHUẨN (168 ĐỊA BÀN) VÀ GHI VÀO 7 SHEET CSDL
 * Tích hợp: Khóa quyền QLCN/Admin -> Sao lưu Excel vào đúng thư mục tháng -> Xóa dữ liệu cũ -> Quét lại
 * Cập nhật 24/12/2026: đọc cột viết tắt phường/xã cuối bảng (KV4), điền xuôi ô gộp mục II,
 * gán doanh nghiệp đã xác nhận (trại heo Bình Thắng -> Phường Đông Hòa sau sáp nhập), đối chiếu tổng với dòng TC.
 * Ưu tiên: tên đầy đủ > viết tắt > bảng gán đã xác nhận > chẩn đoán. Không tạo dòng địa bàn mới:
 * địa bàn đích phải có trong Danh_Muc_Dia_Ban (168) mới ghi, nếu không giữ ở nhóm chưa gắn xã + cảnh báo.
 */

const STATION_REPORT_CONFIG = {
  SOURCE_FOLDER_ID: "1fuuGscb3S7wIAjsZ3XxUubHP5rNNTTkD",
  TARGET_CSDL_ID: "1p-QuLpqwClvJOh3042IVv8m3zg4CqTBfqCwoTNoP5bI",
  SYSTEM_MASTER_ID: "1GVFz2Gf3UWxxh_LHpV5WmxS0AjjLondLGVfn_6dr6iI"
};

const STATION_TO_CS_MAP = {
  KV1: "CS1", KV2: "CS1", KV3: "CS1",
  KV4: "CS2", KV5: "CS2", KV6: "CS2",
  KV7: "CS3", KV8: "CS3", KV9: "CS3"
};

const CSDL_EXTRA_COLUMNS = {
  CSDL_Heo: [
    "Heo cai sữa cùng kỳ (con)",
    "Đực làm việc cùng kỳ (con)",
    "Heo hậu bị cái cùng kỳ (con)",
    "Heo hậu bị đực cùng kỳ (con)",
    "Heo thịt cùng kỳ (con)",
    "Nái sinh sản cùng kỳ (con)",
    "Heo con theo mẹ cùng kỳ (con)"
  ],
  CSDL_Trau_Bo: [
    "Số hộ Trâu Bò cùng kỳ",
    "Số hộ Bò cùng kỳ",
    "Số hộ Trâu cùng kỳ",
    "Tổng đàn Trâu cùng kỳ (con)",
    "Bò sữa cái cùng kỳ (con)",
    "Bò sữa đực cùng kỳ (con)",
    "Bò lai Sind cùng kỳ (con)",
    "Bò thịt cùng kỳ (con)"
  ],
  CSDL_De_Cuu: [
    "Tổng hộ Dê Cừu cùng kỳ",
    "Số hộ Dê cùng kỳ",
    "Số hộ Cừu cùng kỳ",
    "Tổng đàn Dê cùng kỳ (con)",
    "Tổng đàn Cừu cùng kỳ (con)"
  ],
  CSDL_Gia_Cam: [
    "Số hộ Gia cầm cùng kỳ",
    "Tổng đàn Gà cùng kỳ (con)",
    "Tổng đàn Vịt cùng kỳ (con)",
    "Tổng đàn Ngan, ngỗng cùng kỳ (con)",
    "Tổng đàn Cút + Bồ câu cùng kỳ (con)"
  ],
  CSDL_Cho_Meo: [
    "Tổng số hộ Chó Mèo cùng kỳ",
    "Số hộ Chó cùng kỳ",
    "Tổng đàn Chó cùng kỳ (con)",
    "Số hộ Mèo cùng kỳ",
    "Tổng đàn Mèo cùng kỳ (con)"
  ],
  CSDL_Chim_Yen: [
    "Số chủ nhà yến cùng kỳ"
  ],
  CSDL_Dong_Vat_Khac: [
    "Hươu sao - Tổng đàn cùng kỳ (con)",
    "Hươu sao - Số hộ cùng kỳ",
    "Ngựa - Tổng đàn cùng kỳ (con)",
    "Ngựa - Số hộ cùng kỳ",
    "Thỏ - Tổng đàn cùng kỳ (con)",
    "Thỏ - Số hộ cùng kỳ",
    "Khỉ - Tổng đàn cùng kỳ (con)",
    "Khỉ - Số hộ cùng kỳ",
    "Vẹt - Tổng đàn cùng kỳ (con)",
    "Vẹt - Số hộ cùng kỳ",
    "Chồn - Tổng đàn cùng kỳ (con)",
    "Chồn - Số hộ cùng kỳ"
  ]
};

let MASTER_WARD_LOOKUP_CACHE_ = null;
let SCAN_SHEET_DIAGNOSTICS_ = [];

function writeScanDiagnostics_(targetSs) {
  try {
    let sh = targetSs.getSheetByName("CHUAN_DOAN_QUET");
    if (!sh) sh = targetSs.insertSheet("CHUAN_DOAN_QUET");
    sh.clearContents();
    const rows = [["File nguồn", "Sheet", "Định tuyến tới", "Dòng bóc được", "Ghi chú chẩn đoán"]]
      .concat(SCAN_SHEET_DIAGNOSTICS_);
    sh.getRange(1, 1, rows.length, 5).setValues(rows);
  } catch (e) {
    Logger.log("Không ghi được CHUAN_DOAN_QUET: " + e.message);
  }
}

function getTargetCsdlSpreadsheet_() {
  const props = PropertiesService.getScriptProperties();
  const targetId = String(
    (typeof STATION_REPORT_CONFIG !== "undefined" && STATION_REPORT_CONFIG.TARGET_CSDL_ID) ||
    (typeof PORTAL_CONFIG !== "undefined" && PORTAL_CONFIG.CSDL_TONG_DAN_ID) ||
    props.getProperty("CSDL_TONG_DAN_ID") ||
    ""
  ).trim();

  if (!targetId) {
    throw new Error("Không tìm thấy ID tệp CSDL tổng đàn trong cấu hình.");
  }
  return SpreadsheetApp.openById(targetId);
}

function getSourceReportFolder_() {
  const props = PropertiesService.getScriptProperties();
  const folderId = String(
    (typeof STATION_REPORT_CONFIG !== "undefined" && STATION_REPORT_CONFIG.SOURCE_FOLDER_ID) ||
    props.getProperty("STATION_SOURCE_FOLDER_ID") ||
    ""
  ).trim();

  if (!folderId) {
    throw new Error("Không tìm thấy ID thư mục báo cáo trạm trên Drive trong cấu hình.");
  }
  return DriveApp.getFolderById(folderId);
}

// ============================================================================
// KIỂM TRA PHÂN QUYỀN QLCN / ADMIN & SAO LƯU EXCEL VÀO THƯ MỤC THÁNG
// ============================================================================

function assertQlcnOrAdminPermission_(userObj) {
  if (!userObj || typeof userObj !== "object") {
    throw new Error("Vui lòng đăng nhập tài khoản Phòng Quản lý chăn nuôi hoặc Quản trị viên để thực hiện thao tác này.");
  }
  const u = String(userObj.username || "").trim().toLowerCase();
  const st = String(userObj.stationCode || "").trim().toUpperCase();
  const r = normHeaderKey_(userObj.role || "");
  const isAllowed =
    u === "admin" ||
    st === "ALL" ||
    st === "QLCN" ||
    r.indexOf("quan tri") !== -1 ||
    r.indexOf("phong quan ly chan nuoi") !== -1 ||
    r.indexOf("qlcn") !== -1;

  if (!isAllowed) {
    throw new Error("Chức năng Quét thư mục & Cập nhật CSDL chỉ dành cho tài khoản Phòng Quản lý chăn nuôi (QLCN) hoặc Quản trị viên.");
  }
}

function backupCsdlWorkbookToMonthFolder_(targetSs, monthFolder, periodStr) {
  const ssId = targetSs.getId();
  const safePeriod = String(periodStr || "").replace(/[\/\\?%*:|"<>]/g, "_");
  const stamp = Utilities.formatDate(new Date(), "GMT+7", "yyyyMMdd_HHmmss");
  const backupFileName = "BACKUP_CSDL_Tong_Dan_" + safePeriod + "_" + stamp + ".xlsx";

  const exportUrl = "https://docs.google.com/spreadsheets/d/" + encodeURIComponent(ssId) + "/export?format=xlsx";
  const res = UrlFetchApp.fetch(exportUrl, {
    headers: {
      Authorization: "Bearer " + ScriptApp.getOAuthToken()
    },
    muteHttpExceptions: true
  });

  const code = res.getResponseCode();
  if (code !== 200) {
    throw new Error("Không tạo được bản sao lưu Excel trước khi quét (HTTP " + code + "). Đã hủy thao tác xóa dữ liệu để đảm bảo an toàn.");
  }

  const blob = res.getBlob();
  blob.setName(backupFileName);
  const savedFile = monthFolder.createFile(blob);

  return {
    fileId: savedFile.getId(),
    fileName: savedFile.getName(),
    fileUrl: savedFile.getUrl(),
    folderName: monthFolder.getName()
  };
}

function clearAndWriteAllRowsInCsdl_(ss, sheetName, newRows, periodLabel) {
  // Chỉ thay dòng của kỳ đang quét, giữ các kỳ cũ trong CSDL để xem lại theo tháng.
  const sh = ss.getSheetByName(sheetName);
  if (!sh) return 0;
  const lastCol = Math.max(sh.getLastColumn(), 1);
  clearCsdlRowsForPeriod_(ss, sheetName, periodLabel, "ALL");
  if (!newRows || newRows.length === 0) return 0;
  const normalizedNew = newRows.map(function(row) {
    const copy = row.slice(0, lastCol);
    while (copy.length < lastCol) copy.push("");
    return copy;
  });
  const startRow = Math.max(sh.getLastRow(), 1) + 1;
  sh.getRange(startRow, 1, normalizedNew.length, lastCol).setValues(normalizedNew);
  return normalizedNew.length;
}

// ============================================================================
// BỘ TRA CỨU 168 XÃ / PHƯỜNG / ĐẶC KHU CHUẨN TỪ SHEET DANH_MUC_DIA_BAN
// ============================================================================

function stripWardPrefix_(normStr) {
  return String(normStr || "")
    .replace(/^(phuong|xa|dac khu|thi tran|thi xa|thanh pho|quan|huyen|tt\.|tp\.|tx\.|p\.|x\.)\s*/i, "")
    .replace(/\s+/g, " ")
    .trim();
}

function getMasterWardLookup_() {
  if (MASTER_WARD_LOOKUP_CACHE_) return MASTER_WARD_LOOKUP_CACHE_;

  const props = PropertiesService.getScriptProperties();
  const sysId = String(
    (typeof STATION_REPORT_CONFIG !== "undefined" && STATION_REPORT_CONFIG.SYSTEM_MASTER_ID) ||
    (typeof PORTAL_CONFIG !== "undefined" && PORTAL_CONFIG.SYSTEM_SPREADSHEET_ID) ||
    props.getProperty("SYSTEM_SPREADSHEET_ID") ||
    ""
  ).trim();

  if (!sysId) {
    throw new Error("Không tìm thấy ID tệp Hệ thống chung chứa Danh_Muc_Dia_Ban.");
  }

  const sysSs = SpreadsheetApp.openById(sysId);
  let ws = sysSs.getSheetByName("Danh_Muc_Dia_Ban");
  if (!ws) {
    const sheets = sysSs.getSheets();
    for (let i = 0; i < sheets.length; i++) {
      if (normHeaderKey_(sheets[i].getName()).indexOf("dia ban") !== -1) {
        ws = sheets[i];
        break;
      }
    }
  }
  if (!ws || ws.getLastRow() < 2) {
    throw new Error("Không tìm thấy dữ liệu trong sheet Danh_Muc_Dia_Ban.");
  }

  const lastCol = Math.min(ws.getLastColumn(), 10);
  const rows = ws.getRange(1, 1, ws.getLastRow(), lastCol).getValues();
  const hdr = rows[0].map(function(h) { return normHeaderKey_(h); });

  let wardCol = -1;
  let kvCol = -1;
  for (let c = 0; c < hdr.length; c++) {
    if (wardCol === -1 && (hdr[c].indexOf("phuong") !== -1 || hdr[c].indexOf("xa") !== -1 || hdr[c].indexOf("dia ban") !== -1 || hdr[c].indexOf("dac khu") !== -1)) {
      wardCol = c;
    }
    if (kvCol === -1 && (hdr[c].indexOf("tram") !== -1 || hdr[c].indexOf("khu vuc") !== -1 || hdr[c] === "kv" || hdr[c].indexOf("ma tram") !== -1)) {
      kvCol = c;
    }
  }

  const byStation = {};
  const globalFullCandidates = {};
  const globalCoreCandidates = {};

  for (let i = 1; i < rows.length; i++) {
    const r = rows[i];
    let rawWard = (wardCol !== -1) ? String(r[wardCol] || "").trim() : "";
    let stCode = "";

    if (kvCol !== -1) {
      const mKv = String(r[kvCol] || "").toUpperCase().match(/\bKV\s*([1-9])\b/);
      if (mKv) stCode = "KV" + mKv[1];
    }

    if (!rawWard || !stCode) {
      for (let c = 0; c < r.length; c++) {
        const cell = String(r[c] || "").trim();
        if (!cell) continue;
        const mKv = cell.toUpperCase().match(/\bKV\s*([1-9])\b/);
        if (!stCode && mKv) {
          stCode = "KV" + mKv[1];
        } else if (!rawWard && !/^\d+$/.test(cell) && !/^CS\s*[1-3]$/i.test(cell) && cell.indexOf("Trạm") === -1) {
          rawWard = cell;
        }
      }
    }

    const canonical = normalizeWardName_(rawWard);
    const fullKey = normHeaderKey_(canonical);
    if (!fullKey) continue;
    const coreKey = stripWardPrefix_(fullKey);

    // Khóa bỏ dấu có thể trùng giữa 2 trạm (vd: Xã Thạnh An KV3 và Xã Thanh An KV5
    // cùng thành "xa thanh an") nên giữ danh sách ứng viên, không ghi đè lẫn nhau.
    if (!globalFullCandidates[fullKey]) globalFullCandidates[fullKey] = [];
    if (globalFullCandidates[fullKey].indexOf(canonical) === -1) {
      globalFullCandidates[fullKey].push(canonical);
    }
    if (coreKey) {
      if (!globalCoreCandidates[coreKey]) globalCoreCandidates[coreKey] = [];
      if (globalCoreCandidates[coreKey].indexOf(canonical) === -1) {
        globalCoreCandidates[coreKey].push(canonical);
      }
    }

    if (stCode) {
      if (!byStation[stCode]) byStation[stCode] = { full: {}, coreCandidates: {} };
      byStation[stCode].full[fullKey] = canonical;
      if (coreKey) {
        if (!byStation[stCode].coreCandidates[coreKey]) byStation[stCode].coreCandidates[coreKey] = [];
        if (byStation[stCode].coreCandidates[coreKey].indexOf(canonical) === -1) {
          byStation[stCode].coreCandidates[coreKey].push(canonical);
        }
      }
    }
  }

  MASTER_WARD_LOOKUP_CACHE_ = {
    byStation: byStation,
    globalFullCandidates: globalFullCandidates,
    globalCoreCandidates: globalCoreCandidates
  };
  return MASTER_WARD_LOOKUP_CACHE_;
}

function matchCanonicalWard_(rawText, stationCode) {
  const cleaned = normalizeWardName_(rawText);
  if (!cleaned || /^\d+(\.0)?$/.test(cleaned)) return "";
  if (isNonWardMarker_(cleaned)) return "";

  const normFull = normHeaderKey_(cleaned);
  if (/(cong ty|cty|tnhh|co phan|\bcp\b|trang trai|\btrai\b|\bhtx\b|hop tac xa|chi nhanh|trung tam|co so|\bho\s+ong\b|\bho\s+ba\b|^(ong|ba)\s+)/i.test(normFull)) {
    return "";
  }

  const normCore = stripWardPrefix_(normFull);
  if (!normCore || normCore.length < 2) return "";

  const lookup = getMasterWardLookup_();
  const st = String(stationCode || "").trim().toUpperCase();

  if (st && lookup.byStation[st]) {
    if (lookup.byStation[st].full[normFull]) {
      return lookup.byStation[st].full[normFull];
    }
    const stCoreMatches = lookup.byStation[st].coreCandidates[normCore];
    if (stCoreMatches && stCoreMatches.length === 1) {
      return stCoreMatches[0];
    }
  }

  // Chỉ dùng bảng toàn cục khi khóa bỏ dấu là duy nhất; nếu trùng giữa 2 trạm
  // (Thạnh An KV3 / Thanh An KV5) mà không xác định được trạm thì bỏ qua,
  // tránh gán nhầm số liệu của xã này cho xã kia.
  const globalFullMatches = lookup.globalFullCandidates[normFull];
  if (globalFullMatches && globalFullMatches.length === 1) {
    return globalFullMatches[0];
  }

  const globalCoreMatches = lookup.globalCoreCandidates[normCore];
  if (globalCoreMatches && globalCoreMatches.length === 1) {
    return globalCoreMatches[0];
  }

  return "";
}


// ============================================================================
// VIẾT TẮT PHƯỜNG/XÃ THEO TRẠM + GÁN DOANH NGHIỆP ĐÃ XÁC NHẬN (24/12/2026)
// KV4 ghi viết tắt ở cột cuối không tiêu đề, gộp ô theo nhóm (vd TRAU BO cột U:
// PL, TG gộp 2 dòng, TĐH gộp 14 dòng; GIA CAM cột AA: BD). Sheets getValues chỉ
// trả giá trị ở ô trên-trái vùng gộp nên phải điền xuôi trong mục II.
// Khóa bắt buộc theo trạm (KV4|AP) vì viết tắt có thể trùng trạm khác.
// 12 phường KV4, viết tắt chữ đầu các từ, duy nhất trong KV4 (đã kiểm chứng
// với danh mục 168 địa bàn ngày 24/12/2026).
// ============================================================================

const WARD_ABBREVIATION_MAP_ = {
  KV4: {
    "AP": "Phường An Phú",
    "BD": "Phường Bình Dương",
    "BH": "Phường Bình Hòa",
    "CH": "Phường Chánh Hiệp",
    "DA": "Phường Dĩ An",
    "LT": "Phường Lái Thiêu",
    "PL": "Phường Phú Lợi",
    "TA": "Phường Thuận An",
    "TG": "Phường Thuận Giao",
    "TDM": "Phường Thủ Dầu Một",
    "TDH": "Phường Tân Đông Hiệp",
    "DH": "Phường Đông Hòa"
  }
};

// Doanh nghiệp/trại đã được xác nhận địa bàn (Nguyễn xác nhận 24/12/2026:
// trại heo Bình Thắng thuộc Phường Bình Thắng cũ, sau sáp nhập là
// Phường Đông Hòa — có trong danh mục 168). Chỉ gán khi địa bàn đích có
// trong Danh_Muc_Dia_Ban; nếu không có thì KHÔNG tạo dòng địa bàn mới,
// giữ ở nhóm "Doanh nghiệp chưa gắn xã" và ghi cảnh báo chẩn đoán.
const CONFIRMED_ENTERPRISE_WARD_MAP_ = [
  { station: "KV4", matchNorm: "binh thang", ward: "Phường Đông Hòa" }
];

// ============================================================================
// TRA CỨU TÊN XÃ/PHƯỜNG CŨ (TRƯỚC SÁP NHẬP) -> TÊN CHUẨN 168 (24/12/2026)
// Danh sách cứng 168 xã/phường/đặc khu là tên chuẩn duy nhất; tên cũ chỉ là
// tên tra cứu, quét xong quy về tên chuẩn, KHÔNG tạo dòng địa bàn mới.
// Khóa theo trạm vì tên cũ có thể trùng tên chuẩn của trạm khác
// (vd An Phú cũ ở KV2 -> Xã An Nhơn Tây, còn Phường An Phú là tên chuẩn KV4).
// Bảng đầy đủ + mục chờ xác nhận: Bang-tra-cuu-dia-ban-cu-168.xlsx.
// Sinh từ danh sách cứng + danh sách gộp Nguyễn gửi 24/12/2026 (167 xã/phường,
// thiếu Đặc khu Côn Đảo so với 168): 318 tên cũ duy nhất một đích đã nhúng;
// 40 tên cũ chia vào nhiều địa bàn mới KHÔNG tự gán (cần ấp/khu phố), xem
// sheet Can_xac_nhan. Mục chưa chắc (Phước Long,
// Đồng Hiệp, bò sữa An Phú theo tên DN; hộ Nguyễn Tấn Hùng; dòng gộp KV7)
// KHÔNG tự gán, chờ Nguyễn/trạm xác nhận rồi thêm vào đây.
// matchMode: "phrase" = cụm tên cũ xuất hiện trong ô A/B là đủ;
//            "prefixed" = chỉ nhận khi ghi kèm tiền tố xã/phường/thị trấn
//            hoặc đứng riêng một ô (tránh trùng tên doanh nghiệp).
// ============================================================================
const OLD_WARD_LOOKUP_ = [
  // KV1
  { station: "KV1", oldNorm: "an lac a", ward: "Phường An Lạc", matchMode: "phrase" },
  { station: "KV1", oldNorm: "an loi dong", ward: "Phường An Khánh", matchMode: "phrase" },
  { station: "KV1", oldNorm: "an phu tay", ward: "Phường Bình Đông", matchMode: "phrase" },
  { station: "KV1", oldNorm: "ben nghe", ward: "Phường Sài Gòn", matchMode: "phrase" },
  { station: "KV1", oldNorm: "binh chieu", ward: "Phường Tam Bình", matchMode: "phrase" },
  { station: "KV1", oldNorm: "binh hung hoa b", ward: "Phường Bình Tân", matchMode: "phrase" },
  { station: "KV1", oldNorm: "binh tho", ward: "Phường Thủ Đức", matchMode: "phrase" },
  { station: "KV1", oldNorm: "binh tri dong b", ward: "Phường An Lạc", matchMode: "phrase" },
  { station: "KV1", oldNorm: "binh trung dong", ward: "Phường Bình Trưng", matchMode: "phrase" },
  { station: "KV1", oldNorm: "binh trung tay", ward: "Phường Bình Trưng", matchMode: "phrase" },
  { station: "KV1", oldNorm: "cau kho", ward: "Phường Cầu Ông Lãnh", matchMode: "phrase" },
  { station: "KV1", oldNorm: "co giang", ward: "Phường Cầu Ông Lãnh", matchMode: "phrase" },
  { station: "KV1", oldNorm: "hiep binh chanh", ward: "Phường Hiệp Bình", matchMode: "phrase" },
  { station: "KV1", oldNorm: "hiep binh phuoc", ward: "Phường Hiệp Bình", matchMode: "phrase" },
  { station: "KV1", oldNorm: "hiep phu", ward: "Phường Tăng Nhơn Phú", matchMode: "phrase" },
  { station: "KV1", oldNorm: "hiep tan", ward: "Phường Phú Thạnh", matchMode: "phrase" },
  { station: "KV1", oldNorm: "hoa thanh", ward: "Phường Tân Phú", matchMode: "phrase" },
  { station: "KV1", oldNorm: "hung phu", ward: "Phường Chánh Hưng", matchMode: "phrase" },
  { station: "KV1", oldNorm: "linh chieu", ward: "Phường Thủ Đức", matchMode: "phrase" },
  { station: "KV1", oldNorm: "linh trung", ward: "Phường Linh Xuân", matchMode: "phrase" },
  { station: "KV1", oldNorm: "nguyen cu trinh", ward: "Phường Cầu Ông Lãnh", matchMode: "phrase" },
  { station: "KV1", oldNorm: "pham ngu lao", ward: "Phường Bến Thành", matchMode: "phrase" },
  { station: "KV1", oldNorm: "phu huu", ward: "Phường Long Trường", matchMode: "phrase" },
  { station: "KV1", oldNorm: "phu trung", ward: "Phường Tân Phú", matchMode: "phrase" },
  { station: "KV1", oldNorm: "phuoc binh", ward: "Phường Phước Long", matchMode: "phrase" },
  { station: "KV1", oldNorm: "phuoc long a", ward: "Phường Phước Long", matchMode: "phrase" },
  { station: "KV1", oldNorm: "phuoc long b", ward: "Phường Phước Long", matchMode: "phrase" },
  { station: "KV1", oldNorm: "phuong 1 quan 10", ward: "Phường Vườn Lài", matchMode: "phrase" },
  { station: "KV1", oldNorm: "phuong 1 quan 11", ward: "Phường Minh Phụng", matchMode: "phrase" },
  { station: "KV1", oldNorm: "phuong 1 quan 3", ward: "Phường Bàn Cờ", matchMode: "phrase" },
  { station: "KV1", oldNorm: "phuong 1 quan 4", ward: "Phường Vĩnh Hội", matchMode: "phrase" },
  { station: "KV1", oldNorm: "phuong 1 quan 5", ward: "Phường Chợ Quán", matchMode: "phrase" },
  { station: "KV1", oldNorm: "phuong 1 quan 6", ward: "Phường Bình Tiên", matchMode: "phrase" },
  { station: "KV1", oldNorm: "phuong 1 quan binh thanh", ward: "Phường Gia Định", matchMode: "phrase" },
  { station: "KV1", oldNorm: "phuong 1 quan go vap", ward: "Phường Hạnh Thông", matchMode: "phrase" },
  { station: "KV1", oldNorm: "phuong 1 quan phu nhuan", ward: "Phường Cầu Kiệu", matchMode: "phrase" },
  { station: "KV1", oldNorm: "phuong 1 quan tan binh", ward: "Phường Tân Sơn Hòa", matchMode: "phrase" },
  { station: "KV1", oldNorm: "phuong 10 quan 10", ward: "Phường Vườn Lài", matchMode: "phrase" },
  { station: "KV1", oldNorm: "phuong 10 quan 11", ward: "Phường Bình Thới", matchMode: "phrase" },
  { station: "KV1", oldNorm: "phuong 10 quan go vap", ward: "Phường Gò Vấp", matchMode: "phrase" },
  { station: "KV1", oldNorm: "phuong 10 quan phu nhuan", ward: "Phường Phú Nhuận", matchMode: "phrase" },
  { station: "KV1", oldNorm: "phuong 10 quan tan binh", ward: "Phường Bảy Hiền", matchMode: "phrase" },
  { station: "KV1", oldNorm: "phuong 11 quan 11", ward: "Phường Phú Thọ", matchMode: "phrase" },
  { station: "KV1", oldNorm: "phuong 11 quan 3", ward: "Phường Nhiêu Lộc", matchMode: "phrase" },
  { station: "KV1", oldNorm: "phuong 11 quan 5", ward: "Phường Chợ Lớn", matchMode: "phrase" },
  { station: "KV1", oldNorm: "phuong 11 quan 6", ward: "Phường Bình Phú", matchMode: "phrase" },
  { station: "KV1", oldNorm: "phuong 11 quan binh thanh", ward: "Phường Bình Lợi Trung", matchMode: "phrase" },
  { station: "KV1", oldNorm: "phuong 11 quan go vap", ward: "Phường Thông Tây Hội", matchMode: "phrase" },
  { station: "KV1", oldNorm: "phuong 11 quan phu nhuan", ward: "Phường Phú Nhuận", matchMode: "phrase" },
  { station: "KV1", oldNorm: "phuong 11 quan tan binh", ward: "Phường Bảy Hiền", matchMode: "phrase" },
  { station: "KV1", oldNorm: "phuong 12 quan 10", ward: "Phường Hòa Hưng", matchMode: "phrase" },
  { station: "KV1", oldNorm: "phuong 12 quan 3", ward: "Phường Nhiêu Lộc", matchMode: "phrase" },
  { station: "KV1", oldNorm: "phuong 12 quan 5", ward: "Phường Chợ Lớn", matchMode: "phrase" },
  { station: "KV1", oldNorm: "phuong 12 quan 6", ward: "Phường Phú Lâm", matchMode: "phrase" },
  { station: "KV1", oldNorm: "phuong 12 quan binh thanh", ward: "Phường Bình Thạnh", matchMode: "phrase" },
  { station: "KV1", oldNorm: "phuong 12 quan go vap", ward: "Phường An Hội Tây", matchMode: "phrase" },
  { station: "KV1", oldNorm: "phuong 12 quan tan binh", ward: "Phường Bảy Hiền", matchMode: "phrase" },
  { station: "KV1", oldNorm: "phuong 13 quan 10", ward: "Phường Hòa Hưng", matchMode: "phrase" },
  { station: "KV1", oldNorm: "phuong 13 quan 4", ward: "Phường Xóm Chiếu", matchMode: "phrase" },
  { station: "KV1", oldNorm: "phuong 13 quan 5", ward: "Phường Chợ Lớn", matchMode: "phrase" },
  { station: "KV1", oldNorm: "phuong 13 quan 6", ward: "Phường Phú Lâm", matchMode: "phrase" },
  { station: "KV1", oldNorm: "phuong 13 quan binh thanh", ward: "Phường Bình Lợi Trung", matchMode: "phrase" },
  { station: "KV1", oldNorm: "phuong 13 quan phu nhuan", ward: "Phường Phú Nhuận", matchMode: "phrase" },
  { station: "KV1", oldNorm: "phuong 13 quan tan binh", ward: "Phường Tân Bình", matchMode: "phrase" },
  { station: "KV1", oldNorm: "phuong 14 quan 11", ward: "Phường Hòa Bình", matchMode: "phrase" },
  { station: "KV1", oldNorm: "phuong 14 quan 3", ward: "Phường Nhiêu Lộc", matchMode: "phrase" },
  { station: "KV1", oldNorm: "phuong 14 quan 5", ward: "Phường Chợ Lớn", matchMode: "phrase" },
  { station: "KV1", oldNorm: "phuong 14 quan 6", ward: "Phường Phú Lâm", matchMode: "phrase" },
  { station: "KV1", oldNorm: "phuong 14 quan 8", ward: "Phường Phú Định", matchMode: "phrase" },
  { station: "KV1", oldNorm: "phuong 14 quan binh thanh", ward: "Phường Bình Thạnh", matchMode: "phrase" },
  { station: "KV1", oldNorm: "phuong 14 quan go vap", ward: "Phường An Hội Tây", matchMode: "phrase" },
  { station: "KV1", oldNorm: "phuong 14 quan tan binh", ward: "Phường Tân Bình", matchMode: "phrase" },
  { station: "KV1", oldNorm: "phuong 15 quan 10", ward: "Phường Hòa Hưng", matchMode: "phrase" },
  { station: "KV1", oldNorm: "phuong 15 quan 11", ward: "Phường Phú Thọ", matchMode: "phrase" },
  { station: "KV1", oldNorm: "phuong 15 quan 8", ward: "Phường Phú Định", matchMode: "phrase" },
  { station: "KV1", oldNorm: "phuong 15 quan go vap", ward: "Phường An Hội Đông", matchMode: "phrase" },
  { station: "KV1", oldNorm: "phuong 16 quan 11", ward: "Phường Minh Phụng", matchMode: "phrase" },
  { station: "KV1", oldNorm: "phuong 16 quan 4", ward: "Phường Xóm Chiếu", matchMode: "phrase" },
  { station: "KV1", oldNorm: "phuong 16 quan go vap", ward: "Phường An Hội Đông", matchMode: "phrase" },
  { station: "KV1", oldNorm: "phuong 17 quan binh thanh", ward: "Phường Gia Định", matchMode: "phrase" },
  { station: "KV1", oldNorm: "phuong 17 quan go vap", ward: "Phường Gò Vấp", matchMode: "phrase" },
  { station: "KV1", oldNorm: "phuong 18 quan 4", ward: "Phường Xóm Chiếu", matchMode: "phrase" },
  { station: "KV1", oldNorm: "phuong 2 quan 10", ward: "Phường Vườn Lài", matchMode: "phrase" },
  { station: "KV1", oldNorm: "phuong 2 quan 3", ward: "Phường Bàn Cờ", matchMode: "phrase" },
  { station: "KV1", oldNorm: "phuong 2 quan 5", ward: "Phường Chợ Quán", matchMode: "phrase" },
  { station: "KV1", oldNorm: "phuong 2 quan 6", ward: "Phường Bình Tây", matchMode: "phrase" },
  { station: "KV1", oldNorm: "phuong 2 quan binh thanh", ward: "Phường Gia Định", matchMode: "phrase" },
  { station: "KV1", oldNorm: "phuong 2 quan phu nhuan", ward: "Phường Cầu Kiệu", matchMode: "phrase" },
  { station: "KV1", oldNorm: "phuong 2 quan tan binh", ward: "Phường Tân Sơn Hòa", matchMode: "phrase" },
  { station: "KV1", oldNorm: "phuong 26 quan binh thanh", ward: "Phường Bình Thạnh", matchMode: "phrase" },
  { station: "KV1", oldNorm: "phuong 3 quan 11", ward: "Phường Bình Thới", matchMode: "phrase" },
  { station: "KV1", oldNorm: "phuong 3 quan 3", ward: "Phường Bàn Cờ", matchMode: "phrase" },
  { station: "KV1", oldNorm: "phuong 3 quan 4", ward: "Phường Vĩnh Hội", matchMode: "phrase" },
  { station: "KV1", oldNorm: "phuong 3 quan go vap", ward: "Phường Hạnh Thông", matchMode: "phrase" },
  { station: "KV1", oldNorm: "phuong 3 quan tan binh", ward: "Phường Tân Sơn Hòa", matchMode: "phrase" },
  { station: "KV1", oldNorm: "phuong 4 quan 10", ward: "Phường Vườn Lài", matchMode: "phrase" },
  { station: "KV1", oldNorm: "phuong 4 quan 5", ward: "Phường Chợ Quán", matchMode: "phrase" },
  { station: "KV1", oldNorm: "phuong 4 quan 8", ward: "Phường Chánh Hưng", matchMode: "phrase" },
  { station: "KV1", oldNorm: "phuong 4 quan phu nhuan", ward: "Phường Đức Nhuận", matchMode: "phrase" },
  { station: "KV1", oldNorm: "phuong 4 quan tan binh", ward: "Phường Tân Sơn Nhất", matchMode: "phrase" },
  { station: "KV1", oldNorm: "phuong 5 quan 11", ward: "Phường Hòa Bình", matchMode: "phrase" },
  { station: "KV1", oldNorm: "phuong 5 quan 3", ward: "Phường Bàn Cờ", matchMode: "phrase" },
  { station: "KV1", oldNorm: "phuong 5 quan 5", ward: "Phường An Đông", matchMode: "phrase" },
  { station: "KV1", oldNorm: "phuong 5 quan 8", ward: "Phường Chánh Hưng", matchMode: "phrase" },
  { station: "KV1", oldNorm: "phuong 5 quan binh thanh", ward: "Phường Bình Lợi Trung", matchMode: "phrase" },
  { station: "KV1", oldNorm: "phuong 5 quan go vap", ward: "Phường An Nhơn", matchMode: "phrase" },
  { station: "KV1", oldNorm: "phuong 5 quan phu nhuan", ward: "Phường Đức Nhuận", matchMode: "phrase" },
  { station: "KV1", oldNorm: "phuong 5 quan tan binh", ward: "Phường Tân Sơn Nhất", matchMode: "phrase" },
  { station: "KV1", oldNorm: "phuong 6 quan 10", ward: "Phường Diên Hồng", matchMode: "phrase" },
  { station: "KV1", oldNorm: "phuong 6 quan go vap", ward: "Phường An Nhơn", matchMode: "phrase" },
  { station: "KV1", oldNorm: "phuong 6 quan tan binh", ward: "Phường Tân Hòa", matchMode: "phrase" },
  { station: "KV1", oldNorm: "phuong 7 quan 11", ward: "Phường Minh Phụng", matchMode: "phrase" },
  { station: "KV1", oldNorm: "phuong 7 quan 5", ward: "Phường An Đông", matchMode: "phrase" },
  { station: "KV1", oldNorm: "phuong 7 quan 6", ward: "Phường Bình Tiên", matchMode: "phrase" },
  { station: "KV1", oldNorm: "phuong 7 quan 8", ward: "Phường Bình Đông", matchMode: "phrase" },
  { station: "KV1", oldNorm: "phuong 7 quan binh thanh", ward: "Phường Gia Định", matchMode: "phrase" },
  { station: "KV1", oldNorm: "phuong 7 quan phu nhuan", ward: "Phường Cầu Kiệu", matchMode: "phrase" },
  { station: "KV1", oldNorm: "phuong 7 quan tan binh", ward: "Phường Tân Sơn Nhất", matchMode: "phrase" },
  { station: "KV1", oldNorm: "phuong 8 quan 10", ward: "Phường Diên Hồng", matchMode: "phrase" },
  { station: "KV1", oldNorm: "phuong 8 quan 4", ward: "Phường Khánh Hội", matchMode: "phrase" },
  { station: "KV1", oldNorm: "phuong 8 quan 6", ward: "Phường Bình Tiên", matchMode: "phrase" },
  { station: "KV1", oldNorm: "phuong 8 quan go vap", ward: "Phường Thông Tây Hội", matchMode: "phrase" },
  { station: "KV1", oldNorm: "phuong 8 quan phu nhuan", ward: "Phường Phú Nhuận", matchMode: "phrase" },
  { station: "KV1", oldNorm: "phuong 8 quan tan binh", ward: "Phường Tân Hòa", matchMode: "phrase" },
  { station: "KV1", oldNorm: "phuong 9 quan 10", ward: "Phường Vườn Lài", matchMode: "phrase" },
  { station: "KV1", oldNorm: "phuong 9 quan 3", ward: "Phường Nhiêu Lộc", matchMode: "phrase" },
  { station: "KV1", oldNorm: "phuong 9 quan 4", ward: "Phường Khánh Hội", matchMode: "phrase" },
  { station: "KV1", oldNorm: "phuong 9 quan 5", ward: "Phường An Đông", matchMode: "phrase" },
  { station: "KV1", oldNorm: "phuong 9 quan 6", ward: "Phường Bình Tây", matchMode: "phrase" },
  { station: "KV1", oldNorm: "phuong 9 quan phu nhuan", ward: "Phường Đức Nhuận", matchMode: "phrase" },
  { station: "KV1", oldNorm: "phuong 9 quan tan binh", ward: "Phường Tân Hòa", matchMode: "phrase" },
  { station: "KV1", oldNorm: "rach ong", ward: "Phường Chánh Hưng", matchMode: "phrase" },
  { station: "KV1", oldNorm: "tam phu", ward: "Phường Tam Bình", matchMode: "phrase" },
  { station: "KV1", oldNorm: "tan kien", ward: "Phường Tân Tạo", matchMode: "phrase" },
  { station: "KV1", oldNorm: "tan phu thu duc", ward: "Phường Tăng Nhơn Phú", matchMode: "phrase-early" },
  { station: "KV1", oldNorm: "tan tao a", ward: "Phường Tân Tạo", matchMode: "phrase" },
  { station: "KV1", oldNorm: "tang nhon phu a", ward: "Phường Tăng Nhơn Phú", matchMode: "phrase" },
  { station: "KV1", oldNorm: "tang nhon phu b", ward: "Phường Tăng Nhơn Phú", matchMode: "phrase" },
  { station: "KV1", oldNorm: "thanh my loi", ward: "Phường Cát Lái", matchMode: "phrase" },
  { station: "KV1", oldNorm: "thao dien", ward: "Phường An Khánh", matchMode: "phrase" },
  { station: "KV1", oldNorm: "thu thiem", ward: "Phường An Khánh", matchMode: "phrase" },
  { station: "KV1", oldNorm: "truong thanh", ward: "Phường Long Phước", matchMode: "phrase" },
  { station: "KV1", oldNorm: "truong tho", ward: "Phường Thủ Đức", matchMode: "phrase" },
  { station: "KV1", oldNorm: "vo thi sau", ward: "Phường Xuân Hòa", matchMode: "phrase" },
  { station: "KV1", oldNorm: "xom cui", ward: "Phường Phú Định", matchMode: "phrase" },
  // KV2
  { station: "KV2", oldNorm: "an phu", ward: "Xã An Nhơn Tây", matchMode: "prefixed" },
  { station: "KV2", oldNorm: "hiep thanh", ward: "Phường Tân Thới Hiệp", matchMode: "phrase" },
  { station: "KV2", oldNorm: "hoa phu", ward: "Xã Bình Mỹ", matchMode: "phrase" },
  { station: "KV2", oldNorm: "le minh xuan", ward: "Xã Bình Lợi", matchMode: "phrase" },
  { station: "KV2", oldNorm: "nhi binh", ward: "Xã Đông Thạnh", matchMode: "phrase" },
  { station: "KV2", oldNorm: "pham van coi", ward: "Xã Nhuận Đức", matchMode: "phrase" },
  { station: "KV2", oldNorm: "phu my hung", ward: "Xã An Nhơn Tây", matchMode: "phrase" },
  { station: "KV2", oldNorm: "phuoc hiep", ward: "Xã Tân An Hội", matchMode: "phrase" },
  { station: "KV2", oldNorm: "phuoc thanh", ward: "Xã Thái Mỹ", matchMode: "phrase" },
  { station: "KV2", oldNorm: "phuoc vinh an", ward: "Xã Củ Chi", matchMode: "phrase" },
  { station: "KV2", oldNorm: "phuong 16 quan 8", ward: "Xã Tân Nhựt", matchMode: "phrase" },
  { station: "KV2", oldNorm: "tan chanh hiep", ward: "Phường Trung Mỹ Tây", matchMode: "phrase" },
  { station: "KV2", oldNorm: "tan hiep", ward: "Xã Hóc Môn", matchMode: "phrase" },
  { station: "KV2", oldNorm: "tan hung thuan", ward: "Phường Đông Hưng Thuận", matchMode: "phrase" },
  { station: "KV2", oldNorm: "tan kien", ward: "Xã Tân Nhựt", matchMode: "phrase" },
  { station: "KV2", oldNorm: "tan phu trung", ward: "Xã Củ Chi", matchMode: "phrase" },
  { station: "KV2", oldNorm: "tan tao", ward: "Xã Tân Vĩnh Lộc", matchMode: "phrase" },
  { station: "KV2", oldNorm: "tan tao a", ward: "Xã Tân Nhựt", matchMode: "phrase" },
  { station: "KV2", oldNorm: "tan thanh dong", ward: "Xã Phú Hòa Đông", matchMode: "phrase" },
  { station: "KV2", oldNorm: "tan thanh tay", ward: "Xã Phú Hòa Đông", matchMode: "phrase" },
  { station: "KV2", oldNorm: "tan thoi nhat", ward: "Phường Đông Hưng Thuận", matchMode: "phrase" },
  { station: "KV2", oldNorm: "tan thoi nhi", ward: "Xã Xuân Thới Sơn", matchMode: "phrase" },
  { station: "KV2", oldNorm: "tan thong hoi", ward: "Xã Củ Chi", matchMode: "phrase" },
  { station: "KV2", oldNorm: "tan tuc", ward: "Xã Tân Nhựt", matchMode: "phrase" },
  { station: "KV2", oldNorm: "tan xuan", ward: "Xã Hóc Môn", matchMode: "phrase" },
  { station: "KV2", oldNorm: "thanh loc", ward: "Phường An Phú Đông", matchMode: "phrase" },
  { station: "KV2", oldNorm: "thanh xuan", ward: "Phường Thới An", matchMode: "phrase" },
  { station: "KV2", oldNorm: "thi tran cu chi", ward: "Xã Tân An Hội", matchMode: "phrase-early" },
  { station: "KV2", oldNorm: "thoi tam thon", ward: "Xã Đông Thạnh", matchMode: "phrase" },
  { station: "KV2", oldNorm: "trung an", ward: "Xã Bình Mỹ", matchMode: "phrase" },
  { station: "KV2", oldNorm: "trung chanh", ward: "Xã Bà Điểm", matchMode: "phrase" },
  { station: "KV2", oldNorm: "trung lap ha", ward: "Xã Nhuận Đức", matchMode: "phrase" },
  { station: "KV2", oldNorm: "trung lap thuong", ward: "Xã Thái Mỹ", matchMode: "phrase" },
  { station: "KV2", oldNorm: "vinh loc a", ward: "Xã Vĩnh Lộc", matchMode: "phrase" },
  { station: "KV2", oldNorm: "vinh loc b", ward: "Xã Tân Vĩnh Lộc", matchMode: "phrase" },
  { station: "KV2", oldNorm: "xuan thoi dong", ward: "Xã Xuân Thới Sơn", matchMode: "phrase" },
  { station: "KV2", oldNorm: "xuan thoi thuong", ward: "Xã Bà Điểm", matchMode: "phrase" },
  // KV3
  { station: "KV3", oldNorm: "an phu tay", ward: "Xã Bình Chánh", matchMode: "phrase" },
  { station: "KV3", oldNorm: "binh thuan", ward: "Phường Tân Thuận", matchMode: "phrase" },
  { station: "KV3", oldNorm: "can thanh", ward: "Xã Cần Giờ", matchMode: "phrase" },
  { station: "KV3", oldNorm: "da phuoc", ward: "Xã Hưng Long", matchMode: "phrase" },
  { station: "KV3", oldNorm: "long hoa", ward: "Xã Cần Giờ", matchMode: "phrase" },
  { station: "KV3", oldNorm: "long thoi", ward: "Xã Hiệp Phước", matchMode: "phrase" },
  { station: "KV3", oldNorm: "ly nhon", ward: "Xã An Thới Đông", matchMode: "phrase" },
  { station: "KV3", oldNorm: "nhon duc", ward: "Xã Hiệp Phước", matchMode: "phrase" },
  { station: "KV3", oldNorm: "phong phu", ward: "Xã Bình Hưng", matchMode: "phrase" },
  { station: "KV3", oldNorm: "phu xuan", ward: "Xã Nhà Bè", matchMode: "phrase" },
  { station: "KV3", oldNorm: "phuoc kien", ward: "Xã Nhà Bè", matchMode: "phrase" },
  { station: "KV3", oldNorm: "phuoc loc", ward: "Xã Nhà Bè", matchMode: "phrase" },
  { station: "KV3", oldNorm: "phuong 7 quan 8", ward: "Xã Bình Hưng", matchMode: "phrase" },
  { station: "KV3", oldNorm: "qui duc", ward: "Xã Hưng Long", matchMode: "phrase" },
  { station: "KV3", oldNorm: "tam thon hiep", ward: "Xã Bình Khánh", matchMode: "phrase" },
  { station: "KV3", oldNorm: "tan kieng", ward: "Phường Tân Hưng", matchMode: "phrase" },
  { station: "KV3", oldNorm: "tan phong", ward: "Phường Tân Hưng", matchMode: "phrase" },
  { station: "KV3", oldNorm: "tan phu", ward: "Phường Tân Mỹ", matchMode: "phrase" },
  { station: "KV3", oldNorm: "tan quy", ward: "Phường Tân Hưng", matchMode: "phrase" },
  { station: "KV3", oldNorm: "tan quy tay", ward: "Xã Bình Chánh", matchMode: "phrase" },
  { station: "KV3", oldNorm: "tan thuan dong", ward: "Phường Tân Thuận", matchMode: "phrase" },
  { station: "KV3", oldNorm: "tan thuan tay", ward: "Phường Tân Thuận", matchMode: "phrase" },
  // KV4
  { station: "KV4", oldNorm: "an binh", ward: "Phường Dĩ An", matchMode: "phrase" },
  { station: "KV4", oldNorm: "an son", ward: "Phường Thuận An", matchMode: "phrase" },
  { station: "KV4", oldNorm: "an thanh", ward: "Phường Thuận An", matchMode: "phrase" },
  { station: "KV4", oldNorm: "binh an", ward: "Phường Đông Hòa", matchMode: "phrase" },
  { station: "KV4", oldNorm: "binh nham", ward: "Phường Lái Thiêu", matchMode: "phrase" },
  { station: "KV4", oldNorm: "binh thang", ward: "Phường Đông Hòa", matchMode: "phrase" },
  { station: "KV4", oldNorm: "chanh nghia", ward: "Phường Thủ Dầu Một", matchMode: "phrase" },
  { station: "KV4", oldNorm: "dinh hoa", ward: "Phường Chánh Hiệp", matchMode: "phrase" },
  { station: "KV4", oldNorm: "hiep an", ward: "Phường Chánh Hiệp", matchMode: "phrase" },
  { station: "KV4", oldNorm: "hoa phu", ward: "Phường Bình Dương", matchMode: "phrase" },
  { station: "KV4", oldNorm: "hung dinh", ward: "Phường Thuận An", matchMode: "phrase" },
  { station: "KV4", oldNorm: "phu chanh", ward: "Phường Bình Dương", matchMode: "phrase" },
  { station: "KV4", oldNorm: "phu cuong", ward: "Phường Thủ Dầu Một", matchMode: "phrase" },
  { station: "KV4", oldNorm: "phu hoa", ward: "Phường Phú Lợi", matchMode: "phrase" },
  { station: "KV4", oldNorm: "phu my", ward: "Phường Bình Dương", matchMode: "phrase" },
  { station: "KV4", oldNorm: "phu tan", ward: "Phường Bình Dương", matchMode: "phrase" },
  { station: "KV4", oldNorm: "phu tho", ward: "Phường Thủ Dầu Một", matchMode: "phrase" },
  { station: "KV4", oldNorm: "tan binh", ward: "Phường Tân Đông Hiệp", matchMode: "phrase" },
  { station: "KV4", oldNorm: "thai hoa", ward: "Phường Tân Đông Hiệp", matchMode: "phrase" },
  { station: "KV4", oldNorm: "tuong binh hiep", ward: "Phường Chánh Hiệp", matchMode: "phrase" },
  // KV5
  { station: "KV5", oldNorm: "an dien", ward: "Phường Long Nguyên", matchMode: "phrase" },
  { station: "KV5", oldNorm: "an tay", ward: "Phường Tây Nam", matchMode: "phrase" },
  { station: "KV5", oldNorm: "cay truong ii", ward: "Xã Trừ Văn Thố", matchMode: "phrase" },
  { station: "KV5", oldNorm: "dinh an", ward: "Xã Dầu Tiếng", matchMode: "phrase" },
  { station: "KV5", oldNorm: "dinh hiep", ward: "Xã Thanh An", matchMode: "phrase" },
  { station: "KV5", oldNorm: "dinh thanh", ward: "Xã Dầu Tiếng", matchMode: "phrase" },
  { station: "KV5", oldNorm: "hiep an", ward: "Phường Phú An", matchMode: "phrase" },
  { station: "KV5", oldNorm: "hung hoa", ward: "Phường Chánh Phú Hòa", matchMode: "phrase" },
  { station: "KV5", oldNorm: "lai hung", ward: "Phường Bến Cát", matchMode: "phrase" },
  { station: "KV5", oldNorm: "long tan", ward: "Xã Long Hòa", matchMode: "phrase" },
  { station: "KV5", oldNorm: "minh hoa", ward: "Xã Minh Thạnh", matchMode: "phrase" },
  { station: "KV5", oldNorm: "tan an", ward: "Phường Phú An", matchMode: "phrase" },
  { station: "KV5", oldNorm: "tan dinh", ward: "Phường Hòa Lợi", matchMode: "phrase" },
  { station: "KV5", oldNorm: "tan hung", ward: "Phường Bến Cát", matchMode: "phrase" },
  // KV6
  { station: "KV6", oldNorm: "an binh", ward: "Xã Phú Giáo", matchMode: "phrase" },
  { station: "KV6", oldNorm: "an linh", ward: "Xã An Long", matchMode: "phrase" },
  { station: "KV6", oldNorm: "an thai", ward: "Xã Phước Thành", matchMode: "phrase" },
  { station: "KV6", oldNorm: "bach dang", ward: "Phường Tân Uyên", matchMode: "phrase" },
  { station: "KV6", oldNorm: "binh my", ward: "Phường Bình Cơ", matchMode: "phrase" },
  { station: "KV6", oldNorm: "dat cuoc", ward: "Xã Bắc Tân Uyên", matchMode: "phrase" },
  { station: "KV6", oldNorm: "hieu liem", ward: "Xã Thường Tân", matchMode: "phrase" },
  { station: "KV6", oldNorm: "hoi nghia", ward: "Phường Bình Cơ", matchMode: "phrase" },
  { station: "KV6", oldNorm: "khanh binh", ward: "Phường Tân Hiệp", matchMode: "phrase" },
  { station: "KV6", oldNorm: "lac an", ward: "Xã Thường Tân", matchMode: "phrase" },
  { station: "KV6", oldNorm: "phuoc sang", ward: "Xã Phước Thành", matchMode: "phrase" },
  { station: "KV6", oldNorm: "phuoc vinh", ward: "Xã Phú Giáo", matchMode: "phrase" },
  { station: "KV6", oldNorm: "tan binh", ward: "Phường Vĩnh Tân", matchMode: "phrase" },
  { station: "KV6", oldNorm: "tan dinh", ward: "Xã Bắc Tân Uyên", matchMode: "phrase" },
  { station: "KV6", oldNorm: "tan lap", ward: "Phường Tân Uyên", matchMode: "phrase" },
  { station: "KV6", oldNorm: "tan long", ward: "Xã An Long", matchMode: "phrase" },
  { station: "KV6", oldNorm: "tan phuoc khanh", ward: "Phường Tân Khánh", matchMode: "phrase" },
  { station: "KV6", oldNorm: "tan thanh", ward: "Xã Bắc Tân Uyên", matchMode: "phrase" },
  { station: "KV6", oldNorm: "tan vinh hiep", ward: "Phường Tân Khánh", matchMode: "phrase" },
  { station: "KV6", oldNorm: "thanh hoi", ward: "Phường Tân Khánh", matchMode: "phrase" },
  { station: "KV6", oldNorm: "thanh phuoc", ward: "Phường Tân Khánh", matchMode: "phrase" },
  { station: "KV6", oldNorm: "thoi hoa", ward: "Phường Tân Khánh", matchMode: "phrase" },
  { station: "KV6", oldNorm: "uyen hung", ward: "Phường Tân Uyên", matchMode: "phrase" },
  { station: "KV6", oldNorm: "vinh hoa", ward: "Xã Phước Hòa", matchMode: "phrase" },
  // KV7
  { station: "KV7", oldNorm: "hac dich", ward: "Phường Tân Thành", matchMode: "phrase" },
  { station: "KV7", oldNorm: "my xuan", ward: "Phường Phú Mỹ", matchMode: "phrase" },
  { station: "KV7", oldNorm: "nguyen an ninh", ward: "Phường Tam Thắng", matchMode: "phrase" },
  { station: "KV7", oldNorm: "phuoc hoa", ward: "Phường Tân Phước", matchMode: "phrase" },
  { station: "KV7", oldNorm: "phuong 1", ward: "Phường Vũng Tàu", matchMode: "phrase" },
  { station: "KV7", oldNorm: "phuong 10", ward: "Phường Rạch Dừa", matchMode: "phrase" },
  { station: "KV7", oldNorm: "phuong 11", ward: "Phường Phước Thắng", matchMode: "phrase" },
  { station: "KV7", oldNorm: "phuong 12", ward: "Phường Phước Thắng", matchMode: "phrase" },
  { station: "KV7", oldNorm: "phuong 2", ward: "Phường Vũng Tàu", matchMode: "phrase" },
  { station: "KV7", oldNorm: "phuong 3", ward: "Phường Vũng Tàu", matchMode: "phrase" },
  { station: "KV7", oldNorm: "phuong 4", ward: "Phường Vũng Tàu", matchMode: "phrase" },
  { station: "KV7", oldNorm: "phuong 5", ward: "Phường Vũng Tàu", matchMode: "phrase" },
  { station: "KV7", oldNorm: "phuong 7", ward: "Phường Tam Thắng", matchMode: "phrase" },
  { station: "KV7", oldNorm: "phuong 8", ward: "Phường Tam Thắng", matchMode: "phrase" },
  { station: "KV7", oldNorm: "phuong 9", ward: "Phường Tam Thắng", matchMode: "phrase" },
  { station: "KV7", oldNorm: "song xoai", ward: "Phường Tân Thành", matchMode: "phrase" },
  { station: "KV7", oldNorm: "tan hoa", ward: "Phường Tân Hải", matchMode: "phrase" },
  { station: "KV7", oldNorm: "thang nhat", ward: "Phường Rạch Dừa", matchMode: "phrase" },
  { station: "KV7", oldNorm: "thang nhi", ward: "Phường Vũng Tàu", matchMode: "phrase" },
  { station: "KV7", oldNorm: "thang tam", ward: "Phường Vũng Tàu", matchMode: "phrase" },
  { station: "KV7", oldNorm: "toc tien", ward: "Xã Châu Pha", matchMode: "phrase" },
  // KV8
  { station: "KV8", oldNorm: "bau chinh", ward: "Xã Kim Long", matchMode: "phrase" },
  { station: "KV8", oldNorm: "binh ba", ward: "Xã Ngãi Giao", matchMode: "phrase" },
  { station: "KV8", oldNorm: "binh trung", ward: "Xã Bình Giã", matchMode: "phrase" },
  { station: "KV8", oldNorm: "cu bi", ward: "Xã Châu Đức", matchMode: "phrase" },
  { station: "KV8", oldNorm: "da bac", ward: "Xã Nghĩa Thành", matchMode: "phrase" },
  { station: "KV8", oldNorm: "hoa long", ward: "Phường Tam Long", matchMode: "phrase" },
  { station: "KV8", oldNorm: "kim dinh", ward: "Phường Long Hương", matchMode: "phrase" },
  { station: "KV8", oldNorm: "lang lon", ward: "Xã Kim Long", matchMode: "phrase" },
  { station: "KV8", oldNorm: "long phuoc", ward: "Phường Tam Long", matchMode: "phrase" },
  { station: "KV8", oldNorm: "long tam", ward: "Phường Tam Long", matchMode: "phrase" },
  { station: "KV8", oldNorm: "long toan", ward: "Phường Bà Rịa", matchMode: "phrase" },
  { station: "KV8", oldNorm: "phuoc hung", ward: "Phường Bà Rịa", matchMode: "phrase" },
  { station: "KV8", oldNorm: "phuoc nguyen", ward: "Phường Bà Rịa", matchMode: "phrase" },
  { station: "KV8", oldNorm: "phuoc trung", ward: "Phường Bà Rịa", matchMode: "phrase" },
  { station: "KV8", oldNorm: "quang thanh", ward: "Xã Bình Giã", matchMode: "phrase" },
  { station: "KV8", oldNorm: "son binh", ward: "Xã Xuân Sơn", matchMode: "phrase" },
  { station: "KV8", oldNorm: "suoi nghe", ward: "Xã Ngãi Giao", matchMode: "phrase" },
  { station: "KV8", oldNorm: "suoi rao", ward: "Xã Xuân Sơn", matchMode: "phrase" },
  { station: "KV8", oldNorm: "tan hung", ward: "Phường Long Hương", matchMode: "phrase" },
  { station: "KV8", oldNorm: "xa bang", ward: "Xã Châu Đức", matchMode: "phrase" },
  // KV9
  { station: "KV9", oldNorm: "bong trang", ward: "Xã Xuyên Mộc", matchMode: "phrase" },
  { station: "KV9", oldNorm: "bung rieng", ward: "Xã Xuyên Mộc", matchMode: "phrase" },
  { station: "KV9", oldNorm: "hoa binh", ward: "Xã Hòa Hội", matchMode: "phrase" },
  { station: "KV9", oldNorm: "hoa hung", ward: "Xã Hòa Hội", matchMode: "phrase" },
  { station: "KV9", oldNorm: "lang dai", ward: "Xã Đất Đỏ", matchMode: "phrase" },
  { station: "KV9", oldNorm: "long tan", ward: "Xã Đất Đỏ", matchMode: "phrase" },
  { station: "KV9", oldNorm: "phuoc buu", ward: "Xã Hồ Tràm", matchMode: "phrase" },
  { station: "KV9", oldNorm: "phuoc hoi", ward: "Xã Phước Hải", matchMode: "phrase" },
  { station: "KV9", oldNorm: "phuoc hung", ward: "Xã Long Hải", matchMode: "phrase" },
  { station: "KV9", oldNorm: "phuoc long tho", ward: "Xã Đất Đỏ", matchMode: "phrase" },
  { station: "KV9", oldNorm: "phuoc tan", ward: "Xã Hồ Tràm", matchMode: "phrase" },
  { station: "KV9", oldNorm: "phuoc thuan", ward: "Xã Hồ Tràm", matchMode: "phrase" },
  { station: "KV9", oldNorm: "phuoc tinh", ward: "Xã Long Hải", matchMode: "phrase" },
  { station: "KV9", oldNorm: "tam an", ward: "Xã Long Điền", matchMode: "phrase" },
  { station: "KV9", oldNorm: "tan lam", ward: "Xã Bàu Lâm", matchMode: "phrase" }
];

function resolveOldWardNameFromRow_(row, stationCode, earlyOnly) {
  const station = String(stationCode || "").trim().toUpperCase();
  const cells = [row[0], row[1]].map(function (c) {
    return removeVietnameseTones_(String(c === null || c === undefined ? "" : c))
      .toLowerCase().replace(/\s+/g, " ").trim();
  });
  // Tên cũ dài khớp trước để tránh khớp ngắn nuốt mất cụm dài.
  const entries = OLD_WARD_LOOKUP_.filter(function (e) { return e.station === station && (!earlyOnly || e.matchMode === "phrase-early"); })
    .sort(function (a, b) { return b.oldNorm.length - a.oldNorm.length; });
  for (let i = 0; i < entries.length; i++) {
    const e = entries[i];
    for (let c = 0; c < cells.length; c++) {
      const cell = cells[c];
      if (!cell) continue;
      let hit = false;
      if (e.matchMode === "prefixed") {
        hit = cell === e.oldNorm ||
          cell === "xa " + e.oldNorm || cell === "phuong " + e.oldNorm ||
          cell === "thi tran " + e.oldNorm ||
          cell.indexOf("xa " + e.oldNorm + " ") !== -1 ||
          cell.indexOf("phuong " + e.oldNorm + " ") !== -1;
      } else {
        hit = (" " + cell + " ").indexOf(" " + e.oldNorm + " ") !== -1 ||
          (" " + cell + " ").indexOf(" " + e.oldNorm + ",") !== -1;
      }
      if (hit) {
        const canonical = matchCanonicalWard_(e.ward, stationCode);
        if (canonical) return canonical;
      }
    }
  }
  return "";
}

function normalizeAbbreviationKey_(cell) {
  // Bỏ dấu để TĐH -> TDH, ĐH -> DH khớp khóa trong bảng viết tắt.
  return removeVietnameseTones_(String(cell === null || cell === undefined ? "" : cell))
    .trim().toUpperCase().replace(/[^A-Z]/g, "");
}

function findWardAbbreviationInRow_(row, stationCode) {
  const dict = WARD_ABBREVIATION_MAP_[String(stationCode || "").trim().toUpperCase()];
  if (!dict || !row) return null;
  // Quét mọi cột từ cột C trở đi (cột viết tắt nằm cuối bảng, vị trí thay đổi
  // theo loài: TRAU BO cột U, GIA CAM cột AA). Chỉ nhận ô chứa đúng mã viết tắt.
  for (let c = 2; c < row.length; c++) {
    const raw = String(row[c] === null || row[c] === undefined ? "" : row[c]).trim();
    if (!raw || raw.length > 5 || /\s/.test(raw)) continue;
    const key = normalizeAbbreviationKey_(raw);
    if (key.length >= 2 && key.length <= 4 && dict[key]) {
      return { abbr: raw.toUpperCase(), ward: dict[key], col: c };
    }
  }
  return null;
}

function createWardResolverState_() {
  return {
    forwardFillWard: "",   // địa bàn điền xuôi từ ô viết tắt gộp trong mục II
    forwardFillAbbr: "",
    tcRow: null,           // dòng TC để đối chiếu tổng cuối sheet
    extractedTotal: 0,     // tổng cột tổng đàn của các dòng đã bóc
    detailTotal: 0,        // tổng chi tiết thành phần (vd trâu + bò) nếu có
    warnedKeys: {}
  };
}

function resetWardResolverState_(state) {
  if (!state) return;
  state.forwardFillWard = "";
  state.forwardFillAbbr = "";
}

function pushScanDiagnosticOnce_(state, key, row) {
  if (state && state.warnedKeys[key]) return;
  if (state) state.warnedKeys[key] = true;
  SCAN_SHEET_DIAGNOSTICS_.push(row);
}

/**
 * Xác định địa bàn cho một dòng dữ liệu theo thứ tự ưu tiên:
 * 1) Tên chuẩn 168 ở cột A/B (khớp danh mục cứng 168).
 * 2) Tra cứu tên xã/phường cũ trước sáp nhập -> tên chuẩn 168
 *    (OLD_WARD_LOOKUP_, khóa theo trạm, chỉ mục độ tin cậy cao).
 * 3) Viết tắt phường/xã ở cột cuối bảng (chỉ mục II), điền xuôi ô gộp tới
 *    viết tắt kế tiếp; địa bàn đích vẫn phải khớp danh mục 168.
 * 4) Bảng gán doanh nghiệp đã xác nhận theo tên trại/doanh nghiệp.
 * 5) Chưa gắn được: mục II giữ ở nhóm "Doanh nghiệp chưa gắn xã (KVx)" để
 *    tổng trạm không thiếu + ghi chẩn đoán; tên hộ không bao giờ thành địa bàn,
 *    bảng Tab 0 giữ nguyên 168 dòng.
 */
function resolveWardForExtractorRow_(row, stationCode, currentSector, state, sourceTag) {
  const colA = String(row[0] === null || row[0] === undefined ? "" : row[0]).trim();
  const colB = String(row[1] === null || row[1] === undefined ? "" : row[1]).trim();
  const isEnterprise = String(currentSector || "").indexOf("XNCN") !== -1;

  if (colA === "TC" || removeVietnameseTones_(colA).toLowerCase() === "tong cong") {
    if (state && !state.tcRow) state.tcRow = row;
    return "";
  }

  // Dòng mẫu trống (không tên địa bàn/doanh nghiệp): bỏ qua, tránh điền xuôi
  // viết tắt tạo dòng 0 con trong CSDL.
  if (!colA && (!colB || /^\d/.test(colB))) return "";

  // 0) Tên cũ có tiền tố/định danh phân biệt (Thị trấn Củ Chi, Tân Phú Thủ Đức)
  // phải tra trước, vì lõi tên trùng tên chuẩn cùng trạm.
  const earlyOldWard = resolveOldWardNameFromRow_(row, stationCode, true);
  if (earlyOldWard) {
    if (!isEnterprise) resetWardResolverState_(state);
    return earlyOldWard;
  }

  // 1) Tên chuẩn 168 thuộc đúng trạm này.
  // Lưu ý: tên cũ có thể trùng lõi tên chuẩn của trạm khác (Xã An Phú cũ
  // KV2 trùng lõi Phường An Phú KV4) nên chỉ nhận tên chuẩn khi nó thuộc
  // trạm đang quét; nếu thuộc trạm khác thì nhường bước tra tên cũ.
  const fullWard = resolveWardNameFromRow_(row, stationCode);
  const stationWardSet = getMasterWardLookup_().byStation[
    String(stationCode || "").trim().toUpperCase()];
  const fullWardInStation = !!(fullWard && stationWardSet &&
    Object.keys(stationWardSet.full).some(function (k) {
      return stationWardSet.full[k] === fullWard;
    }));
  if (fullWardInStation) {
    // Dòng mục I ghi tên phường đầy đủ: xóa điền xuôi để không rò sang mục II.
    if (!isEnterprise) resetWardResolverState_(state);
    return fullWard;
  }

  // 2) Tên cũ trước sáp nhập -> tên chuẩn 168 (khóa theo trạm).
  // Áp dụng cả mục I (trạm ghi tên cũ) lẫn mục II (tên trại/địa chỉ chứa tên cũ).
  const oldWard = resolveOldWardNameFromRow_(row, stationCode);
  if (oldWard) {
    if (!isEnterprise) resetWardResolverState_(state);
    return oldWard;
  }

  if (fullWard) {
    if (!isEnterprise) resetWardResolverState_(state);
    return fullWard;
  }

  if (isEnterprise) {
    // 3) Viết tắt trên chính dòng này, hoặc điền xuôi từ ô gộp phía trên
    const found = findWardAbbreviationInRow_(row, stationCode);
    if (found) {
      const canonical = matchCanonicalWard_(found.ward, stationCode);
      if (canonical) {
        if (state) {
          state.forwardFillWard = canonical;
          state.forwardFillAbbr = found.abbr;
        }
        return canonical;
      }
      pushScanDiagnosticOnce_(state, "abbr-not-in-168|" + stationCode + "|" + found.abbr,
        [sourceTag, "(viết tắt " + found.abbr + ")",
         "CẢNH BÁO: viết tắt " + found.abbr + " (" + stationCode + ") -> " + found.ward +
         " không có trong Danh_Muc_Dia_Ban 168, không gán",
         0, stationCode]);
      resetWardResolverState_(state);
    } else if (state && state.forwardFillWard) {
      return state.forwardFillWard;
    }

    // 4) Bảng gán doanh nghiệp đã xác nhận
    const nameNorm = removeVietnameseTones_(colA + " " + colB).toLowerCase();
    for (let i = 0; i < CONFIRMED_ENTERPRISE_WARD_MAP_.length; i++) {
      const entry = CONFIRMED_ENTERPRISE_WARD_MAP_[i];
      if (entry.station !== String(stationCode || "").trim().toUpperCase()) continue;
      if (nameNorm.indexOf(entry.matchNorm) === -1) continue;
      const canonical = matchCanonicalWard_(entry.ward, stationCode);
      if (canonical) return canonical;
      pushScanDiagnosticOnce_(state, "confirmed-not-in-168|" + stationCode + "|" + entry.matchNorm,
        [sourceTag, "(gán doanh nghiệp đã xác nhận)",
         "CẢNH BÁO: \"" + colA + "\" đã xác nhận thuộc " + entry.ward +
         " nhưng Danh_Muc_Dia_Ban (168 địa bàn) chưa có tên này; giữ ở nhóm chưa gắn xã, " +
         "không tạo dòng địa bàn mới. Cần bổ sung/đổi tên trong danh mục rồi quét lại.",
         0, stationCode]);
      break;
    }

    // 5) Chưa gắn được xã (ghi CHUAN_DOAN_QUET)
    if (colA) {
      pushScanDiagnosticOnce_(state, "unassigned|" + stationCode + "|" + colA,
        [sourceTag, "(doanh nghiệp chưa gắn xã)",
         "Chưa gắn được xã/phường cho: " + colA + " (" + stationCode + ")",
         0, stationCode]);
      return "Doanh nghiệp chưa gắn xã (" + stationCode + ")";
    }
  }

  return "";
}

/**
 * Tìm cột có tiêu đề con khớp CHÍNH XÁC (vd "Bò Thịt", "Cộng") trong các dòng
 * tiêu đề phía trên dòng dữ liệu đầu tiên. Cần cho mẫu KV4: tiêu đề gộp hai
 * tầng khiến khớp mờ chọn nhầm cột "Tổng đàn Trâu"/"Bò sữa cái".
 */
function findExactHeaderCol_(values, startRow, exactNorm, minCol) {
  for (let r = Math.min(startRow, values.length) - 1; r >= 0; r--) {
    const row = values[r] || [];
    for (let c = (minCol || 0); c < row.length; c++) {
      if (normHeaderKey_(row[c]) === exactNorm) return c;
    }
  }
  return -1;
}

/**
 * Đối chiếu tổng đã bóc với dòng TC của sheet nguồn; lệch thì ghi cảnh báo
 * vào CHUAN_DOAN_QUET thay vì im lặng (vd KV4 trâu bò: TC 943, chi tiết 946).
 */
function reconcileWardTotals_(state, sourceTag, stationCode, speciesLabel, totalColIdx) {
  if (!state || !state.tcRow || totalColIdx === undefined || totalColIdx < 0) return;
  const tcValue = numVal_(state.tcRow[totalColIdx]);
  if (!tcValue && !state.extractedTotal) return;
  if (Math.abs(state.extractedTotal - tcValue) > 0.001) {
    SCAN_SHEET_DIAGNOSTICS_.push([sourceTag, "(đối chiếu tổng " + speciesLabel + ")",
      "CẢNH BÁO lệch tổng " + speciesLabel + " (" + stationCode + "): bóc được " +
      state.extractedTotal + ", dòng TC ghi " + tcValue +
      ", chênh " + (state.extractedTotal - tcValue),
      state.extractedTotal - tcValue, stationCode]);
  }
  if (state.detailTotal > 0 && Math.abs(state.detailTotal - tcValue) > 0.001 &&
      Math.abs(state.detailTotal - state.extractedTotal) > 0.001) {
    SCAN_SHEET_DIAGNOSTICS_.push([sourceTag, "(đối chiếu chi tiết " + speciesLabel + ")",
      "CẢNH BÁO chi tiết " + speciesLabel + " (" + stationCode + ") cộng " +
      state.detailTotal + " nhưng dòng TC ghi " + tcValue +
      ", chênh " + (state.detailTotal - tcValue) + " (lệch ngay trong file trạm)",
      state.detailTotal - tcValue, stationCode]);
  }
}

// ============================================================================
// CHUẨN HÓA CỘT CSDL & ĐIỀU PHỐI ĐỒNG BỘ CHÍNH
// ============================================================================

function ensureCsdlSchemaColumns() {
  const ss = getTargetCsdlSpreadsheet_();
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);

  try {
    const summary = {};
    const missingSheets = [];

    Object.keys(CSDL_EXTRA_COLUMNS).forEach(function(sheetName) {
      const sh = ss.getSheetByName(sheetName);
      if (!sh) {
        missingSheets.push(sheetName);
        summary[sheetName] = { exists: false, addedColumns: 0, totalColumnsNow: 0 };
        return;
      }

      const lastCol = Math.max(sh.getLastColumn(), 1);
      const headerRow = sh.getRange(1, 1, 1, lastCol).getValues()[0];

      let noteColIdx = -1;
      for (let c = 0; c < headerRow.length; c++) {
        const hNorm = normHeaderKey_(headerRow[c]);
        if (hNorm.indexOf("ghi chu") !== -1) {
          noteColIdx = c;
          break;
        }
      }

      const existingSet = {};
      headerRow.forEach(function(h) {
        const key = normHeaderKey_(h);
        if (key) existingSet[key] = true;
      });

      const colsToAdd = CSDL_EXTRA_COLUMNS[sheetName].filter(function(colTitle) {
        return !existingSet[normHeaderKey_(colTitle)];
      });

      if (colsToAdd.length > 0) {
        if (noteColIdx !== -1) {
          sh.insertColumnsBefore(noteColIdx + 1, colsToAdd.length);
          sh.getRange(1, noteColIdx + 1, 1, colsToAdd.length).setValues([colsToAdd]);
        } else {
          const startWriteCol = sh.getLastColumn() + 1;
          sh.getRange(1, startWriteCol, 1, colsToAdd.length).setValues([colsToAdd]);
        }
      }

      summary[sheetName] = {
        exists: true,
        addedColumns: colsToAdd.length,
        addedList: colsToAdd,
        totalColumnsNow: sh.getLastColumn()
      };
    });

    SpreadsheetApp.flush();
    const result = {
      success: true,
      missingSheets: missingSheets,
      summary: summary
    };
    Logger.log("Kết quả chuẩn hóa schema 7 sheet CSDL: " + JSON.stringify(result));
    return result;
  } finally {
    lock.releaseLock();
  }
}

function ensureYearMonthFolders(year) {
  const rootFolder = getSourceReportFolder_();
  const yNum = String(year || new Date().getFullYear()).replace(/\D+/g, "");
  const yearFolderName = "Nam_" + yNum;
  const yearFolder = getOrCreateSubFolder_(rootFolder, yearFolderName);

  const created = [];
  for (let m = 1; m <= 12; m++) {
    const monthFolderName = "Thang_" + m;
    getOrCreateSubFolder_(yearFolder, monthFolderName);
    created.push(yearFolderName + "/" + monthFolderName);
  }
  return { success: true, yearFolder: yearFolderName, months: created };
}

function getOrCreateSubFolder_(parentFolder, name) {
  const it = parentFolder.getFoldersByName(name);
  if (it.hasNext()) return it.next();
  return parentFolder.createFolder(name);
}

function runScheduledStationSync() {
  const now = new Date();
  const yearNum = String(now.getFullYear());
  const monthNum = String(now.getMonth() + 1);
  const periodStr = String(now.getMonth() + 1).padStart(2, "0") + "/" + yearNum;
  return syncAllStationReportsFromDrive(yearNum, monthNum, periodStr);
}

/**
 * HÀM CHÍNH:
 * 1. Bắt buộc quyền QLCN hoặc Admin (khi gọi từ giao diện web).
 * 2. Tải sao lưu file Excel (.xlsx) tổng hợp vào đúng folder tháng đang tổng hợp.
 * 3. Xóa toàn bộ dữ liệu cũ trên 7 sheet CSDL_* rồi quét lại dữ liệu mới.
 */
function syncAllStationReportsFromDrive(yearOrPeriod, monthOpt, customPeriodLabel, callerUser) {
  if (callerUser !== undefined) {
    assertQlcnOrAdminPermission_(callerUser);
  }

  MASTER_WARD_LOOKUP_CACHE_ = null;
  SCAN_SHEET_DIAGNOSTICS_ = [];
  getMasterWardLookup_();
  ensureCsdlSchemaColumns();

  const rootFolder = getSourceReportFolder_();
  const targetSs = getTargetCsdlSpreadsheet_();

  const isDirectManualRun =
    (yearOrPeriod === undefined || yearOrPeriod === null || String(yearOrPeriod).trim() === "") &&
    (monthOpt === undefined || monthOpt === null || String(monthOpt).trim() === "");

  let yearNum = "";
  let monthNum = "";

  const arg1 = String(yearOrPeriod || "").trim();
  if (/^\d{1,2}\/\d{4}$/.test(arg1)) {
    const parts = arg1.split("/");
    monthNum = String(parseInt(parts[0], 10));
    yearNum = parts[1];
  } else {
    yearNum = arg1.replace(/\D+/g, "") || String(new Date().getFullYear());
    if (monthOpt !== undefined && monthOpt !== null && String(monthOpt).trim() !== "") {
      monthNum = String(parseInt(String(monthOpt).replace(/\D+/g, ""), 10));
    } else if (!isDirectManualRun) {
      monthNum = String(new Date().getMonth() + 1);
    }
  }

  let scanRoot = resolveYearMonthScanFolder_(rootFolder, yearNum, monthNum);
  let workItems = [];
  collectAndUnzipReportWorkItems_(scanRoot, "", workItems);

  if (workItems.length === 0 && (isDirectManualRun || !monthOpt)) {
    const yearOnlyFolder = resolveYearMonthScanFolder_(rootFolder, yearNum, "");
    for (let mTry = 12; mTry >= 1; mTry--) {
      const mFolder = resolveYearMonthScanFolder_(yearOnlyFolder, "", String(mTry));
      if (mFolder.getId() === yearOnlyFolder.getId()) continue;
      const tmpItems = [];
      collectAndUnzipReportWorkItems_(mFolder, "", tmpItems);
      if (tmpItems.length > 0) {
        scanRoot = mFolder;
        monthNum = String(mTry);
        workItems = tmpItems;
        Logger.log("Tự động nhận diện thư mục tháng có dữ liệu gần nhất: " + mFolder.getName() + " (" + tmpItems.length + " tệp)");
        break;
      }
    }
    if (workItems.length === 0) {
      scanRoot = yearOnlyFolder;
      collectAndUnzipReportWorkItems_(scanRoot, "", workItems);
    }
  }

  const finalMonth = monthNum || String(new Date().getMonth() + 1);
  const periodStr = String(
    customPeriodLabel || (String(finalMonth).padStart(2, "0") + "/" + yearNum)
  ).trim();

  // Xác định đúng thư mục Nam_YYYY/Thang_M để lưu file Excel sao lưu
  const yearFolder = getOrCreateSubFolder_(rootFolder, "Nam_" + yearNum);
  const backupMonthFolder = getOrCreateSubFolder_(yearFolder, "Thang_" + parseInt(finalMonth, 10));

  const lock = LockService.getScriptLock();
  lock.waitLock(30000);

  try {
    // BƯỚC 1: Tải sao lưu file Excel tổng hợp vào đúng folder tháng đang tổng hợp
    const backupInfo = backupCsdlWorkbookToMonthFolder_(targetSs, backupMonthFolder, periodStr);
    Logger.log("=== BẮT ĐẦU ĐỒNG BỘ BÁO CÁO TRẠM ===");
    Logger.log("Đã sao lưu Excel: [" + backupInfo.fileName + "] vào thư mục [" + backupInfo.folderName + "]");
    Logger.log("Thư mục quét: [" + scanRoot.getName() + "] | Kỳ dữ liệu: [" + periodStr + "] | Số tệp hợp lệ: " + workItems.length);

    // BƯỚC 2: Đọc tiêu đề đích & bóc tách báo cáo của 9 Trạm
    const targetHeadersMap = {};
    Object.keys(CSDL_EXTRA_COLUMNS).forEach(function(sheetName) {
      targetHeadersMap[sheetName] = getTargetSheetHeaders_(targetSs, sheetName);
    });

    const buckets = {
      CSDL_Heo: [],
      CSDL_Trau_Bo: [],
      CSDL_De_Cuu: [],
      CSDL_Gia_Cam: [],
      CSDL_Cho_Meo: [],
      CSDL_Chim_Yen: [],
      CSDL_Dong_Vat_Khac: []
    };

    const processedLogs = [];

    const summaryItems_ = workItems.filter(function(it){ return it.isSummaryDoc; });
    workItems.filter(function(it){ return !it.isSummaryDoc; }).forEach(function(item) {
      const fileName = item.name;
      if (fileName.indexOf("BACKUP_CSDL_") === 0) return;

      const detectedStation = detectStationCodeFromText_(item.folderPath + " " + fileName);
      let tempId = null;
      let ss = null;

      try {
        if (item.mimeType === MimeType.GOOGLE_SHEETS && item.fileId) {
          ss = SpreadsheetApp.openById(item.fileId);
        } else if (item.blob) {
          const resource = {
            title: "[TEMP_TONGDAN] " + fileName,
            mimeType: MimeType.GOOGLE_SHEETS
          };
          const converted = (typeof Drive !== "undefined" && Drive.Files && Drive.Files.insert)
            ? Drive.Files.insert(resource, item.blob)
            : Drive.Files.create(resource, item.blob);
          tempId = converted.id;
          ss = SpreadsheetApp.openById(tempId);
        } else {
          return;
        }

        const beforeCount = countBucketRows_(buckets);
        parseStationWorkbookByWard_(ss, periodStr, detectedStation, fileName, buckets, targetHeadersMap);
        const addedCount = countBucketRows_(buckets) - beforeCount;

        Logger.log(" + Đã đọc [" + item.folderPath + "/" + fileName + "] (Trạm: " + (detectedStation || "AUTO") + ") -> Bóc tách được " + addedCount + " dòng.");
        processedLogs.push({
          fileName: fileName,
          folderPath: item.folderPath,
          station: detectedStation || "AUTO",
          extractedRows: addedCount
        });
      } catch (err) {
        Logger.log(" ! Lỗi đọc tệp [" + fileName + "]: " + err.message);
        processedLogs.push({
          fileName: fileName,
          folderPath: item.folderPath,
          station: detectedStation || "ERR",
          error: err.message
        });
      } finally {
        if (tempId) {
          try { DriveApp.getFileById(tempId).setTrashed(true); } catch (e) {}
        }
      }
    });

    applySummaryDocs_(summaryItems_, periodStr, buckets, targetHeadersMap, "ALL");
    correctBucketStations_(buckets, targetHeadersMap);
    // BƯỚC 3: Xóa đúng kỳ rồi ghi dữ liệu mới, giữ lịch sử các kỳ khác
    const writeSummary = {};
    Object.keys(buckets).forEach(function(sheetName) {
      writeSummary[sheetName] = clearAndWriteAllRowsInCsdl_(targetSs, sheetName, buckets[sheetName], periodStr);
    });
    SpreadsheetApp.flush();

    Logger.log("Kết quả ghi mới vào 7 sheet CSDL: " + JSON.stringify(writeSummary));

    return {
      success: true,
      backupFile: backupInfo,
      scannedFolder: scanRoot.getName(),
      period: periodStr,
      filesScanned: processedLogs.length,
      processedLogs: processedLogs,
      writeSummary: writeSummary
    };
  } finally {
    lock.releaseLock();
  }
}

// ============================================================================
// BỘ TIỆN ÍCH ÁNH XẠ ĐỘNG THEO DÒNG TIÊU ĐỀ (SOURCE & TARGET HEADER MAPPING)
// ============================================================================

function normHeaderKey_(str) {
  return removeVietnameseTones_(String(str || ""))
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

function getTargetSheetHeaders_(targetSs, sheetName) {
  if (!targetSs || !sheetName) return [];
  const sh = targetSs.getSheetByName(sheetName);
  if (!sh) return [];
  const lastCol = Math.max(sh.getLastColumn(), 1);
  return sh.getRange(1, 1, 1, lastCol).getValues()[0];
}

function buildSourceHeaderRows_(values, maxScanRows) {
  const limit = Math.min(maxScanRows || 6, values.length);
  const rawBlock = values.slice(0, limit);
  const numCols = rawBlock.reduce(function(m, r) { return Math.max(m, r.length); }, 0);

  const spreadBlock = rawBlock.map(function(row) {
    const out = [];
    let lastNonEmpty = "";
    for (let c = 0; c < numCols; c++) {
      const val = String(row[c] === null || row[c] === undefined ? "" : row[c])
        .replace(/\s+/g, " ")
        .trim();
      if (val) {
        lastNonEmpty = val;
        out.push(val);
      } else {
        out.push(lastNonEmpty);
      }
    }
    return out;
  });

  const combinedRow = [];
  for (let c = 0; c < numCols; c++) {
    const parts = [];
    for (let r = 0; r < spreadBlock.length; r++) {
      const cell = spreadBlock[r][c];
      if (cell && parts.indexOf(cell) === -1) {
        parts.push(cell);
      }
    }
    combinedRow.push(parts.join(" - "));
  }

  return rawBlock.concat([combinedRow]);
}

function findColIndexByHeader_(headerRows, keywords, opts) {
  const options = opts || {};
  const minCol = options.minCol !== undefined ? options.minCol : 0;
  const maxCol = options.maxCol !== undefined ? options.maxCol : 999;
  const excludeNorms = (options.exclude || [])
    .map(function(e) { return normHeaderKey_(e); })
    .filter(function(e) { return e.length > 0; });

  const kwNorms = (keywords || [])
    .map(function(k) { return normHeaderKey_(k); })
    .filter(function(k) { return k.length > 0; });

  if (kwNorms.length === 0) return -1;

  for (let r = headerRows.length - 1; r >= 0; r--) {
    const row = headerRows[r] || [];
    for (let k = 0; k < kwNorms.length; k++) {
      const kw = kwNorms[k];
      for (let c = minCol; c < Math.min(row.length, maxCol + 1); c++) {
        const h = normHeaderKey_(row[c]);
        if (!h) continue;
        const isExcluded = excludeNorms.some(function(ex) { return h.indexOf(ex) !== -1; });
        if (isExcluded) continue;
        if (h === kw || h.indexOf(kw) !== -1) {
          return c;
        }
      }
    }
  }
  return -1;
}

function buildMappedRowByTargetHeaders_(targetHeaders, fieldMap) {
  const exactMap = {};
  const entries = [];

  Object.keys(fieldMap || {}).forEach(function(key) {
    const nk = normHeaderKey_(key);
    if (!nk) return;
    const val = fieldMap[key];
    const cleanVal = (val === undefined || val === null) ? "" : val;
    exactMap[nk] = cleanVal;
    entries.push({ nk: nk, val: cleanVal });
  });

  return (targetHeaders || []).map(function(colTitle) {
    const nh = normHeaderKey_(colTitle);
    if (!nh) return "";
    if (Object.prototype.hasOwnProperty.call(exactMap, nh)) {
      return exactMap[nh];
    }
    for (let i = 0; i < entries.length; i++) {
      const e = entries[i];
      if (nh.indexOf(e.nk) !== -1 || e.nk.indexOf(nh) !== -1) {
        return e.val;
      }
    }
    return "";
  });
}

function getNumAt_(row, idx) {
  return (idx !== undefined && idx >= 0 && idx < row.length) ? numVal_(row[idx]) : 0;
}

function findDataStartRow_(values, stationCode) {
  for (let i = 0; i < Math.min(values.length, 15); i++) {
    const colA = String(values[i][0] === null || values[i][0] === undefined ? "" : values[i][0]).trim();
    const colB = String(values[i][1] === null || values[i][1] === undefined ? "" : values[i][1]).trim();
    const marker = normHeaderKey_(colA + " " + colB);
    if (
      colA === "I" || colA === "II" ||
      marker.indexOf("i/.") === 0 || marker.indexOf("ii/") === 0 ||
      marker.indexOf("ho chan nuoi") !== -1 ||
      colA === "TC" || marker === "tc" || marker.indexOf("tc ") === 0 || marker.indexOf("tong cong") === 0
    ) {
      return i;
    }
    if (resolveWardNameFromRow_(values[i], stationCode)) {
      return i;
    }
  }
  return 3;
}

// ============================================================================
// DUYỆT THƯ MỤC DRIVE & GIẢI NÉN ZIP
// ============================================================================

function resolveYearMonthScanFolder_(rootFolder, yearNum, monthNum) {
  let current = rootFolder;

  if (yearNum) {
    const yCandidates = [
      "nam_" + yearNum,
      "năm_" + yearNum,
      "nam " + yearNum,
      yearNum
    ];
    const yFolders = current.getFolders();
    while (yFolders.hasNext()) {
      const yf = yFolders.next();
      const yNorm = yf.getName().trim().toLowerCase();
      if (yCandidates.indexOf(yNorm) !== -1) {
        current = yf;
        break;
      }
    }
  }

  if (monthNum) {
    const mInt = parseInt(monthNum, 10);
    const mPad = String(mInt).padStart(2, "0");
    const mCandidates = [
      "thang_" + mInt,
      "thang_" + mPad,
      "tháng_" + mInt,
      "tháng_" + mPad,
      "thang " + mInt,
      "thang " + mPad,
      "tháng " + mInt,
      "tháng " + mPad,
      String(mInt),
      mPad
    ];
    const mFolders = current.getFolders();
    while (mFolders.hasNext()) {
      const mf = mFolders.next();
      const mNorm = mf.getName().trim().toLowerCase();
      if (mCandidates.indexOf(mNorm) !== -1) {
        return mf;
      }
    }
  }

  return current;
}

function collectAndUnzipReportWorkItems_(folder, currentPath, outItems) {
  const nextPath = currentPath ? (currentPath + "/" + folder.getName()) : folder.getName();
  const files = folder.getFiles();

  while (files.hasNext()) {
    const f = files.next();
    const name = f.getName();
    const mime = f.getMimeType();
    if (name.indexOf("~$") === 0 || name.indexOf("[TEMP_") === 0 || name.indexOf("BACKUP_CSDL_") === 0) continue;

    if (mime === MimeType.GOOGLE_SHEETS && isLivestockReportFileName_(name)) {
      outItems.push({ name: name, folderPath: nextPath, mimeType: mime, fileId: f.getId(), blob: null });
    } else if (/\.xlsx?$/i.test(name) && isLivestockReportFileName_(name)) {
      outItems.push({ name: name, folderPath: nextPath, mimeType: mime, fileId: f.getId(), blob: f.getBlob() });
    } else if (/\.(docx|pdf)$/i.test(name) && isLivestockReportFileName_(name)) {
      // Word/PDF = báo cáo tổng hợp mọi nhóm; Excel phụ lục chi tiết là nguồn chính.
      outItems.push({ name: name, folderPath: nextPath, mimeType: mime, fileId: f.getId(), blob: f.getBlob(), isSummaryDoc: true });
    } else if (/\.zip$/i.test(name) || mime === MimeType.ZIP) {
      try {
        const unzippedBlobs = Utilities.unzip(f.getBlob());
        unzippedBlobs.forEach(function(b) {
          const innerName = b.getName().split("/").pop();
          if (/\.xlsx?$/i.test(innerName) && innerName.indexOf("~$") !== 0 && isLivestockReportFileName_(innerName)) {
            outItems.push({
              name: innerName,
              folderPath: nextPath + "/" + name,
              mimeType: MimeType.MICROSOFT_EXCEL,
              fileId: null,
              blob: b
            });
          }
        });
      } catch (e) {
        Logger.log("Cảnh báo giải nén file ZIP [" + name + "]: " + e.message);
      }
    }
  }

  const subFolders = folder.getFolders();
  while (subFolders.hasNext()) {
    collectAndUnzipReportWorkItems_(subFolders.next(), nextPath, outItems);
  }
}

function isLivestockReportFileName_(fileName) {
  const norm = removeVietnameseTones_(fileName).toLowerCase();
  if (
    norm.indexOf("backup_csdl") !== -1 ||
    norm.indexOf("kddv") !== -1 ||
    norm.indexOf("ksgm") !== -1 ||
    norm.indexOf("vphc") !== -1 ||
    norm.indexOf("tiem phong") !== -1 ||
    norm.indexOf("ban sao cua capnhatthongke") !== -1
  ) {
    return false;
  }
  return (
    norm.indexOf("tong dan") !== -1 ||
    norm.indexOf("gsgc") !== -1 ||
    norm.indexOf("chan nuoi") !== -1 ||
    norm.indexOf("gia suc") !== -1 ||
    norm.indexOf("capnhatthongke") !== -1 ||
    /\b(?:kv|tcnty)\s*[1-9]\b/.test(norm) ||
    norm.indexOf("bao cao") !== -1 ||
    norm.indexOf("thang") !== -1 ||
    /\bt\d{1,2}\b/.test(norm)
  );
}

function isNonWardMarker_(text) {
  const norm = removeVietnameseTones_(String(text || "")).toLowerCase().replace(/\s+/g, " ").trim();
  if (!norm) return true;
  if (
    norm === "tc" ||
    norm === "tong" ||
    norm === "tong so" ||
    norm === "tong cong" ||
    norm.indexOf("tong so") === 0 ||
    norm.indexOf("tong cong") === 0 ||
    norm.indexOf("i/.") === 0 ||
    norm.indexOf("ii/") === 0 ||
    norm.indexOf("i. ho chan nuoi") !== -1 ||
    norm.indexOf("ho chan nuoi") !== -1 ||
    norm.indexOf("xncn") !== -1 ||
    norm.indexOf("doanh nghiep") !== -1 ||
    norm.indexOf("khu vuc") === 0 ||
    norm.indexOf("khong co") !== -1 ||
    norm.indexOf("ghi chu") !== -1 ||
    norm.indexOf("xa/phuong") !== -1 ||
    norm.indexOf("phuong/xa") !== -1 ||
    norm.indexOf("stt") === 0 ||
    norm.indexOf("cong ty ") === 0 ||
    norm.indexOf("trung tam ") === 0 ||
    norm.indexOf("htx ") === 0
  ) {
    return true;
  }
  return false;
}

function resolveWardNameFromRow_(row, stationCode) {
  const aStr = String(row[0] === null || row[0] === undefined ? "" : row[0]).trim();
  const bStr = String(row[1] === null || row[1] === undefined ? "" : row[1]).trim();

  if (/^\d+(\.0)?$/.test(aStr) && bStr) {
    return matchCanonicalWard_(bStr, stationCode);
  }

  if (aStr && !/^\d+(\.0)?$/.test(aStr)) {
    const matchedA = matchCanonicalWard_(aStr, stationCode);
    if (matchedA) return matchedA;
  }

  if (bStr && !/^\d+(\.0)?$/.test(bStr)) {
    return matchCanonicalWard_(bStr, stationCode);
  }

  return "";
}

// ============================================================================
// ĐỊNH TUYẾN SHEET NGUỒN & BÓC TÁCH THEO TÊN TIÊU ĐỀ CỘT CHO 7 SHEET CSDL_*
// ============================================================================

/** Trích text Word/PDF tổng hợp qua chuyển đổi Drive -> Google Docs. PDF scan không đọc được thì trả "". */
function extractSummaryDocText_(item) {
  let tempId = null;
  try {
    const resource = { title: "[TEMP_TONGHOP] " + item.name, mimeType: MimeType.GOOGLE_DOCS };
    const converted = (typeof Drive !== "undefined" && Drive.Files && Drive.Files.insert)
      ? Drive.Files.insert(resource, item.blob) : Drive.Files.create(resource, item.blob);
    tempId = converted.id;
    return DocumentApp.openById(tempId).getBody().getText() || "";
  } catch (e) {
    SCAN_SHEET_DIAGNOSTICS_.push([item.name, "(Word/PDF tổng hợp)",
      "Không trích được text (" + e.message + "); không bịa số, cần trạm bổ sung Excel chi tiết", 0, ""]);
    return "";
  } finally {
    if (tempId) { try { DriveApp.getFileById(tempId).setTrashed(true); } catch (e2) {} }
  }
}

/** Số tổng hợp mọi nhóm từ text báo cáo: heo, trâu bò, dê cừu, gia cầm, chó mèo, yến, ĐV khác. */
function parseSummaryTotals_(text) {
  const t = " " + removeVietnameseTones_(text).toLowerCase().replace(/\s+/g, " ") + " ";
  function grab_(patterns) {
    for (let i = 0; i < patterns.length; i++) {
      const m = t.match(patterns[i]);
      if (m) return numVal_(m[1]);
    }
    return 0;
  }
  const NUM = "([0-9][0-9.]{0,12})";
  return {
    heo: grab_([new RegExp("tong dan heo[^0-9]{0,30}" + NUM), new RegExp("dan heo[^0-9]{0,30}" + NUM), new RegExp("heo[^0-9]{0,20}" + NUM + "\\s*con")]),
    trauBo: grab_([new RegExp("trau[ ,]*bo[^0-9]{0,30}" + NUM)]),
    deCuu: grab_([new RegExp("de[ ,]*cuu[^0-9]{0,30}" + NUM)]),
    giaCam: grab_([new RegExp("gia cam[^0-9]{0,30}" + NUM)]),
    choMeo: grab_([new RegExp("cho[ ,]*meo[^0-9]{0,30}" + NUM)]),
    yenNha: grab_([new RegExp(NUM + "\\s*nha (?:nuoi )?(?:chim )?yen"), new RegExp("nha yen[^0-9]{0,20}" + NUM)]),
    yenChu: grab_([new RegExp(NUM + "\\s*chu (?:nha )?yen"), new RegExp("chu nha yen[^0-9]{0,20}" + NUM)]),
    yenKg: grab_([new RegExp("san luong[^0-9]{0,30}" + NUM + "\\s*kg")]),
    ong: grab_([new RegExp("ong[^0-9]{0,20}" + NUM + "\\s*dan")]),
    tho: grab_([new RegExp("tho[^0-9]{0,20}" + NUM + "\\s*con")])
  };
}

function bucketStationTotal_(buckets, sheetName, headers, stationCode, totalHeaderNorms) {
  const norm = (headers || []).map(function(h){ return normHeaderKey_(h); });
  const stIdx = norm.findIndex(function(h){ return h.indexOf("ma tram") !== -1; });
  let colIdx = -1;
  for (let i = 0; i < totalHeaderNorms.length && colIdx === -1; i++) {
    colIdx = norm.indexOf(totalHeaderNorms[i]);
  }
  if (colIdx === -1 || stIdx === -1) return 0;
  return (buckets[sheetName] || []).reduce(function(acc, row) {
    return acc + (String(row[stIdx] || "").toUpperCase() === stationCode ? numVal_(row[colIdx]) : 0);
  }, 0);
}

/**
 * Đối chiếu số tổng hợp Word/PDF với chi tiết Excel theo trạm, mọi nhóm.
 * Excel là nguồn chính: có chi tiết thì chỉ chẩn đoán lệch, không cộng trùng;
 * thiếu chi tiết nhóm nào thì bổ sung 1 dòng tổng hợp chưa gắn xã cho nhóm đó.
 */
function applySummaryDocs_(summaryItems, periodStr, buckets, targetHeadersMap, stationFilter) {
  const defs = [
    { key: "heo", label: "Heo", sheet: "CSDL_Heo", totalField: "Tổng đàn kiểm tra (con)", norms: ["tong dan (con)", "tong dan kiem tra (con)"] },
    { key: "trauBo", label: "Trâu bò", sheet: "CSDL_Trau_Bo", totalField: "Tổng đàn Trâu Bò (con)", norms: ["tong dan (con)", "tong dan trau bo (con)"] },
    { key: "deCuu", label: "Dê cừu", sheet: "CSDL_De_Cuu", totalField: "Tổng đàn Dê Cừu (con)", norms: ["tong dan (con)", "tong dan de cuu (con)"] },
    { key: "giaCam", label: "Gia cầm", sheet: "CSDL_Gia_Cam", totalField: "Tổng đàn Gia cầm (con)", norms: ["tong dan (con)", "tong dan gia cam (con)"] },
    { key: "choMeo", label: "Chó mèo", sheet: "CSDL_Cho_Meo", totalField: "Tổng đàn Chó Mèo (con)", norms: ["tong dan (con)", "tong dan cho meo (con)"] }
  ];
  (summaryItems || []).forEach(function(item) {
    const stationCode = detectStationCodeFromText_(item.folderPath + " " + item.name);
    if (!stationCode) {
      SCAN_SHEET_DIAGNOSTICS_.push([item.name, "(Word/PDF tổng hợp)", "Không xác định được trạm từ thư mục/tên file, bỏ qua", 0, ""]);
      return;
    }
    if (stationFilter && stationFilter !== "ALL" && stationCode !== stationFilter) return;
    const text = extractSummaryDocText_(item);
    if (!text || text.replace(/\s/g, "").length < 50) {
      SCAN_SHEET_DIAGNOSTICS_.push([item.name, "(Word/PDF tổng hợp)", "Text trích được quá ít (PDF scan?), không dùng số, không bịa", 0, stationCode]);
      return;
    }
    const totals = parseSummaryTotals_(text);
    const csCode = STATION_TO_CS_MAP[stationCode] || "CS1";
    const sourceTag = stationCode + " | " + item.name + " | báo cáo tổng hợp Word/PDF";
    defs.forEach(function(d) {
      const summaryVal = totals[d.key] || 0;
      if (summaryVal <= 0) return;
      const detailVal = bucketStationTotal_(buckets, d.sheet, targetHeadersMap[d.sheet], stationCode, d.norms);
      if (detailVal > 0) {
        if (Math.abs(detailVal - summaryVal) > Math.max(1, summaryVal * 0.01)) {
          SCAN_SHEET_DIAGNOSTICS_.push([sourceTag, "(đối chiếu tổng hợp)",
            d.label + " " + stationCode + ": tổng hợp Word/PDF " + summaryVal + " lệch chi tiết Excel " + detailVal + "; giữ chi tiết Excel, không cộng trùng", 0, stationCode]);
        }
      } else {
        const map = { "Kỳ báo cáo (Tháng/Năm)": periodStr, "Mã Trạm (KV1..KV9)": stationCode,
          "Cơ sở (CS1..CS3)": csCode, "Xã / Phường / Đặc khu": "Tổng hợp chưa gắn xã (" + stationCode + ")",
          "Loại hình (Hộ chăn nuôi / XNCN-Doanh nghiệp)": "Hộ chăn nuôi", "Ghi chú / Nguồn file": sourceTag };
        map[d.totalField] = summaryVal;
        buckets[d.sheet].push(buildMappedRowByTargetHeaders_(targetHeadersMap[d.sheet], map));
        SCAN_SHEET_DIAGNOSTICS_.push([sourceTag, "(bổ sung tổng hợp)",
          d.label + " " + stationCode + ": Excel thiếu chi tiết, bổ sung tổng hợp " + summaryVal + " chưa gắn xã", 1, stationCode]);
      }
    });
    // Chim yến + ong/thỏ ĐV khác
    if (totals.yenNha > 0 || totals.yenChu > 0) {
      const detailYen = bucketStationTotal_(buckets, "CSDL_Chim_Yen", targetHeadersMap.CSDL_Chim_Yen, stationCode, ["so nha yen", "so nha nuoi chim yen"]);
      if (detailYen > 0) {
        if (totals.yenNha > 0 && Math.abs(detailYen - totals.yenNha) > Math.max(1, totals.yenNha * 0.01)) {
          SCAN_SHEET_DIAGNOSTICS_.push([sourceTag, "(đối chiếu tổng hợp)",
            "Nhà yến " + stationCode + ": tổng hợp " + totals.yenNha + " lệch chi tiết Excel " + detailYen + "; giữ Excel", 0, stationCode]);
        }
      } else {
        buckets.CSDL_Chim_Yen.push(buildMappedRowByTargetHeaders_(targetHeadersMap.CSDL_Chim_Yen, {
          "Kỳ báo cáo (Tháng/Năm)": periodStr, "Mã Trạm (KV1..KV9)": stationCode, "Cơ sở (CS1..CS3)": csCode,
          "Xã / Phường / Đặc khu": "Tổng hợp chưa gắn xã (" + stationCode + ")",
          "Số chủ nhà yến": totals.yenChu, "Số nhà nuôi chim yến": totals.yenNha,
          "Sản lượng tổ yến (kg)": totals.yenKg, "Ghi chú / Nguồn file": sourceTag
        }));
        SCAN_SHEET_DIAGNOSTICS_.push([sourceTag, "(bổ sung tổng hợp)",
          "Chim yến " + stationCode + ": bổ sung từ Word/PDF " + totals.yenNha + " nhà, " + totals.yenChu + " chủ", 1, stationCode]);
      }
    }
    [["ong", "Ong mật - Tổng đàn (đàn)", "ong mat - tong dan (dan)"], ["tho", "Thỏ - Tổng đàn (con)", "tho - tong dan (con)"]].forEach(function(sp) {
      const v = guardDvkValue_(totals[sp[0]] || 0, sp[1], "tổng hợp " + stationCode, sourceTag, stationCode);
      if (v <= 0) return;
      const detail = bucketStationTotal_(buckets, "CSDL_Dong_Vat_Khac", targetHeadersMap.CSDL_Dong_Vat_Khac, stationCode, [sp[2]]);
      if (detail > 0) {
        if (Math.abs(detail - v) > Math.max(1, v * 0.01)) {
          SCAN_SHEET_DIAGNOSTICS_.push([sourceTag, "(đối chiếu tổng hợp)",
            sp[1] + " " + stationCode + ": tổng hợp " + v + " lệch chi tiết Excel " + detail + "; giữ Excel", 0, stationCode]);
        }
      } else {
        const map = { "Kỳ báo cáo (Tháng/Năm)": periodStr, "Mã Trạm (KV1..KV9)": stationCode, "Cơ sở (CS1..CS3)": csCode,
          "Xã / Phường / Đặc khu": "Tổng hợp chưa gắn xã (" + stationCode + ")",
          "Loại hình (Hộ chăn nuôi / XNCN-Doanh nghiệp)": "Hộ chăn nuôi", "Ghi chú / Nguồn file": sourceTag };
        map[sp[1]] = v;
        buckets.CSDL_Dong_Vat_Khac.push(buildMappedRowByTargetHeaders_(targetHeadersMap.CSDL_Dong_Vat_Khac, map));
      }
    });
  });
}

function parseStationWorkbookByWard_(ss, periodStr, fallbackStation, sourceFileName, buckets, targetHeadersMap) {
  const sheets = ss.getSheets();
  sheets.forEach(function(sh) {
    const shKey = removeVietnameseTones_(sh.getName()).toUpperCase().replace(/[^A-Z0-9\s]/g, " ").replace(/\s+/g, " ").trim();
    if (shKey.indexOf("GOP") !== -1) {
      SCAN_SHEET_DIAGNOSTICS_.push([sourceFileName, sh.getName(), "(bỏ qua: sheet GỘP)", 0, ""]);
      return;
    }

    const lastRow = sh.getLastRow();
    const lastCol = sh.getLastColumn();
    if (lastRow < 5 || lastCol < 4) return;

    const values = sh.getRange(1, 1, lastRow, lastCol).getValues();
    const stationCode = detectStationCodeFromHeader_(values) || fallbackStation || "KV1";
    const csCode = STATION_TO_CS_MAP[stationCode] || "CS1";
    const sourceTag = stationCode + " | " + sourceFileName;

    const diagBefore = countBucketRows_(buckets);
    let routedTo = "(không khớp định tuyến)";
    if (
      shKey.indexOf("YEN") !== -1 ||
      shKey.indexOf("DV KHAC") !== -1 ||
      shKey.indexOf("DONG VAT") !== -1
    ) {
      routedTo = "CSDL_Chim_Yen + CSDL_Dong_Vat_Khac";
      extractDvKhacAndYenByWard_(
        values, periodStr, stationCode, csCode, sourceTag,
        buckets.CSDL_Chim_Yen, buckets.CSDL_Dong_Vat_Khac,
        targetHeadersMap.CSDL_Chim_Yen, targetHeadersMap.CSDL_Dong_Vat_Khac
      );
    } else if (shKey === "HEO" || shKey.indexOf("CHAN NUOI HEO") !== -1 || shKey.indexOf("HEO CS") !== -1) {
      routedTo = "CSDL_Heo";
      extractHeoByWard_(values, periodStr, stationCode, csCode, sourceTag, buckets.CSDL_Heo, targetHeadersMap.CSDL_Heo);
    } else if (shKey.indexOf("TRAU") !== -1 || shKey.indexOf("BO") !== -1) {
      routedTo = "CSDL_Trau_Bo"; extractTrauBoByWard_(values, periodStr, stationCode, csCode, sourceTag, buckets.CSDL_Trau_Bo, targetHeadersMap.CSDL_Trau_Bo);
    } else if (shKey.indexOf("DE") !== -1 || shKey.indexOf("CUU") !== -1) {
      routedTo = "CSDL_De_Cuu"; extractDeCuuByWard_(values, periodStr, stationCode, csCode, sourceTag, buckets.CSDL_De_Cuu, targetHeadersMap.CSDL_De_Cuu);
    } else if (shKey.indexOf("GIA CAM") !== -1) {
      routedTo = "CSDL_Gia_Cam"; extractGiaCamByWard_(values, periodStr, stationCode, csCode, sourceTag, buckets.CSDL_Gia_Cam, targetHeadersMap.CSDL_Gia_Cam);
    } else if (shKey.indexOf("CHO") !== -1 || shKey.indexOf("MEO") !== -1) {
      routedTo = "CSDL_Cho_Meo"; extractChoMeoByWard_(values, periodStr, stationCode, csCode, sourceTag, buckets.CSDL_Cho_Meo, targetHeadersMap.CSDL_Cho_Meo);
    }
    SCAN_SHEET_DIAGNOSTICS_.push([
      sourceFileName, sh.getName(), routedTo,
      countBucketRows_(buckets) - diagBefore,
      stationCode
    ]);
  });
}

// 1. CSDL_Heo
function extractHeoByWard_(values, periodStr, stationCode, csCode, sourceTag, outRows, targetHeaders) {
  let currentSector = "Hộ chăn nuôi";
  const wardState = createWardResolverState_();
  const startRow = findDataStartRow_(values, stationCode);
  const hdr = buildSourceHeaderRows_(values, Math.max(startRow, 4));

  const idxTdkt = findColIndexByHeader_(hdr, ["tdkt (con)", "tdkt", "tong dan kiem tra", "tong dan heo"], { exclude: ["ko tinh", "khong tinh", "cung ky", "so sanh"] });
  const idxNoPiglet = findColIndexByHeader_(hdr, ["tdkt(ko tinh htm)", "tdkt (ko tinh htm)", "ko tinh htm", "khong tinh heo theo me"], { exclude: ["cung ky"] });
  const idxFarms = findColIndexByHeader_(hdr, ["so ho cn", "so ho chan nuoi", "so ho"], { exclude: ["cung ky", "so sanh"] });
  const idxCaiSua = findColIndexByHeader_(hdr, ["heo cai sua", "cai sua"], { exclude: ["cung ky"] });
  const idxDucLv = findColIndexByHeader_(hdr, ["duc lam viec", "heo duc"], { exclude: ["cung ky"] });
  const idxHauBiCai = findColIndexByHeader_(hdr, ["heo hau bi cai", "hau bi cai"], { exclude: ["cung ky"] });
  const idxHauBiDuc = findColIndexByHeader_(hdr, ["heo hau bi duc", "hau bi duc"], { exclude: ["cung ky"] });
  const idxHeoThit = findColIndexByHeader_(hdr, ["heo thit"], { exclude: ["cung ky"] });
  const idxNaiSinhSan = findColIndexByHeader_(hdr, ["nai sinh san", "heo nai"], { exclude: ["cung ky"] });
  const idxTheoMe = findColIndexByHeader_(hdr, ["heo con theo me", "theo me"], { exclude: ["cung ky"] });

  const idxPrevTotal = findColIndexByHeader_(hdr, ["td tuan cung ky", "tong dan cung ky", "td cung ky"], { exclude: ["so sanh", "%"] });
  const idxPrevFarms = findColIndexByHeader_(hdr, ["so ho cung ky"], { exclude: ["so sanh", "%"] });
  const prevMinCol = (idxPrevTotal < 0 && idxPrevFarms < 0) ? 9999 : Math.max(idxPrevTotal, idxPrevFarms); // mất neo cùng kỳ: để 0, không sao chép hiện kỳ
  const idxPrevCaiSua = findColIndexByHeader_(hdr, ["heo cai sua", "cai sua"], { minCol: prevMinCol });
  const idxPrevDucLv = findColIndexByHeader_(hdr, ["duc lam viec", "heo duc"], { minCol: prevMinCol });
  const idxPrevHauBiCai = findColIndexByHeader_(hdr, ["heo hau bi cai", "hau bi cai"], { minCol: prevMinCol });
  const idxPrevHauBiDuc = findColIndexByHeader_(hdr, ["heo hau bi duc", "hau bi duc"], { minCol: prevMinCol });
  const idxPrevHeoThit = findColIndexByHeader_(hdr, ["heo thit"], { minCol: prevMinCol });
  const idxPrevNaiSinhSan = findColIndexByHeader_(hdr, ["nai sinh san", "heo nai"], { minCol: prevMinCol });
  const idxPrevTheoMe = findColIndexByHeader_(hdr, ["heo con theo me", "theo me"], { minCol: prevMinCol });

  for (let i = startRow; i < values.length; i++) {
    const r = values[i];
    const colA = String(r[0] === null || r[0] === undefined ? "" : r[0]).trim();
    const colB = String(r[1] === null || r[1] === undefined ? "" : r[1]).trim();
    const markerNorm = removeVietnameseTones_(colA + " " + colB).toUpperCase();

    if (colA === "I" || /^I[./ ]/.test(colA) || markerNorm.indexOf("HO CHAN NUOI") === 0) {
      currentSector = "Hộ chăn nuôi"; resetWardResolverState_(wardState);
      continue;
    }
    if (colA === "II" || /^II[./ ]/.test(colA)) {
      currentSector = "XNCN / Doanh nghiệp"; resetWardResolverState_(wardState);
      continue;
    }

    if (/^(Ghi chú|CN:|TĐKT:|HCTM:|XNCN:|Các Trạm CNTY)/i.test(colA)) continue;
    const wardName = resolveWardForExtractorRow_(r, stationCode, currentSector, wardState, sourceTag);
    if (!wardName) continue;

    const caiSua = getNumAt_(r, idxCaiSua);
    const ducLv = getNumAt_(r, idxDucLv);
    const hauBiCai = getNumAt_(r, idxHauBiCai);
    const hauBiDuc = getNumAt_(r, idxHauBiDuc);
    const heoThit = getNumAt_(r, idxHeoThit);
    const naiSinhSan = getNumAt_(r, idxNaiSinhSan);
    const theoMe = getNumAt_(r, idxTheoMe);

    const calcNoPiglet = caiSua + ducLv + hauBiCai + hauBiDuc + heoThit + naiSinhSan;
    const noPiglet = getNumAt_(r, idxNoPiglet) || calcNoPiglet;
    const tdkt = getNumAt_(r, idxTdkt) || (noPiglet + theoMe);

    const pCaiSua = getNumAt_(r, idxPrevCaiSua);
    const pDucLv = getNumAt_(r, idxPrevDucLv);
    const pHauBiCai = getNumAt_(r, idxPrevHauBiCai);
    const pHauBiDuc = getNumAt_(r, idxPrevHauBiDuc);
    const pHeoThit = getNumAt_(r, idxPrevHeoThit);
    const pNaiSinhSan = getNumAt_(r, idxPrevNaiSinhSan);
    const pTheoMe = getNumAt_(r, idxPrevTheoMe);
    const pSum = pCaiSua + pDucLv + pHauBiCai + pHauBiDuc + pHeoThit + pNaiSinhSan + pTheoMe;
    const prevTotal = getNumAt_(r, idxPrevTotal) || pSum;

    const fieldMap = {
      "Kỳ báo cáo (Tháng/Năm)": periodStr,
      "Mã Trạm (KV1..KV9)": stationCode,
      "Cơ sở (CS1..CS3)": csCode,
      "Xã / Phường / Đặc khu": wardName,
      "Loại hình (Hộ chăn nuôi / XNCN-Doanh nghiệp)": currentSector,
      "Tổng đàn kiểm tra (con)": tdkt,
      "Tổng đàn không tính heo theo mẹ (con)": noPiglet,
      "Số hộ / cơ sở CN": getNumAt_(r, idxFarms),
      "Heo cai sữa (con)": caiSua,
      "Đực làm việc (con)": ducLv,
      "Heo hậu bị cái (con)": hauBiCai,
      "Heo hậu bị đực (con)": hauBiDuc,
      "Heo thịt (con)": heoThit,
      "Nái sinh sản (con)": naiSinhSan,
      "Heo con theo mẹ (con)": theoMe,
      "Tổng đàn cùng kỳ (con)": prevTotal,
      "Số hộ cùng kỳ": getNumAt_(r, idxPrevFarms),
      "Heo cai sữa cùng kỳ (con)": pCaiSua,
      "Đực làm việc cùng kỳ (con)": pDucLv,
      "Heo hậu bị cái cùng kỳ (con)": pHauBiCai,
      "Heo hậu bị đực cùng kỳ (con)": pHauBiDuc,
      "Heo thịt cùng kỳ (con)": pHeoThit,
      "Nái sinh sản cùng kỳ (con)": pNaiSinhSan,
      "Heo con theo mẹ cùng kỳ (con)": pTheoMe,
      "Ghi chú / Nguồn file": sourceTag
    };

    wardState.extractedTotal += tdkt;
    outRows.push(buildMappedRowByTargetHeaders_(targetHeaders, fieldMap));
  }
  reconcileWardTotals_(wardState, sourceTag, stationCode, "Heo", idxTdkt);
}

// 2. CSDL_Trau_Bo
function extractTrauBoByWard_(values, periodStr, stationCode, csCode, sourceTag, outRows, targetHeaders) {
  let currentSector = "Hộ chăn nuôi";
  const wardState = createWardResolverState_();
  const startRow = findDataStartRow_(values, stationCode);
  const hdr = buildSourceHeaderRows_(values, Math.max(startRow, 5));

  const idxTotalTb = findColIndexByHeader_(hdr, ["tong dan kiem tra tb", "tong dan trau bo", "tdkt tb", "tong dan tb"], { exclude: ["cung ky", "so sanh"] });
  const idxHoTb = findColIndexByHeader_(hdr, ["so ho trau bo", "so ho tb"], { exclude: ["cung ky", "so sanh"] });
  const idxHoBoSua = findColIndexByHeader_(hdr, ["so ho bo sua"], { exclude: ["cung ky"] });
  const idxHoBoThit = findColIndexByHeader_(hdr, ["so ho bo thit", "so ho bo"], { exclude: ["bo sua", "cung ky"] });
  const idxHoTrau = findColIndexByHeader_(hdr, ["so ho trau"], { exclude: ["trau bo", "cung ky"] });
  const idxTdTrau = findColIndexByHeader_(hdr, ["td trau", "tong dan trau"], { exclude: ["trau bo", "cung ky"] });
  const idxBoSuaCai = findColIndexByHeader_(hdr, ["bo sua cai"], { exclude: ["cung ky"] });
  const idxBoSuaDuc = findColIndexByHeader_(hdr, ["bo sua duc"], { exclude: ["cung ky"] });
  const idxBoLaiSind = findColIndexByHeader_(hdr, ["bo lai sind", "lai sind"], { exclude: ["cung ky"] });
  let idxBoThit = findColIndexByHeader_(hdr, ["bo thit"], { exclude: ["so ho", "cung ky"] });
  let idxTdBo = findColIndexByHeader_(hdr, ["tong dan bo", "cong bo", "td bo"], { exclude: ["trau bo", "cung ky"] });
  // Mẫu KV4 (tiêu đề 2 tầng): ưu tiên tiêu đề con khớp chính xác phía sau cột
  // Tổng đàn Trâu để chi tiết bò thịt/cộng không bị chọn nhầm cột khác.
  const exactMinCol = idxTdTrau >= 0 ? idxTdTrau + 1 : 5;
  const exactBoThit = findExactHeaderCol_(values, startRow, "bo thit", exactMinCol);
  if (exactBoThit !== -1) idxBoThit = exactBoThit;
  const exactCongBo = findExactHeaderCol_(values, startRow, "cong", exactMinCol);
  if (exactCongBo !== -1) idxTdBo = exactCongBo;

  const idxPrevTb = findColIndexByHeader_(hdr, ["tong dan cung ky tuan", "tong dan cung ky", "td tb cung ky"], { exclude: ["so sanh", "%", "de"] });
  const prevMinCol = idxPrevTb < 0 ? 9999 : idxPrevTb;
  const idxPrevHoTb = findColIndexByHeader_(hdr, ["so ho tb tuan cung ky", "so ho trau bo cung ky", "so ho tb cung ky"], { exclude: ["so sanh", "%"] });
  const idxPrevHoBo = findColIndexByHeader_(hdr, ["so ho bo"], { minCol: prevMinCol });
  const idxPrevHoTrau = findColIndexByHeader_(hdr, ["so ho trau"], { minCol: prevMinCol, exclude: ["trau bo"] });
  const idxPrevTdTrau = findColIndexByHeader_(hdr, ["td trau", "tong dan trau"], { minCol: prevMinCol, exclude: ["trau bo"] });
  const idxPrevBoSuaCai = findColIndexByHeader_(hdr, ["bo sua cai"], { minCol: prevMinCol });
  const idxPrevBoSuaDuc = findColIndexByHeader_(hdr, ["bo sua duc"], { minCol: prevMinCol });
  const idxPrevBoLaiSind = findColIndexByHeader_(hdr, ["bo lai sind", "lai sind"], { minCol: prevMinCol });
  const idxPrevBoThit = findColIndexByHeader_(hdr, ["bo thit"], { minCol: prevMinCol, exclude: ["so ho"] });

  for (let i = startRow; i < values.length; i++) {
    const r = values[i];
    const colA = String(r[0] === null || r[0] === undefined ? "" : r[0]).trim();
    const colB = String(r[1] === null || r[1] === undefined ? "" : r[1]).trim();
    const markerNorm = removeVietnameseTones_(colA + " " + colB).toUpperCase();

    if (colA === "I" || /^I[./ ]/.test(colA) || markerNorm.indexOf("HO CHAN NUOI") === 0) { currentSector = "Hộ chăn nuôi"; resetWardResolverState_(wardState); continue; }
    if (colA === "II" || /^II[./ ]/.test(colA)) { currentSector = "XNCN / Doanh nghiệp"; resetWardResolverState_(wardState); continue; }

    if (/^(Ghi chú|CN:|TĐKT:|HCTM:|XNCN:|Các Trạm CNTY)/i.test(colA)) continue;
    const wardName = resolveWardForExtractorRow_(r, stationCode, currentSector, wardState, sourceTag);
    if (!wardName) continue;

    const tdTrau = getNumAt_(r, idxTdTrau);
    const boSuaCai = getNumAt_(r, idxBoSuaCai);
    const boSuaDuc = getNumAt_(r, idxBoSuaDuc);
    const boLaiSind = getNumAt_(r, idxBoLaiSind);
    const boThit = getNumAt_(r, idxBoThit);
    const tdBo = getNumAt_(r, idxTdBo) || (boSuaCai + boSuaDuc + boLaiSind + boThit);
    const totalTb = getNumAt_(r, idxTotalTb) || (tdTrau + tdBo);

    const pTdTrau = getNumAt_(r, idxPrevTdTrau);
    const pBoSuaCai = getNumAt_(r, idxPrevBoSuaCai);
    const pBoSuaDuc = getNumAt_(r, idxPrevBoSuaDuc);
    const pBoLaiSind = getNumAt_(r, idxPrevBoLaiSind);
    const pBoThit = getNumAt_(r, idxPrevBoThit);
    const prevTotalTb = getNumAt_(r, idxPrevTb) || (pTdTrau + pBoSuaCai + pBoSuaDuc + pBoLaiSind + pBoThit);

    const fieldMap = {
      "Kỳ báo cáo (Tháng/Năm)": periodStr,
      "Mã Trạm (KV1..KV9)": stationCode,
      "Cơ sở (CS1..CS3)": csCode,
      "Xã / Phường / Đặc khu": wardName,
      "Loại hình (Hộ chăn nuôi / XNCN-Doanh nghiệp)": currentSector,
      "Tổng đàn Trâu Bò (con)": totalTb,
      "Số hộ Trâu Bò": getNumAt_(r, idxHoTb),
      "Số hộ Bò sữa": getNumAt_(r, idxHoBoSua),
      "Số hộ Bò thịt": getNumAt_(r, idxHoBoThit),
      "Số hộ Trâu": getNumAt_(r, idxHoTrau),
      "Tổng đàn Trâu (con)": tdTrau,
      "Bò sữa cái (con)": boSuaCai,
      "Bò sữa đực (con)": boSuaDuc,
      "Bò lai Sind (con)": boLaiSind,
      "Bò thịt (con)": boThit,
      "Tổng đàn Bò (con)": tdBo,
      "Tổng đàn cùng kỳ (con)": prevTotalTb,
      "Số hộ Trâu Bò cùng kỳ": getNumAt_(r, idxPrevHoTb),
      "Số hộ Bò cùng kỳ": getNumAt_(r, idxPrevHoBo),
      "Số hộ Trâu cùng kỳ": getNumAt_(r, idxPrevHoTrau),
      "Tổng đàn Trâu cùng kỳ (con)": pTdTrau,
      "Bò sữa cái cùng kỳ (con)": pBoSuaCai,
      "Bò sữa đực cùng kỳ (con)": pBoSuaDuc,
      "Bò lai Sind cùng kỳ (con)": pBoLaiSind,
      "Bò thịt cùng kỳ (con)": pBoThit,
      "Ghi chú / Nguồn file": sourceTag
    };

    wardState.extractedTotal += totalTb;
    wardState.detailTotal += tdTrau + tdBo;
    outRows.push(buildMappedRowByTargetHeaders_(targetHeaders, fieldMap));
  }
  reconcileWardTotals_(wardState, sourceTag, stationCode, "Trâu Bò", idxTotalTb);
}

// 3. CSDL_De_Cuu
function extractDeCuuByWard_(values, periodStr, stationCode, csCode, sourceTag, outRows, targetHeaders) {
  let currentSector = "Hộ chăn nuôi";
  const wardState = createWardResolverState_();
  const startRow = findDataStartRow_(values, stationCode);
  const hdr = buildSourceHeaderRows_(values, Math.max(startRow, 5));

  const idxTotalDc = findColIndexByHeader_(hdr, ["tong dan de cuu", "tong dan decuu", "td de cuu"], { exclude: ["cung ky", "so sanh"] });
  const idxHoDc = findColIndexByHeader_(hdr, ["tong ho chan nuoi de cuu", "tong ho de cuu", "so ho de cuu"], { exclude: ["cung ky", "so sanh"] });
  const idxHoDe = findColIndexByHeader_(hdr, ["so ho de"], { exclude: ["cuu", "cung ky"] });
  const idxHoCuu = findColIndexByHeader_(hdr, ["so ho cuu"], { exclude: ["de", "cung ky"] });
  const idxTdDe = findColIndexByHeader_(hdr, ["tong dan de"], { exclude: ["cuu", "cung ky"] });
  const idxTdCuu = findColIndexByHeader_(hdr, ["tong dan cuu"], { exclude: ["de", "cung ky"] });

  const idxPrevDc = findColIndexByHeader_(hdr, ["tong dan de cuu - cung ky", "de cuu cung ky", "tong dan cung ky"], { exclude: ["trau", "bo", "so sanh", "%"] });
  const prevMinCol = idxPrevDc < 0 ? 9999 : idxPrevDc;
  const idxPrevHoDc = findColIndexByHeader_(hdr, ["so ho cung ky - de cuu", "so ho de cuu cung ky", "so ho cung ky"], { exclude: ["trau", "bo", "so sanh", "%"] });
  const idxPrevHoDe = findColIndexByHeader_(hdr, ["so ho de", "de"], { minCol: prevMinCol, exclude: ["cuu", "tong dan"] });
  const idxPrevHoCuu = findColIndexByHeader_(hdr, ["so ho cuu", "cuu"], { minCol: prevMinCol, exclude: ["de", "tong dan"] });
  const idxPrevTdDe = findColIndexByHeader_(hdr, ["tong dan de", "de"], { minCol: prevMinCol, exclude: ["cuu", "so ho"] });
  const idxPrevTdCuu = findColIndexByHeader_(hdr, ["tong dan cuu", "cuu"], { minCol: prevMinCol, exclude: ["de", "so ho"] });

  for (let i = startRow; i < values.length; i++) {
    const r = values[i];
    const colA = String(r[0] === null || r[0] === undefined ? "" : r[0]).trim();
    const colB = String(r[1] === null || r[1] === undefined ? "" : r[1]).trim();
    const markerNorm = removeVietnameseTones_(colA + " " + colB).toUpperCase();

    if (colA === "I" || /^I[./ ]/.test(colA) || markerNorm.indexOf("HO CHAN NUOI") === 0) { currentSector = "Hộ chăn nuôi"; resetWardResolverState_(wardState); continue; }
    if (colA === "II" || /^II[./ ]/.test(colA)) { currentSector = "XNCN / Doanh nghiệp"; resetWardResolverState_(wardState); continue; }

    if (/^(Ghi chú|CN:|TĐKT:|HCTM:|XNCN:|Các Trạm CNTY)/i.test(colA)) continue;
    const wardName = resolveWardForExtractorRow_(r, stationCode, currentSector, wardState, sourceTag);
    if (!wardName) continue;

    const tdDe = getNumAt_(r, idxTdDe);
    const tdCuu = getNumAt_(r, idxTdCuu);
    const totalDc = getNumAt_(r, idxTotalDc) || (tdDe + tdCuu);

    const pTdDe = getNumAt_(r, idxPrevTdDe);
    const pTdCuu = getNumAt_(r, idxPrevTdCuu);
    const prevTotalDc = getNumAt_(r, idxPrevDc) || (pTdDe + pTdCuu);

    const fieldMap = {
      "Kỳ báo cáo (Tháng/Năm)": periodStr,
      "Mã Trạm (KV1..KV9)": stationCode,
      "Cơ sở (CS1..CS3)": csCode,
      "Xã / Phường / Đặc khu": wardName,
      "Loại hình (Hộ chăn nuôi / XNCN-Doanh nghiệp)": currentSector,
      "Tổng đàn Dê Cừu (con)": totalDc,
      "Tổng hộ Dê Cừu": getNumAt_(r, idxHoDc),
      "Số hộ Dê": getNumAt_(r, idxHoDe),
      "Số hộ Cừu": getNumAt_(r, idxHoCuu),
      "Tổng đàn Dê (con)": tdDe,
      "Tổng đàn Cừu (con)": tdCuu,
      "Tổng đàn cùng kỳ (con)": prevTotalDc,
      "Tổng hộ Dê Cừu cùng kỳ": getNumAt_(r, idxPrevHoDc),
      "Số hộ Dê cùng kỳ": getNumAt_(r, idxPrevHoDe),
      "Số hộ Cừu cùng kỳ": getNumAt_(r, idxPrevHoCuu),
      "Tổng đàn Dê cùng kỳ (con)": pTdDe,
      "Tổng đàn Cừu cùng kỳ (con)": pTdCuu,
      "Ghi chú / Nguồn file": sourceTag
    };

    wardState.extractedTotal += totalDc;
    outRows.push(buildMappedRowByTargetHeaders_(targetHeaders, fieldMap));
  }
  reconcileWardTotals_(wardState, sourceTag, stationCode, "Dê Cừu", idxTotalDc);
}

// 4. CSDL_Gia_Cam
function extractGiaCamByWard_(values, periodStr, stationCode, csCode, sourceTag, outRows, targetHeaders) {
  let currentSector = "Hộ chăn nuôi";
  const wardState = createWardResolverState_();
  const startRow = findDataStartRow_(values, stationCode);
  const hdr = buildSourceHeaderRows_(values, Math.max(startRow, 5));

  const idxTotalGc = findColIndexByHeader_(hdr, ["tong dan (con)", "tong dan gia cam"], { exclude: ["cung ky", "so sanh", "ga", "vit", "ngan", "cut", "bo cau"] });
  const idxHoGc = findColIndexByHeader_(hdr, ["so ho chan nuoi", "so ho cn", "so ho"], { exclude: ["cung ky", "so sanh"] });
  const idxBoCau = findColIndexByHeader_(hdr, ["bo cau thit", "bo cau"], { exclude: ["cut", "cung ky"] });
  const idxGaLongMau = findColIndexByHeader_(hdr, ["ga thit long mau", "ga long mau"], { exclude: ["cung ky"] });
  const idxGaLongTrang = findColIndexByHeader_(hdr, ["ga thit long trang", "ga long trang"], { exclude: ["cung ky"] });
  const idxGaChuyenTrung = findColIndexByHeader_(hdr, ["ga chuyen trung"], { exclude: ["cung ky"] });
  const idxGaDeGiong = findColIndexByHeader_(hdr, ["ga de giong", "ga giong"], { exclude: ["cung ky"] });
  const idxGaHauBi = findColIndexByHeader_(hdr, ["ga hau bi"], { exclude: ["cung ky"] });
  const idxVitThit = findColIndexByHeader_(hdr, ["vit thit"], { exclude: ["cung ky"] });
  const idxVitChuyenTrung = findColIndexByHeader_(hdr, ["vit chuyen trung"], { exclude: ["cung ky"] });
  const idxVitDeGiong = findColIndexByHeader_(hdr, ["vit de giong", "vit giong"], { exclude: ["cung ky"] });
  const idxNganNgong = findColIndexByHeader_(hdr, ["ngan, ngong", "ngan ngong", "ngan", "ngong"], { exclude: ["cung ky"] });
  const idxChimCut = findColIndexByHeader_(hdr, ["chim cut", "cut"], { exclude: ["bo cau", "cung ky"] });

  const idxPrevHoGc = findColIndexByHeader_(hdr, ["so ho cung ky"], { exclude: ["so sanh", "%"] });
  const idxPrevTotalGc = findColIndexByHeader_(hdr, ["tong dan cung ky", "tong dan - cung ky"], { exclude: ["ga", "vit", "ngan", "cut", "so sanh", "%"] });
  const prevMinCol = (idxPrevHoGc < 0 && idxPrevTotalGc < 0) ? 9999 : Math.max(idxPrevHoGc, idxPrevTotalGc);
  const idxPrevGa = findColIndexByHeader_(hdr, ["tong dan ga", "ga"], { minCol: prevMinCol });
  const idxPrevVit = findColIndexByHeader_(hdr, ["tong dan vit", "vit"], { minCol: prevMinCol });
  const idxPrevNgan = findColIndexByHeader_(hdr, ["tong dan ngan", "ngan, ngong", "ngan"], { minCol: prevMinCol });
  const idxPrevCutBoCau = findColIndexByHeader_(hdr, ["cut+bo cau", "cut + bo cau", "chim cut", "bo cau"], { minCol: prevMinCol });

  for (let i = startRow; i < values.length; i++) {
    const r = values[i];
    const colA = String(r[0] === null || r[0] === undefined ? "" : r[0]).trim();
    const colB = String(r[1] === null || r[1] === undefined ? "" : r[1]).trim();
    const markerNorm = removeVietnameseTones_(colA + " " + colB).toUpperCase();

    if (colA === "I" || /^I[./ ]/.test(colA) || markerNorm.indexOf("HO CHAN NUOI") === 0) { currentSector = "Hộ chăn nuôi"; resetWardResolverState_(wardState); continue; }
    if (colA === "II" || /^II[./ ]/.test(colA)) { currentSector = "XNCN / Doanh nghiệp"; resetWardResolverState_(wardState); continue; }

    if (/^(Ghi chú|CN:|TĐKT:|HCTM:|XNCN:|Các Trạm CNTY)/i.test(colA)) continue;
    const wardName = resolveWardForExtractorRow_(r, stationCode, currentSector, wardState, sourceTag);
    if (!wardName) continue;

    const boCau = getNumAt_(r, idxBoCau);
    const gaMau = getNumAt_(r, idxGaLongMau);
    const gaTrang = getNumAt_(r, idxGaLongTrang);
    const gaTrung = getNumAt_(r, idxGaChuyenTrung);
    const gaGiong = getNumAt_(r, idxGaDeGiong);
    const gaHauBi = getNumAt_(r, idxGaHauBi);
    const vitThit = getNumAt_(r, idxVitThit);
    const vitTrung = getNumAt_(r, idxVitChuyenTrung);
    const vitGiong = getNumAt_(r, idxVitDeGiong);
    const nganNgong = getNumAt_(r, idxNganNgong);
    const chimCut = getNumAt_(r, idxChimCut);

    const calcTotalGc = boCau + gaMau + gaTrang + gaTrung + gaGiong + gaHauBi + vitThit + vitTrung + vitGiong + nganNgong + chimCut;
    const totalGc = getNumAt_(r, idxTotalGc) || calcTotalGc;

    const pGa = getNumAt_(r, idxPrevGa);
    const pVit = getNumAt_(r, idxPrevVit);
    const pNgan = getNumAt_(r, idxPrevNgan);
    const pCutBoCau = getNumAt_(r, idxPrevCutBoCau);
    const prevTotalGc = getNumAt_(r, idxPrevTotalGc) || (pGa + pVit + pNgan + pCutBoCau);

    const fieldMap = {
      "Kỳ báo cáo (Tháng/Năm)": periodStr,
      "Mã Trạm (KV1..KV9)": stationCode,
      "Cơ sở (CS1..CS3)": csCode,
      "Xã / Phường / Đặc khu": wardName,
      "Loại hình (Hộ chăn nuôi / XNCN-Doanh nghiệp)": currentSector,
      "Tổng đàn Gia cầm (con)": totalGc,
      "Tổng số hộ / cơ sở CN": getNumAt_(r, idxHoGc),
      "Bồ câu thịt (con)": boCau,
      "Gà thịt lông màu (con)": gaMau,
      "Gà thịt lông trắng (con)": gaTrang,
      "Gà chuyên trứng (con)": gaTrung,
      "Gà đẻ giống (con)": gaGiong,
      "Gà hậu bị (con)": gaHauBi,
      "Vịt thịt (con)": vitThit,
      "Vịt chuyên trứng (con)": vitTrung,
      "Vịt đẻ giống (con)": vitGiong,
      "Ngan, ngỗng (con)": nganNgong,
      "Chim cút (con)": chimCut,
      "Tổng đàn cùng kỳ (con)": prevTotalGc,
      "Số hộ Gia cầm cùng kỳ": getNumAt_(r, idxPrevHoGc),
      "Tổng đàn Gà cùng kỳ (con)": pGa,
      "Tổng đàn Vịt cùng kỳ (con)": pVit,
      "Tổng đàn Ngan, ngỗng cùng kỳ (con)": pNgan,
      "Tổng đàn Cút + Bồ câu cùng kỳ (con)": pCutBoCau,
      "Ghi chú / Nguồn file": sourceTag
    };

    wardState.extractedTotal += totalGc;
    outRows.push(buildMappedRowByTargetHeaders_(targetHeaders, fieldMap));
  }
  reconcileWardTotals_(wardState, sourceTag, stationCode, "Gia cầm", idxTotalGc);
}

// 5. CSDL_Cho_Meo
function extractChoMeoByWard_(values, periodStr, stationCode, csCode, sourceTag, outRows, targetHeaders) {
  let currentSector = "Hộ chăn nuôi";
  const wardState = createWardResolverState_();
  const startRow = findDataStartRow_(values, stationCode);
  const hdr = buildSourceHeaderRows_(values, Math.max(startRow, 6));

  const idxHoCm = findColIndexByHeader_(hdr, ["tong so ho nuoi cho meo", "tong so ho cho meo", "tong so ho nuoi", "so ho cho meo"], { exclude: ["cung ky"] });
  const idxTdCm = findColIndexByHeader_(hdr, ["tong dan cho meo", "tong dan cho, meo", "tong so cho meo", "tong dan (con)"], { exclude: ["cung ky"] });
  const idxHoCho = findColIndexByHeader_(hdr, ["so ho nuoi cho", "so ho cho", "cho - so ho"], { exclude: ["meo", "cung ky"] });
  const idxTdCho = findColIndexByHeader_(hdr, ["tong dan cho", "so luong cho", "so con cho", "cho - tong dan", "cho - so luong"], { exclude: ["meo", "cung ky"] });
  const idxHoMeo = findColIndexByHeader_(hdr, ["so ho nuoi meo", "so ho meo", "meo - so ho"], { exclude: ["cho", "cung ky"] });
  const idxTdMeo = findColIndexByHeader_(hdr, ["tong dan meo", "so luong meo", "so con meo", "meo - tong dan", "meo - so luong"], { exclude: ["cho", "cung ky"] });

  const hasPrevCm = hdr.some(function(row){ return (row||[]).some(function(c){ return normHeaderKey_(c).indexOf("cung ky") !== -1; }); });
  const prevStart = hasPrevCm ? Math.max(idxTdMeo, idxHoMeo, 5) : 9999; // mất neo cùng kỳ: để 0
  const idxPrevHoCm = findColIndexByHeader_(hdr, ["tong so ho", "so ho cung ky"], { exclude: ["cho", "meo"], minCol: prevStart });
  const idxPrevHoCho = findColIndexByHeader_(hdr, ["so ho nuoi cho", "so ho cho", "cho - so ho"], { minCol: prevStart, exclude: ["meo"] });
  const idxPrevTdCho = findColIndexByHeader_(hdr, ["tong dan cho", "so luong cho", "cho - tong dan"], { minCol: prevStart, exclude: ["meo"] });
  const idxPrevHoMeo = findColIndexByHeader_(hdr, ["so ho nuoi meo", "so ho meo", "meo - so ho"], { minCol: prevStart, exclude: ["cho"] });
  const idxPrevTdMeo = findColIndexByHeader_(hdr, ["tong dan meo", "so luong meo", "meo - tong dan"], { minCol: prevStart, exclude: ["cho"] });

  for (let i = startRow; i < values.length; i++) {
    const r = values[i];
    const colA = String(r[0] === null || r[0] === undefined ? "" : r[0]).trim();
    const colB = String(r[1] === null || r[1] === undefined ? "" : r[1]).trim();
    const markerNorm = removeVietnameseTones_(colA + " " + colB).toUpperCase();

    if (colA === "I" || /^I[./ ]/.test(colA) || markerNorm.indexOf("HO CHAN NUOI") === 0) { currentSector = "Hộ chăn nuôi"; resetWardResolverState_(wardState); continue; }
    if (colA === "II" || /^II[./ ]/.test(colA)) { currentSector = "XNCN / Doanh nghiệp"; resetWardResolverState_(wardState); continue; }

    if (/^(Ghi chú|CN:|TĐKT:|HCTM:|XNCN:|Các Trạm CNTY)/i.test(colA)) continue;
    const wardName = resolveWardForExtractorRow_(r, stationCode, currentSector, wardState, sourceTag);
    if (!wardName) continue;

    const hoCho = getNumAt_(r, idxHoCho);
    const tdCho = getNumAt_(r, idxTdCho);
    const hoMeo = getNumAt_(r, idxHoMeo);
    const tdMeo = getNumAt_(r, idxTdMeo);
    const hoCm = getNumAt_(r, idxHoCm) || (hoCho + hoMeo);
    const tdCm = getNumAt_(r, idxTdCm) || (tdCho + tdMeo);

    if (hoCm <= 0 && tdCm <= 0 && hoCho <= 0 && tdCho <= 0 && hoMeo <= 0 && tdMeo <= 0) continue;

    const pTdCho = getNumAt_(r, idxPrevTdCho);
    const pTdMeo = getNumAt_(r, idxPrevTdMeo);
    const pTotal = pTdCho + pTdMeo;

    const fieldMap = {
      "Kỳ báo cáo (Tháng/Năm)": periodStr,
      "Mã Trạm (KV1..KV9)": stationCode,
      "Cơ sở (CS1..CS3)": csCode,
      "Xã / Phường / Đặc khu": wardName,
      "Loại hình (Hộ chăn nuôi / XNCN-Doanh nghiệp)": currentSector,
      "Tổng số hộ nuôi Chó Mèo": hoCm,
      "Tổng đàn Chó Mèo (con)": tdCm,
      "Số hộ nuôi Chó": hoCho,
      "Tổng đàn Chó (con)": tdCho,
      "Số hộ nuôi Mèo": hoMeo,
      "Tổng đàn Mèo (con)": tdMeo,
      "Tổng đàn cùng kỳ (con)": pTotal,
      "Tổng số hộ Chó Mèo cùng kỳ": getNumAt_(r, idxPrevHoCm) || (getNumAt_(r, idxPrevHoCho) + getNumAt_(r, idxPrevHoMeo)),
      "Số hộ Chó cùng kỳ": getNumAt_(r, idxPrevHoCho),
      "Tổng đàn Chó cùng kỳ (con)": pTdCho,
      "Số hộ Mèo cùng kỳ": getNumAt_(r, idxPrevHoMeo),
      "Tổng đàn Mèo cùng kỳ (con)": pTdMeo,
      "Ghi chú / Nguồn file": sourceTag
    };

    wardState.extractedTotal += tdCm;
    outRows.push(buildMappedRowByTargetHeaders_(targetHeaders, fieldMap));
  }
  reconcileWardTotals_(wardState, sourceTag, stationCode, "Chó Mèo", idxTdCm);
}

/** Chặn giá trị ĐV khác bất thường (vd thỏ 866.878.938 do quét nhầm cột). */
function guardDvkValue_(val, speciesName, wardName, sourceTag, stationCode) {
  const v = Number(val || 0);
  if (v >= 10000000) {
    SCAN_SHEET_DIAGNOSTICS_.push([sourceTag, "(giá trị bất thường)",
      "CHẶN " + speciesName + " = " + v + " tại " + wardName + " (" + stationCode + "), không ghi CSDL, cần trạm rà soát cột nguồn", 0, stationCode]);
    return 0;
  }
  return v;
}

/** Trạm đúng theo danh mục 168 cho một địa bàn chuẩn; "" nếu không xác định duy nhất. */
function stationOfCanonicalWard_(wardName) {
  const lookup = getMasterWardLookup_();
  const key = normHeaderKey_(wardName);
  const found = [];
  Object.keys(lookup.byStation).forEach(function(st) {
    if (lookup.byStation[st].full[key]) found.push(st);
  });
  return found.length === 1 ? found[0] : "";
}

/** Sửa mã trạm/cơ sở của mọi dòng bucket theo địa bàn chuẩn 168 trước khi ghi. */
function correctBucketStations_(buckets, targetHeadersMap) {
  Object.keys(buckets).forEach(function(sheetName) {
    const headers = targetHeadersMap[sheetName] || [];
    const norm = headers.map(function(h){ return normHeaderKey_(h); });
    const wardIdx = norm.findIndex(function(h){ return h.indexOf("xa") !== -1 && h.indexOf("phuong") !== -1; });
    const stIdx = norm.findIndex(function(h){ return h.indexOf("ma tram") !== -1; });
    const csIdx = norm.findIndex(function(h){ return h.indexOf("co so") === 0; });
    if (wardIdx === -1 || stIdx === -1) return;
    buckets[sheetName].forEach(function(row) {
      const ward = String(row[wardIdx] || "").trim();
      if (!ward || ward.indexOf("chưa gắn xã") !== -1) return;
      const correct = stationOfCanonicalWard_(ward);
      if (correct && String(row[stIdx] || "").toUpperCase() !== correct) {
        SCAN_SHEET_DIAGNOSTICS_.push(["(kiểm tra trạm)", sheetName,
          "Sửa mã trạm " + row[stIdx] + " -> " + correct + " cho " + ward + " theo danh mục 168", 0, correct]);
        row[stIdx] = correct;
        if (csIdx !== -1) row[csIdx] = STATION_TO_CS_MAP[correct] || row[csIdx];
      }
    });
  });
}

// 6 & 7. CSDL_Chim_Yen & CSDL_Dong_Vat_Khac
function extractDvKhacAndYenByWard_(values, periodStr, stationCode, csCode, sourceTag, outYenRows, outDvkRows, yenHeaders, dvkHeaders) {
  const yenRowsBefore_ = outYenRows.length;
  let currentSector = "Hộ chăn nuôi";
  const wardState = createWardResolverState_();
  const startRow = findDataStartRow_(values, stationCode);
  const hdr = buildSourceHeaderRows_(values, Math.max(startRow, 6));

  const idxYenChu = findColIndexByHeader_(hdr, ["so chu nha yen", "chu nha yen", "so ho nuoi chim yen", "so ho chim yen", "chim yen - so ho", "chim yen - so chu", "yen - so ho", "so co so nuoi chim yen", "so co so yen", "so ho nuoi yen"], { exclude: ["cung ky"] });
  const idxYenNha = findColIndexByHeader_(hdr, ["so nha nuoi chim yen", "so luong nha yen", "so nha yen", "nha nuoi chim yen", "chim yen - tong dan", "chim yen - so nha", "yen - so nha", "so nha"], { exclude: ["chu", "so ho", "cung ky", "san luong", "kg"] });
  const idxYenSl = findColIndexByHeader_(hdr, ["san luong to yen", "san luong yen", "san luong (kg)", "to yen", "san luong"], { exclude: ["cung ky"] });
  const hasPrevYen = hdr.some(function(row){ return (row||[]).some(function(c){ return normHeaderKey_(c).indexOf("cung ky") !== -1; }); });
  const idxPrevYenChu = hasPrevYen ? findColIndexByHeader_(hdr, ["so chu nha yen", "chu nha yen", "so ho"], { minCol: Math.max(idxYenSl, idxYenNha, 4) }) : -1;
  SCAN_SHEET_DIAGNOSTICS_.push([sourceTag, "(cột yến tìm thấy)", "idxChu=" + idxYenChu + " idxNha=" + idxYenNha + " idxSanLuong=" + idxYenSl, 0, stationCode]);

  const idxHuouH = findColIndexByHeader_(hdr, ["huou sao - tong dan", "huou sao"], { exclude: ["so ho", "cung ky"] });
  const idxHuouF = findColIndexByHeader_(hdr, ["huou sao - so ho", "so ho huou"], { exclude: ["cung ky"] });
  const idxNguaH = findColIndexByHeader_(hdr, ["ngua - tong dan", "ngua"], { exclude: ["so ho", "cung ky"] });
  const idxNguaF = findColIndexByHeader_(hdr, ["ngua - so ho", "so ho ngua"], { exclude: ["cung ky"] });
  const idxThoH = findColIndexByHeader_(hdr, ["tho - tong dan", "tho"], { exclude: ["so ho", "cung ky"] });
  const idxThoF = findColIndexByHeader_(hdr, ["tho - so ho", "so ho tho"], { exclude: ["cung ky"] });
  const idxKhiH = findColIndexByHeader_(hdr, ["khi - tong dan", "khi"], { exclude: ["so ho", "cung ky"] });
  const idxKhiF = findColIndexByHeader_(hdr, ["khi - so ho", "so ho khi"], { exclude: ["cung ky"] });
  const idxVetH = findColIndexByHeader_(hdr, ["vet - tong dan", "vet"], { exclude: ["so ho", "cung ky"] });
  const idxVetF = findColIndexByHeader_(hdr, ["vet - so ho", "so ho vet"], { exclude: ["cung ky"] });
  let idxOngMatH = findColIndexByHeader_(hdr, ["ong mat - tong dan", "ong mat"], { exclude: ["so ho", "cung ky"] });
  let idxOngMatF = findColIndexByHeader_(hdr, ["ong mat - so ho", "so ho ong mat"], { exclude: ["cung ky"] });
  if (idxOngMatH === -1) { // KV5 ghi "Ong" chung -> Ong mật
    idxOngMatH = findColIndexByHeader_(hdr, ["ong - tong dan", "tong dan ong", "ong"], { exclude: ["so ho", "cung ky", "ong du", "ong mat"] });
    if (idxOngMatH !== -1) SCAN_SHEET_DIAGNOSTICS_.push([sourceTag, "(Ong chung)", "Nhận cột Ong chung vào Ong mật, cột " + idxOngMatH, 0, stationCode]);
  }
  if (idxOngMatF === -1) idxOngMatF = findColIndexByHeader_(hdr, ["ong - so ho", "so ho ong"], { exclude: ["cung ky", "ong du", "ong mat"] });
  const idxOngDuH = findColIndexByHeader_(hdr, ["ong du - tong dan", "ong du"], { exclude: ["so ho", "cung ky"] });
  const idxOngDuF = findColIndexByHeader_(hdr, ["ong du - so ho", "so ho ong du"], { exclude: ["cung ky"] });
  const idxRldH = findColIndexByHeader_(hdr, ["ruoi linh den - dien tich", "ruoi linh den"], { exclude: ["so ho", "cung ky"] });
  const idxRldF = findColIndexByHeader_(hdr, ["ruoi linh den - so ho", "so ho ruoi linh den"], { exclude: ["cung ky"] });
  const idxChonH = findColIndexByHeader_(hdr, ["chon - tong dan", "chon"], { exclude: ["so ho", "cung ky"] });
  const idxChonF = findColIndexByHeader_(hdr, ["chon - so ho", "so ho chon"], { exclude: ["cung ky"] });

  const hasPrevDvk = hdr.some(function(row){ return (row||[]).some(function(c){ return normHeaderKey_(c).indexOf("cung ky") !== -1; }); });
  const prevStart = hasPrevDvk ? Math.max(idxChonF, idxVetF, idxNguaF, 5) : 9999; // mất neo cùng kỳ: để 0
  const idxPrevHuouH = findColIndexByHeader_(hdr, ["huou sao - tong dan", "huou sao"], { minCol: prevStart, exclude: ["so ho"] });
  const idxPrevHuouF = findColIndexByHeader_(hdr, ["huou sao - so ho", "so ho huou"], { minCol: prevStart });
  const idxPrevNguaH = findColIndexByHeader_(hdr, ["ngua - tong dan", "ngua"], { minCol: prevStart, exclude: ["so ho"] });
  const idxPrevNguaF = findColIndexByHeader_(hdr, ["ngua - so ho", "so ho ngua"], { minCol: prevStart });
  const idxPrevThoH = findColIndexByHeader_(hdr, ["tho - tong dan", "tho"], { minCol: prevStart, exclude: ["so ho"] });
  const idxPrevThoF = findColIndexByHeader_(hdr, ["tho - so ho", "so ho tho"], { minCol: prevStart });
  const idxPrevKhiH = findColIndexByHeader_(hdr, ["khi - tong dan", "khi"], { minCol: prevStart, exclude: ["so ho"] });
  const idxPrevKhiF = findColIndexByHeader_(hdr, ["khi - so ho", "so ho khi"], { minCol: prevStart });
  const idxPrevVetH = findColIndexByHeader_(hdr, ["vet - tong dan", "vet"], { minCol: prevStart, exclude: ["so ho"] });
  const idxPrevVetF = findColIndexByHeader_(hdr, ["vet - so ho", "so ho vet"], { minCol: prevStart });
  const idxPrevChonH = findColIndexByHeader_(hdr, ["chon - tong dan", "chon"], { minCol: prevStart, exclude: ["so ho"] });
  const idxPrevChonF = findColIndexByHeader_(hdr, ["chon - so ho", "so ho chon"], { minCol: prevStart });

  for (let i = startRow; i < values.length; i++) {
    const r = values[i];
    const colA = String(r[0] === null || r[0] === undefined ? "" : r[0]).trim();
    const colB = String(r[1] === null || r[1] === undefined ? "" : r[1]).trim();
    const markerNorm = removeVietnameseTones_(colA + " " + colB).toUpperCase();

    if (colA === "I" || /^I[./ ]/.test(colA) || markerNorm.indexOf("HO CHAN NUOI") === 0) { currentSector = "Hộ chăn nuôi"; resetWardResolverState_(wardState); continue; }
    if (colA === "II" || /^II[./ ]/.test(colA)) { currentSector = "XNCN / Doanh nghiệp"; resetWardResolverState_(wardState); continue; }

    if (/^(Ghi chú|CN:|TĐKT:|HCTM:|XNCN:|Các Trạm CNTY)/i.test(colA)) continue;
    const wardName = resolveWardForExtractorRow_(r, stationCode, currentSector, wardState, sourceTag);
    if (!wardName) continue;

    const yenChu = getNumAt_(r, idxYenChu);
    const yenNha = getNumAt_(r, idxYenNha);
    const yenSl = getNumAt_(r, idxYenSl);
    if (yenChu > 0 || yenNha > 0 || yenSl > 0) {
      const yenMap = {
        "Kỳ báo cáo (Tháng/Năm)": periodStr,
        "Mã Trạm (KV1..KV9)": stationCode,
        "Cơ sở (CS1..CS3)": csCode,
        "Xã / Phường / Đặc khu": wardName,
        "Số chủ nhà yến": yenChu,
        "Số nhà nuôi chim yến": yenNha,
        "Sản lượng tổ yến (kg)": yenSl,
        "Số chủ nhà yến cùng kỳ": getNumAt_(r, idxPrevYenChu),
        "Ghi chú / Nguồn file": sourceTag
      };
      outYenRows.push(buildMappedRowByTargetHeaders_(yenHeaders, yenMap));
    }

    const dvkValues = [
      getNumAt_(r, idxHuouH), getNumAt_(r, idxHuouF),
      getNumAt_(r, idxNguaH), getNumAt_(r, idxNguaF),
      getNumAt_(r, idxThoH), getNumAt_(r, idxThoF),
      getNumAt_(r, idxKhiH), getNumAt_(r, idxKhiF),
      getNumAt_(r, idxVetH), getNumAt_(r, idxVetF),
      getNumAt_(r, idxOngMatH), getNumAt_(r, idxOngMatF),
      getNumAt_(r, idxOngDuH), getNumAt_(r, idxOngDuF),
      getNumAt_(r, idxRldH), getNumAt_(r, idxRldF),
      getNumAt_(r, idxChonH), getNumAt_(r, idxChonF)
    ];

    const dvkNames_ = ["Hươu sao","Ngựa","Thỏ","Khỉ","Vẹt","Ong mật","Ong dú","Ruồi lính đen","Chồn"];
    for (let gi = 0; gi < 9; gi++) dvkValues[gi * 2] = guardDvkValue_(dvkValues[gi * 2], dvkNames_[gi], wardName, sourceTag, stationCode);
    if (dvkValues.some(function(v) { return v > 0; })) {
      const dvkMap = {
        "Kỳ báo cáo (Tháng/Năm)": periodStr,
        "Mã Trạm (KV1..KV9)": stationCode,
        "Cơ sở (CS1..CS3)": csCode,
        "Xã / Phường / Đặc khu": wardName,
        "Loại hình (Hộ chăn nuôi / XNCN-Doanh nghiệp)": currentSector,
        "Hươu sao - Tổng đàn (con)": dvkValues[0],
        "Hươu sao - Số hộ": dvkValues[1],
        "Ngựa - Tổng đàn (con)": dvkValues[2],
        "Ngựa - Số hộ": dvkValues[3],
        "Thỏ - Tổng đàn (con)": dvkValues[4],
        "Thỏ - Số hộ": dvkValues[5],
        "Khỉ - Tổng đàn (con)": dvkValues[6],
        "Khỉ - Số hộ": dvkValues[7],
        "Vẹt - Tổng đàn (con)": dvkValues[8],
        "Vẹt - Số hộ": dvkValues[9],
        "Ong mật - Tổng đàn (đàn)": dvkValues[10],
        "Ong mật - Số hộ": dvkValues[11],
        "Ong dú - Tổng đàn (đàn)": dvkValues[12],
        "Ong dú - Số hộ": dvkValues[13],
        "Ruồi lính đen - Diện tích (m²)": dvkValues[14],
        "Ruồi lính đen - Số hộ": dvkValues[15],
        "Chồn - Tổng đàn (con)": dvkValues[16],
        "Chồn - Số hộ": dvkValues[17],
        "Hươu sao - Tổng đàn cùng kỳ (con)": getNumAt_(r, idxPrevHuouH),
        "Hươu sao - Số hộ cùng kỳ": getNumAt_(r, idxPrevHuouF),
        "Ngựa - Tổng đàn cùng kỳ (con)": getNumAt_(r, idxPrevNguaH),
        "Ngựa - Số hộ cùng kỳ": getNumAt_(r, idxPrevNguaF),
        "Thỏ - Tổng đàn cùng kỳ (con)": getNumAt_(r, idxPrevThoH),
        "Thỏ - Số hộ cùng kỳ": getNumAt_(r, idxPrevThoF),
        "Khỉ - Tổng đàn cùng kỳ (con)": getNumAt_(r, idxPrevKhiH),
        "Khỉ - Số hộ cùng kỳ": getNumAt_(r, idxPrevKhiF),
        "Vẹt - Tổng đàn cùng kỳ (con)": getNumAt_(r, idxPrevVetH),
        "Vẹt - Số hộ cùng kỳ": getNumAt_(r, idxPrevVetF),
        "Chồn - Tổng đàn cùng kỳ (con)": getNumAt_(r, idxPrevChonH),
        "Chồn - Số hộ cùng kỳ": getNumAt_(r, idxPrevChonF),
        "Ghi chú / Nguồn file": sourceTag
      };
      outDvkRows.push(buildMappedRowByTargetHeaders_(dvkHeaders, dvkMap));
    }
  }

  // Bảng phụ yến (KV8 dòng 23-34, KV9 dòng 33-45): bảng chính toàn 0/trống,
  // số thật ở bảng phụ dưới tiêu đề chính. Chỉ đọc khi bảng chính không có yến,
  // tránh cộng trùng. Cột phụ: chủ / nhà / sản lượng kg dò theo tiêu đề phụ.
  const yenMainHasData_ = outYenRows.slice(yenRowsBefore_).some(function(row) {
    return row.some(function(v){ return typeof v === "number" && v > 0; });
  });
  if (!yenMainHasData_) {
    for (let hr = startRow + 1; hr < values.length; hr++) {
      const hrow = (values[hr] || []).map(function(c){ return normHeaderKey_(c); });
      const joined = hrow.join(" | ");
      if (joined.indexOf("yen") === -1 && joined.indexOf("chu") === -1) continue;
      let cChu = -1, cNha = -1, cKg = -1;
      hrow.forEach(function(h, c) {
        if (cChu === -1 && h.indexOf("chu") !== -1) cChu = c;
        if (cNha === -1 && h.indexOf("nha") !== -1 && h.indexOf("chu") === -1 && h.indexOf("kg") === -1) cNha = c;
        if (cKg === -1 && (h.indexOf("kg") !== -1 || h.indexOf("san luong") !== -1)) cKg = c;
      });
      if (cNha === -1 || (cChu === -1 && cKg === -1)) continue;
      let addedSupp = 0;
      const suppState = createWardResolverState_();
      for (let i = hr + 1; i < values.length; i++) {
        const r = values[i];
        const wardName = resolveWardForExtractorRow_(r, stationCode, "Hộ chăn nuôi", suppState, sourceTag);
        if (!wardName || wardName.indexOf("chưa gắn xã") !== -1) continue;
        const chu = cChu !== -1 ? getNumAt_(r, cChu) : 0;
        const nha = getNumAt_(r, cNha);
        const kg = cKg !== -1 ? getNumAt_(r, cKg) : 0;
        if (chu <= 0 && nha <= 0 && kg <= 0) continue;
        outYenRows.push(buildMappedRowByTargetHeaders_(yenHeaders, {
          "Kỳ báo cáo (Tháng/Năm)": periodStr, "Mã Trạm (KV1..KV9)": stationCode,
          "Cơ sở (CS1..CS3)": csCode, "Xã / Phường / Đặc khu": wardName,
          "Số chủ nhà yến": chu, "Số nhà nuôi chim yến": nha,
          "Sản lượng tổ yến (kg)": kg, "Ghi chú / Nguồn file": sourceTag + " | bảng phụ yến"
        }));
        addedSupp++;
      }
      if (addedSupp > 0) {
        SCAN_SHEET_DIAGNOSTICS_.push([sourceTag, "(bảng phụ yến)",
          "Đọc bảng phụ yến tại dòng " + (hr + 1) + ": " + addedSupp + " địa bàn", addedSupp, stationCode]);
        break;
      }
    }
  }
}

// ============================================================================
// HÀM PHỤ TRỢ CHUẨN HÓA & GHI DỮ LIỆU VÀO CSDL
// ============================================================================

function normalizeWardName_(name) {
  return String(name || "").trim().replace(/\s+/g, " ");
}

function detectStationCodeFromText_(text) {
  const m = String(text || "").toUpperCase().match(/\b(?:KV|TCNTY)\s*([1-9])\b/);
  return m ? ("KV" + m[1]) : "";
}

function detectStationCodeFromHeader_(values) {
  for (let r = 0; r < Math.min(5, values.length); r++) {
    for (let c = 0; c < Math.min(5, values[r].length); c++) {
      const txt = removeVietnameseTones_(values[r][c]).toUpperCase();
      const m = txt.match(/KHU VUC\s*([1-9])\b/) || txt.match(/\b(?:KV|TCNTY)\s*([1-9])\b/);
      if (m) return "KV" + m[1];
    }
  }
  return "";
}

function numVal_(val) {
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

function countBucketRows_(buckets) {
  return Object.keys(buckets).reduce(function(acc, k) { return acc + buckets[k].length; }, 0);
}

function removeVietnameseTones_(str) {
  return String(str || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D");
}

// ============================================================================
// BỔ SUNG 3 BƯỚC CHO GIAO DIỆN WEB (tongdan.html - Tab 0)
// Dán toàn bộ đoạn này vào CUỐI file StationFolderAggregator.gs
// ============================================================================

/**
 * BƯỚC 1: Sao lưu file Excel (.xlsx) của CSDL tổng đàn vào thư mục Nam_YYYY/Thang_M.
 * Giao diện gọi: step1BackupCsdlExcel(year, month, periodLabel, user)
 */
function step1BackupCsdlExcel(year, month, periodLabel, callerUser) {
  assertQlcnOrAdminPermission_(callerUser);

  const yearNum = String(year || new Date().getFullYear()).replace(/\D+/g, "");
  const monthNum = parseInt(String(month || (new Date().getMonth() + 1)).replace(/\D+/g, ""), 10);
  const periodStr = String(periodLabel || (String(monthNum).padStart(2, "0") + "/" + yearNum)).trim();

  const rootFolder = getSourceReportFolder_();
  const yearFolder = getOrCreateSubFolder_(rootFolder, "Nam_" + yearNum);
  const monthFolder = getOrCreateSubFolder_(yearFolder, "Thang_" + monthNum);
  const targetSs = getTargetCsdlSpreadsheet_();

  const lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    const backupInfo = backupCsdlWorkbookToMonthFolder_(targetSs, monthFolder, periodStr);
    Logger.log("BƯỚC 1: Đã sao lưu Excel [" + backupInfo.fileName + "] vào thư mục [" + backupInfo.folderName + "]");
    return { success: true, backupFile: backupInfo, period: periodStr };
  } finally {
    lock.releaseLock();
  }
}

/**
 * BƯỚC 2: Xóa toàn bộ dữ liệu cũ (từ dòng 2) trên 7 sheet CSDL_*.
 * Giao diện gọi: step2ClearAllCsdlSheets(user)
 */
function normPeriodKey_(val) {
  if (val instanceof Date && !isNaN(val.getTime())) {
    return String(val.getMonth() + 1).padStart(2, "0") + "/" + val.getFullYear();
  }
  const t = String(val || "").trim();
  let m = t.match(/^(\d{1,2})\/(\d{4})$/);
  if (m) return m[1].padStart(2, "0") + "/" + m[2];
  m = t.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (m) return m[2].padStart(2, "0") + "/" + m[3];
  return t;
}

/** Dọn dòng trùng lặp y hệt trong 7 sheet CSDL (chạy 1 lần trong Apps Script). */
function donDepTrungLapCsdl() {
  const ss = getTargetCsdlSpreadsheet_();
  const summary = {};
  Object.keys(CSDL_EXTRA_COLUMNS).forEach(function(sheetName) {
    const sh = ss.getSheetByName(sheetName);
    if (!sh || sh.getLastRow() < 2) { summary[sheetName] = 0; return; }
    const lastRow = sh.getLastRow(), lastCol = Math.max(sh.getLastColumn(), 1);
    const rows = sh.getRange(2, 1, lastRow - 1, lastCol).getValues();
    const seen = {}, kept = []; let removed = 0;
    rows.forEach(function(row) {
      if (row.every(function(v){ return v === "" || v === null; })) return;
      const key = row.map(function(v){
        return v instanceof Date ? normPeriodKey_(v) : String(v === null ? "" : v).trim();
      }).join("|");
      if (seen[key]) removed++; else { seen[key] = true; kept.push(row); }
    });
    sh.getRange(2, 1, lastRow - 1, lastCol).clearContent();
    if (kept.length) sh.getRange(2, 1, kept.length, lastCol).setValues(kept);
    summary[sheetName] = removed;
  });
  const msg = "Đã dọn dòng trùng lặp CSDL: " + JSON.stringify(summary);
  Logger.log(msg);
  return msg;
}

/** Xóa chỉ dòng thuộc kỳ sắp quét (và trạm nếu quét riêng), giữ nguyên các kỳ cũ để xem lại. */
function clearCsdlRowsForPeriod_(ss, sheetName, periodLabel, stationFilter) {
  const sh = ss.getSheetByName(sheetName);
  if (!sh || sh.getLastRow() < 2) return 0;
  const lastRow = sh.getLastRow(), lastCol = Math.max(sh.getLastColumn(), 1);
  const headers = sh.getRange(1, 1, 1, lastCol).getValues()[0];
  const rows = sh.getRange(2, 1, lastRow - 1, lastCol).getValues();
  const target = normPeriodKey_(periodLabel);
  let removed = 0; const kept = [];
  rows.forEach(function(row) {
    const blank = row.every(function(v){ return v === "" || v === null; });
    if (blank) return;
    const samePeriod = !target || normPeriodKey_(row[0]) === target;
    const sameStation = stationFilter === "ALL" || csdlRowBelongsToStation_(row, headers, stationFilter);
    if (samePeriod && sameStation) removed++; else kept.push(row);
  });
  sh.getRange(2, 1, lastRow - 1, lastCol).clearContent();
  if (kept.length) sh.getRange(2, 1, kept.length, lastCol).setValues(kept);
  return removed;
}

function step2ClearAllCsdlSheets(callerUser, stationCodeOpt, periodLabelOpt) {
  assertQlcnOrAdminPermission_(callerUser);
  const stationFilter = normalizeStationFilter_(stationCodeOpt);
  if (stationFilter !== "ALL") {
    const targetSs2 = getTargetCsdlSpreadsheet_();
    const lock2 = LockService.getScriptLock();
    lock2.waitLock(30000);
    try {
      const removedSummary = {};
      Object.keys(CSDL_EXTRA_COLUMNS).forEach(function(sheetName) {
        removedSummary[sheetName] = clearCsdlRowsForPeriod_(targetSs2, sheetName, periodLabelOpt, stationFilter);
      });
      SpreadsheetApp.flush();
      Logger.log("BƯỚC 2 (chỉ " + stationFilter + "): đã gỡ dòng cũ của trạm: " + JSON.stringify(removedSummary));
      return { success: true, station: stationFilter, clearedSummary: removedSummary };
    } finally { lock2.releaseLock(); }
  }

  const targetSs = getTargetCsdlSpreadsheet_();
  const lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    const clearedSummary = {};
    Object.keys(CSDL_EXTRA_COLUMNS).forEach(function(sheetName) {
      clearedSummary[sheetName] = clearCsdlRowsForPeriod_(targetSs, sheetName, periodLabelOpt, "ALL");
    });
    SpreadsheetApp.flush();
    Logger.log("BƯỚC 2: Đã xóa dữ liệu cũ 7 sheet CSDL: " + JSON.stringify(clearedSummary));
    return { success: true, clearedSummary: clearedSummary };
  } finally {
    lock.releaseLock();
  }
}

/**
 * BƯỚC 3: Quét thư mục báo cáo 9 trạm của kỳ, bóc tách theo 168 địa bàn
 * và ghi dữ liệu mới vào 7 sheet CSDL_* (không sao lưu/xóa lại, đã làm ở bước 1-2).
 * Giao diện gọi: step3ScanAndPopulateCsdl(year, month, periodLabel, user)
 */
function step3ScanAndPopulateCsdl(year, month, periodLabel, callerUser, stationCodeOpt) {
  assertQlcnOrAdminPermission_(callerUser);
  const stationFilter = normalizeStationFilter_(stationCodeOpt);

  MASTER_WARD_LOOKUP_CACHE_ = null;
  getMasterWardLookup_();
  ensureCsdlSchemaColumns();

  const rootFolder = getSourceReportFolder_();
  const targetSs = getTargetCsdlSpreadsheet_();

  const yearNum = String(year || new Date().getFullYear()).replace(/\D+/g, "");
  const monthNum = String(parseInt(String(month || (new Date().getMonth() + 1)).replace(/\D+/g, ""), 10));
  const periodStr = String(periodLabel || (String(monthNum).padStart(2, "0") + "/" + yearNum)).trim();

  const scanRoot = resolveYearMonthScanFolder_(rootFolder, yearNum, monthNum);
  let workItems = [];
  collectAndUnzipReportWorkItems_(scanRoot, "", workItems);
  if (stationFilter !== "ALL") {
    workItems = workItems.filter(function(item) {
      return detectStationCodeFromText_(item.folderPath + " " + item.name) === stationFilter;
    });
  }

  if (workItems.length === 0) {
    return {
      success: false,
      station: stationFilter,
      message: "Không tìm thấy tệp báo cáo " + (stationFilter === "ALL" ? "trạm nào" : "của trạm " + stationFilter) +
        " trong thư mục Nam_" + yearNum + "/Thang_" + monthNum +
        ". Dữ liệu cũ giữ nguyên (đã sao lưu ở Bước 1), kiểm tra lại thư mục rồi chạy lại."
    };
  }

  const lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    const targetHeadersMap = {};
    Object.keys(CSDL_EXTRA_COLUMNS).forEach(function(sheetName) {
      targetHeadersMap[sheetName] = getTargetSheetHeaders_(targetSs, sheetName);
    });

    const buckets = {
      CSDL_Heo: [],
      CSDL_Trau_Bo: [],
      CSDL_De_Cuu: [],
      CSDL_Gia_Cam: [],
      CSDL_Cho_Meo: [],
      CSDL_Chim_Yen: [],
      CSDL_Dong_Vat_Khac: []
    };
    const processedLogs = [];

    const summaryItems_ = workItems.filter(function(it){ return it.isSummaryDoc; });
    workItems.filter(function(it){ return !it.isSummaryDoc; }).forEach(function(item) {
      const fileName = item.name;
      if (fileName.indexOf("BACKUP_CSDL_") === 0) return;

      const detectedStation = detectStationCodeFromText_(item.folderPath + " " + fileName);
      let tempId = null;
      let ss = null;

      try {
        if (item.mimeType === MimeType.GOOGLE_SHEETS && item.fileId) {
          ss = SpreadsheetApp.openById(item.fileId);
        } else if (item.blob) {
          const resource = {
            title: "[TEMP_TONGDAN] " + fileName,
            mimeType: MimeType.GOOGLE_SHEETS
          };
          const converted = (typeof Drive !== "undefined" && Drive.Files && Drive.Files.insert)
            ? Drive.Files.insert(resource, item.blob)
            : Drive.Files.create(resource, item.blob);
          tempId = converted.id;
          ss = SpreadsheetApp.openById(tempId);
        } else {
          return;
        }

        const beforeCount = countBucketRows_(buckets);
        parseStationWorkbookByWard_(ss, periodStr, detectedStation, fileName, buckets, targetHeadersMap);
        const addedCount = countBucketRows_(buckets) - beforeCount;

        processedLogs.push({
          fileName: fileName,
          folderPath: item.folderPath,
          station: detectedStation || "AUTO",
          extractedRows: addedCount
        });
      } catch (err) {
        processedLogs.push({
          fileName: fileName,
          folderPath: item.folderPath,
          station: detectedStation || "ERR",
          error: err.message
        });
      } finally {
        if (tempId) {
          try { DriveApp.getFileById(tempId).setTrashed(true); } catch (e) {}
        }
      }
    });

    applySummaryDocs_(summaryItems_, periodStr, buckets, targetHeadersMap, stationFilter);
    correctBucketStations_(buckets, targetHeadersMap);
    const writeSummary = {};
    Object.keys(buckets).forEach(function(sheetName) {
      if (stationFilter === "ALL") {
        writeSummary[sheetName] = clearAndWriteAllRowsInCsdl_(targetSs, sheetName, buckets[sheetName], periodStr);
      } else {
        // Quét 1 trạm: giữ nguyên dòng của 8 trạm còn lại, chỉ thay dòng của trạm này
        // sau khi đã bóc tách xong (không xóa trước nên lỗi giữa chừng không mất dữ liệu cũ).
        writeSummary[sheetName] = replaceStationRowsInCsdl_(targetSs, sheetName, buckets[sheetName], stationFilter, periodStr).added;
      }
    });
    writeScanDiagnostics_(targetSs);
    try {
      PropertiesService.getScriptProperties().setProperty("LAST_SCAN_INFO", JSON.stringify({
        at: Utilities.formatDate(new Date(), "GMT+7", "dd/MM/yyyy HH:mm"),
        station: stationFilter, period: periodStr, filesScanned: processedLogs.length
      }));
    } catch (e) {}
    SpreadsheetApp.flush();

    Logger.log("BƯỚC 3: Quét [" + scanRoot.getName() + "] kỳ [" + periodStr + "], ghi mới: " + JSON.stringify(writeSummary));

    return {
      success: true,
      scannedFolder: scanRoot.getName(),
      period: periodStr,
      filesScanned: processedLogs.length,
      processedLogs: processedLogs,
      writeSummary: writeSummary
    };
  } finally {
    lock.releaseLock();
  }
}


// ============================================================================
// QUÉT RIÊNG 1 TRẠM + QUÉT TỰ ĐỘNG THEO LỊCH (ADMIN) — 24/12/2026
// ============================================================================

function normalizeStationFilter_(stationCodeOpt) {
  const st = String(stationCodeOpt || "ALL").trim().toUpperCase();
  if (st === "" || st === "ALL" || st === "TATCA" || st === "TẤT CẢ") return "ALL";
  if (/^KV[1-9]$/.test(st)) return st;
  throw new Error("Mã trạm quét không hợp lệ: " + stationCodeOpt + " (chỉ ALL hoặc KV1..KV9).");
}

function isAdminUser_(userObj) {
  if (!userObj || typeof userObj !== "object") return false;
  const u = String(userObj.username || "").trim().toLowerCase();
  const st = String(userObj.stationCode || "").trim().toUpperCase();
  const r = normHeaderKey_(userObj.role || "");
  return u === "admin" || st === "ALL" || r.indexOf("quan tri") !== -1;
}

function assertAdminPermission_(userObj) {
  if (!isAdminUser_(userObj)) {
    throw new Error("Chỉ tài khoản Quản trị viên (Admin) mới được cấu hình quét tự động.");
  }
}

/** Dòng CSDL có thuộc trạm này không (cột Mã Trạm, hoặc tên địa bàn thuộc trạm, hoặc nhãn chưa gắn xã). */
function csdlRowBelongsToStation_(row, headers, stationCode) {
  let stationCol = -1, wardCol = -1;
  for (let c = 0; c < headers.length; c++) {
    const h = normHeaderKey_(headers[c]);
    if (stationCol === -1 && h.indexOf("ma tram") !== -1) stationCol = c;
    if (wardCol === -1 && h.indexOf("xa") !== -1 && (h.indexOf("phuong") !== -1 || h.indexOf("dia ban") !== -1)) wardCol = c;
  }
  if (stationCol !== -1) {
    const v = String(row[stationCol] || "").trim().toUpperCase();
    if (/^KV[1-9]$/.test(v)) return v === stationCode;
  }
  if (wardCol !== -1) {
    const ward = String(row[wardCol] || "").trim();
    if (ward.indexOf("chưa gắn xã (" + stationCode + ")") !== -1) return true;
    const lookup = getMasterWardLookup_();
    const bySt = lookup.byStation[stationCode];
    if (bySt && bySt.full[normHeaderKey_(ward)]) return true;
    return false;
  }
  throw new Error("Không xác định được cột Mã Trạm/Địa bàn để quét riêng " + stationCode +
    " an toàn. Đã dừng, không xóa dữ liệu của trạm khác.");
}

/** Thay riêng dòng của 1 trạm trong 1 sheet CSDL, giữ nguyên dòng các trạm còn lại. */
function replaceStationRowsInCsdl_(ss, sheetName, newRows, stationCode, periodLabel) {
  const sh = ss.getSheetByName(sheetName);
  if (!sh) return { kept: 0, removed: 0, added: 0 };
  const lastRow = sh.getLastRow();
  const lastCol = Math.max(sh.getLastColumn(), 1);
  const headers = sh.getRange(1, 1, 1, lastCol).getValues()[0];
  let kept = [], removed = 0;
  if (lastRow >= 2) {
    const existing = sh.getRange(2, 1, lastRow - 1, lastCol).getValues();
    existing.forEach(function(row) {
      const isBlank = row.every(function(v) { return v === "" || v === null; });
      if (isBlank) return;
      const samePeriod = !periodLabel || normPeriodKey_(row[0]) === normPeriodKey_(periodLabel);
      if (samePeriod && csdlRowBelongsToStation_(row, headers, stationCode)) removed++;
      else kept.push(row);
    });
    sh.getRange(2, 1, lastRow - 1, lastCol).clearContent();
  }
  const normalizedNew = (newRows || []).map(function(row) {
    const copy = row.slice(0, lastCol);
    while (copy.length < lastCol) copy.push("");
    return copy;
  });
  const all = kept.concat(normalizedNew);
  if (all.length > 0) sh.getRange(2, 1, all.length, lastCol).setValues(all);
  return { kept: kept.length, removed: removed, added: normalizedNew.length };
}

const AUTO_SCAN_CONFIG_KEY_ = "AUTO_SCAN_CONFIG";
const AUTO_SCAN_LAST_KEY_ = "AUTO_SCAN_LAST_RESULT";

function readAutoScanConfig_() {
  const raw = PropertiesService.getScriptProperties().getProperty(AUTO_SCAN_CONFIG_KEY_);
  const def = { enabled: false, fromDate: "", toDate: "", times: ["07:00", "15:00"], station: "ALL" };
  if (!raw) return def;
  try { return Object.assign(def, JSON.parse(raw)); } catch (e) { return def; }
}

function getAutoScanConfig(callerUser) {
  assertAdminPermission_(callerUser);
  const props = PropertiesService.getScriptProperties();
  let last = null, lastScan = null;
  try { last = JSON.parse(props.getProperty(AUTO_SCAN_LAST_KEY_) || "null"); } catch (e) {}
  try { lastScan = JSON.parse(props.getProperty("LAST_SCAN_INFO") || "null"); } catch (e) {}
  const triggerCount = ScriptApp.getProjectTriggers()
    .filter(function(t) { return t.getHandlerFunction() === "autoScanTick_"; }).length;
  return { success: true, config: readAutoScanConfig_(), triggerCount: triggerCount, lastAutoRun: last, lastScan: lastScan };
}

function saveAutoScanConfig(config, callerUser) {
  assertAdminPermission_(callerUser);
  const cfg = config || {};
  const fromDate = String(cfg.fromDate || "").trim();
  const toDate = String(cfg.toDate || "").trim();
  const dateRe = /^\d{4}-\d{2}-\d{2}$/;
  if (!dateRe.test(fromDate) || !dateRe.test(toDate)) throw new Error("Chọn đủ Từ ngày và Đến ngày cho lịch quét tự động.");
  if (fromDate > toDate) throw new Error("Từ ngày phải trước hoặc bằng Đến ngày.");
  const times = (Array.isArray(cfg.times) ? cfg.times : []).map(function(t) { return String(t || "").trim(); })
    .filter(function(t) { return /^([01]\d|2[0-3]):[0-5]\d$/.test(t); });
  const uniqTimes = times.filter(function(t, i) { return times.indexOf(t) === i; }).slice(0, 2);
  if (uniqTimes.length === 0) throw new Error("Nhập ít nhất 1 giờ quét trong ngày (định dạng HH:mm).");
  const clean = {
    enabled: Boolean(cfg.enabled), fromDate: fromDate, toDate: toDate,
    times: uniqTimes, station: normalizeStationFilter_(cfg.station)
  };
  PropertiesService.getScriptProperties().setProperty(AUTO_SCAN_CONFIG_KEY_, JSON.stringify(clean));
  const triggerCount = setupAutoScanTriggers_();
  return { success: true, config: clean, triggerCount: triggerCount };
}

/** Tạo lại trigger hằng ngày theo giờ đã cấu hình (2 lần/ngày). Tắt lịch thì xóa trigger. */
function setupAutoScanTriggers_() {
  ScriptApp.getProjectTriggers().forEach(function(t) {
    if (t.getHandlerFunction() === "autoScanTick_") ScriptApp.deleteTrigger(t);
  });
  const cfg = readAutoScanConfig_();
  if (!cfg.enabled) return 0;
  cfg.times.forEach(function(t) {
    const parts = t.split(":");
    ScriptApp.newTrigger("autoScanTick_").timeBased()
      .atHour(parseInt(parts[0], 10)).nearMinute(parseInt(parts[1], 10)).everyDays(1).create();
  });
  return cfg.times.length;
}

/** Trigger gọi: chỉ quét khi hôm nay (giờ VN) nằm trong khoảng Từ ngày–Đến ngày đã cấu hình. */
function autoScanTick_() {
  const cfg = readAutoScanConfig_();
  const today = Utilities.formatDate(new Date(), "GMT+7", "yyyy-MM-dd");
  const stamp = Utilities.formatDate(new Date(), "GMT+7", "dd/MM/yyyy HH:mm");
  const props = PropertiesService.getScriptProperties();
  if (!cfg.enabled || today < cfg.fromDate || today > cfg.toDate) {
    Logger.log("Quét tự động bỏ qua (" + stamp + "): ngoài khoảng " + cfg.fromDate + " -> " + cfg.toDate);
    return;
  }
  const now = new Date();
  const yearNum = String(now.getFullYear());
  const monthNum = String(now.getMonth() + 1);
  const periodStr = monthNum.padStart(2, "0") + "/" + yearNum;
  const systemUser = { username: "admin", stationCode: "ALL", role: "Quản trị viên" };
  try {
    step1BackupCsdlExcel(yearNum, monthNum, periodStr, systemUser);
    step2ClearAllCsdlSheets(systemUser, cfg.station, periodStr);
    const res = step3ScanAndPopulateCsdl(yearNum, monthNum, periodStr, systemUser, cfg.station);
    props.setProperty(AUTO_SCAN_LAST_KEY_, JSON.stringify({
      at: stamp, station: cfg.station, period: periodStr,
      success: Boolean(res && res.success), message: (res && res.message) || ("Đã quét " + ((res && res.filesScanned) || 0) + " tệp")
    }));
  } catch (err) {
    props.setProperty(AUTO_SCAN_LAST_KEY_, JSON.stringify({
      at: stamp, station: cfg.station, period: periodStr, success: false, message: err.message
    }));
    Logger.log("Quét tự động lỗi: " + err.message);
  }
}

/**
 * CẤP QUYỀN LỊCH QUÉT TỰ ĐỘNG (chạy 1 lần trong trình biên tập Apps Script).
 * Chọn hàm này ở ô chọn hàm rồi bấm Chạy: Google sẽ xin quyền script.scriptapp,
 * cấp xong hàm tự tạo trigger theo cấu hình AUTO_SCAN_CONFIG đã lưu trên web.
 * Không qua kiểm tra Admin của web vì chạy trực tiếp bằng tài khoản chủ sở hữu.
 */
function capQuyenLichQuetTuDong() {
  const existing = ScriptApp.getProjectTriggers()
    .filter(function(t) { return t.getHandlerFunction() === "autoScanTick_"; }).length;
  const cfg = readAutoScanConfig_();
  const created = setupAutoScanTriggers_();
  const msg = "Đã cấp quyền lịch quét. Trigger cũ: " + existing +
    ". Cấu hình: bật=" + cfg.enabled + ", " + cfg.fromDate + " -> " + cfg.toDate +
    ", giờ " + cfg.times.join(", ") + ", trạm " + cfg.station +
    ". Trigger hiện tại: " + created + ".";
  Logger.log(msg);
  return msg;
}
