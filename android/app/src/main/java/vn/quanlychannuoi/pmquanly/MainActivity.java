package vn.quanlychannuoi.pmquanly;
import android.app.Activity;
import android.graphics.Color;
import android.os.Bundle;
import android.view.Gravity;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.LinearLayout;
import android.widget.ProgressBar;
import android.widget.TextView;
public class MainActivity extends Activity {
    private WebView webView;
    private LinearLayout splash;
    private static final String HOME_URL = "https://quanlychannuoi.github.io/PMQuanLy/";
    @Override protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        FrameLayout root = new FrameLayout(this);
        webView = new WebView(this);
        WebSettings s = webView.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        webView.setWebViewClient(new WebViewClient() {
            @Override public void onPageFinished(WebView view, String url) {
                if (splash != null) splash.setVisibility(android.view.View.GONE);
            }
            @Override public void onReceivedError(WebView view, WebResourceRequest request, WebResourceError error) {
                if (request.isForMainFrame()) {
                    if (splash != null) splash.setVisibility(android.view.View.GONE);
                    view.loadDataWithBaseURL(null,
                        "<html><body style='font-family:sans-serif;text-align:center;padding:48px 24px;color:#0b5fa5'>"
                        + "<h2>Quản lý Chăn nuôi</h2>"
                        + "<p style='color:#333;font-size:16px'>Không có kết nối mạng. Vui lòng kiểm tra Wi-Fi hoặc dữ liệu di động rồi mở lại ứng dụng.</p>"
                        + "<p><a href='" + HOME_URL + "' style='font-size:17px'>Thử lại</a></p>"
                        + "</body></html>", "text/html", "UTF-8", null);
                }
            }
        });
        root.addView(webView, new FrameLayout.LayoutParams(-1, -1));
        splash = new LinearLayout(this);
        splash.setOrientation(LinearLayout.VERTICAL);
        splash.setGravity(Gravity.CENTER);
        splash.setBackgroundColor(Color.WHITE);
        TextView title = new TextView(this);
        title.setText("Quản lý Chăn nuôi");
        title.setTextSize(24);
        title.setTextColor(Color.parseColor("#0b5fa5"));
        title.setGravity(Gravity.CENTER);
        TextView sub = new TextView(this);
        sub.setText("Chi cục Chăn nuôi và Thú y TP.HCM\nĐang tải dữ liệu...");
        sub.setTextColor(Color.DKGRAY);
        sub.setGravity(Gravity.CENTER);
        sub.setPadding(0, 16, 0, 24);
        splash.addView(title);
        splash.addView(sub);
        splash.addView(new ProgressBar(this));
        root.addView(splash, new FrameLayout.LayoutParams(-1, -1));
        setContentView(root);
        webView.loadUrl(HOME_URL);
    }
    @Override public void onBackPressed() {
        if (webView != null && webView.canGoBack()) webView.goBack(); else super.onBackPressed();
    }
}
