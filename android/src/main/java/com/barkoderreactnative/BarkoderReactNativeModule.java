package com.barkoderreactnative;

import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.util.Base64;
import android.util.Log;
import android.view.View;

import com.barkoder.Barkoder;
import com.barkoder.BarkoderConfig;
import com.barkoder.BarkoderHelper;
import com.barkoder.enums.BarkoderARHeaderShowMode;
import com.barkoder.enums.BarkoderARLocationType;
import com.barkoder.enums.BarkoderARMode;
import com.barkoder.enums.BarkoderCameraPosition;
import com.barkoder.enums.BarkoderResolution;
import com.barkoder.enums.BarkoderRoiCenterMark;
import com.barkoder.overlaymanager.BarkoderAROverlayRefresh;
import com.facebook.react.bridge.Arguments;
import com.facebook.react.bridge.Promise;
import com.facebook.react.bridge.ReactApplicationContext;
import com.facebook.react.bridge.ReactMethod;
import com.facebook.react.bridge.ReadableArray;
import com.facebook.react.bridge.UIManager;
import com.facebook.react.bridge.UiThreadUtil;
import com.facebook.react.bridge.WritableArray;
import com.facebook.react.bridge.WritableMap;
import com.facebook.react.module.annotations.ReactModule;
import com.facebook.react.uimanager.UIManagerHelper;

import org.json.JSONObject;

/**
 * The TurboModule behind the Barkoder JS class. Every method gets the native tag of a BarkoderView and
 * acts on that view; values come back through the Promise. It extends the spec generated from
 * src/NativeBarkoderReactNativeModule.ts directly (React Native reads the methods from the direct superclass when
 * TurboModules are off); the Old Architecture has a plain stand-in with the same name (src/oldarch).
 */
@SuppressWarnings("NullableProblems") // To avoid androidX library
@ReactModule(name = BarkoderReactNativeModule.NAME)
public class BarkoderReactNativeModule extends NativeBarkoderReactNativeModuleSpec {
  public static final String NAME = "BarkoderReactNativeModule";
  private static final String TAG = BarkoderReactNativeModule.class.getSimpleName();

  BarkoderReactNativeModule(ReactApplicationContext reactContext) {
    super(reactContext);
  }

  @Override
  public String getName() {
    return NAME;
  }

  // The package may be registered twice (by autolinking and by hand), which was harmless before this module existed
  @Override
  public boolean canOverrideExistingModule() {
    return true;
  }

  // region Methods

  @ReactMethod
  public void startScanning(double viewTag) {
    withView(viewTag, null, root ->
        root.startScanning((results, thumbnails, resultImage) -> {
          // Scanning results go to the view, so the JS of that view gets them
          WritableMap eventData = Arguments.createMap();
          eventData.putString("data", Util.barkoderResultsToJsonString(results, thumbnails, resultImage));
          BarkoderViewEvent.dispatch(root, BarkoderViewEvent.RESULT, eventData);
        }));
  }

  @ReactMethod
  public void scanImage(double viewTag, String base64, Promise promise) {
    withView(viewTag, promise, root -> {
      Bitmap image = null;
      try {
        byte[] imageData = Base64.decode(base64, Base64.DEFAULT);
        image = BitmapFactory.decodeByteArray(imageData, 0, imageData.length);
      } catch (IllegalArgumentException ignored) {
        // Not valid base64, rejected below
      }

      if (image == null) {
        reject(promise, BarkoderReactNativeErrors.IMAGE_NOT_DECODED, null);
        return;
      }

      // Each image scan answers through its own promise, so it never reaches the camera scan's results
      BarkoderHelper.scanImage(image, root.config, (results, thumbnails, resultImage) ->
          promise.resolve(Util.barkoderResultsToJsonString(results, thumbnails, resultImage)), root.getContext());
    });
  }

  @ReactMethod
  public void stopScanning(double viewTag) {
    withView(viewTag, null, root -> {
      stopScanning(root);
    });
  }

  @ReactMethod
  public void pauseScanning(double viewTag) {
    withView(viewTag, null, root -> {
      pauseScanning(root);
    });
  }

  @ReactMethod
  public void freezeScanning(double viewTag) {
    withView(viewTag, null, root -> {
      freezeScanning(root);
    });
  }

  @ReactMethod
  public void unfreezeScanning(double viewTag) {
    withView(viewTag, null, root -> {
      unfreezeScanning(root);
    });
  }

  @ReactMethod
  public void captureImage(double viewTag) {
    withView(viewTag, null, root -> {
      captureImage(root);
    });
  }

  @ReactMethod
  public void startCamera(double viewTag) {
    withView(viewTag, null, root -> {
      startCamera(root);
    });
  }

  @ReactMethod
  public void isFlashAvailable(double viewTag, Promise promise) {
    withView(viewTag, promise, root -> {
      isFlashAvailable(root, promise);
    });
  }

  @ReactMethod
  public void setFlashEnabled(double viewTag, boolean enabled) {
    withView(viewTag, null, root -> {
      setFlashEnabled(root, enabled);
    });
  }

  @ReactMethod
  public void setPreviewMirrored(double viewTag, boolean enabled) {
    withView(viewTag, null, root -> {
      setPreviewMirrored(root, enabled);
    });
  }

  @ReactMethod
  public void isPreviewMirrored(double viewTag, Promise promise) {
    withView(viewTag, promise, root -> {
      isPreviewMirrored(root, promise);
    });
  }

  @ReactMethod
  public void getMaxZoomFactor(double viewTag, Promise promise) {
    withView(viewTag, promise, root -> {
      getMaxZoomFactor(root, promise);
    });
  }

  @ReactMethod
  public void getCurrentZoomFactor(double viewTag, Promise promise) {
    withView(viewTag, promise, root -> {
      getCurrentZoomFactor(root, promise);
    });
  }

  @ReactMethod
  public void setZoomFactor(double viewTag, double zoomFactor) {
    withView(viewTag, null, root -> {
      setZoomFactor(root, zoomFactor);
    });
  }

  @ReactMethod
  public void getLocationLineColorHex(double viewTag, Promise promise) {
    withView(viewTag, promise, root -> {
      getLocationLineColorHex(root, promise);
    });
  }

  @ReactMethod
  public void setLocationLineColor(double viewTag, String hexColor, Promise promise) {
    withView(viewTag, promise, root -> {
      setLocationLineColor(root, promise, hexColor);
    });
  }

  @ReactMethod
  public void setRoiLineColor(double viewTag, String hexColor, Promise promise) {
    withView(viewTag, promise, root -> {
      setRoiLineColor(root, promise, hexColor);
    });
  }

  @ReactMethod
  public void setRoiLineWidth(double viewTag, double lineWidth) {
    withView(viewTag, null, root -> {
      setRoiLineWidth(root, lineWidth);
    });
  }

  @ReactMethod
  public void setRoiOverlayBackgroundColor(double viewTag, String hexColor, Promise promise) {
    withView(viewTag, promise, root -> {
      setRoiOverlayBackgroundColor(root, promise, hexColor);
    });
  }

  @ReactMethod
  public void setCloseSessionOnResultEnabled(double viewTag, boolean enabled) {
    withView(viewTag, null, root -> {
      setCloseSessionOnResultEnabled(root, enabled);
    });
  }

  @ReactMethod
  public void setImageResultEnabled(double viewTag, boolean enabled) {
    withView(viewTag, null, root -> {
      setImageResultEnabled(root, enabled);
    });
  }

  @ReactMethod
  public void setLocationInImageResultEnabled(double viewTag, boolean enabled) {
    withView(viewTag, null, root -> {
      setLocationInImageResultEnabled(root, enabled);
    });
  }

  @ReactMethod
  public void setLocationInPreviewEnabled(double viewTag, boolean enabled) {
    withView(viewTag, null, root -> {
      setLocationInPreviewEnabled(root, enabled);
    });
  }

  @ReactMethod
  public void setPinchToZoomEnabled(double viewTag, boolean enabled) {
    withView(viewTag, null, root -> {
      setPinchToZoomEnabled(root, enabled);
    });
  }

  @ReactMethod
  public void setRegionOfInterestVisible(double viewTag, boolean visible) {
    withView(viewTag, null, root -> {
      setRegionOfInterestVisible(root, visible);
    });
  }

  @ReactMethod
  public void setRegionOfInterest(double viewTag, double left, double top, double width, double height, Promise promise) {
    withView(viewTag, promise, root -> {
      setRegionOfInterest(root, promise,
        left, top, width, height);
    });
  }

  @ReactMethod
  public void setBeepOnSuccessEnabled(double viewTag, boolean enabled) {
    withView(viewTag, null, root -> {
      setBeepOnSuccessEnabled(root, enabled);
    });
  }

  @ReactMethod
  public void setVibrateOnSuccessEnabled(double viewTag, boolean enabled) {
    withView(viewTag, null, root -> {
      setVibrateOnSuccessEnabled(root, enabled);
    });
  }

  @ReactMethod
  public void getEncodingCharacterSet(double viewTag, Promise promise) {
    withView(viewTag, promise, root -> {
      getEncodingCharacterSet(root, promise);
    });
  }

  @ReactMethod
  public void getMatchFilter(double viewTag, Promise promise) {
    withView(viewTag, promise, root -> {
      getMatchFilter(root, promise);
    });
  }

  @ReactMethod
  public void getReturnOnlyMatchedResults(double viewTag, Promise promise) {
    withView(viewTag, promise, root -> {
      getReturnOnlyMatchedResults(root, promise);
    });
  }

  @ReactMethod
  public void getDecodingSpeed(double viewTag, Promise promise) {
    withView(viewTag, promise, root -> {
      getDecodingSpeed(root, promise);
    });
  }

  @ReactMethod
  public void getFormattingType(double viewTag, Promise promise) {
    withView(viewTag, promise, root -> {
      getFormattingType(root, promise);
    });
  }

  @ReactMethod
  public void setLocationLineWidth(double viewTag, double lineWidth) {
    withView(viewTag, null, root -> {
      setLocationLineWidth(root, lineWidth);
    });
  }

  @ReactMethod
  public void getLocationLineWidth(double viewTag, Promise promise) {
    withView(viewTag, promise, root -> {
      getLocationLineWidth(root, promise);
    });
  }

  @ReactMethod
  public void getRoiLineColorHex(double viewTag, Promise promise) {
    withView(viewTag, promise, root -> {
      getRoiLineColorHex(root, promise);
    });
  }

  @ReactMethod
  public void getRoiLineWidth(double viewTag, Promise promise) {
    withView(viewTag, promise, root -> {
      getRoiLineWidth(root, promise);
    });
  }

  @ReactMethod
  public void getRoiOverlayBackgroundColorHex(double viewTag, Promise promise) {
    withView(viewTag, promise, root -> {
      getRoiOverlayBackgroundColorHex(root, promise);
    });
  }

  @ReactMethod
  public void isCloseSessionOnResultEnabled(double viewTag, Promise promise) {
    withView(viewTag, promise, root -> {
      isCloseSessionOnResultEnabled(root, promise);
    });
  }

  @ReactMethod
  public void isImageResultEnabled(double viewTag, Promise promise) {
    withView(viewTag, promise, root -> {
      isImageResultEnabled(root, promise);
    });
  }

  @ReactMethod
  public void isLocationInImageResultEnabled(double viewTag, Promise promise) {
    withView(viewTag, promise, root -> {
      isLocationInImageResultEnabled(root, promise);
    });
  }

  @ReactMethod
  public void getRegionOfInterest(double viewTag, Promise promise) {
    withView(viewTag, promise, root -> {
      getRegionOfInterest(root, promise);
    });
  }

  @ReactMethod
  public void getThreadsLimit(double viewTag, Promise promise) {
    withView(viewTag, promise, root -> {
      getThreadsLimit(root, promise);
    });
  }

