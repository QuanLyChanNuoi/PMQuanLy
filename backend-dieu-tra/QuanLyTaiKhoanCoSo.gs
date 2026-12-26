/**
 * QUẢN LÝ TÀI KHOẢN CƠ SỞ CHĂN NUÔI — BỔ SUNG CHO BACKEND ĐIỀU TRA
 * Chi cục Chăn nuôi và Thú y TP.HCM — Phòng Quản lý chăn nuôi
 *
 * Cách dùng:
 * 1. Trong dự án Apps Script điều tra, tạo tệp mới tên QuanLyTaiKhoanCoSo.gs,
 *    dán toàn bộ nội dung tệp này vào, lưu lại.
 * 2. Trong hàm doPost, thêm 2 dòng vào bảng hàm API (FN_MAP):
 *      getFacilityAccountsForStaff: getFacilityAccountsForStaff,
 *      resetFacilityPassword: resetFacilityPassword,
 * 3. Triển khai phiên bản Web App mới (giữ nguyên URL và quyền truy cập).
 *
 * Cấu trúc sheet Tai_Khoan_Co_So hiện có:
 * A Tài khoản (Gmail/SĐT) | B Mật khẩu | C Họ tên chủ hộ | D Tên đơn vị/cơ sở
 * E Số điện thoại | F Email (Gmail) | G Xã/Phường | H Ấp/Đường | I Địa chỉ đầy đủ
 * J Mã Trạm KV phụ trách | K Mã số hộ | L Mã định danh CSCN | M Loại hình
 * N Ngày đăng ký | O Chữ ký Chủ cơ sở
 * Tệp này tự thêm khi cần: P Cách đăng nhập | Q Bắt buộc đổi mật khẩu
 * R Thời gian đặt lại mật khẩu | S Người đặt lại mật khẩu.
 */

// ---------- Hàm dùng chung ----------

function facilityAdminSheet_() {
  ensureSystemStructure();
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var ws = ss.getSheetByName(CONFIG.SHEET_FACILITIES);
  if (!ws) throw new Error("Không tìm thấy sheet " + CONFIG.SHEET_FACILITIES);
  // Bổ sung cột P..S nếu chưa có, không đụng cột A..O hiện có.
  var extra = ["Cách đăng nhập", "Bắt buộc đổi mật khẩu",
               "Thời gian đặt lại mật khẩu", "Người đặt lại mật khẩu"];
  var lastCol = Math.max(ws.getLastColumn(), 15);
  var headers = ws.getRange(1, 1, 1, lastCol).getValues()[0]
    .map(function (h) { return String(h || "").trim(); });
  extra.forEach(function (name, i) {
    if (headers.indexOf(name) === -1) {
      ws.getRange(1, 16 + i).setValue(name)
        .setFontWeight("bold").setBackground("#2E75B6").setFontColor("#FFFFFF");
    }
  });
  return ws;
}

/**
 * Xác minh người thao tác trong sheet Tai_Khoan (không tin dữ liệu trình duyệt gửi).
 * Trả về { username, fullName, stationCode, role, scope } — scope rỗng nghĩa là
 * admin/Phòng xem tất cả; scope KV1..KV9 nghĩa là chỉ cơ sở thuộc trạm đó.
 */
function verifyStaffActor_(actorUsername) {
  var uClean = String(actorUsername || "").trim().toLowerCase();
  if (!uClean) return null;
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var ws = ss.getSheetByName(CONFIG.SHEET_USERS);
  if (!ws || ws.getLastRow() < 2) return null;
  var data = ws.getDataRange().getValues();
  for (var i = 1; i < data.length; i++) {
    if (String(data[i][0] || "").trim().toLowerCase() !== uClean) continue;
    var status = String(data[i][6] || "").trim();
    if (status && status !== "Đang hoạt động") return null;
    var station = String(data[i][3] || "").trim().toUpperCase();
    var role = String(data[i][5] || "").trim();
    var isAll = station === "ALL" || station === "QLCN" ||
      role.toLowerCase().indexOf("quản trị") !== -1 ||
      role.toLowerCase().indexOf("phòng quản lý") !== -1;
    return {
      username: String(data[i][0]).trim(),
      fullName: String(data[i][2] || "").trim(),
      stationCode: station,
      role: role,
      scope: isAll ? "" : station
    };
  }
  return null;
}

function facilityLoginMethodOf_(row) {
  var declared = String(row[15] || "").trim().toUpperCase(); // cột P
  if (declared === "GMAIL" || declared === "ISSUED") return declared;
  var email = String(row[5] || "").trim();
  var password = String(row[1] || "").trim();
  return email && !password ? "GMAIL" : "ISSUED";
}

// ---------- 1. Danh sách cơ sở theo phạm vi trạm ----------

/**
 * payload: { user: { username, ... }, stationCode }
 * Trả về { success, accounts: [...] } — không trả mật khẩu, không trả chữ ký.
 */
