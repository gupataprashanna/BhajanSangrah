package org.bhajansangrah.app;

import android.content.Context;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import java.io.ByteArrayInputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.security.GeneralSecurityException;
import java.security.Signature;
import java.security.cert.CertificateFactory;
import java.util.zip.ZipEntry;
import java.util.zip.ZipInputStream;

/**
 * The app's pages: those inside the APK, or newer ones fetched from the website (android/pack_update.sh makes them).
 * New pages are used only when they are signed with the same key as the app itself. If they do not start twice,
 * the app goes back to the pages of the APK.
 */
class Pages {
    private static final int MAX_TRIES = 2;
    private static final long MAX_SIZE = 40L * 1024 * 1024;

    private final Context context;
    private final SharedPreferences saved;
    private final int build;
    // Read by the page while new pages are being fetched, so reading never waits for the download.
    private volatile int number;
    private volatile File folder; // null: the pages inside the APK

    Pages(Context context) {
        this.context = context.getApplicationContext();
        saved = context.getSharedPreferences("pages", Context.MODE_PRIVATE);
        build = Integer.parseInt(context.getString(R.string.build));
        number = saved.getInt("number", 0);
        folder = new File(root(), String.valueOf(number));
        int tries = saved.getInt("tries", 0);
        if (number <= build || tries >= MAX_TRIES || !new File(folder, "index.html").exists()) {
            number = build;
            folder = null;
            saved.edit().clear().apply();
        } else {
            saved.edit().putInt("tries", tries + 1).commit();
        }
        File[] all = root().listFiles();
        for (File old : all == null ? new File[0] : all) {
            if (!old.equals(folder)) {
                delete(old);
            }
        }
    }

    private File root() {
        return new File(context.getFilesDir(), "pages");
    }

    int number() {
        return number;
    }

    void keep() {
        saved.edit().putInt("tries", 0).apply();
    }

    /** A file of the newest pages. What they do not have, such as the songs, comes from the APK. */
    InputStream open(String path) throws IOException {
        File from = folder;
        if (from != null) {
            File file = inside(from, path);
            if (file.isFile()) {
                return new FileInputStream(file);
            }
        }
        return context.getAssets().open("www/" + path);
    }

    private static File inside(File folder, String path) throws IOException {
        File file = new File(folder, path).getCanonicalFile();
        if (!file.getPath().startsWith(folder.getCanonicalPath() + File.separator)) {
            throw new IOException("Outside the pages");
        }
        return file;
    }

    /** Fetches, checks and unpacks new pages. Nothing changes unless every step succeeds. */
    synchronized boolean fetch(String site, int wanted) {
        if (wanted <= number) {
            return false;
        }
        File fresh = new File(root(), "new");
        delete(fresh);
        try {
            byte[] zip = MainActivity.download(site + "app/pages-" + wanted + ".zip");
            byte[] signature = MainActivity.download(site + "app/pages-" + wanted + ".sig");
            if (!ours(zip, signature)) {
                throw new IOException("Not signed by us");
            }
            unpack(zip, fresh);
            try (InputStream in = new FileInputStream(new File(fresh, "number.txt"))) {
                if (!String.valueOf(wanted).equals(new String(MainActivity.readAll(in), StandardCharsets.UTF_8).trim())) {
                    throw new IOException("Another version");
                }
            }
            if (!new File(fresh, "index.html").isFile()) {
                throw new IOException("No first page");
            }
            File place = new File(root(), String.valueOf(wanted));
            delete(place);
            if (!fresh.renameTo(place)) {
                throw new IOException("Could not keep the pages");
            }
            saved.edit().putInt("number", wanted).putInt("tries", 1).commit();
            number = wanted;
            folder = place; // the old folder goes the next time the app opens
            return true;
        } catch (IOException | GeneralSecurityException | PackageManager.NameNotFoundException problem) {
            android.util.Log.w("BhajanSangrah", "Update: " + problem);
            delete(fresh);
            return false;
        }
    }

    @SuppressWarnings("deprecation")
    private boolean ours(byte[] data, byte[] signature) throws GeneralSecurityException, PackageManager.NameNotFoundException {
        byte[] certificate = context.getPackageManager()
                .getPackageInfo(context.getPackageName(), PackageManager.GET_SIGNATURES).signatures[0].toByteArray();
        Signature check = Signature.getInstance("SHA256withRSA");
        check.initVerify(CertificateFactory.getInstance("X.509")
                .generateCertificate(new ByteArrayInputStream(certificate)).getPublicKey());
        check.update(data);
        return check.verify(signature);
    }

    private static void unpack(byte[] zip, File into) throws IOException {
        long size = 0;
        byte[] buffer = new byte[16384];
        try (ZipInputStream in = new ZipInputStream(new ByteArrayInputStream(zip))) {
            for (ZipEntry entry; (entry = in.getNextEntry()) != null; ) {
                if (entry.isDirectory()) {
                    continue;
                }
                File file = inside(into, entry.getName());
                file.getParentFile().mkdirs();
                try (FileOutputStream out = new FileOutputStream(file)) {
                    for (int n; (n = in.read(buffer)) > 0; ) {
                        out.write(buffer, 0, n);
                        size += n;
                        if (size > MAX_SIZE) {
                            throw new IOException("Too large");
                        }
                    }
                }
            }
        }
    }

    private static void delete(File file) {
        File[] inside = file.listFiles();
        if (inside != null) {
            for (File one : inside) {
                delete(one);
            }
        }
        file.delete();
    }
}