  @ReactMethod
  public void setThreadsLimit(double viewTag, double threadsLimit, Promise promise) {
    withView(viewTag, promise, root -> {
      setThreadsLimit(root, promise, (int) threadsLimit);
    });
  }

  @ReactMethod
  public void isLocationInPreviewEnabled(double viewTag, Promise promise) {
    withView(viewTag, promise, root -> {
      isLocationInPreviewEnabled(root, promise);
    });
  }

  @ReactMethod
  public void isPinchToZoomEnabled(double viewTag, Promise promise) {
    withView(viewTag, promise, root -> {
      isPinchToZoomEnabled(root, promise);
    });
  }

  @ReactMethod
  public void isRegionOfInterestVisible(double viewTag, Promise promise) {
    withView(viewTag, promise, root -> {
      isRegionOfInterestVisible(root, promise);
    });
  }

  @ReactMethod
  public void isBeepOnSuccessEnabled(double viewTag, Promise promise) {
    withView(viewTag, promise, root -> {
      isBeepOnSuccessEnabled(root, promise);
    });
  }

  @ReactMethod
  public void isVibrateOnSuccessEnabled(double viewTag, Promise promise) {
    withView(viewTag, promise, root -> {
      isVibrateOnSuccessEnabled(root, promise);
    });
  }

  @ReactMethod
  public void getVersion(double viewTag, Promise promise) {
    withView(viewTag, promise, root -> {
      getVersion(root, promise);
    });
  }

  @ReactMethod
  public void getLibVersion(double viewTag, Promise promise) {
    withView(viewTag, promise, root -> {
      getLibVersion(root, promise);
    });
  }

  @ReactMethod
  public void getMsiChecksumType(double viewTag, Promise promise) {
    withView(viewTag, promise, root -> {
      getMsiChecksumType(root, promise);
    });
  }

  @ReactMethod
  public void getCode39ChecksumType(double viewTag, Promise promise) {
    withView(viewTag, promise, root -> {
      getCode39ChecksumType(root, promise);
    });
  }

  @ReactMethod
  public void getCode11ChecksumType(double viewTag, Promise promise) {
    withView(viewTag, promise, root -> {
      getCode11ChecksumType(root, promise);
    });
  }

  @ReactMethod
  public void setBarkoderResolution(double viewTag, double barkoderResolution) {
    withView(viewTag, null, root -> {
      setBarkoderResolution(root, (int) barkoderResolution);
    });
  }

  @ReactMethod
  public void getBarkoderResolution(double viewTag, Promise promise) {
    withView(viewTag, promise, root -> {
      getBarkoderResolution(root, promise);
    });
  }

  @ReactMethod
  public void setRoiCenterMark(double viewTag, double roiCenterMark) {
    withView(viewTag, null, root -> {
      setRoiCenterMark(root, (int) roiCenterMark);
    });
  }

  @ReactMethod
  public void getRoiCenterMark(double viewTag, Promise promise) {
    withView(viewTag, promise, root -> {
      getRoiCenterMark(root, promise);
    });
  }

  @ReactMethod
  public void setEncodingCharacterSet(double viewTag, String encodingCharacterSet) {
    withView(viewTag, null, root -> {
      setEncodingCharacterSet(root, encodingCharacterSet);
    });
  }

  @ReactMethod
  public void setMatchFilter(double viewTag, String matchFilter) {
    withView(viewTag, null, root -> {
      setMatchFilter(root, matchFilter);
    });
  }

  @ReactMethod
  public void setReturnOnlyMatchedResults(double viewTag, boolean enabled) {
    withView(viewTag, null, root -> {
      setReturnOnlyMatchedResults(root, enabled);
    });
  }

  @ReactMethod
  public void setDecodingSpeed(double viewTag, double decodingSpeed) {
    withView(viewTag, null, root -> {
      setDecodingSpeed(root, (int) decodingSpeed);
    });
  }

  @ReactMethod
  public void setFormattingType(double viewTag, double formatting) {
    withView(viewTag, null, root -> {
      setFormattingType(root, (int) formatting);
    });
  }

  @ReactMethod
  public void setMsiChecksumType(double viewTag, double msiChecksumType) {
    withView(viewTag, null, root -> {
      setMsiChecksumType(root, (int) msiChecksumType);
    });
  }

  @ReactMethod
  public void setCode39ChecksumType(double viewTag, double code39ChecksumType) {
    withView(viewTag, null, root -> {
      setCode39ChecksumType(root, (int) code39ChecksumType);
    });
  }

  @ReactMethod
  public void setCode11ChecksumType(double viewTag, double code11ChecksumType) {
    withView(viewTag, null, root -> {
      setCode11ChecksumType(root, (int) code11ChecksumType);
    });
  }

  @ReactMethod
  public void isBarcodeTypeEnabled(double viewTag, double barcodeType, Promise promise) {
    withView(viewTag, promise, root -> {
      isBarcodeTypeEnabled(root, promise, (int) barcodeType);
    });
  }

  @ReactMethod
  public void setBarcodeTypeEnabled(double viewTag, double barcodeType, boolean enabled) {
    withView(viewTag, null, root -> {
      setBarcodeTypeEnabled(root, (int) barcodeType, enabled);
    });
  }

  @ReactMethod
  public void getBarcodeTypeLengthRange(double viewTag, double barcodeType, Promise promise) {
    withView(viewTag, promise, root -> {
      getBarcodeTypeLengthRange(root, promise, (int) barcodeType);
    });
  }

  @ReactMethod
  public void setBarcodeTypeLengthRange(double viewTag, double barcodeType, double min, double max, Promise promise) {
    withView(viewTag, promise, root -> {
      setBarcodeTypeLengthRange(root, promise, (int) barcodeType, (int) min, (int) max);
    });
  }

  @ReactMethod
  public void setMaximumResultsCount(double viewTag, double maximumResultsCount) {
    withView(viewTag, null, root -> {
      setMaximumResultsCount(root, (int) maximumResultsCount);
    });
  }

  @ReactMethod
  public void setMulticodeCachingDuration(double viewTag, double multicodeCachingDuration, Promise promise) {
    withView(viewTag, promise, root -> {
      setMulticodeCachingDuration(root, promise, (int) multicodeCachingDuration);
    });
  }

  @ReactMethod
  public void setMulticodeCachingEnabled(double viewTag, boolean multicodeCachingEnabled, Promise promise) {
    withView(viewTag, promise, root -> {
      setMulticodeCachingEnabled(root, promise, multicodeCachingEnabled);
    });
  }

  @ReactMethod
  public void getMaximumResultsCount(double viewTag, Promise promise) {
    withView(viewTag, promise, root -> {
      getMaximumResultsCount(root, promise);
    });
  }

  @ReactMethod
  public void isDatamatrixDpmModeEnabled(double viewTag, Promise promise) {
    withView(viewTag, promise, root -> {
      isDatamatrixDpmModeEnabled(root, promise);
    });
  }

  @ReactMethod
  public void setDatamatrixDpmModeEnabled(double viewTag, boolean enabled) {
    withView(viewTag, null, root -> {
      setDatamatrixDpmModeEnabled(root, enabled);
    });
  }

  @ReactMethod
  public void isQrDpmModeEnabled(double viewTag, Promise promise) {
    withView(viewTag, promise, root -> {
      isQrDpmModeEnabled(root, promise);
    });
  }

  @ReactMethod
  public void setQrDpmModeEnabled(double viewTag, boolean enabled) {
    withView(viewTag, null, root -> {
      setQrDpmModeEnabled(root, enabled);
    });
  }

  @ReactMethod
  public void isQrMicroDpmModeEnabled(double viewTag, Promise promise) {
    withView(viewTag, promise, root -> {
      isQrMicroDpmModeEnabled(root, promise);
    });
  }

  @ReactMethod
  public void setQrMultiPartMergeEnabled(double viewTag, boolean enabled) {
    withView(viewTag, null, root -> {
      setQrMultiPartMergeEnabled(root, enabled);
    });
  }

  @ReactMethod
  public void isQrMultiPartMergeEnabled(double viewTag, Promise promise) {
    withView(viewTag, promise, root -> {
      isQrMultiPartMergeEnabled(root, promise);
    });
  }

  @ReactMethod
  public void setQrMicroDpmModeEnabled(double viewTag, boolean enabled) {
    withView(viewTag, null, root -> {
      setQrMicroDpmModeEnabled(root, enabled);
    });
  }

  @ReactMethod
  public void isIdDocumentMasterChecksumEnabled(double viewTag, Promise promise) {
    withView(viewTag, promise, root -> {
      isIdDocumentMasterChecksumEnabled(root, promise);
    });
  }

  @ReactMethod
  public void setIdDocumentMasterChecksumEnabled(double viewTag, boolean enabled) {
    withView(viewTag, null, root -> {
      setIdDocumentMasterChecksumEnabled(root, enabled);
    });
  }

  @ReactMethod
  public void setUpcEanDeblurEnabled(double viewTag, boolean enabled) {
    withView(viewTag, null, root -> {
      setUpcEanDeblurEnabled(root, enabled);
    });
  }

  @ReactMethod
  public void setUPCEexpandToUPCA(double viewTag, boolean enabled) {
    withView(viewTag, null, root -> {
      setUPCEexpandToUPCA(root, enabled);
    });
  }

  @ReactMethod
  public void setUPCE1expandToUPCA(double viewTag, boolean enabled) {
    withView(viewTag, null, root -> {
      setUPCE1expandToUPCA(root, enabled);
    });
  }

  @ReactMethod
  public void setEnableMisshaped1DEnabled(double viewTag, boolean enabled) {
    withView(viewTag, null, root -> {
      setEnableMisshaped1DEnabled(root, enabled);
    });
  }

  @ReactMethod
  public void setBarcodeThumbnailOnResultEnabled(double viewTag, boolean enabled) {
    withView(viewTag, null, root -> {
      setBarcodeThumbnailOnResultEnabled(root, enabled);
    });
  }

  @ReactMethod
  public void isBarcodeThumbnailOnResultEnabled(double viewTag, Promise promise) {
    withView(viewTag, promise, root -> {
      isBarcodeThumbnailOnResultEnabled(root, promise);
    });
  }

  @ReactMethod
  public void setThresholdBetweenDuplicatesScans(double viewTag, double thresholdBetweenDuplicatesScans) {
    withView(viewTag, null, root -> {
      setThresholdBetweenDuplicatesScans(root, (int) thresholdBetweenDuplicatesScans);
    });
  }

  @ReactMethod
  public void getThresholdBetweenDuplicatesScans(double viewTag, Promise promise) {
    withView(viewTag, promise, root -> {
      getThresholdBetweenDuplicatesScans(root, promise);
    });
  }

  @ReactMethod
  public void setResultConfirmationCount(double viewTag, double resultConfirmationCount) {
    withView(viewTag, null, root -> {
      setResultConfirmationCount(root, (int) resultConfirmationCount);
    });
  }

  @ReactMethod
  public void getResultConfirmationCount(double viewTag, Promise promise) {
    withView(viewTag, promise, root -> {
      getResultConfirmationCount(root, promise);
    });
  }

  @ReactMethod
  public void setResultConfirmationTimeoutMs(double viewTag, double resultConfirmationTimeoutMs) {
    withView(viewTag, null, root -> {
      setResultConfirmationTimeoutMs(root, (int) resultConfirmationTimeoutMs);
    });
  }

  @ReactMethod
  public void getResultConfirmationTimeoutMs(double viewTag, Promise promise) {
    withView(viewTag, promise, root -> {
      getResultConfirmationTimeoutMs(root, promise);
    });
  }

