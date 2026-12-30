package be.maatkaart.app;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
  @Override
  public void onCreate(Bundle savedInstanceState) {
    registerPlugin(AppUpdatePlugin.class);
    registerPlugin(OcrPlugin.class);
    registerPlugin(PrintPlugin.class);
    registerPlugin(DriveSyncPlugin.class);
    super.onCreate(savedInstanceState);
  }
}
