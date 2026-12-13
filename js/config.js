const PM_HUB_CONFIG = {
  homeUrl: "https://quanlychannuoi.github.io/PMQuanLy/",
  sessionKey: "QLCN_GLOBAL_SESSION_V1",
  sheets: {
    SYSTEM_SPREADSHEET_ID: "1GVFz2Gf3UWxxh_LHpV5WmxS0AjjLondLGVfn_6dr6iI",
    CSDL_TONG_DAN_ID: "1p-QuLpqwClvJOh3042IVv8m3zg4CqTBfqCwoTNoP5bI",
    THONG_KE_3CS_ID: "1KufRXfUYgdWOKVGRmOLDQwKFhCb6RM_jF1g4ELSkFlo",
    QUY_MO_ID: "1mjHcQDy8zbdOB7oqfeuwLpBtby5ysBgjjjJmR4nFa_A",
    CNC_3CS_ID: "1mBsHugY0I4E1Nt7PC-J_tiv0ORB1-WxdnObjQmFynCw",
    VIETGAHP_ID: "1iyx3Cvm05rC1-cg-458NPWpMTB7ICoC4xqDN8djYLw8",
    GIA_THANH_ID: "1qi3QctNBtD7_pQ-MPA-RR-RFio2v2wv0joEMMXW8CWU",
    // Điền ID file Google Sheets của Web App 1 (Điều tra hàng quý) vào đây để tăng tốc cả dieutra.html:
    DIEU_TRA_CSDL_ID: ""
  },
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