  @ReactMethod
  public void setResultConfirmationMinDurationMs(double viewTag, double resultConfirmationMinDurationMs) {
    withView(viewTag, null, root -> {
      setResultConfirmationMinDurationMs(root, (int) resultConfirmationMinDurationMs);
    });
  }

  @ReactMethod
  public void setResultConfirmationResetOnNewBarcodeMs(double viewTag, double resetMs) {
    withView(viewTag, null, root -> {
      setResultConfirmationResetOnNewBarcodeMs(root, (int) resetMs);
    });
  }

  @ReactMethod
  public void getResultConfirmationMinDurationMs(double viewTag, Promise promise) {
    withView(viewTag, promise, root -> {
      getResultConfirmationMinDurationMs(root, promise);
    });
  }

  @ReactMethod
  public void getResultConfirmationResetOnNewBarcodeMs(double viewTag, Promise promise) {
    withView(viewTag, promise, root -> {
      getResultConfirmationResetOnNewBarcodeMs(root, promise);
    });
  }

  @ReactMethod
  public void getMulticodeCachingEnabled(double viewTag, Promise promise) {
    withView(viewTag, promise, root -> {
      getMulticodeCachingEnabled(root, promise);
    });
  }

  @ReactMethod
  public void getMulticodeCachingDuration(double viewTag, Promise promise) {
    withView(viewTag, promise, root -> {
      getMulticodeCachingDuration(root, promise);
    });
  }

  @ReactMethod
  public void isUpcEanDeblurEnabled(double viewTag, Promise promise) {
    withView(viewTag, promise, root -> {
      isUpcEanDeblurEnabled(root, promise);
    });
  }

  @ReactMethod
  public void isMisshaped1DEnabled(double viewTag, Promise promise) {
    withView(viewTag, promise, root -> {
      isMisshaped1DEnabled(root, promise);
    });
  }

  @ReactMethod
  public void isVINRestrictionsEnabled(double viewTag, Promise promise) {
    withView(viewTag, promise, root -> {
      isVINRestrictionsEnabled(root, promise);
    });
  }

  @ReactMethod
  public void setEnableVINRestrictions(double viewTag, boolean enabled) {
    withView(viewTag, null, root -> {
      setEnableVINRestrictions(root, enabled);
    });
  }

  @ReactMethod
  public void configureBarkoder(double viewTag, String configJson, Promise promise) {
    withView(viewTag, promise, root -> {
      configureBarkoder(root, promise, configJson);
    });
  }

  @ReactMethod
  public void getScanningIndicatorColorHex(double viewTag, Promise promise) {
    withView(viewTag, promise, root -> {
      getScanningIndicatorColorHex(root, promise);
    });
  }

  @ReactMethod
  public void setScanningIndicatorColor(double viewTag, String hexColor, Promise promise) {
    withView(viewTag, promise, root -> {
      setScanningIndicatorColor(root, promise, hexColor);
    });
  }

  @ReactMethod
  public void getScanningIndicatorWidth(double viewTag, Promise promise) {
    withView(viewTag, promise, root -> {
      getScanningIndicatorWidth(root, promise);
    });
  }

  @ReactMethod
  public void setScanningIndicatorWidth(double viewTag, double lineWidth) {
    withView(viewTag, null, root -> {
      setScanningIndicatorWidth(root, (int) lineWidth);
    });
  }

  @ReactMethod
  public void getScanningIndicatorAnimation(double viewTag, Promise promise) {
    withView(viewTag, promise, root -> {
      getScanningIndicatorAnimation(root, promise);
    });
  }

  @ReactMethod
  public void setScanningIndicatorAnimation(double viewTag, double animation) {
    withView(viewTag, null, root -> {
      setScanningIndicatorAnimation(root, (int) animation);
    });
  }

  @ReactMethod
  public void isScanningIndicatorAlwaysVisible(double viewTag, Promise promise) {
    withView(viewTag, promise, root -> {
      isScanningIndicatorAlwaysVisible(root, promise);
    });
  }

  @ReactMethod
  public void setScanningIndicatorAlwaysVisible(double viewTag, boolean value) {
    withView(viewTag, null, root -> {
      setScanningIndicatorAlwaysVisible(root, value);
    });
  }

  @ReactMethod
  public void setCustomOption(double viewTag, String option, double value) {
    withView(viewTag, null, root -> {
      setCustomOption(root, option, (int) value);
    });
  }

  @ReactMethod
  public void setDynamicExposure(double viewTag, double intensity) {
    withView(viewTag, null, root -> {
      setDynamicExposure(root, (int) intensity);
    });
  }

  @ReactMethod
  public void setExposureCompensationSequence(double viewTag, ReadableArray values) {
    withView(viewTag, null, root -> {
      setExposureCompensationSequence(root, values);
    });
  }

  @ReactMethod
  public void setCentricFocusAndExposure(double viewTag, boolean value) {
    withView(viewTag, null, root -> {
      setCentricFocusAndExposure(root, value);
    });
  }

  @ReactMethod
  public void setEnableComposite(double viewTag, double value) {
    withView(viewTag, null, root -> {
      setEnableComposite(root, (int) value);
    });
  }

  @ReactMethod
  public void setVideoStabilization(double viewTag, boolean value) {
    withView(viewTag, null, root -> {
      setVideoStabilization(root, value);
    });
  }

  @ReactMethod
  public void setCamera(double viewTag, double value, Promise promise) {
    withView(viewTag, promise, root -> {
      setCamera(root, promise, (int) value);
    });
  }

  @ReactMethod
  public void setShowDuplicatesLocations(double viewTag, boolean value) {
    withView(viewTag, null, root -> {
      setShowDuplicatesLocations(root, value);
    });
  }

  @ReactMethod
  public void setARMode(double viewTag, double value) {
    withView(viewTag, null, root -> {
      setARMode(root, (int) value);
    });
  }

  @ReactMethod
  public void setARResultDisappearanceDelayMs(double viewTag, double value) {
    withView(viewTag, null, root -> {
      setARResultDisappearanceDelayMs(root, (int) value);
    });
  }

  @ReactMethod
  public void setARLocationTransitionSpeed(double viewTag, double value) {
    withView(viewTag, null, root -> {
      setARLocationTransitionSpeed(root, (float) value);
    });
  }

  @ReactMethod
  public void setAROverlayRefresh(double viewTag, double value) {
    withView(viewTag, null, root -> {
      setAROverlayRefresh(root, (int) value);
    });
  }

  @ReactMethod
  public void setARSelectedLocationColor(double viewTag, String hexColor, Promise promise) {
    withView(viewTag, promise, root -> {
      setARSelectedLocationColor(root, promise, hexColor);
    });
  }

  @ReactMethod
  public void setARNonSelectedLocationColor(double viewTag, String hexColor, Promise promise) {
    withView(viewTag, promise, root -> {
      setARNonSelectedLocationColor(root, promise, hexColor);
    });
  }

  @ReactMethod
  public void setARSelectedLocationLineWidth(double viewTag, double value) {
    withView(viewTag, null, root -> {
      setARSelectedLocationLineWidth(root, (float) value);
    });
  }

  @ReactMethod
  public void setARNonSelectedLocationLineWidth(double viewTag, double value) {
    withView(viewTag, null, root -> {
      setARNonSelectedLocationLineWidth(root, (float) value);
    });
  }

  @ReactMethod
  public void setARLocationType(double viewTag, double value) {
    withView(viewTag, null, root -> {
      setARLocationType(root, (int) value);
    });
  }

  @ReactMethod
  public void setARDoubleTapToFreezeEnabled(double viewTag, boolean enabled) {
    withView(viewTag, null, root -> {
      setARDoubleTapToFreezeEnabled(root, enabled);
    });
  }

  @ReactMethod
  public void setARImageResultEnabled(double viewTag, boolean enabled) {
    withView(viewTag, null, root -> {
      setARImageResultEnabled(root, enabled);
    });
  }

  @ReactMethod
  public void setARBarcodeThumbnailOnResultEnabled(double viewTag, boolean enabled) {
    withView(viewTag, null, root -> {
      setARBarcodeThumbnailOnResultEnabled(root, enabled);
    });
  }

  @ReactMethod
  public void setARResultLimit(double viewTag, double value) {
    withView(viewTag, null, root -> {
      setARResultLimit(root, (int) value);
    });
  }

  @ReactMethod
  public void setARContinueScanningOnLimit(double viewTag, boolean value) {
    withView(viewTag, null, root -> {
      setARContinueScanningOnLimit(root, value);
    });
  }

  @ReactMethod
  public void setAREmitResultsAtSessionEndOnly(double viewTag, boolean value) {
    withView(viewTag, null, root -> {
      setAREmitResultsAtSessionEndOnly(root, value);
    });
  }

  @ReactMethod
  public void setARReturnOnlyMatchedResults(double viewTag, boolean value) {
    withView(viewTag, null, root -> {
      setARReturnOnlyMatchedResults(root, value);
    });
  }

  @ReactMethod
  public void setARDisplayOnlyMatchedResults(double viewTag, boolean value) {
    withView(viewTag, null, root -> {
      setARDisplayOnlyMatchedResults(root, value);
    });
  }

  @ReactMethod
  public void setARHeaderHeight(double viewTag, double value) {
    withView(viewTag, null, root -> {
      setARHeaderHeight(root, (float) value);
    });
  }

  @ReactMethod
  public void setARHeaderShowMode(double viewTag, double value) {
    withView(viewTag, null, root -> {
      setARHeaderShowMode(root, (int) value);
    });
  }

  @ReactMethod
  public void setARHeaderMaxTextHeight(double viewTag, double value) {
    withView(viewTag, null, root -> {
      setARHeaderMaxTextHeight(root, (float) value);
    });
  }

  @ReactMethod
  public void setARHeaderMinTextHeight(double viewTag, double value) {
    withView(viewTag, null, root -> {
      setARHeaderMinTextHeight(root, (float) value);
    });
  }

  @ReactMethod
  public void setARHeaderTextColorSelected(double viewTag, String hexColor, Promise promise) {
    withView(viewTag, promise, root -> {
      setARHeaderTextColorSelected(root, promise, hexColor);
    });
  }

  @ReactMethod
  public void setARHeaderTextColorNonSelected(double viewTag, String hexColor, Promise promise) {
    withView(viewTag, promise, root -> {
      setARHeaderTextColorNonSelected(root, promise, hexColor);
    });
  }

  @ReactMethod
  public void setARHeaderHorizontalTextMargin(double viewTag, double value) {
    withView(viewTag, null, root -> {
      setARHeaderHorizontalTextMargin(root, (float) value);
    });
  }

  @ReactMethod
  public void setARHeaderVerticalTextMargin(double viewTag, double value) {
    withView(viewTag, null, root -> {
      setARHeaderVerticalTextMargin(root, (float) value);
    });
  }

  @ReactMethod
  public void setARHeaderTextFormat(double viewTag, String value) {
    withView(viewTag, null, root -> {
      setARHeaderTextFormat(root, value);
    });
  }

  @ReactMethod
  public void configureCloseButton(double viewTag, boolean visible, double positionX, double positionY, double iconSize, String tintColorHex, String backgroundColorHex, double cornerRadius, double padding, boolean useCustomIcon, String customIcon) {
    withView(viewTag, null, root -> {
      configureCloseButton(
          root,
          visible,
          (float) positionX,
          (float) positionY,
          (float) iconSize,
          tintColorHex,
          backgroundColorHex,
          (float) cornerRadius,
          (float) padding,
          useCustomIcon,
          customIcon
      );
    });
  }

