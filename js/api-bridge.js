(function initUnifiedApiBridge() {
  if (window.google && window.google.script && window.google.script.run) return;

  // Xác định trang hiện tại thuộc phân hệ nào để chọn đúng GAS_EXEC_URL
  const currentAppKey = window.ACTIVE_PM_APP || "DIEU_TRA";
  const appCfg = (typeof PM_HUB_CONFIG !== "undefined" && PM_HUB_CONFIG.apps[currentAppKey])
    ? PM_HUB_CONFIG.apps[currentAppKey]
    : { gasExecUrl: "", bundleCacheKey: "QLCN_CACHE_DEFAULT" };

  // Đăng nhập siêu tốc trực tiếp từ bảng Tai_Khoan (không phải chờ Apps Script khởi động)
  async function fastLoginFromSystemSheet_(fnName, args) {
    if (!window.SheetsFastEngine || typeof window.SheetsFastEngine.fetchSheetGridFast !== "function") {
      return null;
    }
    const sysId = (typeof PM_HUB_CONFIG !== "undefined" && PM_HUB_CONFIG.sheets)
      ? PM_HUB_CONFIG.sheets.SYSTEM_SPREADSHEET_ID
      : "";
    if (!sysId) return null;

    const grid = await window.SheetsFastEngine.fetchSheetGridFast(sysId, "Tai_Khoan");
    const rows = grid.values || [];
    const disps = grid.displays || [];
    if (rows.length < 2) return null;

    const uClean = String(args[0] || "").trim().toLowerCase();
    const pClean = String(args[1] || "").trim();
    const isSsoBypass = (args[2] === true);

    for (let i = 1; i < rows.length; i++) {
      const rowUser = String(disps[i][0] || rows[i][0] || "").trim().toLowerCase();
      const rowPass = String(disps[i][1] || rows[i][1] || "").trim();
      const status = String(disps[i][6] || rows[i][6] || "").trim();

      if (rowUser === uClean && (isSsoBypass || rowPass === pClean)) {
        if (status && status !== "Đang hoạt động") {
          return { success: false, message: "Tài khoản đang tạm khóa." };
        }
        let customPerms = null;
        const rawJson = String(disps[i][9] || rows[i][9] || "").trim();
        if (rawJson && rawJson.indexOf("{") === 0) {
          try { customPerms = JSON.parse(rawJson); } catch (e) {}
        }
        const stCode = String(disps[i][3] || rows[i][3] || "KV1").trim().toUpperCase();
        const rawRole = String(disps[i][5] || rows[i][5] || "").trim();
        const stName = String(disps[i][4] || rows[i][4] || "").trim() ||
          (stCode === "ALL" ? "Chi cục Chăn nuôi và Thú y TP.HCM"
            : (stCode === "QLCN" ? "Phòng Quản lý chăn nuôi - Chi cục Chăn nuôi và Thú y TP.HCM"
              : "Trạm Chăn nuôi và Thú y Khu vực " + stCode.replace("KV", "")));

        const userObj = {
          username: String(disps[i][0] || rows[i][0]).trim(),
          fullName: String(disps[i][2] || rows[i][2]).trim(),
          stationCode: stCode,
          stationName: stName,
          role: rawRole || "Chuyên viên trạm Khu vực",
          customPerms: customPerms
        };
        return { success: true, user: userObj };
      }
    }
    return { success: false, message: "Sai tên đăng nhập hoặc mật khẩu!" };
  }

  // Định tuyến lệnh đọc trực tiếp sang SheetsFastEngine trên GitHub
  async function tryFastClientExecution_(prop, args) {
    if (!window.SheetsFastEngine) return { handled: false };

    // 1. Tổng hợp toàn bộ dữ liệu Web App 2 & Trang chủ index.html (~0.6s)
    if (
      prop === "getConsolidatedPortalBundle" &&
      typeof window.SheetsFastEngine.buildPortalBundleOnClient === "function"
    ) {
      const data = await window.SheetsFastEngine.buildPortalBundleOnClient(args[0], args[1]);
      return { handled: true, data: data };
    }

    // 2. Đăng nhập cán bộ dùng chung (loginUser / loginPortalUser) (~0.3s)
    if (prop === "loginUser" || prop === "loginPortalUser") {
      const authRes = await fastLoginFromSystemSheet_(prop, args);
      if (authRes) return { handled: true, data: authRes };
    }

    // 3. Đọc dữ liệu Web App 1 (dieutra.html) nếu đã cấu hình DIEU_TRA_CSDL_ID
    if (
      prop === "getInitialHomeBundle" &&
      typeof window.SheetsFastEngine.buildDieuTraBundleOnClient === "function" &&
      PM_HUB_CONFIG && PM_HUB_CONFIG.sheets && PM_HUB_CONFIG.sheets.DIEU_TRA_CSDL_ID
    ) {
      const dtData = await window.SheetsFastEngine.buildDieuTraBundleOnClient(args[0], args[1]);
      return { handled: true, data: dtData };
    }

    return { handled: false };
  }

  function persistSessionAndCache_(prop, data, appCfgRef, isInitialCall, usedCache) {
    // Lưu phiên đăng nhập dùng chung cho tất cả các trang trên GitHub Pages
    if (
      (prop === "loginUser" || prop === "loginPortalUser" || prop === "loginFacilityUser") &&
      data && data.success && data.user
    ) {
      try {
        localStorage.setItem(PM_HUB_CONFIG.sessionKey, JSON.stringify(data.user));
      } catch (e) {}
    }

    // Tự động xóa cache khi thực hiện thao tác Ghi / Duyệt / Quét CSDL
    if (/^(save|step|sync|update|approve|delete|submit)/i.test(prop)) {
      if (window.SheetsFastEngine && typeof window.SheetsFastEngine.clearAllFastCache === "function") {
        window.SheetsFastEngine.clearAllFastCache();
      }
      try {
        localStorage.removeItem("QLCN_HOME_BUNDLE_V1");
        localStorage.removeItem("QLCN_TONGDAN_BUNDLE_V1");
      } catch (e) {}
    }

    if (isInitialCall && data && data.success && appCfgRef.bundleCacheKey) {
      const freshStr = JSON.stringify(data);
      const oldStr = localStorage.getItem(appCfgRef.bundleCacheKey);
      try { localStorage.setItem(appCfgRef.bundleCacheKey, freshStr); } catch (e) {}
      if (usedCache && freshStr === oldStr) return true;
    }
    return false;
  }

  function invokeGasFallback_(prop, args, successCb, failureCb, isInitialCall, usedCache) {
    fetch(appCfg.gasExecUrl, {
      method: "POST",
      redirect: "follow",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({ fn: prop, args: args })
    })
      .then(function(res) {
        if (!res.ok) throw new Error("HTTP " + res.status);
        return res.json();
      })
      .then(function(payload) {
        if (payload && payload.__apiError) {
          if (typeof failureCb === "function") failureCb(new Error(payload.message));
          return;
        }
        const skipRender = persistSessionAndCache_(prop, payload.data, appCfg, isInitialCall, usedCache);
        if (skipRender) return;
        if (typeof successCb === "function") successCb(payload.data);
      })
      .catch(function(err) {
        if (typeof failureCb === "function") failureCb(err);
      });
  }

  function createRunner(successCb, failureCb) {
    return new Proxy({}, {
      get: function(_, prop) {
        if (prop === "withSuccessHandler") {
          return function(fn) { return createRunner(fn, failureCb); };
        }
        if (prop === "withFailureHandler") {
          return function(fn) { return createRunner(successCb, fn); };
        }
        return function(...args) {
          let usedCache = false;
          const propStr = String(prop);
          const isInitialCall = (propStr === "getInitialHomeBundle" || propStr === "getConsolidatedPortalBundle");

          // Hiển thị tức thì từ localStorage nếu chưa chọn kỳ lịch sử khác
          const hasCustomPeriod = (propStr === "getConsolidatedPortalBundle" && args[1] && String(args[1]).trim() !== "");
          if (isInitialCall && !hasCustomPeriod && appCfg.bundleCacheKey) {
            try {
              const cached = localStorage.getItem(appCfg.bundleCacheKey);
              if (cached && typeof successCb === "function") {
                usedCache = true;
                setTimeout(function() { successCb(JSON.parse(cached)); }, 0);
              }
            } catch (e) {}
          }

          // Ưu tiên chạy trực tiếp trên trình duyệt (GitHub Pages), nếu chưa cấu hình thì tự lùi về Apps Script
          tryFastClientExecution_(propStr, args)
            .then(function(fastRes) {
              if (fastRes && fastRes.handled) {
                const skipRender = persistSessionAndCache_(propStr, fastRes.data, appCfg, isInitialCall && !hasCustomPeriod, usedCache);
                if (!skipRender && typeof successCb === "function") {
                  successCb(fastRes.data);
                }
              } else {
                invokeGasFallback_(propStr, args, successCb, failureCb, isInitialCall, usedCache);
              }
            })
            .catch(function(fastErr) {
              console.warn("[FastEngine Fallback -> GAS]", propStr, fastErr.message);
              invokeGasFallback_(propStr, args, successCb, failureCb, isInitialCall, usedCache);
            });
        };
      }
    });
  }

  window.google = window.google || {};
  window.google.script = {
    get run() {
      return createRunner(null, null);
    }
  };
})();
