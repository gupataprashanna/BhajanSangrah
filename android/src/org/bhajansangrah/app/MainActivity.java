package org.bhajansangrah.app;

import android.app.Activity;
import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.print.PrintAttributes;
import android.print.PrintManager;
import android.view.View;
import android.view.WindowInsets;
import android.webkit.JavascriptInterface;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.webkit.WebChromeClient;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;

/** Shows the website from files inside the app, so every bhajan can be read without internet. */
public class MainActivity extends Activity {
    /** Pages are served from this made-up secure address; requests to it never leave the phone. */
    private static final String HOST = "app.bhajansangrah.invalid";
    private static final String HOME = "https://" + HOST + "/";
    private static final Object LIBRARY = new Object(); // one writer at a time
    private static final int MAX_LIBRARY = 20 * 1024 * 1024;

    private WebView web;
    private Pages pages;
    private String pending = ""; // the bhajan a reminder asks for, until the page is ready
    private boolean ready;
    private String googlePass = ""; // from the browser, until the page takes it

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        pages = new Pages(this);
        web = new WebView(this);
        web.setBackgroundColor(0xFF100E0B);
        WebSettings settings = web.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setUserAgentString(settings.getUserAgentString() + " BhajanSangrahApp");
        web.addJavascriptInterface(new Bridge(), "BhajanApp");
        web.setWebChromeClient(new WebChromeClient());
        web.setWebViewClient(new Client());
        // Android 15 and later draw apps behind the system bars and keyboard.
        if (android.os.Build.VERSION.SDK_INT >= 30) {
            web.setOnApplyWindowInsetsListener(new View.OnApplyWindowInsetsListener() {
                @Override
                public WindowInsets onApplyWindowInsets(View view, WindowInsets insets) {
                    android.graphics.Insets bars = insets.getInsets(WindowInsets.Type.systemBars()
                            | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
                    ((View) view.getParent()).setPadding(bars.left, bars.top, bars.right, bars.bottom);
                    return WindowInsets.CONSUMED;
                }
            });
        }
        setContentView(web);
        if (state == null || web.restoreState(state) == null) {
            web.loadUrl(HOME);
        }
        boolean fromGoogle = takeGooglePass(getIntent());
        if (state == null && !fromGoogle) {
            pending = wanted(getIntent());
            greet();
        }
    }

    /** The bhajan a reminder asks for, as the end of the address, or nothing. */
    private static String wanted(Intent intent) {
        String name = intent.getStringExtra("open");
        return name != null && name.matches("[a-z0-9-]{1,100}") ? "bhajan/" + name : "";
    }

    @Override
    protected void onNewIntent(Intent intent) { // a reminder was pressed while the app is open
        super.onNewIntent(intent);
        if (takeGooglePass(intent)) {
            web.evaluateJavascript("document.dispatchEvent(new Event('googleback'))", null);
            return;
        }
        pending = wanted(intent);
        openWanted();
    }

    /**
     * Keeps the pass that app-login.html sends after somebody chose a Google account. It counts only once, only
     * soon after this app asked, and only with the secret number of that request, so no other page can sign people in.
     */
    private boolean takeGooglePass(Intent intent) {
        Uri from = intent.getData();
        if (from == null || !"bhajansangrah".equals(from.getScheme())) {
            return false;
        }
        android.content.SharedPreferences asked = getSharedPreferences("google", MODE_PRIVATE);
        String secret = asked.getString("secret", "");
        long age = System.currentTimeMillis() - asked.getLong("time", 0);
        String pass = intent.getStringExtra("pass");
        if (secret.isEmpty() || !secret.equals(intent.getStringExtra("secret")) || pass == null
                || age < 0 || age > 20 * 60 * 1000) {
            return false;
        }
        asked.edit().clear().apply();
        googlePass = pass;
        return true;
    }

    private void openWanted() {
        if (!ready || pending.isEmpty()) {
            return;
        }
        String page = web.getUrl();
        if (page != null && "/".equals(Uri.parse(page).getPath())) {
            web.evaluateJavascript("location.hash = '" + pending + "'", null);
        } else {
            web.loadUrl(HOME + "#" + pending); // from the privacy page
        }
        pending = "";
    }

    @Override
    public void onRequestPermissionsResult(int code, String[] names, int[] answers) {
        web.evaluateJavascript("window.bhajanNotify && window.bhajanNotify()", null);
    }

    private boolean mayNotify() {
        return ((android.app.NotificationManager) getSystemService(Context.NOTIFICATION_SERVICE)).areNotificationsEnabled();
    }