  @ReactMethod
  public void configureFlashButton(double viewTag, boolean visible, double positionX, double positionY, double iconSize, String tintColorHex, String backgroundColorHex, double cornerRadius, double padding, boolean useCustomIcon, String customIconFlashOn, String customIconFlashOff) {
    withView(viewTag, null, root -> {
      configureFlashButton(root,
        visible,
        (float) positionX,
        (float) positionY,
        (float) iconSize,
        tintColorHex,
        backgroundColorHex,
        (float) cornerRadius,
        (float) padding,
        useCustomIcon,
        customIconFlashOn,
        customIconFlashOff);
    });
  }

  @ReactMethod
  public void configureZoomButton(double viewTag, boolean visible, double positionX, double positionY, double iconSize, String tintColorHex, String backgroundColorHex, double cornerRadius, double padding, boolean useCustomIcon, String customIconZoomedIn, String customIconZoomedOut, double zoomedInFactor, double zoomedOutFactor) {
    withView(viewTag, null, root -> {
      configureZoomButton(root,
        visible,
        (float) positionX,
        (float) positionY,
        (float) iconSize,
        tintColorHex,
        backgroundColorHex,
        (float) cornerRadius,
        (float) padding,
        useCustomIcon,
        customIconZoomedIn,
        customIconZoomedOut,
        (float) zoomedInFactor,
        (float) zoomedOutFactor);
    });
  }

  @ReactMethod
  public void selectVisibleBarcodes(double viewTag) {
    withView(viewTag, null, root -> {
      selectVisibleBarcodes(root);
    });
  }

  @ReactMethod
  public void resetARCache(double viewTag) {
    withView(viewTag, null, root -> {
      resetARCache(root);
    });
  }

  @ReactMethod
  public void getShowDuplicatesLocations(double viewTag, Promise promise) {
    withView(viewTag, promise, root -> {
      getShowDuplicatesLocations(root, promise);
    });
  }

  @ReactMethod
  public void getARMode(double viewTag, Promise promise) {
    withView(viewTag, promise, root -> {
      getARMode(root, promise);
    });
  }

  @ReactMethod
  public void getARResultDisappearanceDelayMs(double viewTag, Promise promise) {
    withView(viewTag, promise, root -> {
      getARResultDisappearanceDelayMs(root, promise);
    });
  }

  @ReactMethod
  public void getARLocationTransitionSpeed(double viewTag, Promise promise) {
    withView(viewTag, promise, root -> {
      getARLocationTransitionSpeed(root, promise);
    });
  }

  @ReactMethod
  public void getAROverlayRefresh(double viewTag, Promise promise) {
    withView(viewTag, promise, root -> {
      getAROverlayRefresh(root, promise);
    });
  }

  @ReactMethod
  public void getARSelectedLocationColor(double viewTag, Promise promise) {
    withView(viewTag, promise, root -> {
      getARSelectedLocationColor(root, promise);
    });
  }

  @ReactMethod
  public void getARNonSelectedLocationColor(double viewTag, Promise promise) {
    withView(viewTag, promise, root -> {
      getARNonSelectedLocationColor(root, promise);
    });
  }

  @ReactMethod
  public void getARSelectedLocationLineWidth(double viewTag, Promise promise) {
    withView(viewTag, promise, root -> {
      getARSelectedLocationLineWidth(root, promise);
    });
  }

  @ReactMethod
  public void getARNonSelectedLocationLineWidth(double viewTag, Promise promise) {
    withView(viewTag, promise, root -> {
      getARNonSelectedLocationLineWidth(root, promise);
    });
  }

  @ReactMethod
  public void getARLocationType(double viewTag, Promise promise) {
    withView(viewTag, promise, root -> {
      getARLocationType(root, promise);
    });
  }

  @ReactMethod
  public void isARDoubleTapToFreezeEnabled(double viewTag, Promise promise) {
    withView(viewTag, promise, root -> {
      isARDoubleTapToFreezeEnabled(root, promise);
    });
  }

  @ReactMethod
  public void isARImageResultEnabled(double viewTag, Promise promise) {
    withView(viewTag, promise, root -> {
      isARImageResultEnabled(root, promise);
    });
  }

  @ReactMethod
  public void isARBarcodeThumbnailOnResultEnabled(double viewTag, Promise promise) {
    withView(viewTag, promise, root -> {
      isARBarcodeThumbnailOnResultEnabled(root, promise);
    });
  }

  @ReactMethod
  public void getARResultLimit(double viewTag, Promise promise) {
    withView(viewTag, promise, root -> {
      getARResultLimit(root, promise);
    });
  }

  @ReactMethod
  public void getARContinueScanningOnLimit(double viewTag, Promise promise) {
    withView(viewTag, promise, root -> {
      getARContinueScanningOnLimit(root, promise);
    });
  }

  @ReactMethod
  public void getAREmitResultsAtSessionEndOnly(double viewTag, Promise promise) {
    withView(viewTag, promise, root -> {
      getAREmitResultsAtSessionEndOnly(root, promise);
    });
  }

  @ReactMethod
  public void getARReturnOnlyMatchedResults(double viewTag, Promise promise) {
    withView(viewTag, promise, root -> {
      getARReturnOnlyMatchedResults(root, promise);
    });
  }

  @ReactMethod
  public void getARDisplayOnlyMatchedResults(double viewTag, Promise promise) {
    withView(viewTag, promise, root -> {
      getARDisplayOnlyMatchedResults(root, promise);
    });
  }

  @ReactMethod
  public void getARHeaderHeight(double viewTag, Promise promise) {
    withView(viewTag, promise, root -> {
      getARHeaderHeight(root, promise);
    });
  }

  @ReactMethod
  public void getARHeaderShowMode(double viewTag, Promise promise) {
    withView(viewTag, promise, root -> {
      getARHeaderShowMode(root, promise);
    });
  }

  @ReactMethod
  public void getARHeaderMaxTextHeight(double viewTag, Promise promise) {
    withView(viewTag, promise, root -> {
      getARHeaderMaxTextHeight(root, promise);
    });
  }

  @ReactMethod
  public void getARHeaderMinTextHeight(double viewTag, Promise promise) {
    withView(viewTag, promise, root -> {
      getARHeaderMinTextHeight(root, promise);
    });
  }

  @ReactMethod
  public void getARHeaderTextColorSelected(double viewTag, Promise promise) {
    withView(viewTag, promise, root -> {
      getARHeaderTextColorSelected(root, promise);
    });
  }

  @ReactMethod
  public void getARHeaderTextColorNonSelected(double viewTag, Promise promise) {
    withView(viewTag, promise, root -> {
      getARHeaderTextColorNonSelected(root, promise);
    });
  }

  @ReactMethod
  public void getARHeaderHorizontalTextMargin(double viewTag, Promise promise) {
    withView(viewTag, promise, root -> {
      getARHeaderHorizontalTextMargin(root, promise);
    });
  }

  @ReactMethod
  public void getARHeaderVerticalTextMargin(double viewTag, Promise promise) {
    withView(viewTag, promise, root -> {
      getARHeaderVerticalTextMargin(root, promise);
    });
  }

  @ReactMethod
  public void getARHeaderTextFormat(double viewTag, Promise promise) {
    withView(viewTag, promise, root -> {
      getARHeaderTextFormat(root, promise);
    });
  }

  @ReactMethod
  public void getPowerSavingMode(double viewTag, Promise promise) {
    withView(viewTag, promise, root -> {
      getPowerSavingMode(root, promise);
    });
  }

  @ReactMethod
  public void setPowerSavingMode(double viewTag, double powerSavingMode) {
    withView(viewTag, null, root -> {
      setPowerSavingMode(root, (int) powerSavingMode);
    });
  }

  @ReactMethod
  public void getDeviceId(double viewTag, Promise promise) {
    withView(viewTag, promise, root -> {
      getDeviceId(root, promise);
    });
  }

  @ReactMethod
  public void showLogMessages(double viewTag, boolean show) {
    showLogMessages(show);
  }

  private void getMaxZoomFactor(BarkoderReactBarkoderView bkdView, Promise promise) {

    bkdView.getMaxZoomFactor(
        maxZoomFactor -> resolve(promise, maxZoomFactor));
  }

  private void getCurrentZoomFactor(BarkoderReactBarkoderView bkdView, Promise promise) {

    resolve(promise, bkdView.getCurrentZoomFactor());
  }

  private void setZoomFactor(BarkoderReactBarkoderView bkdView, double zoomFactor) {
    bkdView.setZoomFactor((float) zoomFactor);
  }

  private void isFlashAvailable(BarkoderReactBarkoderView bkdView, Promise promise) {

    bkdView.isFlashAvailable(
        isAvailable -> resolve(promise, isAvailable));
  }

  private void setFlashEnabled(BarkoderReactBarkoderView bkdView, boolean enabled) {
    bkdView.setFlashEnabled(enabled);
  }

  private void startCamera(BarkoderReactBarkoderView bkdView) {
    bkdView.startCamera();
  }

  private void stopScanning(BarkoderReactBarkoderView bkdView) {
    bkdView.stopScanning();
  }

  private void pauseScanning(BarkoderReactBarkoderView bkdView) {
    bkdView.pauseScanning();
  }

  private void freezeScanning(BarkoderReactBarkoderView bkdView) {
    bkdView.freezeScanning();
  }

  private void unfreezeScanning(BarkoderReactBarkoderView bkdView) {
    bkdView.unfreezeScanning();
  }

  private void captureImage(BarkoderReactBarkoderView bkdView) {
    bkdView.captureImage();
  }

  private void getLocationLineColorHex(BarkoderReactBarkoderView bkdView, Promise promise) {
    String hexColor = String.format("#%08X", bkdView.config.getLocationLineColor());
    resolve(promise, hexColor);
  }

  private void setLocationLineColor(BarkoderReactBarkoderView bkdView, Promise promise, String hexColor) {
    try {
      bkdView.config.setLocationLineColor(Util.hexColorToIntColor(hexColor));

      resolve(promise, true);
    } catch (IllegalArgumentException ex) {
      reject(promise, BarkoderReactNativeErrors.COLOR_NOT_SET, ex.getMessage());
    }
  }

  private void getLocationLineWidth(BarkoderReactBarkoderView bkdView, Promise promise) {
    resolve(promise, bkdView.config.getLocationLineWidth());
  }

  private void setLocationLineWidth(BarkoderReactBarkoderView bkdView, double width) {
    bkdView.config.setLocationLineWidth((float) width);
  }

  private void getRoiLineColorHex(BarkoderReactBarkoderView bkdView, Promise promise) {
    String hexColor = String.format("#%08X", bkdView.config.getRoiLineColor());
    resolve(promise, hexColor);
  }

  private void setRoiLineColor(BarkoderReactBarkoderView bkdView, Promise promise, String hexColor) {
    try {
      bkdView.config.setRoiLineColor(Util.hexColorToIntColor(hexColor));

      resolve(promise, true);
    } catch (IllegalArgumentException ex) {
      reject(promise, BarkoderReactNativeErrors.COLOR_NOT_SET, ex.getMessage());
    }
  }

  private void getRoiLineWidth(BarkoderReactBarkoderView bkdView, Promise promise) {
    resolve(promise, bkdView.config.getRoiLineWidth());
  }

  private void setRoiLineWidth(BarkoderReactBarkoderView bkdView, double width) {
    bkdView.config.setRoiLineWidth((float) width);
  }

  private void getRoiOverlayBackgroundColorHex(BarkoderReactBarkoderView bkdView, Promise promise) {
    String hexColor = String.format("#%08X", bkdView.config.getRoiOverlayBackgroundColor());
    resolve(promise, hexColor);
  }

  private void setRoiOverlayBackgroundColor(BarkoderReactBarkoderView bkdView, Promise promise, String hexColor) {
    try {
      bkdView.config.setRoiOverlayBackgroundColor(Util.hexColorToIntColor(hexColor));

      resolve(promise, true);
    } catch (IllegalArgumentException ex) {
      reject(promise, BarkoderReactNativeErrors.COLOR_NOT_SET, ex.getMessage());
    }
  }

