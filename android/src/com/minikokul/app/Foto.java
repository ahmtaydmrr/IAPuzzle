package com.minikokul.app;

import android.content.ContentProvider;
import android.content.ContentValues;
import android.content.Context;
import android.database.Cursor;
import android.database.MatrixCursor;
import android.net.Uri;
import android.os.ParcelFileDescriptor;
import android.provider.OpenableColumns;

import java.io.File;
import java.io.FileNotFoundException;

/** Kamera uygulamasının çektiği fotoğrafı bırakacağı geçici yer. Yalnızca izin verilen uygulama erişir. */
public class Foto extends ContentProvider {
    private static File folder(Context c) { File d = new File(c.getCacheDir(), "foto"); d.mkdirs(); return d; }
    private static File file(Context c, Uri u) { String n = u.getLastPathSegment(); if (n == null || !n.matches("\\d+\\.jpg")) throw new SecurityException("Geçersiz ad"); return new File(folder(c), n); }

    /** Eskileri siler, yeni ve boş bir adres verir. */
    static Uri yeni(Context c) {
        File[] old = folder(c).listFiles();
        if (old != null) for (File f : old) f.delete();
        return Uri.parse("content://com.minikokul.app.foto/" + System.currentTimeMillis() + ".jpg");
    }
    static boolean dolu(Context c, Uri u) { return u != null && file(c, u).length() > 0; }

    @Override public boolean onCreate() { return true; }
    @Override public String getType(Uri u) { return "image/jpeg"; }
    @Override public ParcelFileDescriptor openFile(Uri u, String mode) throws FileNotFoundException { return ParcelFileDescriptor.open(file(getContext(), u), ParcelFileDescriptor.parseMode(mode)); }
    @Override public Cursor query(Uri u, String[] cols, String s, String[] a, String o) {
        File f = file(getContext(), u);
        String[] c = cols != null ? cols : new String[] {OpenableColumns.DISPLAY_NAME, OpenableColumns.SIZE};
        Object[] row = new Object[c.length];
        for (int i = 0; i < c.length; i++) row[i] = OpenableColumns.DISPLAY_NAME.equals(c[i]) ? f.getName() : OpenableColumns.SIZE.equals(c[i]) ? (Object) f.length() : null;
        MatrixCursor m = new MatrixCursor(c, 1);
        m.addRow(row);
        return m;
    }
    @Override public Uri insert(Uri u, ContentValues v) { throw new UnsupportedOperationException(); }
    @Override public int delete(Uri u, String s, String[] a) { throw new UnsupportedOperationException(); }
    @Override public int update(Uri u, ContentValues v, String s, String[] a) { throw new UnsupportedOperationException(); }
}
