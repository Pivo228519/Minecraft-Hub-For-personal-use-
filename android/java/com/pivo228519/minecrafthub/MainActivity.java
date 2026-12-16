package com.pivo228519.minecrafthub;

import android.Manifest;
import android.app.Activity;
import android.app.DownloadManager;
import android.content.ContentValues;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.net.ConnectivityManager;
import android.net.Network;
import android.net.NetworkCapabilities;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.os.Handler;
import android.os.Looper;
import android.provider.MediaStore;
import android.util.Base64;
import android.util.Log;
import android.view.MotionEvent;
import android.view.View;
import android.webkit.CookieManager;
import android.webkit.DownloadListener;
import android.webkit.JavascriptInterface;
import android.webkit.ServiceWorkerClient;
import android.webkit.ServiceWorkerController;
import android.webkit.URLUtil;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.TextView;
import android.widget.Toast;

import org.json.JSONObject;

import java.io.ByteArrayInputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.URLDecoder;
import java.util.HashMap;
import java.util.Map;

public class MainActivity extends Activity {

    private static final String TAG = "MinecraftHub";
    private static final String LIVE_HOST = "pivo228519.github.io";
    private static final String LIVE_URL = "https://pivo228519.github.io/Minecraft-Hub-For-personal-use-/";
    // Fake https origin served from APK assets, so the hub keeps a secure origin offline.
    private static final String ASSET_HOST = "appassets.androidplatform.net";
    private static final String LOCAL_URL = "https://" + ASSET_HOST + "/index.html";
    private static final String UA_SUFFIX = " MinecraftHubApp/1.1";
    private static final int REQ_FILE = 1001;
    private static final int REQ_STORAGE = 1002;
    private static final long LOAD_TIMEOUT_MS = 18000L;

    private static final Map<String, String> MIME = new HashMap<String, String>();
    static {
        MIME.put("html", "text/html");
        MIME.put("htm", "text/html");
        MIME.put("js", "application/javascript");
        MIME.put("mjs", "application/javascript");
        MIME.put("css", "text/css");
        MIME.put("json", "application/json");
        MIME.put("png", "image/png");
        MIME.put("gif", "image/gif");
        MIME.put("jpg", "image/jpeg");
        MIME.put("jpeg", "image/jpeg");
        MIME.put("webp", "image/webp");
        MIME.put("svg", "image/svg+xml");
        MIME.put("ico", "image/x-icon");
        MIME.put("wasm", "application/wasm");
        MIME.put("mp3", "audio/mpeg");
        MIME.put("ogg", "audio/ogg");
        MIME.put("txt", "text/plain");
        MIME.put("xml", "application/xml");
        MIME.put("webmanifest", "application/manifest+json");
        MIME.put("woff2", "font/woff2");
        MIME.put("woff", "font/woff");
    }

    private WebView webView;
    private View pullWrap;
    private View loadingOverlay;
    private View errorOverlay;
    private TextView loadingTextView;
    private TextView errorDetailView;
    private Handler mainHandler;
    private ValueCallback<Uri[]> filePathCallback;

    private String pendingSection;
    private boolean pageReady = false;
    private boolean fallbackMode = false;
    private boolean loadFailed = false;
    private boolean refreshing = false;
    private boolean canPull = false;
    private boolean pulling = false;
    private float pullStartY = 0f;
    private float pullDist = 0f;

    private String pendingSaveName;
    private String pendingSaveMime;
    private byte[] pendingSaveData;

    private String baseUserAgent = "";