  private void isCloseSessionOnResultEnabled(BarkoderReactBarkoderView bkdView, Promise promise) {
    resolve(promise, bkdView.config.isCloseSessionOnResultEnabled());
  }

  private void setCloseSessionOnResultEnabled(BarkoderReactBarkoderView bkdView, boolean enabled) {
    bkdView.config.setCloseSessionOnResultEnabled(enabled);
  }

  private void isImageResultEnabled(BarkoderReactBarkoderView bkdView, Promise promise) {
    resolve(promise, bkdView.config.isImageResultEnabled());
  }

  private void setImageResultEnabled(BarkoderReactBarkoderView bkdView, boolean enabled) {
    bkdView.config.setImageResultEnabled(enabled);
  }

  private void isLocationInImageResultEnabled(BarkoderReactBarkoderView bkdView, Promise promise) {
    resolve(promise, bkdView.config.isLocationInImageResultEnabled());
  }

  private void setLocationInImageResultEnabled(BarkoderReactBarkoderView bkdView, boolean enabled) {
    bkdView.config.setLocationInImageResultEnabled(enabled);
  }

  private void getRegionOfInterest(BarkoderReactBarkoderView bkdView, Promise promise) {
    Barkoder.BKRect roiRect = bkdView.config.getRegionOfInterest();

    WritableArray roiAsArray = Arguments.createArray();
    roiAsArray.pushDouble(roiRect.left);
    roiAsArray.pushDouble(roiRect.top);
    roiAsArray.pushDouble(roiRect.width);
    roiAsArray.pushDouble(roiRect.height);

    resolve(promise, roiAsArray);
  }

  private void setRegionOfInterest(BarkoderReactBarkoderView bkdView, Promise promise, double left, double top,
      double width, double height) {
    try {
      bkdView.config.setRegionOfInterest((float) left, (float) top, (float) width, (float) height);

      resolve(promise, true);
    } catch (IllegalArgumentException ex) {
      reject(promise, BarkoderReactNativeErrors.ROI_NOT_SET, ex.getMessage());
    }
  }

  private void getThreadsLimit(BarkoderReactBarkoderView bkdView, Promise promise) {
    resolve(promise, BarkoderConfig.GetThreadsLimit());
  }

  private void setThreadsLimit(BarkoderReactBarkoderView bkdView, Promise promise, int threadsLimit) {
    try {
      BarkoderConfig.SetThreadsLimit(threadsLimit);

      resolve(promise, true);
    } catch (IllegalArgumentException ex) {
      reject(promise, BarkoderReactNativeErrors.THREADS_LIMIT_NOT_SET, ex.getMessage());
    }
  }

  private void isLocationInPreviewEnabled(BarkoderReactBarkoderView bkdView, Promise promise) {
    resolve(promise, bkdView.config.isLocationInPreviewEnabled());
  }

  private void setLocationInPreviewEnabled(BarkoderReactBarkoderView bkdView, boolean enabled) {
    bkdView.config.setLocationInPreviewEnabled(enabled);
  }

  private void isPreviewMirrored(BarkoderReactBarkoderView bkdView, Promise promise) {
    resolve(promise, bkdView.isPreviewMirrored());
  }

  private void setPreviewMirrored(BarkoderReactBarkoderView bkdView, boolean enabled) {
    bkdView.setPreviewMirrored(enabled);
  }

  private void isPinchToZoomEnabled(BarkoderReactBarkoderView bkdView, Promise promise) {
    resolve(promise, bkdView.config.isPinchToZoomEnabled());
  }

  private void setPinchToZoomEnabled(BarkoderReactBarkoderView bkdView, boolean enabled) {
    bkdView.config.setPinchToZoomEnabled(enabled);
  }

  private void isRegionOfInterestVisible(BarkoderReactBarkoderView bkdView, Promise promise) {
    resolve(promise, bkdView.config.isRegionOfInterestVisible());
  }

  private void setRegionOfInterestVisible(BarkoderReactBarkoderView bkdView, boolean visible) {
    bkdView.config.setRegionOfInterestVisible(visible);
  }

  private void getBarkoderResolution(BarkoderReactBarkoderView bkdView, Promise promise) {
    resolve(promise, bkdView.config.getBarkoderResolution().ordinal());
  }

  private void setBarkoderResolution(BarkoderReactBarkoderView bkdView, int barkoderResolutionOrdinal) {
    // Intentional noinspection for NPE
    BarkoderResolution bkdResolution = BarkoderResolution.values()[barkoderResolutionOrdinal];
    bkdView.config.setBarkoderResolution(bkdResolution);
  }

  private void setRoiCenterMark(BarkoderReactBarkoderView bkdView, int roiCenterMarkOrdinal) {
    BarkoderRoiCenterMark roiCenterMark = BarkoderRoiCenterMark.values()[roiCenterMarkOrdinal];
    bkdView.config.setRoiCenterMark(roiCenterMark);
  }

  private void getRoiCenterMark(BarkoderReactBarkoderView bkdView, Promise promise) {
    resolve(promise, bkdView.config.getRoiCenterMark().ordinal());
  }

  private void isBeepOnSuccessEnabled(BarkoderReactBarkoderView bkdView, Promise promise) {
    resolve(promise, bkdView.config.isBeepOnSuccessEnabled());
  }

  private void setBeepOnSuccessEnabled(BarkoderReactBarkoderView bkdView, boolean enabled) {
    bkdView.config.setBeepOnSuccessEnabled(enabled);
  }

  private void isVibrateOnSuccessEnabled(BarkoderReactBarkoderView bkdView, Promise promise) {
    resolve(promise, bkdView.config.isVibrateOnSuccessEnabled());
  }

  private void setVibrateOnSuccessEnabled(BarkoderReactBarkoderView bkdView, boolean enabled) {
    bkdView.config.setVibrateOnSuccessEnabled(enabled);
  }

  private void getVersion(BarkoderReactBarkoderView bkdView, Promise promise) {
    resolve(promise, Barkoder.GetVersion());
  }

  private void getLibVersion(BarkoderReactBarkoderView bkdView, Promise promise) {
    resolve(promise, Barkoder.GetLibVersion());
  }

  private void showLogMessages(boolean show) {
    BarkoderConfig.LogsEnabled = show;
  }

  @SuppressWarnings("ConstantConditions")
  private void isBarcodeTypeEnabled(BarkoderReactBarkoderView bkdView, Promise promise, int barcodeTypeOrdinal) {
    final Barkoder.SpecificConfig specificConfig = Util.getSpecificConfigRefFromBarcodeTypeOrdinal(barcodeTypeOrdinal,
        bkdView.config.getDecoderConfig());

    // Intentional noinspection for NPE
    resolve(promise, specificConfig.enabled);
  }

  @SuppressWarnings("ConstantConditions")
  private void setBarcodeTypeEnabled(BarkoderReactBarkoderView bkdView, int barcodeTypeOrdinal, boolean enabled) {
    final Barkoder.SpecificConfig specificConfig = Util.getSpecificConfigRefFromBarcodeTypeOrdinal(barcodeTypeOrdinal,
        bkdView.config.getDecoderConfig());

    // Intentional noinspection for NPE
    specificConfig.enabled = enabled;
  }

  @SuppressWarnings("ConstantConditions")
  private void getBarcodeTypeLengthRange(BarkoderReactBarkoderView bkdView, Promise promise,
      int barcodeTypeOrdinal) {
    if (barcodeTypeOrdinal == Barkoder.BarcodeType.Code128.ordinal() ||
        barcodeTypeOrdinal == Barkoder.BarcodeType.Code93.ordinal() ||
        barcodeTypeOrdinal == Barkoder.BarcodeType.Code39.ordinal() ||
        barcodeTypeOrdinal == Barkoder.BarcodeType.Codabar.ordinal() ||
        barcodeTypeOrdinal == Barkoder.BarcodeType.Code11.ordinal() ||
        barcodeTypeOrdinal == Barkoder.BarcodeType.Msi.ordinal()) {

      final Barkoder.SpecificConfig specificConfig = Util.getSpecificConfigRefFromBarcodeTypeOrdinal(barcodeTypeOrdinal,
          bkdView.config.getDecoderConfig());

      WritableArray rangeAsArray = Arguments.createArray();
      rangeAsArray.pushInt(specificConfig.minimumLength);
      rangeAsArray.pushInt(specificConfig.maximumLength);

      // Intentional noinspection for NPE
      resolve(promise, rangeAsArray);
    } else {
      reject(promise, BarkoderReactNativeErrors.BARCODE_TYPE_NOT_SUPPORTED, null);
    }
  }

  @SuppressWarnings("ConstantConditions")
  private void setBarcodeTypeLengthRange(BarkoderReactBarkoderView bkdView, Promise promise,
      int barcodeTypeOrdinal,
      int min, int max) {

    if (barcodeTypeOrdinal == Barkoder.BarcodeType.Code128.ordinal() ||
        barcodeTypeOrdinal == Barkoder.BarcodeType.Code93.ordinal() ||
        barcodeTypeOrdinal == Barkoder.BarcodeType.Code39.ordinal() ||
        barcodeTypeOrdinal == Barkoder.BarcodeType.Codabar.ordinal() ||
        barcodeTypeOrdinal == Barkoder.BarcodeType.Code11.ordinal() ||
        barcodeTypeOrdinal == Barkoder.BarcodeType.Msi.ordinal()) {

      final Barkoder.SpecificConfig specificConfig = Util.getSpecificConfigRefFromBarcodeTypeOrdinal(barcodeTypeOrdinal,
          bkdView.config.getDecoderConfig());

      if (specificConfig.setLengthRange(min, max) == 0) {
        resolve(promise, true);
      } else {
        reject(promise, BarkoderReactNativeErrors.LENGTH_RANGE_NOT_VALID, null);
      }
    } else {
      reject(promise, BarkoderReactNativeErrors.BARCODE_TYPE_NOT_SUPPORTED, null);
    }
  }

  private void getMsiChecksumType(BarkoderReactBarkoderView bkdView, Promise promise) {
    resolve(promise, bkdView.config.getDecoderConfig().Msi.checksumType.ordinal());
  }

  private void setMsiChecksumType(BarkoderReactBarkoderView bkdView, int checksumTypeOrdinal) {
    // Intentional noinspection for NPE
    bkdView.config.getDecoderConfig().Msi.checksumType = Barkoder.MsiChecksumType.valueOf(checksumTypeOrdinal);
  }

  private void getCode39ChecksumType(BarkoderReactBarkoderView bkdView, Promise promise) {
    resolve(promise, bkdView.config.getDecoderConfig().Code39.checksumType.ordinal());
  }

  private void setCode39ChecksumType(BarkoderReactBarkoderView bkdView, int checksumTypeOrdinal) {
    // Intentional noinspection for NPE
    bkdView.config.getDecoderConfig().Code39.checksumType = Barkoder.Code39ChecksumType.valueOf(checksumTypeOrdinal);
  }

  private void getCode11ChecksumType(BarkoderReactBarkoderView bkdView, Promise promise) {
    resolve(promise, bkdView.config.getDecoderConfig().Code11.checksumType.ordinal());
  }

  private void setCode11ChecksumType(BarkoderReactBarkoderView bkdView, int checksumTypeOrdinal) {
    // Intentional noinspection for NPE
    bkdView.config.getDecoderConfig().Code11.checksumType = Barkoder.Code11ChecksumType.valueOf(checksumTypeOrdinal);
  }

  private void getEncodingCharacterSet(BarkoderReactBarkoderView bkdView, Promise promise) {
    resolve(promise, bkdView.config.getDecoderConfig().encodingCharacterSet);
  }

