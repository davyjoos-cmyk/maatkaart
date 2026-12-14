package be.maatkaart.app;

import android.content.Context;
import android.os.Handler;
import android.os.Looper;
import android.print.PrintAttributes;
import android.print.PrintDocumentAdapter;
import android.print.PrintManager;
import android.view.View;
import android.view.ViewGroup;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/** Drukt een HTML-pagina af via het Android-afdrukvenster (printer of "Opslaan als pdf"). */
@CapacitorPlugin(name = "Print")
public class PrintPlugin extends Plugin {
  private WebView printView; // blijft bestaan tot de volgende afdruk

  @PluginMethod
  public void print(PluginCall call) {
    final String html = call.getString("html");
    final String name = call.getString("name", "Meetblad");
    if (html == null) { call.reject("Geen inhoud"); return; }
    call.setKeepAlive(true);
    final Handler h = new Handler(Looper.getMainLooper());
    final boolean[] done = {false};
    h.post(() -> {
      try {
        final ViewGroup root = (ViewGroup) getActivity().getWindow().getDecorView();
        if (printView != null) { root.removeView(printView); printView.destroy(); }
        WebView w = new WebView(getActivity());
        w.getSettings().setJavaScriptEnabled(true);
        // onzichtbaar in het scherm hangen: sommige toestellen laden een losse WebView niet
        w.setLayoutParams(new ViewGroup.LayoutParams(1240, 1754));
        w.setVisibility(View.INVISIBLE);
        root.addView(w, 0);
        printView = w;
        w.setWebViewClient(new WebViewClient() {
          @Override
          public void onPageFinished(WebView view, String url) {
            if (done[0]) return;
            done[0] = true;
            h.postDelayed(() -> {
              try {
                PrintManager pm = (PrintManager) getActivity().getSystemService(Context.PRINT_SERVICE);
                PrintDocumentAdapter adapter = view.createPrintDocumentAdapter(name);
                PrintAttributes attrs = new PrintAttributes.Builder()
                    .setMediaSize(PrintAttributes.MediaSize.ISO_A4)
                    .setColorMode(PrintAttributes.COLOR_MODE_COLOR)
                    .build();
                pm.print(name, adapter, attrs);
                call.resolve();
              } catch (Exception e) {
                call.reject("Afdrukken lukte niet: " + e);
              } finally {
                call.setKeepAlive(false);
              }
            }, 400);
          }
        });
        w.loadDataWithBaseURL("https://localhost/", html, "text/html", "utf-8", null);
        h.postDelayed(() -> {
          if (!done[0]) { done[0] = true; call.reject("Pagina laadde niet"); call.setKeepAlive(false); }
        }, 6000);
      } catch (Exception e) {
        done[0] = true;
        call.reject("Afdrukken lukte niet: " + e);
        call.setKeepAlive(false);
      }
    });
  }
}
