package com.minikokul.app;

import android.content.Context;
import android.content.SharedPreferences;
import android.webkit.WebResourceResponse;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.Collections;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import java.util.zip.ZipEntry;
import java.util.zip.ZipInputStream;

/**
 * Oyun dosyaları. APK'nın içinde bir kopya vardır; main dalına yeni bir şey gönderilince arkada iner ve bir sonraki
 * açılışta kullanılır. Yeni sürüm iki kez açılamazsa bırakılır ve APK'nın içindekine dönülür.
 */
class Icerik {
    /** Depo numarası; deponun adı değişse de aynı kalır. */
    static final String DEPO = "https://api.github.com/repositories/1509011112";
    private static final Pattern WANTED = Pattern.compile("index\\.html|manifest\\.webmanifest|(css|js|icons|fonts)/[A-Za-z0-9_-][A-Za-z0-9._-]*");
    private static final Pattern LINKED = Pattern.compile("(?:src|href)=\"((?:css|js)/[^\"]+)\"");
    private static final long MAX = 30L * 1024 * 1024, OFTEN = 60 * 60 * 1000L;

    final String apk;
    /** guncel, hazir, kapali (depo açık değil), yok (henüz bakılamadı) */
    volatile String durum = "yok";
    private final Context c;
    private final String base, bundled;
    private final SharedPreferences p;
    private final File folder;
    private volatile String active = "";
    private volatile boolean busy;

    Icerik(Context c) { this(c, DEPO); }
    Icerik(Context c, String base) {
        this.c = c.getApplicationContext();
        this.base = base;
        p = c.getSharedPreferences("icerik", Context.MODE_PRIVATE);
        folder = new File(c.getFilesDir(), "web");
        try {
            apk = c.getPackageManager().getPackageInfo(c.getPackageName(), 0).versionName;
            bundled = new String(read(c.getAssets().open("surum.txt"), 100), "UTF-8").trim();
        } catch (Exception e) { throw new IllegalStateException(e); }
    }

    String surum() { return active.isEmpty() ? bundled : active; }
    boolean bekliyor() { return !p.getString("yeni", "").isEmpty(); }

    /** Açılışta hangi kopyanın kullanılacağını seçer. */
    synchronized void sec() {
        SharedPreferences.Editor e = p.edit();
        String now = p.getString("web", ""), next = p.getString("yeni", "");
        int fails = p.getInt("deneme", 0);
        if (!bundled.equals(p.getString("apk", ""))) { now = next = ""; fails = 0; e.putString("kotu", ""); }
        if (!now.isEmpty() && fails >= 2) { e.putString("kotu", now); now = ""; fails = 0; }
        if (!next.isEmpty() && new File(folder, next).isDirectory()) { now = next; fails = 0; }
        if (!now.isEmpty() && !new File(new File(folder, now), "index.html").isFile()) now = "";
        e.putString("apk", bundled).putString("web", now).putString("yeni", "").putInt("deneme", fails + 1).commit();
        active = now;
        File[] all = folder.listFiles();
        if (all != null) for (File f : all) if (!f.getName().equals(now)) drop(f);
    }

    /** Sayfa sorunsuz açıldı. */
    void acildi() { p.edit().putInt("deneme", 0).apply(); }

    WebResourceResponse ac(String path) {
        String n = path == null || path.equals("/") ? "index.html" : path.substring(1);
        if (!WANTED.matcher(n).matches()) return null;
        try {
            InputStream in = active.isEmpty() ? c.getAssets().open("web/" + n) : new FileInputStream(new File(new File(folder, active), n));
            WebResourceResponse r = new WebResourceResponse(type(n), "utf-8", in);
            r.setResponseHeaders(Collections.singletonMap("Cache-Control", "no-store"));
            return r;
        } catch (IOException e) { return null; }
    }
    private static String type(String n) {
        String x = n.substring(n.lastIndexOf('.') + 1);
        switch (x) {
            case "html": return "text/html";
            case "css": return "text/css";
            case "js": return "text/javascript";
            case "svg": return "image/svg+xml";
            case "png": return "image/png";
            case "woff2": return "font/woff2";
            default: return "application/json";
        }
    }