  private void setEncodingCharacterSet(BarkoderReactBarkoderView bkdView, String characterSet) {
    bkdView.config.getDecoderConfig().encodingCharacterSet = characterSet;
  }

  private void getMatchFilter(BarkoderReactBarkoderView bkdView, Promise promise) {
    resolve(promise, bkdView.config.getDecoderConfig().matchFilter);
  }

  private void setMatchFilter(BarkoderReactBarkoderView bkdView, String matchFilter) {
    bkdView.config.getDecoderConfig().matchFilter = matchFilter;
  }

  private void getReturnOnlyMatchedResults(BarkoderReactBarkoderView bkdView, Promise promise) {
    resolve(promise, bkdView.config.getDecoderConfig().returnOnlyMatchedResults);
  }

  private void setReturnOnlyMatchedResults(BarkoderReactBarkoderView bkdView, boolean value) {
    bkdView.config.getDecoderConfig().returnOnlyMatchedResults = value;
  }

  private void getDecodingSpeed(BarkoderReactBarkoderView bkdView, Promise promise) {
    resolve(promise, bkdView.config.getDecoderConfig().decodingSpeed.ordinal());
  }

  private void setDecodingSpeed(BarkoderReactBarkoderView bkdView, int decodingSpeedOrdinal) {
    // Intentional noinspection for NPE
    bkdView.config.getDecoderConfig().decodingSpeed = Barkoder.DecodingSpeed.valueOf(decodingSpeedOrdinal);
  }

  private void getFormattingType(BarkoderReactBarkoderView bkdView, Promise promise) {
    resolve(promise, bkdView.config.getDecoderConfig().formattingType.ordinal());
  }

  private void setFormattingType(BarkoderReactBarkoderView bkdView, int formattingTypeOrdinal) {
    // Intentional noinspection for NPE
    bkdView.config.getDecoderConfig().formattingType = Barkoder.FormattingType.valueOf(formattingTypeOrdinal);
  }

  private void setMaximumResultsCount(BarkoderReactBarkoderView bkdView, int maximumResultsCount) {
    bkdView.config.getDecoderConfig().maximumResultsCount = maximumResultsCount;
  }

  private void setMulticodeCachingDuration(BarkoderReactBarkoderView bkdView, Promise promise,
      int multicodeCachingDuration) {
    try {
      BarkoderConfig.SetMulticodeCachingDuration(multicodeCachingDuration);

      resolve(promise, true);
    } catch (IllegalArgumentException ex) {
      reject(promise, BarkoderReactNativeErrors.MULTICODE_CACHING_IS_NOT_SET, ex.getMessage());
    }
  }

  private void getMulticodeCachingDuration(BarkoderReactBarkoderView bkdView, Promise promise) {
    int multicodeCachingDuration = BarkoderConfig.GetMulticodeCachingDuration();
    resolve(promise, multicodeCachingDuration);
  }

  private void setMulticodeCachingEnabled(BarkoderReactBarkoderView bkdView, Promise promise,
      boolean multicodeCachingEnabled) {
    try {
      BarkoderConfig.SetMulticodeCachingEnabled(multicodeCachingEnabled);

      resolve(promise, true);
    } catch (IllegalArgumentException ex) {
      reject(promise, BarkoderReactNativeErrors.MULTICODE_CACHING_IS_NOT_SET, ex.getMessage());
    }
  }

  private void getMulticodeCachingEnabled(BarkoderReactBarkoderView bkdView, Promise promise) {
    boolean multicodeCachingEnabled = BarkoderConfig.IsMulticodeCachingEnabled();
    resolve(promise, multicodeCachingEnabled);
  }

  private void getMaximumResultsCount(BarkoderReactBarkoderView bkdView, Promise promise) {
    int maximumResultsCount = bkdView.config.getDecoderConfig().maximumResultsCount;
    resolve(promise, maximumResultsCount);
  }

  private void setUpcEanDeblurEnabled(BarkoderReactBarkoderView bkdView, boolean enabled) {
    bkdView.config.getDecoderConfig().upcEanDeblur = enabled;
  }

  private void isUpcEanDeblurEnabled(BarkoderReactBarkoderView bkdView, Promise promise) {
    boolean isUpcEanDeblurEnabled = bkdView.config.getDecoderConfig().upcEanDeblur;
    resolve(promise, isUpcEanDeblurEnabled);
  }

  private void setEnableMisshaped1DEnabled(BarkoderReactBarkoderView bkdView, boolean enabled) {
    bkdView.config.getDecoderConfig().enableMisshaped1D = enabled;
  }

  private void isMisshaped1DEnabled(BarkoderReactBarkoderView bkdView, Promise promise) {
    boolean isMisshaped1DEnabled = bkdView.config.getDecoderConfig().enableMisshaped1D;
    resolve(promise, isMisshaped1DEnabled);
  }

  private void setBarcodeThumbnailOnResultEnabled(BarkoderReactBarkoderView bkdView, boolean enabled) {
    bkdView.config.setThumbnailOnResultEnabled(enabled);
  }

  private void isBarcodeThumbnailOnResultEnabled(BarkoderReactBarkoderView bkdView, Promise promise) {
    boolean thumbnailOnResulEnabled = bkdView.config.getThumbnailOnResulEnabled();
    resolve(promise, thumbnailOnResulEnabled);
  }

  private void setThresholdBetweenDuplicatesScans(BarkoderReactBarkoderView bkdView,
      int thresholdBetweenDuplicatesScans) {
    bkdView.config.setThresholdBetweenDuplicatesScans(thresholdBetweenDuplicatesScans);
  }

  private void getThresholdBetweenDuplicatesScans(BarkoderReactBarkoderView bkdView, Promise promise) {
    int thresholdBetweenDuplicatesScans = bkdView.config.getThresholdBetweenDuplicatesScans();
    resolve(promise, thresholdBetweenDuplicatesScans);
  }

  private void setResultConfirmationCount(BarkoderReactBarkoderView bkdView, int resultConfirmationCount) {
    bkdView.config.setResultConfirmationCount(resultConfirmationCount);
  }

  private void getResultConfirmationCount(BarkoderReactBarkoderView bkdView, Promise promise) {
    int resultConfirmationCount = bkdView.config.getResultConfirmationCount();
    resolve(promise, resultConfirmationCount);
  }

  private void setResultConfirmationTimeoutMs(BarkoderReactBarkoderView bkdView, int resultConfirmationTimeoutMs) {
    bkdView.config.setResultConfirmationTimeoutMs(resultConfirmationTimeoutMs);
  }

  private void getResultConfirmationTimeoutMs(BarkoderReactBarkoderView bkdView, Promise promise) {
    int resultConfirmationTimeoutMs = bkdView.config.getResultConfirmationTimeoutMs();
    resolve(promise, resultConfirmationTimeoutMs);
  }

  private void setResultConfirmationMinDurationMs(BarkoderReactBarkoderView bkdView,
      int resultConfirmationMinDurationMs) {
    bkdView.config.setResultConfirmationMinDurationMs(resultConfirmationMinDurationMs);
  }

  private void setResultConfirmationResetOnNewBarcodeMs(BarkoderReactBarkoderView bkdView, int value) {
    bkdView.config.setResultConfirmationResetOnNewBarcodeMs(value);
  }

  private void getResultConfirmationMinDurationMs(BarkoderReactBarkoderView bkdView, Promise promise) {
    int resultConfirmationMinDurationMs = bkdView.config.getResultConfirmationMinDurationMs();
    resolve(promise, resultConfirmationMinDurationMs);
  }

  private void getResultConfirmationResetOnNewBarcodeMs(BarkoderReactBarkoderView bkdView, Promise promise) {
    resolve(promise, bkdView.config.getResultConfirmationResetOnNewBarcodeMs());
  }

  private void setEnableVINRestrictions(BarkoderReactBarkoderView bkdView, boolean enabled) {
    bkdView.config.getDecoderConfig().enableVINRestrictions = enabled;
  }

  private void setUPCEexpandToUPCA(BarkoderReactBarkoderView bkdView, boolean enabled) {
    bkdView.config.getDecoderConfig().UpcE.expandToUPCA = enabled;
  }

  private void setUPCE1expandToUPCA(BarkoderReactBarkoderView bkdView, boolean enabled) {
    bkdView.config.getDecoderConfig().UpcE1.expandToUPCA = enabled;
  }

  private void isVINRestrictionsEnabled(BarkoderReactBarkoderView bkdView, Promise promise) {
    boolean isVINRestrictionsEnabled = bkdView.config.getDecoderConfig().enableVINRestrictions;
    resolve(promise, isVINRestrictionsEnabled);
  }

  private void setDatamatrixDpmModeEnabled(BarkoderReactBarkoderView bkdView, boolean enabled) {
    bkdView.config.getDecoderConfig().Datamatrix.dpmMode = enabled;
  }

  private void setQrDpmModeEnabled(BarkoderReactBarkoderView bkdView, boolean enabled) {
    bkdView.config.getDecoderConfig().QR.dpmMode = enabled;
  }

  private void setQrMicroDpmModeEnabled(BarkoderReactBarkoderView bkdView, boolean enabled) {
    bkdView.config.getDecoderConfig().QRMicro.dpmMode = enabled;
  }

  private void isDatamatrixDpmModeEnabled(BarkoderReactBarkoderView bkdView, Promise promise) {
    boolean isDatamatrixDpmModeEnabled = bkdView.config.getDecoderConfig().Datamatrix.dpmMode;
    resolve(promise, isDatamatrixDpmModeEnabled);
  }

  private void isQrDpmModeEnabled(BarkoderReactBarkoderView bkdView, Promise promise) {
    boolean isQRDpmModeEnabled = bkdView.config.getDecoderConfig().QR.dpmMode;
    resolve(promise, isQRDpmModeEnabled);
  }

  private void isQrMicroDpmModeEnabled(BarkoderReactBarkoderView bkdView, Promise promise) {
    boolean isQrMicroDpmModeEnabled = bkdView.config.getDecoderConfig().QRMicro.dpmMode;
    resolve(promise, isQrMicroDpmModeEnabled);
  }

  private void setCustomOption(BarkoderReactBarkoderView bkdView, String string, int number) {
    Barkoder.SetCustomOption(bkdView.config.getDecoderConfig(), string, number);
  }

  private void setIdDocumentMasterChecksumEnabled(BarkoderReactBarkoderView bkdView, boolean enabled) {
    if (enabled) {
      bkdView.config.getDecoderConfig().IDDocument.masterChecksumType = Barkoder.StandardChecksumType.Enabled;
    } else {
      bkdView.config.getDecoderConfig().IDDocument.masterChecksumType = Barkoder.StandardChecksumType.Disabled;
    }

  }

  private void isIdDocumentMasterChecksumEnabled(BarkoderReactBarkoderView bkdView, Promise promise) {
    boolean isIdDocumentMasterChecksumEnabled = bkdView.config
        .getDecoderConfig().IDDocument.masterChecksumType == Barkoder.StandardChecksumType.Enabled;

    // Dispatch the result
    resolve(promise, isIdDocumentMasterChecksumEnabled);
  }

   private void setScanningIndicatorAnimation(BarkoderReactBarkoderView bkdView, int scanningIndicatorMode) {
    bkdView.config.setScanningIndicatorAnimation(scanningIndicatorMode);
  }

   private void getScanningIndicatorAnimation(BarkoderReactBarkoderView bkdView, Promise promise) {
     int scanningIndicatorAnimationMode = bkdView.config.getScanningIndicatorAnimation();
    resolve(promise, scanningIndicatorAnimationMode);
  }

   private void setScanningIndicatorWidth(BarkoderReactBarkoderView bkdView, int scanningIndicatorWidth) {
    bkdView.config.setScanningIndicatorWidth(scanningIndicatorWidth);
  }