    // JavaScript helpers injected into every loaded hub page. They do not change site files.
    private static final String SHIM_JS =
        "(function(){\n" +
        "  if (window.__mcHubShim) return;\n" +
        "  window.__mcHubShim = true;\n" +
        "  var B = window.MCHubAndroid;\n" +
        "  function cleanName(n){\n" +
        "    n = String(n == null ? '' : n).replace(/[\\\\\\/:*?\"<>|\\x00-\\x1f]/g, '_').trim();\n" +
        "    if (!n || n === '.' || n === '..') n = 'file';\n" +
        "    return n.slice(0, 120);\n" +
        "  }\n" +
        "  function nameFromUrl(u){\n" +
        "    try { var p = new URL(u, location.href).pathname; var b = decodeURIComponent((p.split('/').pop()) || ''); return cleanName(b || 'file'); }\n" +
        "    catch (e) { return 'file'; }\n" +
        "  }\n" +
        "  function toBase64(blob){\n" +
        "    return new Promise(function(resolve, reject){\n" +
        "      var r = new FileReader();\n" +
        "      r.onload = function(){ var s = String(r.result || ''); var i = s.indexOf(','); resolve(i >= 0 ? s.slice(i + 1) : ''); };\n" +
        "      r.onerror = function(){ reject(new Error('read')); };\n" +
        "      r.readAsDataURL(blob);\n" +
        "    });\n" +
        "  }\n" +
        "  window.__mcHubSaveUrl = function(href, name){\n" +
        "    try {\n" +
        "      if (!href) return false;\n" +
        "      var nm = cleanName(name || nameFromUrl(href));\n" +
        "      if (/^data:/i.test(href)) {\n" +
        "        var comma = href.indexOf(','); if (comma < 0) return false;\n" +
        "        var meta = href.slice(5, comma); var body = href.slice(comma + 1);\n" +
        "        if (!/;base64/i.test(meta)) return false;\n" +
        "        var mime = (meta.split(';')[0] || 'application/octet-stream');\n" +
        "        B.saveBase64(nm, mime, body);\n" +
        "        return true;\n" +
        "      }\n" +
        "      if (/^blob:/i.test(href)) {\n" +
        "        fetch(href).then(function(r){ return r.blob(); }).then(function(blob){\n" +
        "          var mime = blob.type || 'application/octet-stream';\n" +
        "          return toBase64(blob).then(function(b64){ B.saveBase64(nm, mime, b64); });\n" +
        "        }).catch(function(){ try { B.toastMsg('Не удалось сохранить файл'); } catch (e) {} });\n" +
        "        return true;\n" +
        "      }\n" +
        "      return false;\n" +
        "    } catch (e) { return false; }\n" +
        "  };\n" +
        "  function handleAnchor(a){\n" +
        "    if (!a || !a.getAttribute) return false;\n" +
        "    var href = a.href || a.getAttribute('href') || '';\n" +
        "    if (!href) return false;\n" +
        "    var dl = a.getAttribute('download');\n" +
        "    if (/^(blob:|data:)/i.test(href)) {\n" +
        "      return window.__mcHubSaveUrl(href, dl || nameFromUrl(href));\n" +
        "    }\n" +
        "    if (dl !== null && /^https?:/i.test(href)) {\n" +
        "      B.downloadUrl(href, dl || nameFromUrl(href));\n" +
        "      return true;\n" +
        "    }\n" +
        "    return false;\n" +
        "  }\n" +
        "  document.addEventListener('click', function(e){\n" +
        "    var t = e.target;\n" +
        "    var a = t && t.closest ? t.closest('a[href]') : null;\n" +
        "    if (!a) return;\n" +
        "    if (handleAnchor(a)) { e.preventDefault(); e.stopPropagation(); }\n" +
        "  }, true);\n" +
        "  var origClick = HTMLAnchorElement.prototype.click;\n" +
        "  HTMLAnchorElement.prototype.click = function(){\n" +
        "    try { if (handleAnchor(this)) return; } catch (e) {}\n" +
        "    return origClick.apply(this, arguments);\n" +
        "  };\n" +
        "})();";

    // Returns "1" when a hub sheet was closed, "0" when the hub is on its main screen.
    private static final String BACK_JS =
        "(function(){try{\n" +
        "  if (history.state && history.state.mhSheet) { history.back(); return '1'; }\n" +
        "  var o = document.querySelectorAll('[id$=\"Overlay\"]');\n" +
        "  for (var i = o.length - 1; i >= 0; i--) {\n" +
        "    var el = o[i];\n" +
        "    if (el && !el.hidden && el.offsetParent !== null) {\n" +
        "      var c = el.querySelector('[id$=\"Close\"]');\n" +
        "      if (c) { c.click(); return '1'; }\n" +
        "    }\n" +
        "  }\n" +
        "  return '0';\n" +
        "}catch(e){return '0';}})()";

    // Returns "1" when the page is scrolled to the top and no hub sheet is open.
    private static final String TOP_JS =
        "(function(){try{\n" +
        "  var se = document.scrollingElement || document.documentElement;\n" +
        "  var y = window.scrollY || se.scrollTop || 0;\n" +
        "  var o = document.querySelectorAll('[id$=\"Overlay\"]');\n" +
        "  for (var i = 0; i < o.length; i++) { if (o[i] && !o[i].hidden && o[i].offsetParent !== null) return '0'; }\n" +
        "  return y <= 1 ? '1' : '0';\n" +
        "}catch(e){return '0';}})()";

