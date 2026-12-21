package com.barkoderreactnative;

import android.app.Activity;

import com.barkoder.Barkoder;
import com.barkoder.BarkoderConfig;
import com.barkoder.BarkoderLog;
import com.facebook.react.uimanager.SimpleViewManager;
import com.facebook.react.uimanager.ThemedReactContext;
import com.facebook.react.uimanager.annotations.ReactProp;

import java.util.HashMap;
import java.util.Map;
import java.util.Objects;

/**
 * Creates the BarkoderView of BarkoderReactNativeViewNativeComponent. Its methods are in
 * BarkoderReactNativeModule. Both architectures set props through @ReactProp, as before the New Architecture
 * support: React Native's generated props delegate would handle style props differently (it crashes on a
 * percentage borderRadius, drops filter, and resets some removed styles to other values).
 */
@SuppressWarnings("NullableProblems") // To avoid androidX library
public class BarkoderReactNativeViewManager extends SimpleViewManager<BarkoderReactBarkoderView> {
  public static final String REACT_CLASS = "BarkoderReactNativeView";
  private static final String TAG = BarkoderReactNativeViewManager.class.getSimpleName();

  @Override
  public BarkoderReactBarkoderView createViewInstance(ThemedReactContext reactContext) {
    Activity currentActivity = reactContext.getCurrentActivity();

    BarkoderLog.d(TAG, "createViewInstance: " + currentActivity);
    BarkoderReactBarkoderView barkoderView = new BarkoderReactBarkoderView(
        currentActivity != null ? currentActivity : reactContext);
    barkoderView.reactContext = reactContext;

    return barkoderView;
  }

  @Override
  public String getName() {
    return REACT_CLASS;
  }

  @ReactProp(name = "licenseKey")
  public void setLicenseKey(BarkoderReactBarkoderView view, String licenseKey) {
    // React Native's New Architecture has paths that send all props again, licenseKey included (Android layout
    // animations, some mount paths): only a new key makes a new BarkoderConfig, as on iOS
    if (view.licenseKeySet && Objects.equals(view.licenseKey, licenseKey)) {
      return;
    }

    view.licenseKeySet = true;
    view.licenseKey = licenseKey;

    // Wait until the view is fully initialized
    view.post(() -> {
      view.config = new BarkoderConfig(view.getContext(), licenseKey,
          licenseCheckResult -> BarkoderLog.i(TAG, "License Info: " + Barkoder.GetLicenseInfo()));

      BarkoderLog.i(TAG, "dispatchConfigCreatedEvent");
      BarkoderViewEvent.dispatch(view, BarkoderViewEvent.CONFIG_CREATED);
    });
  }

  // Only the New Architecture on iOS reads it; declared so this view config matches the generated one
  @ReactProp(name = "hasLicenseKey")
  public void setHasLicenseKey(BarkoderReactBarkoderView view, boolean hasLicenseKey) {
  }

  // Plain java.util maps: MapBuilder is deprecated since React Native 0.83
  @Override
  public Map<String, Object> getExportedCustomDirectEventTypeConstants() {
    Map<String, Object> eventTypes = new HashMap<>();

    eventTypes.put(BarkoderViewEvent.CONFIG_CREATED, registrationName("onBarkoderConfigCreated"));
    eventTypes.put(BarkoderViewEvent.RESULT, registrationName("onBarkoderResult"));
    eventTypes.put(BarkoderViewEvent.CLOSE_BUTTON_TAPPED, registrationName("onCloseButtonTapped"));
    eventTypes.put(BarkoderViewEvent.SCAN_LAYOUT_STATE_CHANGED, registrationName("onScanLayoutStateChanged"));

    return eventTypes;
  }

  // Must be mutable, like MapBuilder's: React Native merges event maps into each other, and an immutable one
  // throws UnsupportedOperationException (BarkoderReactNativeView "not found in the UIManager" on 0.70)
  private static Map<String, Object> registrationName(String propName) {
    Map<String, Object> event = new HashMap<>();
    event.put("registrationName", propName);
    return event;
  }
}