   private void getScanningIndicatorWidth(BarkoderReactBarkoderView bkdView, Promise promise) {
    resolve(promise, bkdView.config.getScanningIndicatorWidth());
  }


  private void setScanningIndicatorColor(BarkoderReactBarkoderView bkdView, Promise promise, String hexColor) {
    try {
      bkdView.config.setScanningIndicatorColor(Util.hexColorToIntColor(hexColor));

      resolve(promise, true);
    } catch (IllegalArgumentException ex) {
      reject(promise, BarkoderReactNativeErrors.COLOR_NOT_SET, ex.getMessage());
    }
  }

    private void getScanningIndicatorColorHex(BarkoderReactBarkoderView bkdView, Promise promise) {
    String hexColor = String.format("#%08X", bkdView.config.getScanningIndicatorColor());
    resolve(promise, hexColor);
  }

  private void setScanningIndicatorAlwaysVisible(BarkoderReactBarkoderView bkdView, boolean enabled){
    bkdView.config.setScanningIndicatorAlwaysVisible(enabled);
  }

  private void isScanningIndicatorAlwaysVisible(BarkoderReactBarkoderView bkdView, Promise promise) {
    resolve(promise, bkdView.config.isScanningIndicatorAlwaysVisible());
  }

  private void setDynamicExposure(BarkoderReactBarkoderView bkdView, int dynamicExposure) {
    bkdView.setDynamicExposure(dynamicExposure);
  }

  private void setExposureCompensationSequence(BarkoderReactBarkoderView bkdView, ReadableArray values) {
    float[] exposureCompensationSequence = new float[values != null ? values.size() : 0];

    for (int i = 0; i < exposureCompensationSequence.length; i++) {
      exposureCompensationSequence[i] = (float) values.getDouble(i);
    }

    bkdView.setExposureCompensationSequence(exposureCompensationSequence);
  }

  private void setCentricFocusAndExposure(BarkoderReactBarkoderView bkdView, boolean value){
    bkdView.setCentricFocusAndExposure(value);
  }

  private void setEnableComposite(BarkoderReactBarkoderView bkdView, int value) {
    bkdView.config.getDecoderConfig().enableComposite = value;
  }

  private void setVideoStabilization(BarkoderReactBarkoderView bkdView, boolean value){
    bkdView.setVideoStabilization(value);
  }

  private void setCamera(BarkoderReactBarkoderView bkdView, Promise promise, int value) {
    if (value < 0 || value >= BarkoderCameraPosition.values().length) {
        reject(promise, BarkoderReactNativeErrors.INVALID_CAMERA_POSITION, "Invalid camera position value");
        return;
    }

    BarkoderCameraPosition cameraPosition = BarkoderCameraPosition.values()[value];
    bkdView.setCamera(cameraPosition);
    resolve(promise, true);
  }

  private void setShowDuplicatesLocations(BarkoderReactBarkoderView bkdView, boolean value) {
    bkdView.config.setShowDuplicatesLocations(value);
  }

  private void setARMode(BarkoderReactBarkoderView bkdView, int index) {
    bkdView.config.getArConfig().setARModeEnabled(BarkoderARMode.values()[index]);
  }

  private void setARResultDisappearanceDelayMs(BarkoderReactBarkoderView bkdView, int value) {
    bkdView.config.getArConfig().setResultDisappearanceDelayMs(value);
  }

  private void setARLocationTransitionSpeed(BarkoderReactBarkoderView bkdView, float value) {
    bkdView.config.getArConfig().setLocationTransitionSpeed(value);
  }

  private void setAROverlayRefresh(BarkoderReactBarkoderView bkdView, int index) {
    bkdView.config.getArConfig().setOverlayRefresh(BarkoderAROverlayRefresh.values()[index]);
  }

  private void setARSelectedLocationColor(BarkoderReactBarkoderView bkdView, Promise promise, String hexColor) {
      try {
          bkdView.config.getArConfig().setSelectedLocationColor(Util.hexColorToIntColor(hexColor));
          resolve(promise, true);
      } catch (IllegalArgumentException ex) {
          reject(promise, BarkoderReactNativeErrors.COLOR_NOT_SET, ex.getMessage());
      }
  }

  private void setARNonSelectedLocationColor(BarkoderReactBarkoderView bkdView, Promise promise, String hexColor) {
      try {
          bkdView.config.getArConfig().setNonSelectedLocationColor(Util.hexColorToIntColor(hexColor));
          resolve(promise, true);
      } catch (IllegalArgumentException ex) {
          reject(promise, BarkoderReactNativeErrors.COLOR_NOT_SET, ex.getMessage());
      }
  }

  private void setARSelectedLocationLineWidth(BarkoderReactBarkoderView bkdView, float value) {
    bkdView.config.getArConfig().setSelectedLocationLineWidth(value);
  }

  private void setARNonSelectedLocationLineWidth(BarkoderReactBarkoderView bkdView, float value) {
    bkdView.config.getArConfig().setNonSelectedLocationLineWidth(value);
  }

  private void setARLocationType(BarkoderReactBarkoderView bkdView, int index) {
    bkdView.config.getArConfig().setLocationType(BarkoderARLocationType.values()[index]);
  }

  private void setARDoubleTapToFreezeEnabled(BarkoderReactBarkoderView bkdView, boolean enabled) {
    bkdView.config.getArConfig().setDoubleTapToFreezeEnabled(enabled);
  }

  private void setARImageResultEnabled(BarkoderReactBarkoderView bkdView, boolean enabled) {
    bkdView.config.getArConfig().setImageResultEnabled(enabled);
  }

  private void setARBarcodeThumbnailOnResultEnabled(BarkoderReactBarkoderView bkdView, boolean enabled) {
    bkdView.config.getArConfig().setBarcodeThumbnailOnResultEnabled(enabled);
  }

  private void setARResultLimit(BarkoderReactBarkoderView bkdView, int value) {
    bkdView.config.getArConfig().setResultLimit(value);
  }

  private void setARContinueScanningOnLimit(BarkoderReactBarkoderView bkdView, boolean value) {
    bkdView.config.getArConfig().setContinueScanningOnLimit(value);
  }

  private void setAREmitResultsAtSessionEndOnly(BarkoderReactBarkoderView bkdView, boolean value) {
    bkdView.config.getArConfig().setEmitResultsAtSessionEndOnly(value);
  }

  private void setARReturnOnlyMatchedResults(BarkoderReactBarkoderView bkdView, boolean value) {
    bkdView.config.getArConfig().setReturnOnlyMatchedResults(value);
  }

  private void setARDisplayOnlyMatchedResults(BarkoderReactBarkoderView bkdView, boolean value) {
    bkdView.config.getArConfig().setDisplayOnlyMatchedResults(value);
  }

  private void setARHeaderHeight(BarkoderReactBarkoderView bkdView, float value) {
    bkdView.config.getArConfig().setHeaderHeight(value);
  }

  private void setARHeaderShowMode(BarkoderReactBarkoderView bkdView, int index) {
    bkdView.config.getArConfig().setHeaderShowMode(BarkoderARHeaderShowMode.values()[index]);
  }

  private void setARHeaderMaxTextHeight(BarkoderReactBarkoderView bkdView, float value) {
    bkdView.config.getArConfig().setHeaderMaxTextHeight(value);
  }

  private void setARHeaderMinTextHeight(BarkoderReactBarkoderView bkdView, float value) {
    bkdView.config.getArConfig().setHeaderMinTextHeight(value);
  }

  private void setARHeaderTextColorSelected(BarkoderReactBarkoderView bkdView, Promise promise, String hexColor) {
      try {
          bkdView.config.getArConfig().setHeaderTextColorSelected(Util.hexColorToIntColor(hexColor));
          resolve(promise, true);
      } catch (IllegalArgumentException ex) {
          reject(promise, BarkoderReactNativeErrors.COLOR_NOT_SET, ex.getMessage());
      }
  }

  private void setARHeaderTextColorNonSelected(BarkoderReactBarkoderView bkdView, Promise promise, String hexColor) {
      try {
          bkdView.config.getArConfig().setHeaderTextColorNonSelected(Util.hexColorToIntColor(hexColor));
          resolve(promise, true);
      } catch (IllegalArgumentException ex) {
          reject(promise, BarkoderReactNativeErrors.COLOR_NOT_SET, ex.getMessage());
      }
  }

  private void setARHeaderHorizontalTextMargin(BarkoderReactBarkoderView bkdView, float value) {
    bkdView.config.getArConfig().setHeaderHorizontalTextMargin(value);
  }

  private void setARHeaderVerticalTextMargin(BarkoderReactBarkoderView bkdView, float value) {
    bkdView.config.getArConfig().setHeaderVerticalTextMargin(value);
  }

  private void setARHeaderTextFormat(BarkoderReactBarkoderView bkdView, String value) {
    bkdView.config.getArConfig().setHeaderTextFormat(value);
  }

  private void configureCloseButton(
    BarkoderReactBarkoderView bkdView,
    boolean visible,
    float positionX,
    float positionY,
    Float iconSize,
    String tintColor,
    String backgroundColor,
    Float cornerRadius,
    Float padding,
    boolean useCustomIcon,
    String base64CustomIcon
  ) {

    Integer tint = Util.hexColorToIntColorOrNull(tintColor);
    Integer bg = Util.hexColorToIntColorOrNull(backgroundColor);

    final Bitmap customIcon = Util.decodeBase64BitmapOrNull(base64CustomIcon);

    float[] position = new float[]{positionX, positionY};

    bkdView.post(() -> {
      bkdView.configureCloseButton(
        visible,
        position,
        iconSize,
        tint,
        bg,
        cornerRadius,
        padding,
        useCustomIcon,
        customIcon,
        () -> BarkoderViewEvent.dispatch(bkdView, BarkoderViewEvent.CLOSE_BUTTON_TAPPED));
    });
  }

  private void configureFlashButton(
    BarkoderReactBarkoderView bkdView,
    boolean visible,
    float positionX,
    float positionY,
    Float iconSize,
    String tintColor,
    String backgroundColor,
    Float cornerRadius,
    Float padding,
    boolean useCustomIcon,
    String base64FlashOn,
    String base64FlashOff
  ) {
    Integer tint = Util.hexColorToIntColorOrNull(tintColor);
    Integer bg = Util.hexColorToIntColorOrNull(backgroundColor);

    final Bitmap customIconFlashOn = Util.decodeBase64BitmapOrNull(base64FlashOn);
    final Bitmap customIconFlashOff = Util.decodeBase64BitmapOrNull(base64FlashOff);

    float[] position = new float[]{positionX, positionY};

    bkdView.post(() -> {
      bkdView.configureFlashButton(
        visible,
        position,
        iconSize,
        tint,
        bg,
        cornerRadius,
        padding,
        useCustomIcon,
        customIconFlashOn,
        customIconFlashOff
      );
    });
  }

  private void configureZoomButton(
    BarkoderReactBarkoderView bkdView,
    boolean visible,
    float positionX,
    float positionY,
    Float iconSize,
    String tintColor,
    String backgroundColor,
    Float cornerRadius,
    Float padding,
    boolean useCustomIcon,
    String base64ZoomedIn,
    String base64ZoomedOut,
    Float zoomedInFactor,
    Float zoomedOutFactor
  ) {
    Integer tint = Util.hexColorToIntColorOrNull(tintColor);
    Integer bg = Util.hexColorToIntColorOrNull(backgroundColor);

    final Bitmap customIconFlashZoomedIn = Util.decodeBase64BitmapOrNull(base64ZoomedIn);
    final Bitmap customIconFlashZoomedOut = Util.decodeBase64BitmapOrNull(base64ZoomedOut);

    float[] position = new float[]{positionX, positionY};

    bkdView.post(() -> {
      bkdView.configureZoomButton(
        visible,
        position,
        iconSize,
        tint,
        bg,
        cornerRadius,
        padding,
        useCustomIcon,
        customIconFlashZoomedIn,
        customIconFlashZoomedOut,
        zoomedInFactor,
        zoomedOutFactor
      );
    });
  }

