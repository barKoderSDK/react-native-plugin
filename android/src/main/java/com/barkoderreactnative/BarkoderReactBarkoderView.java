package com.barkoderreactnative;

import android.content.Context;
import android.util.AttributeSet;

import com.barkoder.BarkoderView;
import com.facebook.react.uimanager.ThemedReactContext;

@SuppressWarnings("unused")
class BarkoderReactBarkoderView extends BarkoderView {

  // React context of the view (the view itself may be created with the Activity), set by the view manager
  ThemedReactContext reactContext;

  // The licenseKey this view's BarkoderConfig was made with, set by the view manager
  boolean licenseKeySet;
  String licenseKey;

  private final Runnable measureAndLayout = () -> {
    measure(
      MeasureSpec.makeMeasureSpec(getWidth(), MeasureSpec.EXACTLY),
      MeasureSpec.makeMeasureSpec(getHeight(), MeasureSpec.EXACTLY));
    layout(getLeft(), getTop(), getRight(), getBottom());
  };

  public BarkoderReactBarkoderView(Context context, boolean forceLegacyCameraEnabled) {
    super(context, forceLegacyCameraEnabled);
  }

  public BarkoderReactBarkoderView(Context context) {
    super(context);
  }

  public BarkoderReactBarkoderView(Context context, AttributeSet attrs) {
    super(context, attrs);
  }

  public BarkoderReactBarkoderView(Context context, AttributeSet attrs, int defStyleAttr) {
    super(context, attrs, defStyleAttr);
  }

  @Override
  public void requestLayout() {
    super.requestLayout();

    // There is bug with react native, that's why we are using this workaround for now
    // https://github.com/facebook/react-native/issues/17968
    post(measureAndLayout);
  }
}
