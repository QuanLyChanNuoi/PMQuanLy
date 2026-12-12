(function initUnifiedApiBridge() {
  if (window.google && window.google.script && window.google.script.run) return;

  // Xác định trang hiện tại thuộc phân hệ nào để chọn đúng GAS_EXEC_URL
  const currentAppKey = window.ACTIVE_PM_APP || "DIEU_TRA";
  const appCfg = (typeof PM_HUB_CONFIG !== "undefined" && PM_HUB_CONFIG.apps[currentAppKey])
    ? PM_HUB_CONFIG.apps[currentAppKey]
    : { gasExecUrl: "", bundleCacheKey: "QLCN_CACHE_DEFAULT" };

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
          const isInitialCall = (prop === "getInitialHomeBundle" || prop === "getConsolidatedPortalBundle");

          if (isInitialCall && appCfg.bundleCacheKey) {
            try {
              const cached = localStorage.getItem(appCfg.bundleCacheKey);
              if (cached && typeof successCb === "function") {
                usedCache = true;
                setTimeout(function() { successCb(JSON.parse(cached)); }, 0);
              }
            } catch (e) {}
          }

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

              // Lưu phiên đăng nhập dùng chung cho tất cả các trang trên GitHub Pages
              if ((prop === "loginUser" || prop === "loginPortalUser" || prop === "loginFacilityUser") &&
                  payload.data && payload.data.success && payload.data.user) {
                try {
                  localStorage.setItem(PM_HUB_CONFIG.sessionKey, JSON.stringify(payload.data.user));
                } catch (e) {}
              }

              if (isInitialCall && payload.data && payload.data.success && appCfg.bundleCacheKey) {
                const freshStr = JSON.stringify(payload.data);
                const oldStr = localStorage.getItem(appCfg.bundleCacheKey);
                try { localStorage.setItem(appCfg.bundleCacheKey, freshStr); } catch (e) {}
                if (usedCache && freshStr === oldStr) return;
              }

              if (typeof successCb === "function") successCb(payload.data);
            })
            .catch(function(err) {
              if (typeof failureCb === "function") failureCb(err);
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