    /** A photo of Shri Raj Shyamaji for a few seconds while the app gets ready. A tap closes it sooner. */
    private void greet() {
        final android.widget.LinearLayout screen = new android.widget.LinearLayout(this);
        screen.setOrientation(android.widget.LinearLayout.VERTICAL);
        screen.setBackgroundColor(0xFF070E21); // the colour at the top of the photo
        android.widget.ImageView photo = new android.widget.ImageView(this);
        photo.setImageResource(R.drawable.welcome);
        photo.setScaleType(android.widget.ImageView.ScaleType.FIT_END); // the whole photo, never cut
        photo.setContentDescription("Shri Raj Shyamaji");
        screen.addView(photo, new android.widget.LinearLayout.LayoutParams(
                android.view.ViewGroup.LayoutParams.MATCH_PARENT, 0, 1));
        android.widget.LinearLayout words = new android.widget.LinearLayout(this);
        words.setOrientation(android.widget.LinearLayout.VERTICAL);
        words.setBackground(new android.graphics.drawable.GradientDrawable(
                android.graphics.drawable.GradientDrawable.Orientation.TOP_BOTTOM,
                new int[] {0xFFB40C12, 0xFF5E0710})); // begins with the colour at the bottom of the photo
        words.addView(line("\uD83D\uDE4F \u092A\u094D\u0930\u0923\u093E\u092E \u091C\u0940 \uD83D\uDE4F", 30, 0xFFFFE9B0, 10)); // Pranam ji
        words.addView(line("BhajanSangrah \u00B7 \u092D\u091C\u0928 \u0938\u0902\u0917\u094D\u0930\u0939", 17, 0xFFFFFFFF, 22));
        screen.addView(words);
        // The greeting glows softly while the photo stays steady.
        final android.animation.ObjectAnimator glow =
                android.animation.ObjectAnimator.ofFloat(words.getChildAt(0), View.ALPHA, 1f, 0.35f);
        glow.setDuration(700);
        glow.setRepeatCount(android.animation.ObjectAnimator.INFINITE);
        glow.setRepeatMode(android.animation.ObjectAnimator.REVERSE);
        glow.start();
        addContentView(screen, new android.view.ViewGroup.LayoutParams(
                android.view.ViewGroup.LayoutParams.MATCH_PARENT, android.view.ViewGroup.LayoutParams.MATCH_PARENT));
        final Runnable leave = new Runnable() {
            @Override
            public void run() {
                screen.setClickable(false);
                screen.animate().alpha(0f).setDuration(400).withEndAction(new Runnable() {
                    @Override
                    public void run() {
                        glow.cancel();
                        if (screen.getParent() != null) {
                            ((android.view.ViewGroup) screen.getParent()).removeView(screen);
                        }
                    }
                });
            }
        };
        screen.postOnAnimation(new Runnable() { // counts from when the photo can be seen
            @Override
            public void run() {
                screen.postDelayed(leave, 3500);
            }
        });
        screen.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View view) {
                screen.removeCallbacks(leave);
                leave.run();
            }
        });
    }

    private android.widget.TextView line(String text, int size, int colour, int below) {
        android.widget.TextView view = new android.widget.TextView(this);
        view.setText(text);
        view.setTextSize(size);
        view.setTextColor(colour);
        view.setGravity(android.view.Gravity.CENTER);
        view.setPadding(0, 0, 0, Math.round(below * getResources().getDisplayMetrics().density));
        return view;
    }

    @Override
    protected void onSaveInstanceState(Bundle state) {
        super.onSaveInstanceState(state);
        web.saveState(state);
    }

    @Override
    public void onBackPressed() {
        // The page closes an open bhajan or form first and answers true if it did.
        web.evaluateJavascript("window.bhajanBack ? window.bhajanBack() : false",
                new android.webkit.ValueCallback<String>() {
                    @Override
                    public void onReceiveValue(String handled) {
                        if ("true".equals(handled)) {
                            return;
                        }
                        String page = web.getUrl();
                        if (page != null && !"/".equals(Uri.parse(page).getPath()) && web.canGoBack()) {
                            web.goBack(); // from the privacy page to the app
                        } else {
                            finish();
                        }
                    }
                });
    }

    @Override
    protected void onDestroy() {
        web.destroy();
        super.onDestroy();
    }

    /** Phone features the page may use. Only pages shipped in the app can load in this WebView. */
    private class Bridge {
        @JavascriptInterface
        public int version() {
            return pages.number();
        }

        /** The number of the installed APK. Its pages can be newer. */
        @JavascriptInterface
        public int build() {
            return Integer.parseInt(getString(R.string.build));
        }

        /** The page says that it started well, so its files are kept. */
        @JavascriptInterface
        public void started() {
            pages.keep();
        }

        /** Fetches new pages from the website and shows them; nothing has to be installed. */
        @JavascriptInterface
        public void update(final int number) {
            new Thread(new Runnable() {
                @Override
                public void run() {
                    final boolean done = pages.fetch(getString(R.string.site_url), number);
                    runOnUiThread(new Runnable() {
                        @Override
                        public void run() {
                            if (isDestroyed()) {
                                return;
                            }
                            if (done) {
                                ready = false;
                                web.clearCache(true);
                                web.loadUrl(HOME);
                            } else {
                                web.evaluateJavascript("window.bhajanUpdateFailed && window.bhajanUpdateFailed()", null);
                            }
                        }
                    });
                }
            }).start();
        }

        @JavascriptInterface
        public String site() {
            return getString(R.string.site_url);
        }

        /** Opens the page where people choose their Google account, in the phone's own browser. */
        @JavascriptInterface
        public void googleSignIn(String language) {
            byte[] number = new byte[24];
            new java.security.SecureRandom().nextBytes(number);
            String secret = android.util.Base64.encodeToString(number,
                    android.util.Base64.URL_SAFE | android.util.Base64.NO_PADDING | android.util.Base64.NO_WRAP);
            getSharedPreferences("google", MODE_PRIVATE).edit()
                    .putString("secret", secret).putLong("time", System.currentTimeMillis()).commit();
            try {
                startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(site() + "app-login.html#" + secret + "/"
                        + ("ne".equals(language) || "hi".equals(language) ? language : "en"))));
            } catch (android.content.ActivityNotFoundException noBrowser) {
                // The name and password form still works.
            }
        }

        @JavascriptInterface
        public String googlePass() {
            String pass = googlePass;
            googlePass = "";
            return pass;
        }

        @JavascriptInterface
        public boolean mayNotify() {
            return MainActivity.this.mayNotify();
        }

        /** Saves the reminders. With ask, the phone asks for permission to show them. */
        @JavascriptInterface
        public void remind(String list, final boolean ask) {
            try {
                Reminder.save(MainActivity.this, list);
            } catch (org.json.JSONException wrong) {
                return;
            }
            if (ask && !MainActivity.this.mayNotify() && android.os.Build.VERSION.SDK_INT >= 33) {
                runOnUiThread(new Runnable() {
                    @Override
                    public void run() {
                        requestPermissions(new String[] {android.Manifest.permission.POST_NOTIFICATIONS}, 1);
                    }
                });
            }
        }

        @JavascriptInterface
        public boolean onTime() {
            return Reminder.onTime(MainActivity.this);
        }

        /** The page of the phone settings where people allow reminders at the exact minute. */
        @JavascriptInterface
        public void onTimeSettings() {
            if (android.os.Build.VERSION.SDK_INT >= 31) {
                startActivity(new Intent(android.provider.Settings.ACTION_REQUEST_SCHEDULE_EXACT_ALARM,
                        Uri.parse("package:" + getPackageName())));
            }
        }

        @JavascriptInterface
        public void notifySettings() {
            startActivity(new Intent(android.provider.Settings.ACTION_APPLICATION_DETAILS_SETTINGS,
                    Uri.parse("package:" + getPackageName())));
        }

        @JavascriptInterface
        public void share(String text) {
            Intent send = new Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, text);
            startActivity(Intent.createChooser(send, null));
        }

        @JavascriptInterface
        public void copy(final String text) {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    android.content.ClipboardManager board =
                            (android.content.ClipboardManager) getSystemService(Context.CLIPBOARD_SERVICE);
                    board.setPrimaryClip(android.content.ClipData.newPlainText("BhajanSangrah", text));
                }
            });
        }

        @JavascriptInterface
        public void print(final String title) {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    PrintManager printer = (PrintManager) getSystemService(Context.PRINT_SERVICE);
                    printer.print(title, web.createPrintDocumentAdapter(title), new PrintAttributes.Builder().build());
                }
            });
        }
    }

    private class Client extends WebViewClient {
        @Override
        public void onPageFinished(WebView view, String url) {
            ready = true;
            openWanted();
        }

        @Override
        public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
            Uri url = request.getUrl();
            if (HOST.equals(url.getHost()) || !request.isForMainFrame()) {
                return false;
            }
            try {
                startActivity(new Intent(Intent.ACTION_VIEW, url));
            } catch (android.content.ActivityNotFoundException ignored) {
                // No browser installed: stay in the app.
            }
            return true;
        }

        @Override
        public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
            Uri url = request.getUrl();
            if (!HOST.equals(url.getHost())) {
                return null;
            }
            String path = url.getPath() == null ? "" : url.getPath().replaceFirst("^/+", "");
            if (path.isEmpty()) {
                path = "index.html";
            }
            try {
                if (path.endsWith(".mp3")) {
                    return music(path, request.getRequestHeaders());
                }
                if (path.equals("latest.json")) { // which version of the app is the newest
                    return new WebResourceResponse("application/json", "utf-8",
                            new ByteArrayInputStream(download(getString(R.string.site_url) + "static/app.json")));
                }
                InputStream body = path.equals("bhajans.json") ? library() : pages.open(path);
                return new WebResourceResponse(mimeType(path), "utf-8", body);
            } catch (IOException missing) {
                return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found", null,
                        new ByteArrayInputStream(new byte[0]));
            }
        }
    }

    /** Songs are sent in the parts the player asks for; without this they cannot repeat. */
    private WebResourceResponse music(String path, java.util.Map<String, String> asked) throws IOException {
        byte[] song;
        try (InputStream in = getAssets().open("www/" + path)) {
            song = readAll(in);
        }
        int from = 0;
        int to = song.length - 1;
        String range = null;
        for (java.util.Map.Entry<String, String> header : asked.entrySet()) {
            if ("range".equalsIgnoreCase(header.getKey())) {
                range = header.getValue();
            }
        }
        java.util.regex.Matcher part = java.util.regex.Pattern.compile("bytes=(\\d{1,9})-(\\d{0,9})")
                .matcher(range == null ? "" : range);
        boolean partial = part.matches() && Integer.parseInt(part.group(1)) < song.length;
        if (partial) {
            from = Integer.parseInt(part.group(1));
            if (!part.group(2).isEmpty()) {
                to = Math.max(from, Math.min(to, Integer.parseInt(part.group(2))));
            }
        }
        java.util.Map<String, String> headers = new java.util.HashMap<>();
        headers.put("Accept-Ranges", "bytes");
        headers.put("Content-Length", String.valueOf(to - from + 1));
        if (partial) {
            headers.put("Content-Range", "bytes " + from + "-" + to + "/" + song.length);
        }
        return new WebResourceResponse("audio/mpeg", null, partial ? 206 : 200, partial ? "Partial Content" : "OK",
                headers, new ByteArrayInputStream(song, from, to - from + 1));
    }

    /** The newest library: from the website, else the last download, else the copy inside the app. */
    private InputStream library() throws IOException {
        final File saved = new File(getFilesDir(), "bhajans-" + pages.number() + ".json");
        Thread fetching = new Thread(new Runnable() {
            @Override
            public void run() {
                try {
                    byte[] fresh = download(getString(R.string.site_url) + "bhajans.json");
                    new org.json.JSONArray(new String(fresh, StandardCharsets.UTF_8)); // refuse error pages
                    synchronized (LIBRARY) {
                        File part = new File(getFilesDir(), "bhajans.part");
                        try (FileOutputStream out = new FileOutputStream(part)) {
                            out.write(fresh);
                        }
                        part.renameTo(saved);
                    }
                } catch (IOException | org.json.JSONException offline) {
                    // The stored copy is used.
                }
            }
        });
        fetching.start();
        try {
            fetching.join(2500); // on a slow network people read the stored copy; the new one is there next time
        } catch (InterruptedException stop) {
            Thread.currentThread().interrupt();
        }
        return saved.exists() ? new FileInputStream(saved) : pages.open("bhajans.json");
    }

    static byte[] download(String address) throws IOException {
        HttpURLConnection connection = (HttpURLConnection) new URL(address).openConnection();
        connection.setConnectTimeout(3000);
        connection.setReadTimeout(5000);
        try {
            if (connection.getResponseCode() != 200) {
                throw new IOException("HTTP " + connection.getResponseCode());
            }
            try (InputStream in = connection.getInputStream()) {
                return readAll(in);
            }
        } finally {
            connection.disconnect();
        }
    }

    static byte[] readAll(InputStream in) throws IOException {
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        byte[] buffer = new byte[16384];
        for (int n; (n = in.read(buffer)) > 0; ) {
            out.write(buffer, 0, n);
            if (out.size() > MAX_LIBRARY) {
                throw new IOException("File is too large");
            }
        }
        return out.toByteArray();
    }

    private static String mimeType(String path) {
        if (path.endsWith(".html")) return "text/html";
        if (path.endsWith(".js")) return "text/javascript";
        if (path.endsWith(".css")) return "text/css";
        if (path.endsWith(".json")) return "application/json";
        if (path.endsWith(".svg")) return "image/svg+xml";
        if (path.endsWith(".png")) return "image/png";
        if (path.endsWith(".jpg")) return "image/jpeg";
        return "application/octet-stream";
    }
}