    /** Saatte en çok bir kez yeni sürüme bakar. */
    void denetle() {
        long now = System.currentTimeMillis(), last = p.getLong("bakildi", 0);
        if (busy || (now >= last && now - last < OFTEN && !durum.equals("yok"))) return;
        busy = true;
        new Thread(() -> {
            try { durum = bak(); p.edit().putLong("bakildi", now).apply(); }
            catch (IOException | RuntimeException e) { android.util.Log.w("MinikOkul", "Güncellemeye bakılamadı: " + e); }
            finally { busy = false; }
        }, "guncelleme").start();
    }

    String bak() throws IOException {
        if (bekliyor()) return "hazir";
        HttpURLConnection h = get(base + "/commits/main", "application/vnd.github.sha");
        String sha;
        try {
            int code = h.getResponseCode();
            if (code == 404 || code == 401) return "kapali";
            if (code != 200) throw new IOException("HTTP " + code);
            sha = new String(read(h.getInputStream(), 200), "UTF-8").trim();
        } finally { h.disconnect(); }
        if (!sha.matches("[0-9a-f]{40}")) throw new IOException("Beklenmeyen cevap");
        if (sha.equals(surum()) || sha.equals(p.getString("kotu", ""))) return "guncel";
        File tmp = new File(folder, "indiriliyor");
        drop(tmp);
        h = get(base + "/zipball/" + sha, "application/vnd.github+json");
        try { if (h.getResponseCode() != 200) throw new IOException("HTTP " + h.getResponseCode()); unzip(h.getInputStream(), tmp); }
        finally { h.disconnect(); }
        check(tmp);
        synchronized (this) {
            File done = new File(folder, sha);
            drop(done);
            if (!tmp.renameTo(done)) throw new IOException("Taşınamadı");
            p.edit().putString("yeni", sha).commit();
        }
        return "hazir";
    }

    private static HttpURLConnection get(String url, String accept) throws IOException {
        HttpURLConnection h = (HttpURLConnection) new URL(url).openConnection();
        h.setConnectTimeout(15000);
        h.setReadTimeout(30000);
        h.setRequestProperty("Accept", accept);
        h.setRequestProperty("User-Agent", "MinikOkul");
        return h;
    }

    /** Yalnızca oyun dosyalarını çıkarır; en dıştaki klasör adı atılır. */
    static void unzip(InputStream in, File to) throws IOException {
        long total = 0;
        byte[] b = new byte[16384];
        try (ZipInputStream z = new ZipInputStream(in)) {
            for (ZipEntry e; (e = z.getNextEntry()) != null; ) {
                String n = e.getName().substring(e.getName().indexOf('/') + 1);
                if (e.isDirectory() || !WANTED.matcher(n).matches()) continue;
                File f = new File(to, n);
                f.getParentFile().mkdirs();
                try (FileOutputStream out = new FileOutputStream(f)) { for (int k; (k = z.read(b)) > 0; ) { if ((total += k) > MAX) throw new IOException("Çok büyük"); out.write(b, 0, k); } }
            }
        }
    }

    /** Sayfanın istediği bütün dosyalar gelmiş mi? */
    static void check(File d) throws IOException {
        String html = new String(read(new FileInputStream(new File(d, "index.html")), 1 << 20), "UTF-8");
        int n = 0;
        for (Matcher m = LINKED.matcher(html); m.find(); n++) if (new File(d, m.group(1)).length() == 0) throw new IOException("Eksik: " + m.group(1));
        if (n < 5) throw new IOException("Sayfa bozuk");
    }

    private static byte[] read(InputStream in, int max) throws IOException {
        try (InputStream i = in) {
            ByteArrayOutputStream o = new ByteArrayOutputStream();
            byte[] b = new byte[8192];
            for (int k; (k = i.read(b)) > 0; ) { o.write(b, 0, k); if (o.size() > max) throw new IOException("Çok uzun"); }
            return o.toByteArray();
        }
    }
    private static void drop(File f) { File[] l = f.listFiles(); if (l != null) for (File k : l) drop(k); f.delete(); }
}
