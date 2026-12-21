package com.barkoderreactnative;

import com.facebook.react.bridge.Arguments;
import com.facebook.react.bridge.UiThreadUtil;
import com.facebook.react.bridge.WritableMap;
import com.facebook.react.uimanager.ThemedReactContext;
import com.facebook.react.uimanager.UIManagerHelper;
import com.facebook.react.uimanager.events.Event;
import com.facebook.react.uimanager.events.EventDispatcher;

// An event of one BarkoderView, sent to the matching on... prop of BarkoderReactNativeViewNativeComponent
class BarkoderViewEvent extends Event<BarkoderViewEvent> {

  static final String CONFIG_CREATED = "topBarkoderConfigCreated";
  static final String RESULT = "topBarkoderResult";
  static final String CLOSE_BUTTON_TAPPED = "topCloseButtonTapped";
  static final String SCAN_LAYOUT_STATE_CHANGED = "topScanLayoutStateChanged";

  private final String eventName;
  private final WritableMap eventData;

  private BarkoderViewEvent(int surfaceId, int viewTag, String eventName, WritableMap eventData) {
    super(surfaceId, viewTag);

    this.eventName = eventName;
    this.eventData = eventData;
  }

  static void dispatch(BarkoderReactBarkoderView view, String eventName) {
    dispatch(view, eventName, Arguments.createMap());
  }

  static void dispatch(BarkoderReactBarkoderView view, String eventName, WritableMap eventData) {
    UiThreadUtil.runOnUiThread(() -> {
      // The view itself is created with the Activity, so its React context is kept separately
      ThemedReactContext reactContext = view.reactContext;
      int viewTag = view.getId();
      EventDispatcher dispatcher = UIManagerHelper.getEventDispatcherForReactTag(reactContext, viewTag);

      if (dispatcher != null) {
        dispatcher.dispatchEvent(new BarkoderViewEvent(reactContext.getSurfaceId(), viewTag, eventName, eventData));
      }
    });
  }

  @Override
  public String getEventName() {
    return eventName;
  }

  @Override
  public boolean canCoalesce() {
    // Dispatch every event one by one every time
    return false;
  }

  @Override
  protected WritableMap getEventData() {
    return eventData;
  }
}
