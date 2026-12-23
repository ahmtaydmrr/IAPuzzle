package com.minikokul.app;

import android.Manifest;
import android.app.Activity;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.graphics.Insets;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.SystemClock;
import android.provider.MediaStore;
import android.speech.RecognitionListener;
import android.speech.RecognizerIntent;
import android.speech.SpeechRecognizer;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import android.view.WindowInsets;
import android.webkit.JavascriptInterface;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

import java.io.ByteArrayInputStream;
import java.util.ArrayList;
import java.util.Locale;

/** Oyunları telefonun içinden açar; okuma sesi, konuşma tanıma ve fotoğraf seçmeyi sağlar. */
public class MainActivity extends Activity {
    /** Android'in uygulama içi sayfalar için ayırdığı adres; internete çıkmaz. */
    static final String HOST = "appassets.androidplatform.net", HOME = "https://" + HOST + "/index.html";
    private static final int PICK = 1, MIC = 2;
    private static final long AWAY = 30 * 60 * 1000L;
    private static int crashes;

    private WebView web;
    private Icerik icerik;
    private TextToSpeech tts;
    private volatile String langs = "";
    private volatile boolean ttsDone;
    private SpeechRecognizer ear;
    private String earLang;
    private ValueCallback<Uri[]> picked;
    private Uri shot;
    private long leftAt;

