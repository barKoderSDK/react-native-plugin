package com.barkoderreactnative;

import com.facebook.react.TurboReactPackage;
import com.facebook.react.bridge.NativeModule;
import com.facebook.react.bridge.ReactApplicationContext;
import com.facebook.react.module.model.ReactModuleInfo;
import com.facebook.react.module.model.ReactModuleInfoProvider;
import com.facebook.react.uimanager.ViewManager;

import java.util.Collections;
import java.util.List;

// New Architecture on React Native 0.70-0.73, which don't have BaseReactPackage yet: the module is a
// TurboModule, created when JS first asks for it
@SuppressWarnings({"NullableProblems", "deprecation"}) // To avoid androidX library
public class BarkoderReactNativePackage extends TurboReactPackage {
  @Override
  public NativeModule getModule(String name, ReactApplicationContext reactContext) {
    return BarkoderReactNativeModule.NAME.equals(name) ? new BarkoderReactNativeModule(reactContext) : null;
  }

  // The package may be registered twice (by autolinking and by hand), which was harmless before this module existed
  @Override
  public ReactModuleInfoProvider getReactModuleInfoProvider() {
    return () -> Collections.singletonMap(BarkoderReactNativeModule.NAME, new ReactModuleInfo(
        BarkoderReactNativeModule.NAME,
        BarkoderReactNativeModule.class.getName(),
        true, // canOverrideExistingModule
        false, // needsEagerInit
        false, // hasConstants
        false, // isCxxModule
        true // isTurboModule
    ));
  }

  @SuppressWarnings("rawtypes")
  @Override
  public List<ViewManager> createViewManagers(ReactApplicationContext reactContext) {
    return Collections.singletonList(new BarkoderReactNativeViewManager());
  }
}
