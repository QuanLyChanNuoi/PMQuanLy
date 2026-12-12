// CẦU NỐI THAY THẾ google.script.run KHI CHẠY TRÊN GITHUB PAGES + CACHE SIÊU TỐC
const GAS_WEB_APP_URL = "https://script.google.com/macros/s/AKfycbyjXvllZ_8hW2NjE27xtnTvs-HtjOAWVlw3dwtbuigFp_AWC67milLvXffbIEKkz1ml/exec";
const BUNDLE_CACHE_KEY = "QLCN_HOME_BUNDLE_V1";

(function initGitHubApiBridge() {
  if (window.google && window.google.script && window.google.script.run) return;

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
          // Tận dụng cache trình duyệt cho gói khởi tạo lần đầu để mở trang dưới 0.3 giây
          if (prop === "getInitialHomeBundle" && args[0] === "2026" && args[1] === "ALL") {
            try {
              const cached = localStorage.getItem(BUNDLE_CACHE_KEY);
              if (cached && typeof successCb === "function") {
                setTimeout(() => successCb(JSON.parse(cached)), 10);
              }
            } catch (e) {}
          }

          fetch(GAS_WEB_APP_URL, {
            method: "POST",
            headers: { "Content-Type": "text/plain;charset=utf-8" },
            body: JSON.stringify({ fn: prop, args: args })
          })
            .then(res => res.json())
            .then(payload => {
              if (payload && payload.__apiError) {
                if (typeof failureCb === "function") failureCb(new Error(payload.message));
              } else {
                if (prop === "getInitialHomeBundle" && payload.data && payload.data.success) {
                  try { localStorage.setItem(BUNDLE_CACHE_KEY, JSON.stringify(payload.data)); } catch (e) {}
                }
                if (typeof successCb === "function") successCb(payload.data);
              }
            })
            .catch(err => {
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
