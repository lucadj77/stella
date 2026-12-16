package io.github.lucadj77.stella.folders;

import android.app.Activity;
import android.content.ContentResolver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.database.Cursor;
import android.net.Uri;
import android.os.Environment;
import android.print.PrintAttributes;
import android.print.PrintDocumentAdapter;
import android.print.PrintManager;
import android.provider.DocumentsContract;
import android.provider.DocumentsContract.Document;
import android.util.Base64;
import androidx.activity.result.ActivityResult;
import androidx.core.content.FileProvider;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.FileNotFoundException;
import java.io.InputStream;
import java.io.OutputStream;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

/**
 * Cartelle per la versione mobile di Stella (src/web/fs/native.ts). Tre tipi di radice:
 * "app" (cartella dei documenti dell'app), "data" (dati privati dell'app) e le cartelle scelte
 * con il selettore di sistema (Storage Access Framework), ricordate con un permesso persistente.
 * I percorsi sono relativi alla radice, con / come separatore; "" è la radice stessa.
 * Gli errori hanno come codice il nome dell'errore del browser: NotFoundError, TypeMismatchError,
 * NotAllowedError, AbortError.
 */
@CapacitorPlugin(name = "StellaFolders")
public class FoldersPlugin extends Plugin {

    private static final String PREFS = "stella.folders";

    /** Un file o una cartella trovati */
    private static class Info {

        String name;
        boolean dir;
        long size;
        long mtime;
        /** Solo SAF: l'id del documento */
        String docId;
    }

    private static class FolderException extends Exception {

        final String code;

        FolderException(String code, String message) {
            super(message);
            this.code = code;
        }
    }

    /** id del documento per "radice/percorso", per non cercare ogni volta fra i figli */
    private final Map<String, String> docIds = new HashMap<>();

    private SharedPreferences prefs() {
        return getContext().getSharedPreferences(PREFS, Context.MODE_PRIVATE);
    }

    // ——— Radici ———

    private File fileRoot(String root) {
        if ("app".equals(root)) {
            File d = getContext().getExternalFilesDir(Environment.DIRECTORY_DOCUMENTS);
            if (d == null) d = new File(getContext().getFilesDir(), "Documents");
            d.mkdirs();
            return d;
        }
        if ("data".equals(root)) {
            File d = new File(getContext().getFilesDir(), "stella");
            d.mkdirs();
            return d;
        }
        return null;
    }

    private Uri treeOf(String root) throws FolderException {
        String saved = prefs().getString(root, null);
        if (saved == null) throw new FolderException("NotFoundError", "unknown folder " + root);
        return Uri.parse(saved.split("\n", 2)[0]);
    }

    private static String[] parts(String path) {
        if (path == null || path.isEmpty()) return new String[0];
        String clean = path.replaceAll("^/+|/+$", "");
        return clean.isEmpty() ? new String[0] : clean.split("/+");
    }

    private static String parentOf(String path) {
        String[] p = parts(path);
        StringBuilder b = new StringBuilder();
        for (int i = 0; i < p.length - 1; i++) {
            if (i > 0) b.append('/');
            b.append(p[i]);
        }
        return b.toString();
    }

    private static String nameOf(String path) {
        String[] p = parts(path);
        return p.length == 0 ? "" : p[p.length - 1];
    }

    // ——— File normali (radici app e data) ———

    private File fileAt(File base, String path) {
        File f = base;
        for (String p : parts(path)) f = new File(f, p);
        return f;
    }

    private static Info fileInfo(File f) {
        Info i = new Info();
        i.name = f.getName();
        i.dir = f.isDirectory();
        i.size = i.dir ? 0 : f.length();
        i.mtime = f.lastModified();
        return i;
    }

    // ——— Storage Access Framework (cartelle scelte) ———

    private static final String[] COLUMNS = {
        Document.COLUMN_DOCUMENT_ID,
        Document.COLUMN_DISPLAY_NAME,
        Document.COLUMN_MIME_TYPE,
        Document.COLUMN_SIZE,
        Document.COLUMN_LAST_MODIFIED
    };