    @Override protected void onCreate(Bundle state) {
        super.onCreate(state);
        icerik = new Icerik(this);
        icerik.sec();
        FrameLayout root = new FrameLayout(this);
        web = new WebView(this);
        web.setBackgroundColor(getColor(R.color.zemin));
        root.setBackgroundColor(getColor(R.color.zemin));
        root.addView(web);
        root.setOnApplyWindowInsetsListener((v, in) -> {
            if (Build.VERSION.SDK_INT >= 30) {
                Insets i = in.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
                v.setPadding(i.left, i.top, i.right, i.bottom);
                return WindowInsets.CONSUMED;
            }
            v.setPadding(in.getSystemWindowInsetLeft(), in.getSystemWindowInsetTop(), in.getSystemWindowInsetRight(), in.getSystemWindowInsetBottom());
            return in.consumeSystemWindowInsets();
        });
        setContentView(root);

        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setAllowFileAccess(false);
        s.setTextZoom(100);
        web.setOverScrollMode(WebView.OVER_SCROLL_NEVER);
        web.addJavascriptInterface(new Kopru(), "MinikAndroid");
        web.setWebViewClient(new WebViewClient() {
            @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
                Uri u = r.getUrl();
                WebResourceResponse f = HOST.equals(u.getHost()) ? icerik.ac(u.getPath()) : null;
                /* Uygulama dışındaki hiçbir adrese istek gitmez */
                return f != null ? f : new WebResourceResponse("text/plain", "utf-8", 404, "Yok", null, new ByteArrayInputStream(new byte[0]));
            }
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) { return !HOST.equals(r.getUrl().getHost()); }
            @Override public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) { web = null; root.removeView(v); v.destroy(); if (++crashes > 3) finish(); else recreate(); return true; }
        });
        web.setWebChromeClient(new WebChromeClient() {
            @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) { choose(cb); return true; }
        });
        web.loadUrl(HOME);

        tts = new TextToSpeech(getApplicationContext(), ok -> runOnUiThread(() -> voices(ok)));
        tts.setOnUtteranceProgressListener(new UtteranceProgressListener() {
            @Override public void onStart(String id) { }
            @Override public void onDone(String id) { tell("okundu", JSONObject.quote(id)); }
            @Override public void onError(String id) { tell("okundu", JSONObject.quote(id)); }
            @Override public void onStop(String id, boolean cut) { tell("okundu", JSONObject.quote(id)); }
        });
    }

    @Override protected void onStart() {
        super.onStart();
        /* Uzun aradan sonra dönülünce inen yeni sürüm açılır; kısa aralarda oyun bölünmez */
        if (leftAt > 0 && SystemClock.elapsedRealtime() - leftAt > AWAY && icerik.bekliyor() && web != null) { icerik.sec(); web.loadUrl(HOME); }
        leftAt = 0;
        if (web != null) web.onResume();
        if (ttsDone && tts != null) voices(TextToSpeech.SUCCESS);
        icerik.denetle();
    }

    @Override protected void onStop() {
        super.onStop();
        leftAt = SystemClock.elapsedRealtime();
        if (tts != null) tts.stop();
        stopEar();
        if (web != null) web.onPause();
    }

    @Override protected void onDestroy() {
        if (tts != null) tts.shutdown();
        stopEar();
        if (web != null) { web.destroy(); web = null; }
        super.onDestroy();
    }

    @Override public void onBackPressed() { if (web != null && web.canGoBack()) web.goBack(); else super.onBackPressed(); }

    /** Sayfaya haber verir: Cihaz.on(tür, veri) */
    private void tell(String kind, String json) {
        runOnUiThread(() -> { if (web != null) web.evaluateJavascript("globalThis.Cihaz&&Cihaz.on(" + JSONObject.quote(kind) + "," + json + ")", null); });
    }

    /* ---------- Okuma sesi ---------- */
    private static Locale locale(String lang) { return lang.startsWith("tr") ? new Locale("tr", "TR") : Locale.US; }

    private void voices(int ok) {
        String l = "";
        if (ok == TextToSpeech.SUCCESS && tts != null) for (String k : new String[] {"tr", "en"}) if (tts.isLanguageAvailable(locale(k)) >= TextToSpeech.LANG_AVAILABLE) l += (l.isEmpty() ? "" : ",") + k;
        langs = l;
        ttsDone = true;
    }

    /* ---------- Konuşma tanıma ---------- */
    private void heard(ArrayList<String> alts, String error) {
        JSONObject o = new JSONObject();
        try { o.put("alts", new JSONArray(alts == null ? new ArrayList<String>() : alts)); o.put("error", error); } catch (JSONException e) { throw new IllegalStateException(e); }
        tell("duydum", o.toString());
    }

    private void stopEar() { if (ear != null) { ear.cancel(); ear.destroy(); ear = null; } }

    private void listen(String lang) {
        stopEar();
        if (checkSelfPermission(Manifest.permission.RECORD_AUDIO) != PackageManager.PERMISSION_GRANTED) { earLang = lang; requestPermissions(new String[] {Manifest.permission.RECORD_AUDIO}, MIC); return; }
        final SpeechRecognizer me = ear = SpeechRecognizer.createSpeechRecognizer(this);
        me.setRecognitionListener(new RecognitionListener() {
            private void end(ArrayList<String> alts, String error) { if (ear != me) return; stopEar(); heard(alts, error); }
            @Override public void onResults(Bundle b) { ArrayList<String> l = b.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION); end(l, l == null || l.isEmpty() ? "no-speech" : ""); }
            @Override public void onError(int e) {
                end(null, e == SpeechRecognizer.ERROR_NETWORK || e == SpeechRecognizer.ERROR_NETWORK_TIMEOUT || e == SpeechRecognizer.ERROR_SERVER ? "network"
                    : e == SpeechRecognizer.ERROR_INSUFFICIENT_PERMISSIONS ? "not-allowed" : e == SpeechRecognizer.ERROR_AUDIO ? "audio-capture" : e == 12 || e == 13 ? "language" : "no-speech");
            }
            @Override public void onReadyForSpeech(Bundle b) { }
            @Override public void onBeginningOfSpeech() { }
            @Override public void onRmsChanged(float f) { }
            @Override public void onBufferReceived(byte[] b) { }
            @Override public void onEndOfSpeech() { }
            @Override public void onPartialResults(Bundle b) { }
            @Override public void onEvent(int t, Bundle b) { }
        });
        me.startListening(new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH)
            .putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM)
            .putExtra(RecognizerIntent.EXTRA_LANGUAGE, lang).putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, 5));
    }

    @Override public void onRequestPermissionsResult(int code, String[] names, int[] got) {
        if (code != MIC || earLang == null) return;
        String l = earLang;
        earLang = null;
        if (got.length > 0 && got[0] == PackageManager.PERMISSION_GRANTED) listen(l); else heard(null, "not-allowed");
    }

    /* ---------- Fotoğraf seç ya da çek ---------- */
    private void choose(ValueCallback<Uri[]> cb) {
        if (picked != null) picked.onReceiveValue(null);
        picked = cb;
        shot = Foto.yeni(this);
        Intent camera = new Intent(MediaStore.ACTION_IMAGE_CAPTURE).putExtra(MediaStore.EXTRA_OUTPUT, shot).addFlags(Intent.FLAG_GRANT_WRITE_URI_PERMISSION | Intent.FLAG_GRANT_READ_URI_PERMISSION);
        Intent files = new Intent(Intent.ACTION_GET_CONTENT).addCategory(Intent.CATEGORY_OPENABLE).setType("image/*");
        try { startActivityForResult(Intent.createChooser(files, "Fotoğraf seç ya da çek").putExtra(Intent.EXTRA_INITIAL_INTENTS, new Intent[] {camera}), PICK); }
        catch (android.content.ActivityNotFoundException e) { picked = null; cb.onReceiveValue(null); }
    }

    @Override protected void onActivityResult(int code, int result, Intent data) {
        if (code != PICK || picked == null) return;
        Uri u = result != RESULT_OK ? null : data != null && data.getData() != null ? data.getData() : Foto.dolu(this, shot) ? shot : null;
        picked.onReceiveValue(u == null ? null : new Uri[] {u});
        picked = null;
    }

    /** Sayfanın çağırabildikleri. Yalnızca kendi dosyalarımız yüklendiği için başka bir site bunlara erişemez. */
    private class Kopru {
        @JavascriptInterface public String diller() { return langs; }
        @JavascriptInterface public void oku(String id, String text, String lang) {
            runOnUiThread(() -> {
                if (tts == null) return;
                tts.setLanguage(locale(lang));
                tts.setSpeechRate(lang.startsWith("tr") ? .95f : .8f);
                tts.setPitch(1.05f);
                if (tts.speak(text, TextToSpeech.QUEUE_FLUSH, null, id) != TextToSpeech.SUCCESS) tell("okundu", JSONObject.quote(id));
            });
        }
        @JavascriptInterface public void sus() { runOnUiThread(() -> { if (tts != null) tts.stop(); }); }
        @JavascriptInterface public boolean dinler() { return SpeechRecognizer.isRecognitionAvailable(MainActivity.this); }
        @JavascriptInterface public void dinle(String lang) { runOnUiThread(() -> listen(lang)); }
        @JavascriptInterface public void birak() { runOnUiThread(() -> stopEar()); }
        @JavascriptInterface public void hazir() { icerik.acildi(); }
        @JavascriptInterface public void sesAyari() {
            runOnUiThread(() -> { try { startActivity(new Intent("com.android.settings.TTS_SETTINGS")); } catch (RuntimeException e) { startActivity(new Intent(android.provider.Settings.ACTION_SETTINGS)); } });
        }
        @JavascriptInterface public String durum() {
            try { return new JSONObject().put("apk", icerik.apk).put("icerik", icerik.surum()).put("guncelleme", icerik.durum).put("sesHazir", ttsDone).toString(); }
            catch (JSONException e) { throw new IllegalStateException(e); }
        }
    }
}
