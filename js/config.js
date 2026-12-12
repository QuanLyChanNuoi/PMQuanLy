const PM_HUB_CONFIG = {
  homeUrl: "https://quanlychannuoi.github.io/PMQuanLy/",
  sessionKey: "QLCN_GLOBAL_SESSION_V1",
  apps: {
    DIEU_TRA: {
      id: "dieu-tra",
      title: "Điều tra chăn nuôi hàng quý",
      pageUrl: "./dieutra.html",
      gasExecUrl: "https://script.google.com/macros/s/AKfycbyjXvllZ_8hW2NjE27xtnTvs-HtjOAWVlw3dwtbuigFp_AWC67milLvXffbIEKkz1ml/exec",
      bundleCacheKey: "QLCN_HOME_BUNDLE_V1"
    },
    TONG_DAN: {
      id: "tong-dan",
      title: "Quản lý tổng đàn & Báo cáo tháng",
      pageUrl: "./tongdan.html",
      gasExecUrl: "https://script.google.com/macros/s/AKfycbwaPQK3h_kN05ROj4wNCJyBjJLjNjHKfh9ZWOa_Uh1Ec_QA2ySzJVRG5zM3xYRn1kyt/exec",
      bundleCacheKey: "QLCN_TONGDAN_BUNDLE_V1"
    },
    TINH_DVVN: {
      id: "tinh-dvvn",
      title: "Tính Đơn vị vật nuôi (ĐVN)",
      pageUrl: "https://quanlychannuoi.github.io/TinhDVVN/",
      gasExecUrl: ""
    }
  }
};