    private static Info rowInfo(Cursor c) {
        Info i = new Info();
        i.docId = c.getString(0);
        i.name = c.getString(1);
        i.dir = Document.MIME_TYPE_DIR.equals(c.getString(2));
        i.size = c.isNull(3) ? 0 : c.getLong(3);
        i.mtime = c.isNull(4) ? 0 : c.getLong(4);
        return i;
    }

    private Info[] children(Uri tree, String docId) throws FolderException {
        ContentResolver r = getContext().getContentResolver();
        Uri uri = DocumentsContract.buildChildDocumentsUriUsingTree(tree, docId);
        try (Cursor c = r.query(uri, COLUMNS, null, null, null)) {
            if (c == null) throw new FolderException("NotFoundError", docId);
            Info[] out = new Info[c.getCount()];
            int n = 0;
            while (c.moveToNext()) out[n++] = rowInfo(c);
            return out;
        } catch (SecurityException e) {
            throw new FolderException("NotAllowedError", e.getMessage());
        }
    }

    private Info docInfo(Uri tree, String docId) throws FolderException {
        ContentResolver r = getContext().getContentResolver();
        Uri uri = DocumentsContract.buildDocumentUriUsingTree(tree, docId);
        try (Cursor c = r.query(uri, COLUMNS, null, null, null)) {
            if (c == null || !c.moveToFirst()) throw new FolderException("NotFoundError", docId);
            return rowInfo(c);
        } catch (SecurityException e) {
            throw new FolderException("NotAllowedError", e.getMessage());
        }
    }

    /** Il documento al percorso, cercando fra i figli una cartella alla volta */
    private Info safAt(String root, String path) throws FolderException {
        Uri tree = treeOf(root);
        String[] p = parts(path);
        String docId = DocumentsContract.getTreeDocumentId(tree);
        if (p.length == 0) {
            Info i = docInfo(tree, docId);
            i.dir = true;
            return i;
        }
        String key = root + "/" + String.join("/", p);
        String cached = docIds.get(key);
        if (cached != null) {
            try {
                return docInfo(tree, cached);
            } catch (FolderException e) {
                docIds.remove(key);
            }
        }
        StringBuilder sofar = new StringBuilder(root);
        Info found = null;
        for (String name : p) {
            if (found != null && !found.dir) throw new FolderException("TypeMismatchError", path);
            found = null;
            for (Info c : children(tree, docId)) {
                if (name.equals(c.name)) {
                    found = c;
                    break;
                }
            }
            if (found == null) throw new FolderException("NotFoundError", path);
            docId = found.docId;
            sofar.append('/').append(name);
            docIds.put(sofar.toString(), docId);
        }
        return found;
    }

    private void forgetCache(String root, String path) {
        String key = root + "/" + String.join("/", parts(path));
        docIds.keySet().removeIf(k -> k.equals(key) || k.startsWith(key + "/"));
    }

    // ——— Metodi ———

    private static JSObject infoJson(Info i) {
        JSObject o = new JSObject();
        o.put("name", i.name);
        o.put("dir", i.dir);
        o.put("size", i.size);
        o.put("mtime", i.mtime);
        return o;
    }

    private void fail(PluginCall call, Exception e) {
        if (e instanceof FolderException) call.reject(e.getMessage(), ((FolderException) e).code);
        else if (e instanceof FileNotFoundException) call.reject(e.getMessage(), "NotFoundError");
        else if (e instanceof SecurityException) call.reject(e.getMessage(), "NotAllowedError");
        else call.reject(String.valueOf(e.getMessage()), "UnknownError", e);
    }

    @PluginMethod
    public void roots(PluginCall call) {
        JSArray saved = new JSArray();
        for (Map.Entry<String, ?> e : prefs().getAll().entrySet()) {
            String[] v = String.valueOf(e.getValue()).split("\n", 2);
            JSObject o = new JSObject();
            o.put("id", e.getKey());
            o.put("name", v.length > 1 ? v[1] : "");
            saved.put(o);
        }
        JSObject res = new JSObject();
        res.put("app", fileRoot("app").getAbsolutePath());
        res.put("saved", saved);
        call.resolve(res);
    }

