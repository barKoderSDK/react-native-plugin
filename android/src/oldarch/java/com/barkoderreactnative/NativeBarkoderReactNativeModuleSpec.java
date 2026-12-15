package com.barkoderreactnative;

import com.facebook.react.bridge.ReactApplicationContext;
import com.facebook.react.bridge.ReactContextBaseJavaModule;

// Old Architecture: a plain native module base under the name of the spec the New Architecture generates from
// src/NativeBarkoderReactNativeModule.ts, so BarkoderReactNativeModule extends either one directly
abstract class NativeBarkoderReactNativeModuleSpec extends ReactContextBaseJavaModule {
  NativeBarkoderReactNativeModuleSpec(ReactApplicationContext reactContext) {
    super(reactContext);
  }
}
