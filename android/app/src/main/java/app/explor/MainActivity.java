package app.explor;
import android.app.Activity;
import android.os.Bundle;
import android.net.Uri;
import android.view.inputmethod.EditorInfo;
import android.webkit.*;
import android.widget.*;

public class MainActivity extends Activity {
    static final String HOME = "file:///android_asset/home.html";
    WebView web; EditText bar;

    @Override protected void onCreate(Bundle state) {
        super.onCreate(state);
        LinearLayout root = new LinearLayout(this), top = new LinearLayout(this);
        root.setOrientation(LinearLayout.VERTICAL);
        Button home = new Button(this); home.setText("⌂");
        Button reload = new Button(this); reload.setText("⟳");
        bar = new EditText(this); bar.setSingleLine(); bar.setHint("Buscar o escribir dirección");
        bar.setImeOptions(EditorInfo.IME_ACTION_GO);
        top.addView(home, 130, -2);
        top.addView(bar, new LinearLayout.LayoutParams(0, -2, 1));
        top.addView(reload, 130, -2);
        web = new WebView(this);
        web.getSettings().setJavaScriptEnabled(true);
        web.getSettings().setDomStorageEnabled(true);
        web.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                String s = r.getUrl().getScheme();
                return !"http".equals(s) && !"https".equals(s);
            }
            @Override public void onPageFinished(WebView v, String url) {
                bar.setText(url.startsWith("file:") ? "" : url);
            }
        });
        bar.setOnEditorActionListener((v, id, e) -> { go(bar.getText().toString().trim()); return true; });
        home.setOnClickListener(v -> web.loadUrl(HOME));
        reload.setOnClickListener(v -> web.reload());
        root.addView(top);
        root.addView(web, new LinearLayout.LayoutParams(-1, 0, 1));
        setContentView(root);
        web.loadUrl(HOME);
    }
    void go(String t) {
        if (t.isEmpty()) return;
        if (t.startsWith("http://") || t.startsWith("https://")) web.loadUrl(t);
        else if (t.contains(".") && !t.contains(" ")) web.loadUrl("https://" + t);
        else web.loadUrl("https://www.google.com/search?q=" + Uri.encode(t));
        web.requestFocus();
    }
    @Override public void onBackPressed() {
        if (web.canGoBack()) web.goBack(); else super.onBackPressed();
    }
}