    @PluginMethod
    public void pick(PluginCall call) {
        Intent intent = new Intent(Intent.ACTION_OPEN_DOCUMENT_TREE);
        intent.addFlags(
            Intent.FLAG_GRANT_READ_URI_PERMISSION |
                Intent.FLAG_GRANT_WRITE_URI_PERMISSION |
                Intent.FLAG_GRANT_PERSISTABLE_URI_PERMISSION
        );
        startActivityForResult(call, intent, "picked");
    }

    @ActivityCallback
    private void picked(PluginCall call, ActivityResult result) {
        if (call == null) return;
        Intent data = result.getData();
        if (result.getResultCode() != Activity.RESULT_OK || data == null || data.getData() == null) {
            call.reject("cancelled", "AbortError");
            return;
        }
        Uri tree = data.getData();
        try {
            getContext()
                .getContentResolver()
                .takePersistableUriPermission(
                    tree,
                    Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_GRANT_WRITE_URI_PERMISSION
                );
            String name = docInfo(tree, DocumentsContract.getTreeDocumentId(tree)).name;
            // la stessa cartella scelta di nuovo tiene il suo id
            String id = null;
            for (Map.Entry<String, ?> e : prefs().getAll().entrySet()) {
                if (String.valueOf(e.getValue()).split("\n", 2)[0].equals(tree.toString())) id = e.getKey();
            }
            if (id == null) id = UUID.randomUUID().toString();
            prefs().edit().putString(id, tree + "\n" + name).apply();
            JSObject res = new JSObject();
            res.put("id", id);
            res.put("name", name);
            call.resolve(res);
        } catch (Exception e) {
            fail(call, e);
        }
    }

    @PluginMethod
    public void forget(PluginCall call) {
        String id = call.getString("root", "");
        String saved = prefs().getString(id, null);
        if (saved != null) {
            try {
                getContext()
                    .getContentResolver()
                    .releasePersistableUriPermission(
                        Uri.parse(saved.split("\n", 2)[0]),
                        Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_GRANT_WRITE_URI_PERMISSION
                    );
            } catch (SecurityException ignored) {}
            prefs().edit().remove(id).apply();
        }
        call.resolve();
    }

    @PluginMethod
    public void stat(PluginCall call) {
        String root = call.getString("root", "");
        String path = call.getString("path", "");
        try {
            File base = fileRoot(root);
            Info i;
            if (base != null) {
                File f = fileAt(base, path);
                if (!f.exists()) throw new FolderException("NotFoundError", path);
                i = fileInfo(f);
            } else i = safAt(root, path);
            call.resolve(infoJson(i));
        } catch (Exception e) {
            fail(call, e);
        }
    }

    @PluginMethod
    public void list(PluginCall call) {
        String root = call.getString("root", "");
        String path = call.getString("path", "");
        try {
            JSArray entries = new JSArray();
            File base = fileRoot(root);
            if (base != null) {
                File d = fileAt(base, path);
                if (!d.exists()) throw new FolderException("NotFoundError", path);
                if (!d.isDirectory()) throw new FolderException("TypeMismatchError", path);
                File[] files = d.listFiles();
                if (files != null) for (File f : files) entries.put(infoJson(fileInfo(f)));
            } else {
                Info d = safAt(root, path);
                if (!d.dir) throw new FolderException("TypeMismatchError", path);
                String prefix = root + (parts(path).length > 0 ? "/" + String.join("/", parts(path)) : "");
                for (Info c : children(treeOf(root), d.docId)) {
                    docIds.put(prefix + "/" + c.name, c.docId);
                    entries.put(infoJson(c));
                }
            }
            JSObject res = new JSObject();
            res.put("entries", entries);
            call.resolve(res);
        } catch (Exception e) {
            fail(call, e);
        }
    }

    private static byte[] readAll(InputStream in) throws java.io.IOException {
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        byte[] buf = new byte[65536];
        int n;
        while ((n = in.read(buf)) > 0) out.write(buf, 0, n);
        return out.toByteArray();
    }