    private final Runnable timeoutRunnable = new Runnable() {
        @Override
        public void run() {
            if (webView == null || pageReady || loadFailed) return;
            Log.w(TAG, "Load timeout (" + LOAD_TIMEOUT_MS + " ms)");
            showError(R.string.error_detail_timeout);
        }
    };

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        mainHandler = new Handler(Looper.getMainLooper());
        setContentView(R.layout.activity_main);
        webView = (WebView) findViewById(R.id.webview);
        pullWrap = findViewById(R.id.pullWrap);
        loadingOverlay = findViewById(R.id.loadingOverlay);
        errorOverlay = findViewById(R.id.errorOverlay);
        loadingTextView = (TextView) findViewById(R.id.loadingText);
        errorDetailView = (TextView) findViewById(R.id.errorDetail);
        View retryBtn = findViewById(R.id.retryBtn);
        View offlineBtn = findViewById(R.id.offlineBtn);
        if (retryBtn != null) {
            retryBtn.setOnClickListener(new View.OnClickListener() {
                @Override
                public void onClick(View v) {
                    loadLive(true);
                }
            });
        }
        if (offlineBtn != null) {
            offlineBtn.setOnClickListener(new View.OnClickListener() {
                @Override
                public void onClick(View v) {
                    loadOffline(true);
                }
            });
        }
        setupWebView();
        pendingSection = getIntent() != null ? getIntent().getStringExtra("section") : null;
        loadInitial();
    }

    private void setupWebView() {
        WebSettings s = webView.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setJavaScriptCanOpenWindowsAutomatically(false);
        s.setSupportMultipleWindows(false);
        s.setLoadsImagesAutomatically(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setCacheMode(WebSettings.LOAD_DEFAULT);
        baseUserAgent = s.getUserAgentString();
        s.setUserAgentString(baseUserAgent + UA_SUFFIX);

        CookieManager cm = CookieManager.getInstance();
        cm.setAcceptCookie(true);
        cm.setAcceptThirdPartyCookies(webView, true);

        webView.setBackgroundColor(Color.parseColor("#060913"));
        webView.setOverScrollMode(View.OVER_SCROLL_IF_CONTENT_SCROLLS);
        if (Build.VERSION.SDK_INT >= 26) {
            webView.setImportantForAutofill(View.IMPORTANT_FOR_AUTOFILL_NO);
        }

        try {
            ServiceWorkerController swc = ServiceWorkerController.getInstance();
            swc.setServiceWorkerClient(new ServiceWorkerClient() {
                @Override
                public WebResourceResponse shouldInterceptRequest(WebResourceRequest request) {
                    return null;
                }
            });
        } catch (Throwable t) {
            Log.w(TAG, "Service worker controller unavailable", t);
        }

        webView.addJavascriptInterface(new Bridge(), "MCHubAndroid");
        webView.setWebViewClient(new HubClient());
        webView.setWebChromeClient(new HubChrome());
        webView.setDownloadListener(new DownloadListener() {
            @Override
            public void onDownloadStart(String url, String userAgent, String contentDisposition, String mimetype, long contentLength) {
                if (url == null) return;
                if (url.startsWith("http://") || url.startsWith("https://")) {
                    enqueueDownload(url, null, contentDisposition, mimetype);
                } else if (url.startsWith("blob:") || url.startsWith("data:")) {
                    String name = URLUtil.guessFileName(url, contentDisposition, mimetype);
                    String js = "window.__mcHubSaveUrl && window.__mcHubSaveUrl(" + JSONObject.quote(url) + "," + JSONObject.quote(name) + ")";
                    webView.evaluateJavascript(js, null);
                }
            }
        });
        setupPullToRefresh();
    }

    private boolean hasInternet() {
        try {
            ConnectivityManager cm = (ConnectivityManager) getSystemService(CONNECTIVITY_SERVICE);
            if (cm == null) return false;
            Network n = cm.getActiveNetwork();
            if (n == null) return false;
            NetworkCapabilities caps = cm.getNetworkCapabilities(n);
            return caps != null && caps.hasCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET);
        } catch (Throwable t) {
            return false;
        }
    }

    private void loadInitial() {
        if (hasInternet()) {
            loadLive(true);
        } else {
            loadOffline(true);
        }
    }

    private void updateOverlays(boolean showLoading, boolean showError) {
        if (loadingOverlay != null) loadingOverlay.setVisibility(showLoading ? View.VISIBLE : View.GONE);
        if (errorOverlay != null) errorOverlay.setVisibility(showError ? View.VISIBLE : View.GONE);
        if (showLoading && loadingTextView != null) loadingTextView.setText(R.string.loading_text);
    }

    private void loadLive(boolean showLoading) {
        fallbackMode = false;
        loadFailed = false;
        pageReady = false;
        updateOverlays(showLoading, false);
        mainHandler.removeCallbacks(timeoutRunnable);
        mainHandler.postDelayed(timeoutRunnable, LOAD_TIMEOUT_MS);
        try {
            webView.stopLoading();
        } catch (Throwable t) { }
        webView.loadUrl(LIVE_URL);
    }

    private void loadOffline(boolean showLoading) {
        fallbackMode = true;
        loadFailed = false;
        pageReady = false;
        updateOverlays(showLoading, false);
        if (showLoading && loadingTextView != null) loadingTextView.setText(R.string.loading_offline_text);
        mainHandler.removeCallbacks(timeoutRunnable);
        mainHandler.postDelayed(timeoutRunnable, LOAD_TIMEOUT_MS);
        try {
            webView.stopLoading();
        } catch (Throwable t) { }
        webView.loadUrl(LOCAL_URL);
    }

    private void showError(final int detailRes) {
        if (loadFailed) return;
        loadFailed = true;
        pageReady = false;
        mainHandler.removeCallbacks(timeoutRunnable);
        try {
            if (webView != null) webView.stopLoading();
        } catch (Throwable t) { }
        hideRefresh();
        runOnUiThread(new Runnable() {
            @Override
            public void run() {
                if (errorDetailView != null) errorDetailView.setText(detailRes);
                updateOverlays(false, true);
            }
        });
    }

    private int dp(float value) {
        return (int) (value * getResources().getDisplayMetrics().density + 0.5f);
    }

    private void injectShim() {
        webView.evaluateJavascript(SHIM_JS, null);
    }

    private void applySection(final String section) {
        String id = null;
        if ("tools".equals(section)) id = "toolsBtn";
        else if ("mods".equals(section)) id = "modsBtn";
        else if ("workshop".equals(section)) id = "workshopBtn";
        if (id == null) {
            pendingSection = null;
            return;
        }
        pendingSection = section;
        final String btnId = id;
        final int[] tries = new int[]{0};
        final Runnable[] task = new Runnable[1];
        task[0] = new Runnable() {
            @Override
            public void run() {
                if (webView == null) return;
                String js = "(function(){try{var b=document.getElementById('" + btnId + "');if(b){b.click();return '1';}return '0';}catch(e){return '0';}})()";
                webView.evaluateJavascript(js, new ValueCallback<String>() {
                    @Override
                    public void onReceiveValue(String v) {
                        if (v != null && v.contains("1")) {
                            pendingSection = null;
                        } else if (tries[0]++ < 14) {
                            mainHandler.postDelayed(task[0], 500);
                        }
                    }
                });
            }
        };
        mainHandler.postDelayed(task[0], 700);
    }

    // ---------- Download helpers ----------

    private void enqueueDownload(String url, String name, String contentDisposition, String mimeType) {
        try {
            String fileName;
            if (name != null && !name.trim().isEmpty()) {
                fileName = sanitizeName(name);
            } else {
                fileName = sanitizeName(URLUtil.guessFileName(url, contentDisposition, mimeType));
            }
            DownloadManager.Request req = new DownloadManager.Request(Uri.parse(url));
            req.addRequestHeader("User-Agent", baseUserAgent.isEmpty() ? "Mozilla/5.0" : baseUserAgent + UA_SUFFIX);
            try {
                String cookie = CookieManager.getInstance().getCookie(url);
                if (cookie != null && !cookie.isEmpty()) req.addRequestHeader("Cookie", cookie);
            } catch (Throwable t) { }
            if (mimeType != null && !mimeType.isEmpty()) req.setMimeType(mimeType);
            req.setTitle(fileName);
            req.setDescription("Minecraft Hub");
            req.setNotificationVisibility(DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED);
            req.setDestinationInExternalPublicDir(Environment.DIRECTORY_DOWNLOADS, fileName);
            DownloadManager dm = (DownloadManager) getSystemService(DOWNLOAD_SERVICE);
            if (dm == null) {
                toast("Не удалось начать скачивание");
                return;
            }
            dm.enqueue(req);
            toast("Скачивание в Downloads: " + fileName);
        } catch (Throwable t) {
            Log.w(TAG, "Download failed", t);
            toast("Не удалось начать скачивание");
        }
    }

    private static String sanitizeName(String raw) {
        if (raw == null) return "file";
        String n = raw.replaceAll("[\\\\/:*?\"<>|\\x00-\\x1f]", "_").trim();
        if (n.isEmpty() || n.equals(".") || n.equals("..")) n = "file";
        if (n.length() > 120) n = n.substring(0, 120);
        return n;
    }

    private static String guessMime(String name) {
        String lower = name.toLowerCase();
        if (lower.endsWith(".png")) return "image/png";
        if (lower.endsWith(".jar")) return "application/java-archive";
        if (lower.endsWith(".mcaddon") || lower.endsWith(".mcpack") || lower.endsWith(".mcworld") || lower.endsWith(".zip")) {
            return "application/octet-stream";
        }
        if (lower.endsWith(".json")) return "application/json";
        return "application/octet-stream";
    }

    private void saveBytes(String rawName, String rawMime, byte[] data) {
        final String name = sanitizeName(rawName);
        String m = rawMime;
        if (m == null || m.isEmpty() || "application/octet-stream".equals(m)) {
            if (m == null || m.isEmpty()) m = guessMime(name);
        }
        final String mime = m;
        if (Build.VERSION.SDK_INT >= 29) {
            try {
                ContentValues v = new ContentValues();
                v.put(MediaStore.MediaColumns.DISPLAY_NAME, name);
                v.put(MediaStore.MediaColumns.MIME_TYPE, mime);
                v.put(MediaStore.MediaColumns.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS);
                v.put(MediaStore.MediaColumns.IS_PENDING, 1);
                Uri uri = getContentResolver().insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, v);
                if (uri == null) throw new IOException("insert failed");
                OutputStream os = getContentResolver().openOutputStream(uri);
                if (os == null) throw new IOException("open failed");
                try {
                    os.write(data);
                    os.flush();
                } finally {
                    os.close();
                }
                ContentValues done = new ContentValues();
                done.put(MediaStore.MediaColumns.IS_PENDING, 0);
                getContentResolver().update(uri, done, null, null);
                toast("Сохранено в Downloads: " + name);
            } catch (Throwable t) {
                Log.w(TAG, "Save failed", t);
                toast("Не удалось сохранить файл");
            }
            return;
        }
        if (checkSelfPermission(Manifest.permission.WRITE_EXTERNAL_STORAGE) != PackageManager.PERMISSION_GRANTED) {
            pendingSaveName = name;
            pendingSaveMime = mime;
            pendingSaveData = data;
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    try {
                        requestPermissions(new String[]{Manifest.permission.WRITE_EXTERNAL_STORAGE}, REQ_STORAGE);
                    } catch (Throwable t) {
                        toast("Нет доступа к памяти");
                    }
                }
            });
            return;
        }
        writeLegacy(name, data);
    }

    private void writeLegacy(String name, byte[] data) {
        try {
            File dir = Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOWNLOADS);
            if (!dir.exists()) dir.mkdirs();
            File f = new File(dir, name);
            String base = name, ext = "";
            int dot = name.lastIndexOf('.');
            if (dot > 0) {
                base = name.substring(0, dot);
                ext = name.substring(dot);
            }
            int i = 1;
            while (f.exists()) {
                f = new File(dir, base + " (" + i + ")" + ext);
                i++;
            }
            FileOutputStream fos = new FileOutputStream(f);
            try {
                fos.write(data);
                fos.flush();
            } finally {
                fos.close();
            }
            toast("Сохранено в Downloads: " + f.getName());
        } catch (Throwable t) {
            Log.w(TAG, "Legacy save failed", t);
            toast("Не удалось сохранить файл");
        }
    }

    private void toast(final String msg) {
        if (msg == null) return;
        runOnUiThread(new Runnable() {
            @Override
            public void run() {
                try {
                    Toast.makeText(getApplicationContext(), msg, Toast.LENGTH_LONG).show();
                } catch (Throwable t) { }
            }
        });
    }

    public class Bridge {
        @JavascriptInterface
        public void downloadUrl(final String url, final String name) {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    if (url == null) return;
                    if (url.startsWith("http://") || url.startsWith("https://")) {
                        enqueueDownload(url, name, null, null);
                    } else if (url.startsWith("blob:") || url.startsWith("data:")) {
                        String js = "window.__mcHubSaveUrl && window.__mcHubSaveUrl(" + JSONObject.quote(url) + "," + JSONObject.quote(name == null ? "file" : name) + ")";
                        webView.evaluateJavascript(js, null);
                    }
                }
            });
        }

        @JavascriptInterface
        public void saveBase64(final String name, final String mime, final String b64) {
            if (b64 == null) return;
            final byte[] data;
            try {
                data = Base64.decode(b64, Base64.DEFAULT);
            } catch (Throwable t) {
                toast("Не удалось сохранить файл");
                return;
            }
            final String m = mime;
            new Thread(new Runnable() {
                @Override
                public void run() {
                    saveBytes(name, m, data);
                }
            }).start();
        }

        @JavascriptInterface
        public void toastMsg(final String msg) {
            toast(msg);
        }
    }

    // ---------- Pull-to-refresh ----------

    private void showPullIndicator() {
        if (pullWrap != null) pullWrap.setVisibility(View.VISIBLE);
    }

    private void hideRefresh() {
        refreshing = false;
        if (pullWrap != null) pullWrap.setVisibility(View.GONE);
    }

    private void setupPullToRefresh() {
        webView.setOnTouchListener(new View.OnTouchListener() {
            @Override
            public boolean onTouch(View v, MotionEvent e) {
                int action = e.getActionMasked();
                if (action == MotionEvent.ACTION_DOWN) {
                    pullStartY = e.getY();
                    pullDist = 0f;
                    pulling = false;
                    canPull = false;
                    if (!refreshing && pageReady) {
                        webView.evaluateJavascript(TOP_JS, new ValueCallback<String>() {
                            @Override
                            public void onReceiveValue(String value) {
                                canPull = value != null && value.contains("1");
                            }
                        });
                    }
                } else if (action == MotionEvent.ACTION_MOVE) {
                    if (!canPull || refreshing) return false;
                    float dy = e.getY() - pullStartY;
                    if (dy > dp(10) && webView.getScrollY() <= 2) {
                        pullDist = dy;
                        pulling = true;
                        if (dy > dp(56)) showPullIndicator();
                        else if (dy < dp(28)) {
                            if (pullWrap != null) pullWrap.setVisibility(View.GONE);
                        }
                    }
                } else if (action == MotionEvent.ACTION_UP || action == MotionEvent.ACTION_CANCEL) {
                    if (action == MotionEvent.ACTION_UP && canPull && !refreshing && pullDist > dp(72)) {
                        startRefresh();
                    } else if (pulling && !refreshing) {
                        if (pullWrap != null) pullWrap.setVisibility(View.GONE);
                    }
                    pulling = false;
                    canPull = false;
                    pullDist = 0f;
                }
                return false;
            }
        });
    }

    private void startRefresh() {
        refreshing = true;
        showPullIndicator();
        if (hasInternet()) {
            loadLive(false);
        } else {
            loadOffline(false);
        }
    }

    // ---------- WebView clients ----------

    private class HubClient extends WebViewClient {

        private boolean isDirectFile(Uri uri) {
            String path = uri.getPath();
            if (path == null) return false;
            path = path.toLowerCase();
            return path.endsWith(".jar") || path.endsWith(".mcaddon") || path.endsWith(".mcpack")
                || path.endsWith(".mcworld") || path.endsWith(".mrpack") || path.endsWith(".zip");
        }

        private void openExternal(Uri uri) {
            try {
                Intent i = new Intent(Intent.ACTION_VIEW, uri);
                i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                startActivity(i);
            } catch (Throwable t) {
                toast("Не удалось открыть ссылку");
            }
        }

        @Override
        public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
            Uri uri = request.getUrl();
            if (uri == null) return false;
            String scheme = uri.getScheme();
            String host = uri.getHost();
            if ("http".equalsIgnoreCase(scheme) || "https".equalsIgnoreCase(scheme)) {
                if (host == null) return false;
                if (host.equalsIgnoreCase(LIVE_HOST) || host.equalsIgnoreCase(ASSET_HOST)) {
                    return false;
                }
                if (isDirectFile(uri)) {
                    enqueueDownload(uri.toString(), null, null, null);
                    return true;
                }
                openExternal(uri);
                return true;
            }
            if ("tg".equalsIgnoreCase(scheme) || "mailto".equalsIgnoreCase(scheme) || "tel".equalsIgnoreCase(scheme)) {
                openExternal(uri);
                return true;
            }
            return false;
        }

        @Override
        public void onPageStarted(WebView view, String url, android.graphics.Bitmap favicon) {
            pageReady = false;
        }

        @Override
        public void onPageFinished(WebView view, String url) {
            if (url == null || loadFailed) return;
            String host = Uri.parse(url).getHost();
            boolean isLive = LIVE_HOST.equalsIgnoreCase(host);
            boolean isLocal = ASSET_HOST.equalsIgnoreCase(host);
            if (!isLive && !isLocal) return;
            if (isLive && fallbackMode) return;
            if (isLocal && !fallbackMode) return;
            pageReady = true;
            mainHandler.removeCallbacks(timeoutRunnable);
            updateOverlays(false, false);
            hideRefresh();
            injectShim();
            if (isLocal) {
                // The bundled copy works from assets directly; do not let a stale service worker take over.
                try {
                    webView.evaluateJavascript("(function(){try{if(navigator.serviceWorker&&navigator.serviceWorker.getRegistrations){navigator.serviceWorker.getRegistrations().then(function(rs){rs.forEach(function(r){try{r.unregister();}catch(e){}});}).catch(function(){});}}catch(e){}})()", null);
                } catch (Throwable t) { }
            }
            if (pendingSection != null) {
                applySection(pendingSection);
            }
        }

        @Override
        public void onReceivedError(WebView view, WebResourceRequest request, WebResourceError error) {
            if (request == null || !request.isForMainFrame() || loadFailed) return;
            Uri uri = request.getUrl();
            String host = uri != null ? uri.getHost() : null;
            if (LIVE_HOST.equalsIgnoreCase(host) && !fallbackMode) {
                Log.w(TAG, "Live site failed to load");
                showError(R.string.error_detail_network);
            } else if (ASSET_HOST.equalsIgnoreCase(host) && fallbackMode) {
                Log.w(TAG, "Bundled offline copy failed to load");
                showError(R.string.error_detail_offline);
            }
        }

        @Override
        public void onReceivedHttpError(WebView view, WebResourceRequest request, WebResourceResponse errorResponse) {
            if (request == null || !request.isForMainFrame() || loadFailed) return;
            int status = errorResponse != null ? errorResponse.getStatusCode() : 0;
            if (status < 400) return;
            Uri uri = request.getUrl();
            String host = uri != null ? uri.getHost() : null;
            if (LIVE_HOST.equalsIgnoreCase(host) && !fallbackMode) {
                Log.w(TAG, "Live site returned HTTP " + status);
                showError(R.string.error_detail_http);
            } else if (ASSET_HOST.equalsIgnoreCase(host) && fallbackMode) {
                Log.w(TAG, "Bundled offline copy returned HTTP " + status);
                showError(R.string.error_detail_offline);
            }
        }

        @Override
        public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
            Uri uri = request.getUrl();
            if (uri != null && ASSET_HOST.equalsIgnoreCase(uri.getHost())) {
                return serveAsset(uri.getPath());
            }
            return null;
        }

        @Override
        public boolean onRenderProcessGone(WebView view, android.webkit.RenderProcessGoneDetail detail) {
            Log.w(TAG, "WebView render process gone");
            try {
                if (view != null) {
                    if (view.getParent() instanceof android.view.ViewGroup) {
                        ((android.view.ViewGroup) view.getParent()).removeView(view);
                    }
                    view.destroy();
                }
            } catch (Throwable t) { }
            webView = null;
            recreate();
            return true;
        }
    }

    private WebResourceResponse serveAsset(String rawPath) {
        String path = rawPath == null ? "" : rawPath;
        while (path.startsWith("/")) path = path.substring(1);
        if (path.isEmpty()) path = "index.html";
        if (path.endsWith("/")) path += "index.html";
        if (path.contains("..")) return notFound();
        String name;
        try {
            name = URLDecoder.decode(path, "UTF-8");
        } catch (Throwable t) {
            name = path;
        }
        if (name.contains("..")) return notFound();
        // The bundled copy is served straight from assets; keep service workers out of it.
        if (name.equals("sw.js")) return notFound();
        try {
            InputStream is = getAssets().open("site/" + name);
            String ext = "";
            int dot = name.lastIndexOf('.');
            if (dot >= 0) ext = name.substring(dot + 1).toLowerCase();
            String mime = MIME.get(ext);
            if (mime == null) mime = "application/octet-stream";
            boolean text = mime.startsWith("text/") || mime.contains("javascript") || mime.contains("json")
                || mime.contains("xml") || mime.contains("svg") || mime.contains("manifest");
            return new WebResourceResponse(mime, text ? "utf-8" : null, is);
        } catch (IOException e) {
            return notFound();
        }
    }

    private static WebResourceResponse notFound() {
        Map<String, String> headers = new HashMap<String, String>();
        headers.put("Cache-Control", "no-store");
        return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found", headers,
            new ByteArrayInputStream("Not found".getBytes()));
    }

    private class HubChrome extends WebChromeClient {
        @Override
        public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> callback, FileChooserParams params) {
            if (filePathCallback != null) {
                try {
                    filePathCallback.onReceiveValue(null);
                } catch (Throwable t) { }
            }
            filePathCallback = callback;
            try {
                Intent intent = params != null ? params.createIntent() : new Intent(Intent.ACTION_GET_CONTENT);
                if (intent == null) {
                    intent = new Intent(Intent.ACTION_GET_CONTENT);
                    intent.setType("image/png");
                }
                intent.addCategory(Intent.CATEGORY_OPENABLE);
                startActivityForResult(Intent.createChooser(intent, "Выберите файл"), REQ_FILE);
                return true;
            } catch (Throwable t) {
                filePathCallback = null;
                toast("Не удалось открыть выбор файла");
                return false;
            }
        }
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        if (requestCode == REQ_FILE) {
            if (filePathCallback != null) {
                Uri[] result = null;
                try {
                    result = WebChromeClient.FileChooserParams.parseResult(resultCode, data);
                } catch (Throwable t) {
                    result = null;
                }
                filePathCallback.onReceiveValue(result);
                filePathCallback = null;
            }
            return;
        }
        super.onActivityResult(requestCode, resultCode, data);
    }

    @Override
    public void onRequestPermissionsResult(int requestCode, String[] permissions, int[] grantResults) {
        if (requestCode == REQ_STORAGE) {
            boolean granted = grantResults != null && grantResults.length > 0 && grantResults[0] == PackageManager.PERMISSION_GRANTED;
            String name = pendingSaveName;
            byte[] data = pendingSaveData;
            pendingSaveName = null;
            pendingSaveMime = null;
            pendingSaveData = null;
            if (granted && name != null && data != null) {
                final String n = name;
                final byte[] d = data;
                new Thread(new Runnable() {
                    @Override
                    public void run() {
                        writeLegacy(n, d);
                    }
                }).start();
            } else {
                toast("Файл не сохранён: нет доступа к памяти");
            }
            return;
        }
        super.onRequestPermissionsResult(requestCode, permissions, grantResults);
    }

    // ---------- Lifecycle, back and shortcuts ----------

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        String sec = intent != null ? intent.getStringExtra("section") : null;
        if (sec != null) {
            if (pageReady) applySection(sec);
            else pendingSection = sec;
        }
    }

    @Override
    public void onBackPressed() {
        if (webView == null || !pageReady) {
            finish();
            return;
        }
        webView.evaluateJavascript(BACK_JS, new ValueCallback<String>() {
            @Override
            public void onReceiveValue(String value) {
                if (value != null && value.contains("1")) return;
                finish();
            }
        });
    }

    @Override
    protected void onPause() {
        if (webView != null) {
            try {
                webView.onPause();
            } catch (Throwable t) { }
        }
        super.onPause();
    }

    @Override
    protected void onResume() {
        super.onResume();
        if (webView != null) {
            try {
                webView.onResume();
            } catch (Throwable t) { }
        }
    }

    @Override
    protected void onDestroy() {
        if (webView != null) {
            try {
                webView.setWebChromeClient(null);
                webView.destroy();
            } catch (Throwable t) { }
            webView = null;
        }
        super.onDestroy();
    }
}
