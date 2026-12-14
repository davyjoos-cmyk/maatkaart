package be.maatkaart.app;

import android.content.Context;
import android.print.PrintAttributes;
import android.print.PrintDocumentAdapter;
import android.print.PrintManager;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/** Drukt een HTML-pagina af via het Android-afdrukvenster (printer of "Opslaan als pdf"). */
@CapacitorPlugin(name = "Print")
public class PrintPlugin extends Plugin {
  private WebView printView; // referentie houden tot het afdrukken gestart is

  @PluginMethod
  public void print(PluginCall call) {
    final String html = call.getString("html");
    final String name = call.getString("name", "Meetblad");
    if (html == null) { call.reject("Geen inhoud"); return; }
    getActivity().runOnUiThread(() -> {
      try {
        WebView w = new WebView(getContext());
        w.getSettings().setJavaScriptEnabled(true);
        w.setWebViewClient(new WebViewClient() {
          private boolean done = false;
          @Override
          public void onPageFinished(WebView view, String url) {
            if (done) return;
            done = true;
            // even wachten zodat het script de lettergrootte kan aanpassen
            view.postDelayed(() -> {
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
                call.reject("Afdrukken lukte niet: " + e.getMessage());
              }
            }, 300);
          }
        });
        printView = w;
        w.loadDataWithBaseURL("https://localhost/", html, "text/html", "utf-8", null);
      } catch (Exception e) {
        call.reject("Afdrukken lukte niet: " + e.getMessage());
      }
    });
  }
}
