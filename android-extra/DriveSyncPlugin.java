package be.maatkaart.app;

import android.app.Activity;
import android.content.ContentResolver;
import android.content.Intent;
import android.database.Cursor;
import android.net.Uri;
import android.provider.OpenableColumns;
import androidx.activity.result.ActivityResult;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;

/** Een gedeeld bestand (bv. op Google Drive) kiezen via de Android-bestandskiezer, en lezen/schrijven. */
@CapacitorPlugin(name = "DriveSync")
public class DriveSyncPlugin extends Plugin {
  private static final int RW = Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_GRANT_WRITE_URI_PERMISSION;

  @PluginMethod
  public void pick(PluginCall call) {
    boolean create = "create".equals(call.getString("mode", "open"));
    Intent i = new Intent(create ? Intent.ACTION_CREATE_DOCUMENT : Intent.ACTION_OPEN_DOCUMENT);
    i.addCategory(Intent.CATEGORY_OPENABLE);
    i.addFlags(RW | Intent.FLAG_GRANT_PERSISTABLE_URI_PERMISSION);
    if (create) {
      i.setType("application/json");
      i.putExtra(Intent.EXTRA_TITLE, call.getString("name", "maatkaart-gedeeld.json"));
    } else {
      i.setType("*/*");
      i.putExtra(Intent.EXTRA_MIME_TYPES, new String[] {"application/json", "text/plain", "application/octet-stream"});
    }
    startActivityForResult(call, i, "picked");
  }

  @ActivityCallback
  private void picked(PluginCall call, ActivityResult result) {
    if (call == null) return;
    if (result.getResultCode() != Activity.RESULT_OK || result.getData() == null || result.getData().getData() == null) {
      call.reject("geannuleerd");
      return;
    }
    Uri u = result.getData().getData();
    try {
      getContext().getContentResolver().takePersistableUriPermission(u, RW);
    } catch (Exception e) {
      call.reject("Geen blijvende schrijftoegang tot dit bestand: " + e.getMessage());
      return;
    }
    JSObject r = new JSObject();
    r.put("uri", u.toString());
    r.put("name", nameOf(u));
    call.resolve(r);
  }

  private String nameOf(Uri u) {
    try (Cursor c = getContext().getContentResolver().query(u, new String[] {OpenableColumns.DISPLAY_NAME}, null, null, null)) {
      if (c != null && c.moveToFirst()) return c.getString(0);
    } catch (Exception ignored) {}
    return "bestand";
  }

  @PluginMethod
  public void read(final PluginCall call) {
    final String s = call.getString("uri");
    if (s == null) { call.reject("geen bestand"); return; }
    new Thread(() -> {
      try (InputStream in = getContext().getContentResolver().openInputStream(Uri.parse(s))) {
        if (in == null) throw new Exception("bestand niet te openen");
        ByteArrayOutputStream bo = new ByteArrayOutputStream();
        byte[] buf = new byte[16384];
        int n;
        while ((n = in.read(buf)) > 0) bo.write(buf, 0, n);
        JSObject r = new JSObject();
        r.put("text", new String(bo.toByteArray(), StandardCharsets.UTF_8));
        call.resolve(r);
      } catch (SecurityException e) {
        call.reject("geen toegang meer", "NOACCESS");
      } catch (Exception e) {
        call.reject(String.valueOf(e.getMessage()));
      }
    }).start();
  }

  @PluginMethod
  public void write(final PluginCall call) {
    final String s = call.getString("uri");
    final String text = call.getString("text", "");
    if (s == null) { call.reject("geen bestand"); return; }
    new Thread(() -> {
      ContentResolver cr = getContext().getContentResolver();
      Uri u = Uri.parse(s);
      byte[] b = text.getBytes(StandardCharsets.UTF_8);
      Exception last = null;
      for (String mode : new String[] {"wt", "w"}) {
        try (OutputStream out = cr.openOutputStream(u, mode)) {
          if (out == null) throw new Exception("bestand niet te schrijven");
          out.write(b);
          out.flush();
          call.resolve();
          return;
        } catch (SecurityException e) {
          call.reject("geen toegang meer", "NOACCESS");
          return;
        } catch (Exception e) {
          last = e;
        }
      }
      call.reject(String.valueOf(last != null ? last.getMessage() : "schrijven mislukt"));
    }).start();
  }
}
