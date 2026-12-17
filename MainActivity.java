package app.explor;
import android.app.Activity;
import android.os.Bundle;
import android.net.Uri;
import android.graphics.Color;
import android.graphics.drawable.GradientDrawable;
import android.view.View;
import android.view.inputmethod.EditorInfo;
import android.view.inputmethod.InputMethodManager;
import android.webkit.*;
import android.widget.*;

public class MainActivity extends Activity {
    static final String HOME = "file:///android_asset/home.html";
    static final int BG = Color.rgb(12, 13, 21);
    WebView web; EditText bar;

    int dp(int v) { return Math.round(v * getResources().getDisplayMetrics().density); }

    @Override protected void onCreate(Bundle state) {
        super.onCreate(state);
        getWindow().setStatusBarColor(BG);
        getWindow().setNavigationBarColor(BG);
        LinearLayout root = new LinearLayout(this);
        root.setOrientation(LinearLayout.VERTICAL);
        root.setBackgroundColor(BG);

        bar = new EditText(this);
        bar.setSingleLine();
        bar.setSelectAllOnFocus(true);
        bar.setTextSize(14);
        bar.setTextColor(Color.WHITE);
        bar.setHintTextColor(Color.GRAY);
        bar.setHint("Buscar o escribir dirección");
        bar.setImeOptions(EditorInfo.IME_ACTION_GO);
        GradientDrawable pill = new GradientDrawable();
        pill.setColor(Color.rgb(29, 31, 48));
        pill.setCornerRadius(dp(24));
        bar.setBackground(pill);
        bar.setPadding(dp(18), 0, dp(18), 0);
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(-1, dp(44));
        lp.setMargins(dp(12), dp(8), dp(12), dp(8));

        web = new WebView(this);
        web.setBackgroundColor(BG);
        web.getSettings().setJavaScriptEnabled(true);
        web.getSettings().setDomStorageEnabled(true);
        // En tablets se activa el modo escritorio: webs de PC y vista ancha
        if (getResources().getConfiguration().smallestScreenWidthDp >= 600) {
            web.getSettings().setUserAgentString("Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36");
            web.getSettings().setUseWideViewPort(true);
            web.getSettings().setLoadWithOverviewMode(true);
        }
        web.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                String s = r.getUrl().getScheme();
                return !"http".equals(s) && !"https".equals(s);
            }
            @Override public void doUpdateVisitedHistory(WebView v, String url, boolean reload) {
                boolean home = url.startsWith("file:");
                bar.setVisibility(home ? View.GONE : View.VISIBLE);
                bar.setText(home ? "" : url);
            }
        });
        bar.setOnEditorActionListener((v, id, e) -> { go(bar.getText().toString().trim()); return true; });

        LinearLayout nav = new LinearLayout(this);
        add(nav, R.drawable.ic_back, "Atrás", () -> { if (web.canGoBack()) web.goBack(); });
        add(nav, R.drawable.ic_next, "Adelante", () -> { if (web.canGoForward()) web.goForward(); });
        add(nav, R.drawable.ic_home, "Inicio", () -> web.loadUrl(HOME));
        add(nav, R.drawable.ic_reload, "Recargar", () -> web.reload());

        root.addView(bar, lp);
        root.addView(web, new LinearLayout.LayoutParams(-1, 0, 1));
        root.addView(nav, new LinearLayout.LayoutParams(-1, dp(54)));
        setContentView(root);
        web.loadUrl(HOME);
    }
    void add(LinearLayout nav, int icon, String name, Runnable action) {
        ImageButton b = new ImageButton(this);
        b.setImageResource(icon);
        b.setContentDescription(name);
        b.setBackgroundColor(Color.TRANSPARENT);
        b.setOnClickListener(v -> action.run());
        nav.addView(b, new LinearLayout.LayoutParams(0, -1, 1));
    }
    void go(String t) {
        if (t.isEmpty()) return;
        if (t.startsWith("http://") || t.startsWith("https://")) web.loadUrl(t);
        else if (t.contains(".") && !t.contains(" ")) web.loadUrl("https://" + t);
        else web.loadUrl("https://www.google.com/search?q=" + Uri.encode(t));
        ((InputMethodManager) getSystemService(INPUT_METHOD_SERVICE)).hideSoftInputFromWindow(bar.getWindowToken(), 0);
        web.requestFocus();
    }
    @Override public void onBackPressed() {
        if (web.canGoBack()) web.goBack(); else super.onBackPressed();
    }
}
