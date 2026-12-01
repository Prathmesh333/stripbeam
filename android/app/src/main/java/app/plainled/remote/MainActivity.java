package app.plainled.remote;

import android.app.Activity;
import android.content.Context;
import android.hardware.ConsumerIrManager;
import android.os.Bundle;
import android.os.Build;
import android.graphics.Insets;
import android.view.WindowInsets;
import android.widget.FrameLayout;
import android.os.SystemClock;
import android.util.Log;
import android.webkit.JavascriptInterface;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import org.json.JSONObject;
import np.com.saikripa.beamblaster.ir_utils.NecIrBuilder;
import java.io.ByteArrayInputStream;
import java.util.Collections;

public class MainActivity extends Activity {
    private WebView web;
    private static final String ORIGIN = "https://appassets.androidplatform.net";
    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        web = new WebView(this);
        web.setBackgroundColor(0xff111419);
        web.getSettings().setJavaScriptEnabled(true);
        web.getSettings().setDomStorageEnabled(true);
        web.getSettings().setAllowFileAccess(false);
        web.getSettings().setAllowContentAccess(false);
        web.getSettings().setBlockNetworkLoads(true);
        WebView.setWebContentsDebuggingEnabled(BuildConfig.DEBUG);
        web.addJavascriptInterface(new IrBridge(), "PlainIR");
        web.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                return !isLocal(request);
            }
            @Override public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                try {
                    if (!isLocal(request)) return denied();
                    String file = request.getUrl().getPath().substring(1);
                    if (file.isEmpty()) file = "index.html";
                    if (!file.matches("index\\.html|app\\.js|ir\\.js|style\\.css|logo\\.svg")) return denied();
                    String mime = file.endsWith(".js") ? "text/javascript"
                            : file.endsWith(".css") ? "text/css"
                            : file.endsWith(".svg") ? "image/svg+xml" : "text/html";
                    return new WebResourceResponse(mime, "UTF-8", 200, "OK", Collections.singletonMap("Content-Security-Policy", "default-src 'self'; style-src 'self' 'unsafe-inline'; connect-src 'none'; object-src 'none'"), getAssets().open(file));
                } catch (Exception error) { return denied(); }
            }
        });
        FrameLayout content = new FrameLayout(this);
        content.setBackgroundColor(0xff111419);
        content.addView(web, new FrameLayout.LayoutParams(
                FrameLayout.LayoutParams.MATCH_PARENT, FrameLayout.LayoutParams.MATCH_PARENT));
        content.setOnApplyWindowInsetsListener((view, insets) -> {
            if (Build.VERSION.SDK_INT >= 30) {
                Insets safeArea = insets.getInsets(
                        WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout());
                view.setPadding(safeArea.left, safeArea.top, safeArea.right, safeArea.bottom);
                return WindowInsets.CONSUMED;
            }
            view.setPadding(insets.getSystemWindowInsetLeft(), insets.getSystemWindowInsetTop(),
                    insets.getSystemWindowInsetRight(), insets.getSystemWindowInsetBottom());
            return insets.consumeSystemWindowInsets();
        });
        if (Build.VERSION.SDK_INT >= 30) {
            getWindow().setDecorFitsSystemWindows(false);
            getWindow().getInsetsController().setSystemBarsAppearance(0,
                    android.view.WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS
                            | android.view.WindowInsetsController.APPEARANCE_LIGHT_NAVIGATION_BARS);
        }
        setContentView(content);
        content.requestApplyInsets();
        web.loadUrl(ORIGIN + "/index.html");
    }
    private static boolean isLocal(WebResourceRequest request) {
        return "https".equals(request.getUrl().getScheme()) && "appassets.androidplatform.net".equals(request.getUrl().getHost()) && request.getUrl().getPort() == -1;
    }
    private static WebResourceResponse denied() {
        return new WebResourceResponse("text/plain", "UTF-8", 403, "Blocked", Collections.emptyMap(), new ByteArrayInputStream(new byte[0]));
    }
    @Override protected void onPause() {
        web.evaluateJavascript("window.dispatchEvent(new Event('plainledpause'))", null);
        super.onPause();
    }

    @Override protected void onDestroy() { web.removeJavascriptInterface("PlainIR"); web.destroy(); super.onDestroy(); }

    public class IrBridge {
        private final ConsumerIrManager manager = (ConsumerIrManager)getSystemService(Context.CONSUMER_IR_SERVICE);
        private static final long IR_IDLE_GAP_MS = 120;
        private long nextSendAt;
        @JavascriptInterface public String capabilities() {
            JSONObject result = new JSONObject();
            try {
                result.put("available", manager != null && manager.hasIrEmitter());
                result.put("model", android.os.Build.MODEL);
            } catch (Exception ignored) { }
            return result.toString();
        }
        @JavascriptInterface public synchronized String transmitHex(String hex) {
            JSONObject result = new JSONObject();
            try {
                if (manager == null || !manager.hasIrEmitter()) throw new IllegalStateException("No IR emitter available");
                if (hex == null || !hex.matches("[0-9a-fA-F]{8}")) throw new IllegalArgumentException("Expected an 8-digit NEC word");
                ConsumerIrManager.CarrierFrequencyRange[] ranges = manager.getCarrierFrequencies();
                if (ranges != null && ranges.length > 0) {
                    boolean supported = false;
                    for (ConsumerIrManager.CarrierFrequencyRange range : ranges) if (range.getMinFrequency() <= 38000 && range.getMaxFrequency() >= 38000) supported = true;
                    if (!supported) throw new IllegalStateException("This emitter does not support 38 kHz");
                }
                long code = Long.parseLong(hex, 16);
                int[] pattern = NecIrBuilder.buildNecPattern((int)(code >>> 16), (int)(code & 0xffff));
                // This bridge runs off the Android UI thread. Wait for the receiver
                // between frames instead of dropping a tap after a loop command.
                long wait = nextSendAt - SystemClock.elapsedRealtime();
                if (wait > 0) SystemClock.sleep(wait);
                try {
                    manager.transmit(38000, pattern);
                } finally {
                    nextSendAt = SystemClock.elapsedRealtime() + IR_IDLE_GAP_MS;
                }
                Log.i("PlainLED", "IR transmitted: " + hex + " at 38000 Hz (no receiver acknowledgement)");
                result.put("ok", true);
            } catch (Exception error) {
                try { result.put("ok", false); result.put("error", error.getMessage()); } catch (Exception ignored) { }
            }
            return result.toString();
        }
    }
}