function getFacilityAccountsForStaff(payload) {
  try {
    payload = payload || {};
    var actor = verifyStaffActor_(
      (payload.user && payload.user.username) || payload.actorUsername);
    if (!actor) {
      return { success: false, message: "Tài khoản chuyên viên không hợp lệ hoặc đang bị khóa." };
    }
    var ws = facilityAdminSheet_();
    if (ws.getLastRow() < 2) return { success: true, accounts: [] };
    var data = ws.getRange(2, 1, ws.getLastRow() - 1, 19).getValues();
    var accounts = [];
    data.forEach(function (row, idx) {
      var username = String(row[0] || "").trim();
      if (!username) return;
      var station = String(row[9] || "").trim().toUpperCase();
      if (actor.scope && station !== actor.scope) return;
      accounts.push({
        facilityId: username,
        username: username,
        fullName: String(row[2] || "").trim(),
        facilityName: String(row[3] || row[2] || "").trim(),
        phone: String(row[4] || "").trim(),
        email: String(row[5] || "").trim(),
        xaPhuong: String(row[6] || "").trim(),
        stationCode: station,
        maSoHo: String(row[10] || "").trim(),
        maCSCN: String(row[11] || "").trim(),
        loaiHinh: String(row[12] || "").trim(),
        loginMethod: facilityLoginMethodOf_(row),
        hasPassword: String(row[1] || "").trim() !== "",
        mustChangePassword: String(row[16] || "").trim() === "1",
        rowNumber: idx + 2
      });
    });
    accounts.sort(function (a, b) {
      return (a.stationCode + a.facilityName).localeCompare(b.stationCode + b.facilityName, "vi");
    });
    return { success: true, accounts: accounts, scope: actor.scope || "ALL" };
  } catch (e) {
    return { success: false, message: "Lỗi tải danh sách cơ sở: " + e.toString() };
  }
}

// ---------- 2. Đặt lại mật khẩu tài khoản do Chi cục cấp ----------

/**
 * payload: { actor, actorUsername, facilityId, username, phone, stationCode }
 * Sinh mật khẩu tạm, ghi đè cột B (mật khẩu cũ hết hiệu lực ngay),
 * đánh dấu bắt buộc đổi mật khẩu ở cột Q, ghi nhật ký cột R/S.
 * Trả về mật khẩu tạm một lần cho chuyên viên gửi cơ sở.
 */
function resetFacilityPassword(payload) {
  var lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    payload = payload || {};
    var actor = verifyStaffActor_(
      payload.actorUsername || (payload.actor && payload.actor.username));
    if (!actor) {
      return { success: false, message: "Tài khoản chuyên viên không hợp lệ hoặc đang bị khóa." };
    }
    var targetId = String(payload.facilityId || payload.username || "").trim().toLowerCase();
    var targetPhone = String(payload.phone || "").trim();
    if (!targetId && !targetPhone) {
      return { success: false, message: "Thiếu thông tin cơ sở cần đặt lại mật khẩu." };
    }
    var ws = facilityAdminSheet_();
    if (ws.getLastRow() < 2) return { success: false, message: "Chưa có tài khoản cơ sở nào." };
    var data = ws.getRange(2, 1, ws.getLastRow() - 1, 19).getValues();
    for (var i = 0; i < data.length; i++) {
      var row = data[i];
      var username = String(row[0] || "").trim();
      var phone = String(row[4] || "").trim();
      var email = String(row[5] || "").trim().toLowerCase();
      var matched = (targetId && (username.toLowerCase() === targetId || email === targetId)) ||
        (targetPhone && phone === targetPhone);
      if (!matched) continue;

      var station = String(row[9] || "").trim().toUpperCase();
      if (actor.scope && station !== actor.scope) {
        return { success: false, message: "Cơ sở này không thuộc trạm phụ trách của bạn." };
      }
      if (facilityLoginMethodOf_(row) === "GMAIL") {
        return { success: false, message: "Cơ sở đăng nhập bằng Gmail, không đặt lại mật khẩu tại đây. Quên mật khẩu Gmail vui lòng khôi phục qua Google." };
      }

      var tempPassword = generateTempPassword_();
      var rowNumber = i + 2;
      var nowStr = Utilities.formatDate(new Date(), "GMT+7", "dd/MM/yyyy HH:mm");
      ws.getRange(rowNumber, 2).setNumberFormat("@").setValue(tempPassword); // B: mật khẩu tạm, cũ hết hiệu lực
      ws.getRange(rowNumber, 16).setValue("ISSUED");                          // P: cách đăng nhập
      ws.getRange(rowNumber, 17).setValue("1");                               // Q: bắt buộc đổi
      ws.getRange(rowNumber, 18).setValue(nowStr);                            // R: thời gian đặt lại
      ws.getRange(rowNumber, 19).setValue(actor.username);                    // S: người đặt lại
      SpreadsheetApp.flush();

      return {
        success: true,
        message: "Đã đặt lại mật khẩu cho cơ sở " + String(row[3] || row[2] || username).trim() + ".",
        tempPassword: tempPassword,
        mustChangePassword: true,
        facilityName: String(row[3] || row[2] || "").trim(),
        username: username,
        stationCode: station
      };
    }
    return { success: false, message: "Không tìm thấy tài khoản cơ sở cần đặt lại mật khẩu." };
  } catch (e) {
    return { success: false, message: "Lỗi đặt lại mật khẩu: " + e.toString() };
  } finally {
    lock.releaseLock();
  }
}

function generateTempPassword_() {
  // 8 ký tự dễ đọc, tránh ký tự dễ nhầm 0/O, 1/l/I.
  var chars = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
  var out = "";
  for (var i = 0; i < 8; i++) {
    out += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return out;
}