    @PluginMethod
    public void read(PluginCall call) {
        String root = call.getString("root", "");
        String path = call.getString("path", "");
        try {
            byte[] data;
            File base = fileRoot(root);
            if (base != null) {
                File f = fileAt(base, path);
                if (!f.exists()) throw new FolderException("NotFoundError", path);
                if (f.isDirectory()) throw new FolderException("TypeMismatchError", path);
                try (InputStream in = new FileInputStream(f)) {
                    data = readAll(in);
                }
            } else {
                Info i = safAt(root, path);
                if (i.dir) throw new FolderException("TypeMismatchError", path);
                Uri uri = DocumentsContract.buildDocumentUriUsingTree(treeOf(root), i.docId);
                try (InputStream in = getContext().getContentResolver().openInputStream(uri)) {
                    if (in == null) throw new FolderException("NotFoundError", path);
                    data = readAll(in);
                }
            }
            JSObject res = new JSObject();
            res.put("data", Base64.encodeToString(data, Base64.NO_WRAP));
            call.resolve(res);
        } catch (Exception e) {
            fail(call, e);
        }
    }

    @PluginMethod
    public void write(PluginCall call) {
        String root = call.getString("root", "");
        String path = call.getString("path", "");
        byte[] data = Base64.decode(call.getString("data", ""), Base64.NO_WRAP);
        try {
            File base = fileRoot(root);
            if (base != null) {
                File f = fileAt(base, path);
                if (f.isDirectory()) throw new FolderException("TypeMismatchError", path);
                if (!f.getParentFile().isDirectory()) throw new FolderException("NotFoundError", path);
                try (OutputStream out = new FileOutputStream(f)) {
                    out.write(data);
                }
            } else {
                Uri tree = treeOf(root);
                Uri uri;
                try {
                    Info i = safAt(root, path);
                    if (i.dir) throw new FolderException("TypeMismatchError", path);
                    uri = DocumentsContract.buildDocumentUriUsingTree(tree, i.docId);
                } catch (FolderException e) {
                    if (!"NotFoundError".equals(e.code)) throw e;
                    Info parent = safAt(root, parentOf(path));
                    if (!parent.dir) throw new FolderException("TypeMismatchError", path);
                    uri = DocumentsContract.createDocument(
                        getContext().getContentResolver(),
                        DocumentsContract.buildDocumentUriUsingTree(tree, parent.docId),
                        "application/octet-stream",
                        nameOf(path)
                    );
                    if (uri == null) throw new FolderException("NotAllowedError", path);
                }
                // "wt": scrive da capo, togliendo quello che c'era
                try (OutputStream out = getContext().getContentResolver().openOutputStream(uri, "wt")) {
                    if (out == null) throw new FolderException("NotAllowedError", path);
                    out.write(data);
                }
            }
            call.resolve();
        } catch (Exception e) {
            fail(call, e);
        }
    }

    @PluginMethod
    public void mkdir(PluginCall call) {
        String root = call.getString("root", "");
        String path = call.getString("path", "");
        try {
            File base = fileRoot(root);
            if (base != null) {
                File d = fileAt(base, path);
                if (d.isDirectory()) {
                    call.resolve();
                    return;
                }
                if (!d.mkdir()) throw new FolderException("NotFoundError", path);
            } else {
                try {
                    if (safAt(root, path).dir) {
                        call.resolve();
                        return;
                    }
                    throw new FolderException("TypeMismatchError", path);
                } catch (FolderException e) {
                    if (!"NotFoundError".equals(e.code)) throw e;
                }
                Uri tree = treeOf(root);
                Info parent = safAt(root, parentOf(path));
                Uri made = DocumentsContract.createDocument(
                    getContext().getContentResolver(),
                    DocumentsContract.buildDocumentUriUsingTree(tree, parent.docId),
                    Document.MIME_TYPE_DIR,
                    nameOf(path)
                );
                if (made == null) throw new FolderException("NotAllowedError", path);
            }
            call.resolve();
        } catch (Exception e) {
            fail(call, e);
        }
    }

    private static boolean deleteTree(File f) {
        File[] kids = f.listFiles();
        if (kids != null) for (File k : kids) deleteTree(k);
        return f.delete();
    }