  private void selectVisibleBarcodes(BarkoderReactBarkoderView bkdView) {
    bkdView.selectVisibleBarcodes();
  }

  private void resetARCache(BarkoderReactBarkoderView bkdView) {
    bkdView.resetArCache();
  }

  private void setQrMultiPartMergeEnabled(BarkoderReactBarkoderView bkdView, boolean enabled) {
    bkdView.config.getDecoderConfig().QR.multiPartMerge = enabled;
  }

  private void isQrMultiPartMergeEnabled(BarkoderReactBarkoderView bkdView, Promise promise) {
    boolean isQrMultiPartMergeEnabled = bkdView.config.getDecoderConfig().QR.multiPartMerge;
    resolve(promise, isQrMultiPartMergeEnabled);
  }

  private void setPowerSavingMode(BarkoderReactBarkoderView bkdView, int powerSavingMode) {
    bkdView.config.setPowerSavingMode(powerSavingMode);
  }

  private void getPowerSavingMode(BarkoderReactBarkoderView bkdView, Promise promise) {
    int powerSavingMode = bkdView.config.getPowerSavingMode();
    resolve(promise, powerSavingMode);
  }

  private void getShowDuplicatesLocations(BarkoderReactBarkoderView bkdView, Promise promise) {
    resolve(promise, bkdView.config.getShowDuplicatesLocations());
  }

  private void getARMode(BarkoderReactBarkoderView bkdView, Promise promise) {
    resolve(promise, bkdView.config.getArConfig().getARMode().ordinal());
  }

  private void getARResultDisappearanceDelayMs(BarkoderReactBarkoderView bkdView, Promise promise) {
    resolve(promise, bkdView.config.getArConfig().getResultDisappearanceDelayMs());
  }

  private void getARLocationTransitionSpeed(BarkoderReactBarkoderView bkdView, Promise promise) {
    resolve(promise, bkdView.config.getArConfig().getLocationTransitionSpeed());
  }

  private void getAROverlayRefresh(BarkoderReactBarkoderView bkdView, Promise promise) {
    resolve(promise, bkdView.config.getArConfig().getOverlayRefresh().ordinal());
  }

  private void getARSelectedLocationColor(BarkoderReactBarkoderView bkdView, Promise promise) {
    String hexColor = String.format("#%08X", bkdView.config.getArConfig().getSelectedLocationColor());
    resolve(promise, hexColor);
  }

  private void getARNonSelectedLocationColor(BarkoderReactBarkoderView bkdView, Promise promise) {
    String hexColor = String.format("#%08X", bkdView.config.getArConfig().getNonSelectedLocationColor());
    resolve(promise, hexColor);
  }

  private void getARSelectedLocationLineWidth(BarkoderReactBarkoderView bkdView, Promise promise) {
    resolve(promise, bkdView.config.getArConfig().getSelectedLocationLineWidth());
  }

  private void getARNonSelectedLocationLineWidth(BarkoderReactBarkoderView bkdView, Promise promise) {
    resolve(promise, bkdView.config.getArConfig().getNonSelectedLocationLineWidth());
  }

  private void getARLocationType(BarkoderReactBarkoderView bkdView, Promise promise) {
    resolve(promise, bkdView.config.getArConfig().getLocationType().ordinal());
  }

  private void isARDoubleTapToFreezeEnabled(BarkoderReactBarkoderView bkdView, Promise promise) {
    resolve(promise, bkdView.config.getArConfig().isDoubleTapToFreezeEnabled());
  }

  private void isARImageResultEnabled(BarkoderReactBarkoderView bkdView, Promise promise) {
    resolve(promise, bkdView.config.getArConfig().isImageResultEnabled());
  }

  private void isARBarcodeThumbnailOnResultEnabled(BarkoderReactBarkoderView bkdView, Promise promise) {
    resolve(promise, bkdView.config.getArConfig().isBarcodeThumbnailOnResultEnabled());
  }

  private void getARResultLimit(BarkoderReactBarkoderView bkdView, Promise promise) {
    resolve(promise, bkdView.config.getArConfig().getResultLimit());
  }

  private void getARContinueScanningOnLimit(BarkoderReactBarkoderView bkdView, Promise promise) {
    resolve(promise, bkdView.config.getArConfig().getContinueScanningOnLimit());
  }

  private void getAREmitResultsAtSessionEndOnly(BarkoderReactBarkoderView bkdView, Promise promise) {
    resolve(promise, bkdView.config.getArConfig().getEmitResultsAtSessionEndOnly());
  }

  private void getARReturnOnlyMatchedResults(BarkoderReactBarkoderView bkdView, Promise promise) {
    resolve(promise, bkdView.config.getArConfig().getReturnOnlyMatchedResults());
  }

  private void getARDisplayOnlyMatchedResults(BarkoderReactBarkoderView bkdView, Promise promise) {
    resolve(promise, bkdView.config.getArConfig().getDisplayOnlyMatchedResults());
  }

  private void getARHeaderHeight(BarkoderReactBarkoderView bkdView, Promise promise) {
    resolve(promise, bkdView.config.getArConfig().getHeaderHeight());
  }

  private void getARHeaderShowMode(BarkoderReactBarkoderView bkdView, Promise promise) {
    resolve(promise, bkdView.config.getArConfig().getHeaderShowMode().ordinal());
  }

  private void getARHeaderMaxTextHeight(BarkoderReactBarkoderView bkdView, Promise promise) {
    resolve(promise, bkdView.config.getArConfig().getHeaderMaxTextHeight());
  }

  private void getARHeaderMinTextHeight(BarkoderReactBarkoderView bkdView, Promise promise) {
    resolve(promise, bkdView.config.getArConfig().getHeaderMinTextHeight());
  }

  private void getARHeaderTextColorSelected(BarkoderReactBarkoderView bkdView, Promise promise) {
    String hexColor = String.format("#%08X", bkdView.config.getArConfig().getHeaderTextColorSelected());
    resolve(promise, hexColor);
  }

  private void getARHeaderTextColorNonSelected(BarkoderReactBarkoderView bkdView, Promise promise) {
    String hexColor = String.format("#%08X", bkdView.config.getArConfig().getHeaderTextColorNonSelected());
    resolve(promise, hexColor);
  }

  private void getARHeaderHorizontalTextMargin(BarkoderReactBarkoderView bkdView, Promise promise) {
    resolve(promise, bkdView.config.getArConfig().getHeaderHorizontalTextMargin());
  }

  private void getARHeaderVerticalTextMargin(BarkoderReactBarkoderView bkdView, Promise promise) {
    resolve(promise, bkdView.config.getArConfig().getHeaderVerticalTextMargin());
  }

  private void getARHeaderTextFormat(BarkoderReactBarkoderView bkdView, Promise promise) {
    resolve(promise, bkdView.config.getArConfig().getHeaderTextFormat());
  }

  private void getDeviceId(BarkoderReactBarkoderView bkdView, Promise promise) {
    resolve(promise, Barkoder.GetDeviceId());
  }

  private void configureBarkoder(BarkoderReactBarkoderView bkdView, Promise promise,
      String barkoderConfigAsJsonString) {
    try {
      JSONObject configAsJson = new JSONObject(barkoderConfigAsJsonString);

      // Its easier for the users to send us hex color from the cross platform

      if (configAsJson.has("roiLineColor")) {
        String colorAsHex = configAsJson.getString("roiLineColor");
        configAsJson.put("roiLineColor", Util.hexColorToIntColor(colorAsHex));
      }

      if (configAsJson.has("roiOverlayBackgroundColor")) {
        String colorAsHex = configAsJson.getString("roiOverlayBackgroundColor");
        configAsJson.put("roiOverlayBackgroundColor", Util.hexColorToIntColor(colorAsHex));
      }

      if (configAsJson.has("locationLineColor")) {
        String colorAsHex = configAsJson.getString("locationLineColor");
        configAsJson.put("locationLineColor", Util.hexColorToIntColor(colorAsHex));
      }

      if (configAsJson.has("scanningIndicatorColor")) {
        String colorAsHex = configAsJson.getString("scanningIndicatorColor");
        configAsJson.put("scanningIndicatorColor", Util.hexColorToIntColor(colorAsHex));
      }

      if (configAsJson.has("selectedLocationColor")) {
        String colorAsHex = configAsJson.getString("selectedLocationColor");
        configAsJson.put("selectedLocationColor", Util.hexColorToIntColor(colorAsHex));
      }

      if (configAsJson.has("nonSelectedLocationColor")) {
        String colorAsHex = configAsJson.getString("nonSelectedLocationColor");
        configAsJson.put("nonSelectedLocationColor", Util.hexColorToIntColor(colorAsHex));
      }

      if (configAsJson.has("headerTextColorSelected")) {
        String colorAsHex = configAsJson.getString("headerTextColorSelected");
        configAsJson.put("headerTextColorSelected", Util.hexColorToIntColor(colorAsHex));
      }

      if (configAsJson.has("headerTextColorNonSelected")) {
        String colorAsHex = configAsJson.getString("headerTextColorNonSelected");
        configAsJson.put("headerTextColorNonSelected", Util.hexColorToIntColor(colorAsHex));
      }

      BarkoderHelper.applyJsonToConfig(bkdView.config, configAsJson);

      resolve(promise, true);
    } catch (Exception ex) {
      reject(promise, BarkoderReactNativeErrors.BARKODER_CONFIG_IS_NOT_VALID, ex.getMessage());
    }
  }

  

  // endregion Methods

  // region Helper f-ons

  private interface ViewAction {
    void run(BarkoderReactBarkoderView view);
  }

  // Runs the action on the UI thread with the BarkoderView that has this tag. When that view is gone or the
  // action throws, the promise (if there is one) is rejected
  private void withView(double viewTag, Promise promise, ViewAction action) {
    int tag = (int) viewTag;

    UiThreadUtil.runOnUiThread(() -> {
      View view = null;
      try {
        UIManager uiManager = UIManagerHelper.getUIManagerForReactTag(getReactApplicationContext(), tag);
        if (uiManager != null) {
          view = uiManager.resolveView(tag);
        }
      } catch (RuntimeException ignored) {
        // No view with this tag
      }

      if (view instanceof BarkoderReactBarkoderView) {
        try {
          action.run((BarkoderReactBarkoderView) view);
        } catch (Throwable e) {
          // A bad argument or an SDK error (even an OutOfMemoryError from a huge scanImage image) must not crash the
          // app: the old view commands ran where React Native caught and logged any Throwable. Now the promise (if
          // any) is rejected as well
          Log.e(TAG, "Barkoder call failed", e);
          if (promise != null) {
            reject(promise, BarkoderReactNativeErrors.CALL_FAILED, e.getMessage());
          }
        }
      } else if (promise != null) {
        reject(promise, BarkoderReactNativeErrors.BARKODER_VIEW_DESTROYED, null);
      }
    });
  }

  // Resolves with the same value types the old data-returned event used
  private static void resolve(Promise promise, Object value) {
    if (value instanceof Float) {
      promise.resolve(((Float) value).doubleValue());
    } else if (value instanceof Double || value instanceof Integer || value instanceof Boolean
        || value instanceof ReadableArray) {
      promise.resolve(value);
    } else {
      promise.resolve(String.valueOf(value));
    }
  }

  private static void reject(Promise promise, BarkoderReactNativeErrors error, String exceptionMessage) {
    promise.reject(error.getErrorCode(), error.getErrorMessage() + (exceptionMessage != null ? exceptionMessage : ""));
  }

  // endregion Helper f-ons
}