    @PluginMethod
    public void remove(PluginCall call) {
        String root = call.getString("root", "");
        String path = call.getString("path", "");
        boolean recursive = Boolean.TRUE.equals(call.getBoolean("recursive", false));
        try {
            File base = fileRoot(root);
            if (base != null) {
                File f = fileAt(base, path);
                if (!f.exists()) throw new FolderException("NotFoundError", path);
                String[] kids = f.list();
                if (f.isDirectory() && kids != null && kids.length > 0 && !recursive)
                    throw new FolderException("InvalidModificationError", path);
                if (!deleteTree(f)) throw new FolderException("NotAllowedError", path);
            } else {
                Info i = safAt(root, path);
                if (i.dir && !recursive && children(treeOf(root), i.docId).length > 0)
                    throw new FolderException("InvalidModificationError", path);
                DocumentsContract.deleteDocument(
                    getContext().getContentResolver(),
                    DocumentsContract.buildDocumentUriUsingTree(treeOf(root), i.docId)
                );
                forgetCache(root, path);
            }
            call.resolve();
        } catch (Exception e) {
            fail(call, e);
        }
    }

    // Condividi (file esportati): il foglio di condivisione di Android

    /** Stampa di Android con la pagina dell'app; da lì si salva anche il PDF */
    @PluginMethod
    public void print(PluginCall call) {
        String title = call.getString("title", "Stella");
        getBridge().executeOnMainThread(() -> {
            try {
                PrintManager pm = (PrintManager) getContext().getSystemService(Context.PRINT_SERVICE);
                PrintDocumentAdapter adapter = getBridge().getWebView().createPrintDocumentAdapter(title);
                pm.print(title, adapter, new PrintAttributes.Builder().setMinMargins(PrintAttributes.Margins.NO_MARGINS).build());
                JSObject ret = new JSObject();
                ret.put("done", true);
                call.resolve(ret);
            } catch (Exception e) {
                call.reject(e.getMessage());
            }
        });
    }

    @PluginMethod
    public void share(PluginCall call) {
        String root = call.getString("root", "");
        String path = call.getString("path", "");
        try {
            Uri uri;
            File base = fileRoot(root);
            if (base != null) {
                File f = fileAt(base, path);
                if (!f.isFile()) throw new FolderException("NotFoundError", path);
                uri = FileProvider.getUriForFile(
                    getContext(), getContext().getPackageName() + ".fileprovider", f
                );
            } else {
                Info i = safAt(root, path);
                uri = DocumentsContract.buildDocumentUriUsingTree(treeOf(root), i.docId);
            }
            String type = getContext().getContentResolver().getType(uri);
            Intent send = new Intent(Intent.ACTION_SEND);
            send.setType(type != null ? type : "application/octet-stream");
            send.putExtra(Intent.EXTRA_STREAM, uri);
            send.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
            Intent chooser = Intent.createChooser(send, nameOf(path));
            chooser.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            getContext().startActivity(chooser);
            JSObject out = new JSObject();
            out.put("done", true);
            call.resolve(out);
        } catch (Exception e) {
            fail(call, e);
        }
    }

    // Segreti (token di Google per StellaSync): preferenze private dell'app, che le altre app
    // non possono leggere

    private SharedPreferences secrets() {
        return getContext().getSharedPreferences("stella.secrets", Context.MODE_PRIVATE);
    }

    @PluginMethod
    public void secretGet(PluginCall call) {
        String key = call.getString("key");
        if (key == null) {
            call.reject("key required", "TypeError");
            return;
        }
        JSObject out = new JSObject();
        String value = secrets().getString(key, null);
        out.put("value", value == null ? JSObject.NULL : value);
        call.resolve(out);
    }

    @PluginMethod
    public void secretSet(PluginCall call) {
        String key = call.getString("key");
        if (key == null) {
            call.reject("key required", "TypeError");
            return;
        }
        String value = call.getString("value");
        SharedPreferences.Editor e = secrets().edit();
        if (value == null) e.remove(key);
        else e.putString(key, value);
        e.apply();
        call.resolve();
    }
}
