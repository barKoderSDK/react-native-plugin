#import <React/RCTBridgeModule.h>

// Registers BarkoderReactNativeModule.swift and its methods. Needed by both architectures: the Old Architecture
// calls the methods through these declarations; the New Architecture finds the module class through this
// registration and reads the declared argument types, while it calls the same selectors through the TurboModule
// spec (src/NativeBarkoderReactNativeModule.ts)
@interface RCT_EXTERN_MODULE(BarkoderReactNativeModule, NSObject)

RCT_EXTERN_METHOD(startScanning:(nonnull NSNumber *)node)
RCT_EXTERN_METHOD(stopScanning:(nonnull NSNumber *)node)
RCT_EXTERN_METHOD(pauseScanning:(nonnull NSNumber *)node)
RCT_EXTERN_METHOD(freezeScanning:(nonnull NSNumber *)node)
RCT_EXTERN_METHOD(unfreezeScanning:(nonnull NSNumber *)node)
RCT_EXTERN_METHOD(captureImage:(nonnull NSNumber *)node)
RCT_EXTERN_METHOD(scanImage:(nonnull NSNumber *)node
                  base64:(nonnull NSString)arg
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(startCamera:(nonnull NSNumber *)node)
RCT_EXTERN_METHOD(isFlashAvailable:(nonnull NSNumber *)node
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(setFlashEnabled:(nonnull NSNumber *)node
                  enabled:(nonnull BOOL)arg)
RCT_EXTERN_METHOD(setPreviewMirrored:(nonnull NSNumber *)node
                  enabled:(nonnull BOOL)arg)
RCT_EXTERN_METHOD(isPreviewMirrored:(nonnull NSNumber *)node
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(getMaxZoomFactor:(nonnull NSNumber *)node
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(getCurrentZoomFactor:(nonnull NSNumber *)node
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(setZoomFactor:(nonnull NSNumber *)node
                  zoomFactor:(nonnull NSNumber)arg)
RCT_EXTERN_METHOD(setLocationLineWidth:(nonnull NSNumber *)node
                  lineWidth:(nonnull NSNumber)arg)
RCT_EXTERN_METHOD(getLocationLineColorHex:(nonnull NSNumber *)node
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(setLocationLineColor:(nonnull NSNumber *)node
                  hexColor:(nonnull NSString)arg
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(setRoiLineColor:(nonnull NSNumber *)node
                  hexColor:(nonnull NSString)arg
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(setRoiLineWidth:(nonnull NSNumber *)node
                  lineWidth:(nonnull NSNumber)arg)
RCT_EXTERN_METHOD(setRoiOverlayBackgroundColor:(nonnull NSNumber *)node
                  hexColor:(nonnull NSString)arg
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(setCloseSessionOnResultEnabled:(nonnull NSNumber *)node
                  enabled:(nonnull BOOL)arg)
RCT_EXTERN_METHOD(setImageResultEnabled:(nonnull NSNumber *)node
                  enabled:(nonnull BOOL)arg)
RCT_EXTERN_METHOD(setLocationInImageResultEnabled:(nonnull NSNumber *)node
                  enabled:(nonnull BOOL)arg)
RCT_EXTERN_METHOD(setLocationInPreviewEnabled:(nonnull NSNumber *)node
                  enabled:(nonnull BOOL)arg)
RCT_EXTERN_METHOD(setPinchToZoomEnabled:(nonnull NSNumber *)node
                  enabled:(nonnull BOOL)arg)
RCT_EXTERN_METHOD(setRegionOfInterestVisible:(nonnull NSNumber *)node
                  visible:(nonnull BOOL)arg)
RCT_EXTERN_METHOD(setRegionOfInterest:(nonnull NSNumber *)node
                  left:(nonnull NSNumber)left
                  top:(nonnull NSNumber)top
                  width:(nonnull NSNumber)width
                  height:(nonnull NSNumber)height
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(setBeepOnSuccessEnabled:(nonnull NSNumber *)node
                  enabled:(nonnull BOOL)arg)
RCT_EXTERN_METHOD(setVibrateOnSuccessEnabled:(nonnull NSNumber *)node
                  enabled:(nonnull BOOL)arg)
RCT_EXTERN_METHOD(getEncodingCharacterSet:(nonnull NSNumber *)node
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(getMatchFilter:(nonnull NSNumber *)node
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(getReturnOnlyMatchedResults:(nonnull NSNumber *)node
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(getDecodingSpeed:(nonnull NSNumber *)node
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(getFormattingType:(nonnull NSNumber *)node
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(getLocationLineWidth:(nonnull NSNumber *)node
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(getRoiLineColorHex:(nonnull NSNumber *)node
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(getRoiLineWidth:(nonnull NSNumber *)node
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(getRoiOverlayBackgroundColorHex:(nonnull NSNumber *)node
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(isCloseSessionOnResultEnabled:(nonnull NSNumber *)node
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(isImageResultEnabled:(nonnull NSNumber *)node
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(isLocationInImageResultEnabled:(nonnull NSNumber *)node
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(getRegionOfInterest:(nonnull NSNumber *)node
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(getThreadsLimit:(nonnull NSNumber *)node
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(setThreadsLimit:(nonnull NSNumber *)node
                  threadsLimit:(nonnull NSNumber)threadsLimit
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(isLocationInPreviewEnabled:(nonnull NSNumber *)node
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(isPinchToZoomEnabled:(nonnull NSNumber *)node
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(isRegionOfInterestVisible:(nonnull NSNumber *)node
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(isBeepOnSuccessEnabled:(nonnull NSNumber *)node
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(isVibrateOnSuccessEnabled:(nonnull NSNumber *)node
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(getVersion:(nonnull NSNumber *)node
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(getLibVersion:(nonnull NSNumber *)node
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(getMsiChecksumType:(nonnull NSNumber *)node
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(setMsiChecksumType:(nonnull NSNumber *)node
                  msiChecksumType:(nonnull NSNumber)arg)
RCT_EXTERN_METHOD(getCode39ChecksumType:(nonnull NSNumber *)node
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(setCode39ChecksumType:(nonnull NSNumber *)node
                  code39ChecksumType:(nonnull NSNumber)arg)
RCT_EXTERN_METHOD(getCode11ChecksumType:(nonnull NSNumber *)node
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(setCode11ChecksumType:(nonnull NSNumber *)node
                  code11ChecksumType:(nonnull NSNumber)arg)
RCT_EXTERN_METHOD(setBarkoderResolution:(nonnull NSNumber *)node
                  barkoderResolution:(nonnull NSNumber)arg)
RCT_EXTERN_METHOD(setRoiCenterMark:(nonnull NSNumber *)node
                  roiCenterMark:(nonnull NSNumber)arg)
RCT_EXTERN_METHOD(getBarkoderResolution:(nonnull NSNumber *)node
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(getRoiCenterMark:(nonnull NSNumber *)node
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(setDecodingSpeed:(nonnull NSNumber *)node
                  decodingSpeed:(nonnull NSNumber)arg)
RCT_EXTERN_METHOD(setEncodingCharacterSet:(nonnull NSNumber *)node
                  encodingCharacterSet:(nonnull NSString)arg)
RCT_EXTERN_METHOD(setMatchFilter:(nonnull NSNumber *)node
                  matchFilter:(nonnull NSString)arg)
RCT_EXTERN_METHOD(setReturnOnlyMatchedResults:(nonnull NSNumber *)node
                  enabled:(nonnull BOOL)arg)
RCT_EXTERN_METHOD(setFormattingType:(nonnull NSNumber *)node
                  formatting:(nonnull NSNumber)arg)
RCT_EXTERN_METHOD(setMaximumResultsCount:(nonnull NSNumber *)node
                  maximumResultsCount:(nonnull NSNumber)arg)
RCT_EXTERN_METHOD(setMulticodeCachingDuration:(nonnull NSNumber *)node
                  multicodeCachingDuration:(nonnull NSNumber)arg
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(setMulticodeCachingEnabled:(nonnull NSNumber *)node
                  multicodeCachingEnabled:(nonnull BOOL)arg
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(getMaximumResultsCount:(nonnull NSNumber *)node
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(isDatamatrixDpmModeEnabled:(nonnull NSNumber *)node
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(setDatamatrixDpmModeEnabled:(nonnull NSNumber *)node
                  enabled:(nonnull BOOL)arg)
RCT_EXTERN_METHOD(isQrDpmModeEnabled:(nonnull NSNumber *)node
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(setQrDpmModeEnabled:(nonnull NSNumber *)node
                  enabled:(nonnull BOOL)arg)
RCT_EXTERN_METHOD(isQrMultiPartMergeEnabled:(nonnull NSNumber *)node
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(setQrMultiPartMergeEnabled:(nonnull NSNumber *)node
                  enabled:(nonnull BOOL)arg)
RCT_EXTERN_METHOD(isQrMicroDpmModeEnabled:(nonnull NSNumber *)node
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(setQrMicroDpmModeEnabled:(nonnull NSNumber *)node
                  enabled:(nonnull BOOL)arg)
RCT_EXTERN_METHOD(isIdDocumentMasterChecksumEnabled:(nonnull NSNumber *)node
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(setIdDocumentMasterChecksumEnabled:(nonnull NSNumber *)node
                  enabled:(nonnull BOOL)arg)
RCT_EXTERN_METHOD(isUpcEanDeblurEnabled:(nonnull NSNumber *)node
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(setUpcEanDeblurEnabled:(nonnull NSNumber *)node
                  enabled:(nonnull BOOL)arg)
RCT_EXTERN_METHOD(setUPCEexpandToUPCA:(nonnull NSNumber *)node
                  enabled:(nonnull BOOL)arg)
RCT_EXTERN_METHOD(setUPCE1expandToUPCA:(nonnull NSNumber *)node
                  enabled:(nonnull BOOL)arg)
RCT_EXTERN_METHOD(isMisshaped1DEnabled:(nonnull NSNumber *)node
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(setEnableMisshaped1DEnabled:(nonnull NSNumber *)node
                  enabled:(nonnull BOOL)arg)
RCT_EXTERN_METHOD(setBarcodeThumbnailOnResultEnabled:(nonnull NSNumber *)node
                  enabled:(nonnull BOOL)arg)
RCT_EXTERN_METHOD(isBarcodeThumbnailOnResultEnabled:(nonnull NSNumber *)node
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(setThresholdBetweenDuplicatesScans:(nonnull NSNumber *)node
                  thresholdBetweenDuplicatesScans:(nonnull NSNumber)arg)
RCT_EXTERN_METHOD(getThresholdBetweenDuplicatesScans:(nonnull NSNumber *)node
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(setResultConfirmationCount:(nonnull NSNumber *)node
                  resultConfirmationCount:(nonnull NSNumber)arg)
RCT_EXTERN_METHOD(getResultConfirmationCount:(nonnull NSNumber *)node
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(setResultConfirmationTimeoutMs:(nonnull NSNumber *)node
                  resultConfirmationTimeoutMs:(nonnull NSNumber)arg)
RCT_EXTERN_METHOD(getResultConfirmationTimeoutMs:(nonnull NSNumber *)node
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(setResultConfirmationMinDurationMs:(nonnull NSNumber *)node
                  resultConfirmationMinDurationMs:(nonnull NSNumber)arg)
RCT_EXTERN_METHOD(getResultConfirmationMinDurationMs:(nonnull NSNumber *)node
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(getMulticodeCachingEnabled:(nonnull NSNumber *)node
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(getMulticodeCachingDuration:(nonnull NSNumber *)node
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(isVINRestrictionsEnabled:(nonnull NSNumber *)node
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(setEnableVINRestrictions:(nonnull NSNumber *)node
                  enabled:(nonnull BOOL)arg)
RCT_EXTERN_METHOD(isBarcodeTypeEnabled:(nonnull NSNumber *)node
                  barcodeType:(nonnull NSNumber)arg
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(setBarcodeTypeEnabled:(nonnull NSNumber *)node
                  barcodeType:(nonnull NSNumber)arg
                  enabled:(nonnull BOOL)enabled)
RCT_EXTERN_METHOD(getBarcodeTypeLengthRange:(nonnull NSNumber *)node
                  barcodeType:(nonnull NSNumber)arg
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(setBarcodeTypeLengthRange:(nonnull NSNumber *)node
                  barcodeType:(nonnull NSNumber)arg
                  min:(nonnull NSNumber)min
                  max:(nonnull NSNumber)max
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(configureBarkoder:(nonnull NSNumber *)node
                  configJson:(nonnull NSString)arg
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(getScanningIndicatorColorHex:(nonnull NSNumber *)node
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(setScanningIndicatorColor:(nonnull NSNumber *)node
                  hexColor:(nonnull NSString)arg
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(getScanningIndicatorWidth:(nonnull NSNumber *)node
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(setScanningIndicatorWidth:(nonnull NSNumber *)node
                  lineWidth:(nonnull NSNumber)arg)
RCT_EXTERN_METHOD(getScanningIndicatorAnimation:(nonnull NSNumber *)node
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(setScanningIndicatorAnimation:(nonnull NSNumber *)node
                  animation:(nonnull NSNumber)arg)
RCT_EXTERN_METHOD(isScanningIndicatorAlwaysVisible:(nonnull NSNumber *)node
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(setScanningIndicatorAlwaysVisible:(nonnull NSNumber *)node
                  value:(nonnull BOOL)arg)
RCT_EXTERN_METHOD(setCustomOption:(nonnull NSNumber *)node
                  option:(nonnull NSString)arg
                  value:(nonnull NSNumber)intvalue)
RCT_EXTERN_METHOD(setDynamicExposure:(nonnull NSNumber *)node
                  intensity:(nonnull NSNumber)arg)
RCT_EXTERN_METHOD(setExposureCompensationSequence:(nonnull NSNumber *)node
                  values:(nonnull NSArray *)arg)
RCT_EXTERN_METHOD(setCentricFocusAndExposure:(nonnull NSNumber *)node
                  value:(nonnull BOOL)arg)
RCT_EXTERN_METHOD(setEnableComposite:(nonnull NSNumber *)node
                  value:(nonnull NSNumber)arg)
RCT_EXTERN_METHOD(setVideoStabilization:(nonnull NSNumber *)node
                  value:(nonnull BOOL)arg)
RCT_EXTERN_METHOD(setCamera:(nonnull NSNumber *)node
                  value:(nonnull NSNumber)arg
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(setShowDuplicatesLocations:(nonnull NSNumber *)node
                  value:(nonnull BOOL)arg)
RCT_EXTERN_METHOD(setARMode:(nonnull NSNumber *)node
                  value:(nonnull NSNumber)arg)
RCT_EXTERN_METHOD(setARResultDisappearanceDelayMs:(nonnull NSNumber *)node
                  value:(nonnull NSNumber)arg)
RCT_EXTERN_METHOD(setARLocationTransitionSpeed:(nonnull NSNumber *)node
                  value:(nonnull NSNumber)arg)
RCT_EXTERN_METHOD(setAROverlayRefresh:(nonnull NSNumber *)node
                  value:(nonnull NSNumber)arg)
RCT_EXTERN_METHOD(setARSelectedLocationColor:(nonnull NSNumber *)node
                  hexColor:(nonnull NSString)arg
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(setARNonSelectedLocationColor:(nonnull NSNumber *)node
                  hexColor:(nonnull NSString)arg
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(setARSelectedLocationLineWidth:(nonnull NSNumber *)node
                  value:(nonnull NSNumber)arg)
RCT_EXTERN_METHOD(setARNonSelectedLocationLineWidth:(nonnull NSNumber *)node
                  value:(nonnull NSNumber)arg)
RCT_EXTERN_METHOD(setARLocationType:(nonnull NSNumber *)node
                  value:(nonnull NSNumber)arg)
RCT_EXTERN_METHOD(setARDoubleTapToFreezeEnabled:(nonnull NSNumber *)node
                  enabled:(nonnull BOOL)arg)
RCT_EXTERN_METHOD(setARImageResultEnabled:(nonnull NSNumber *)node
                  enabled:(nonnull BOOL)arg)
RCT_EXTERN_METHOD(setARBarcodeThumbnailOnResultEnabled:(nonnull NSNumber *)node
                  enabled:(nonnull BOOL)arg)
RCT_EXTERN_METHOD(setARResultLimit:(nonnull NSNumber *)node
                  value:(nonnull NSNumber)arg)
RCT_EXTERN_METHOD(setARContinueScanningOnLimit:(nonnull NSNumber *)node
                  value:(nonnull BOOL)arg)
RCT_EXTERN_METHOD(setAREmitResultsAtSessionEndOnly:(nonnull NSNumber *)node
                  value:(nonnull BOOL)arg)
RCT_EXTERN_METHOD(setARReturnOnlyMatchedResults:(nonnull NSNumber *)node
                  value:(nonnull BOOL)arg)
RCT_EXTERN_METHOD(setARDisplayOnlyMatchedResults:(nonnull NSNumber *)node
                  value:(nonnull BOOL)arg)
RCT_EXTERN_METHOD(setARHeaderHeight:(nonnull NSNumber *)node
                  value:(nonnull NSNumber)arg)
RCT_EXTERN_METHOD(setARHeaderShowMode:(nonnull NSNumber *)node
                  value:(nonnull NSNumber)arg)
RCT_EXTERN_METHOD(setARHeaderMaxTextHeight:(nonnull NSNumber *)node
                  value:(nonnull NSNumber)arg)
RCT_EXTERN_METHOD(setARHeaderMinTextHeight:(nonnull NSNumber *)node
                  value:(nonnull NSNumber)arg)
RCT_EXTERN_METHOD(setARHeaderTextColorSelected:(nonnull NSNumber *)node
                  hexColor:(nonnull NSString)arg
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(setARHeaderTextColorNonSelected:(nonnull NSNumber *)node
                  hexColor:(nonnull NSString)arg
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(setARHeaderHorizontalTextMargin:(nonnull NSNumber *)node
                  value:(nonnull NSNumber)arg)
RCT_EXTERN_METHOD(setARHeaderVerticalTextMargin:(nonnull NSNumber *)node
                  value:(nonnull NSNumber)arg)
RCT_EXTERN_METHOD(setARHeaderTextFormat:(nonnull NSNumber *)node
                  value:(nonnull NSString)arg)
RCT_EXTERN_METHOD(configureCloseButton:(nonnull NSNumber *)node
                  visible:(nonnull NSNumber *)visible
                  positionX:(nonnull NSNumber *)positionX
                  positionY:(nonnull NSNumber *)positionY
                  iconSize:(nonnull NSNumber *)iconSize
                  tintColorHex:(nonnull NSString *)tintColorHex
                  backgroundColorHex:(nonnull NSString *)backgroundColorHex
                  cornerRadius:(nonnull NSNumber *)cornerRadius
                  padding:(nonnull NSNumber *)padding
                  useCustomIcon:(nonnull NSNumber *)useCustomIcon
                  customIcon:(nonnull NSString *)customIcon)
RCT_EXTERN_METHOD(configureFlashButton:(nonnull NSNumber *)node
                  visible:(nonnull NSNumber *)visible
                  positionX:(nonnull NSNumber *)positionX
                  positionY:(nonnull NSNumber *)positionY
                  iconSize:(nonnull NSNumber *)iconSize
                  tintColorHex:(nonnull NSString *)tintColorHex
                  backgroundColorHex:(nonnull NSString *)backgroundColorHex
                  cornerRadius:(nonnull NSNumber *)cornerRadius
                  padding:(nonnull NSNumber *)padding
                  useCustomIcon:(nonnull NSNumber *)useCustomIcon
                  customIconFlashOn:(nonnull NSString *)customIconFlashOn
                  customIconFlashOff:(nonnull NSString *)customIconFlashOff)
RCT_EXTERN_METHOD(configureZoomButton:(nonnull NSNumber *)node
                  visible:(nonnull NSNumber *)visible
                  positionX:(nonnull NSNumber *)positionX
                  positionY:(nonnull NSNumber *)positionY
                  iconSize:(nonnull NSNumber *)iconSize
                  tintColorHex:(nonnull NSString *)tintColorHex
                  backgroundColorHex:(nonnull NSString *)backgroundColorHex
                  cornerRadius:(nonnull NSNumber *)cornerRadius
                  padding:(nonnull NSNumber *)padding
                  useCustomIcon:(nonnull NSNumber *)useCustomIcon
                  customIconZoomedIn:(nonnull NSString *)customIconZoomedIn
                  customIconZoomedOut:(nonnull NSString *)customIconZoomedOut
                  zoomedInFactor:(nonnull NSNumber *)zoomedInFactor
                  zoomedOutFactor:(nonnull NSNumber *)zoomedOutFactor)
RCT_EXTERN_METHOD(selectVisibleBarcodes:(nonnull NSNumber *)node)
RCT_EXTERN_METHOD(resetARCache:(nonnull NSNumber *)node)
RCT_EXTERN_METHOD(getShowDuplicatesLocations:(nonnull NSNumber *)node
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(getARMode:(nonnull NSNumber *)node
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(getARResultDisappearanceDelayMs:(nonnull NSNumber *)node
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(getARLocationTransitionSpeed:(nonnull NSNumber *)node
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(getAROverlayRefresh:(nonnull NSNumber *)node
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(getARSelectedLocationColor:(nonnull NSNumber *)node
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(getARNonSelectedLocationColor:(nonnull NSNumber *)node
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(getARSelectedLocationLineWidth:(nonnull NSNumber *)node
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(getARNonSelectedLocationLineWidth:(nonnull NSNumber *)node
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(getARLocationType:(nonnull NSNumber *)node
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(isARDoubleTapToFreezeEnabled:(nonnull NSNumber *)node
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(isARImageResultEnabled:(nonnull NSNumber *)node
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(isARBarcodeThumbnailOnResultEnabled:(nonnull NSNumber *)node
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(getARResultLimit:(nonnull NSNumber *)node
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(getARContinueScanningOnLimit:(nonnull NSNumber *)node
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(getAREmitResultsAtSessionEndOnly:(nonnull NSNumber *)node
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(getARReturnOnlyMatchedResults:(nonnull NSNumber *)node
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(getARDisplayOnlyMatchedResults:(nonnull NSNumber *)node
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(getARHeaderHeight:(nonnull NSNumber *)node
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(getARHeaderShowMode:(nonnull NSNumber *)node
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(getARHeaderMaxTextHeight:(nonnull NSNumber *)node
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(getARHeaderMinTextHeight:(nonnull NSNumber *)node
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(getARHeaderTextColorSelected:(nonnull NSNumber *)node
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(getARHeaderTextColorNonSelected:(nonnull NSNumber *)node
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(getARHeaderHorizontalTextMargin:(nonnull NSNumber *)node
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(getARHeaderVerticalTextMargin:(nonnull NSNumber *)node
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(getARHeaderTextFormat:(nonnull NSNumber *)node
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(getPowerSavingMode:(nonnull NSNumber *)node
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(setPowerSavingMode:(nonnull NSNumber *)node
                  powerSavingMode:(nonnull NSNumber)arg)
RCT_EXTERN_METHOD(getDeviceId:(nonnull NSNumber *)node
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(showLogMessages:(nonnull NSNumber *)node
                  show:(nonnull BOOL)show)
RCT_EXTERN_METHOD(setLocationCornerRadius:(nonnull NSNumber *)node
                  cornerRadius:(nonnull NSNumber)arg)
RCT_EXTERN_METHOD(getLocationCornerRadius:(nonnull NSNumber *)node
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(setShowFrameCandidates:(nonnull NSNumber *)node
                  showFrameCandidates:(nonnull BOOL)arg)
RCT_EXTERN_METHOD(getShowFrameCandidates:(nonnull NSNumber *)node
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(setAutoBoostEnabled:(nonnull NSNumber *)node
                  autoBoostEnabled:(nonnull BOOL)arg)
RCT_EXTERN_METHOD(isAutoBoostEnabled:(nonnull NSNumber *)node
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(setResultConfirmationResetOnNewBarcodeMs:(nonnull NSNumber *)node
                  resetMs:(nonnull NSNumber)arg)
RCT_EXTERN_METHOD(getResultConfirmationResetOnNewBarcodeMs:(nonnull NSNumber *)node
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(setScanLayout:(nonnull NSNumber *)node
                  scanLayout:(nonnull NSString)arg)
RCT_EXTERN_METHOD(getScanLayout:(nonnull NSNumber *)node
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(setARUseGyroscope:(nonnull NSNumber *)node
                  useGyroscope:(nonnull BOOL)arg)
RCT_EXTERN_METHOD(getARUseGyroscope:(nonnull NSNumber *)node
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(setARHideOutsideScanArea:(nonnull NSNumber *)node
                  hideOutsideScanArea:(nonnull BOOL)arg)
RCT_EXTERN_METHOD(getARHideOutsideScanArea:(nonnull NSNumber *)node
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(setARCornerRadius:(nonnull NSNumber *)node
                  cornerRadius:(nonnull NSNumber)arg)
RCT_EXTERN_METHOD(getARCornerRadius:(nonnull NSNumber *)node
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(setARScanLayoutAutoAccept:(nonnull NSNumber *)node
                  autoAccept:(nonnull BOOL)arg)
RCT_EXTERN_METHOD(getARScanLayoutAutoAccept:(nonnull NSNumber *)node
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(setARScanLayoutTextInside:(nonnull NSNumber *)node
                  textInside:(nonnull BOOL)arg)
RCT_EXTERN_METHOD(getARScanLayoutTextInside:(nonnull NSNumber *)node
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(setARLocationTransitionAcceleration:(nonnull NSNumber *)node
                  acceleration:(nonnull NSNumber)arg)
RCT_EXTERN_METHOD(getARLocationTransitionAcceleration:(nonnull NSNumber *)node
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(setARLocationTransitionDeceleration:(nonnull NSNumber *)node
                  deceleration:(nonnull NSNumber)arg)
RCT_EXTERN_METHOD(getARLocationTransitionDeceleration:(nonnull NSNumber *)node
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(setARAppearDurationMs:(nonnull NSNumber *)node
                  appearDurationMs:(nonnull NSNumber)arg)
RCT_EXTERN_METHOD(getARAppearDurationMs:(nonnull NSNumber *)node
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(setARAppearStartPercent:(nonnull NSNumber *)node
                  appearStartPercent:(nonnull NSNumber)arg)
RCT_EXTERN_METHOD(getARAppearStartPercent:(nonnull NSNumber *)node
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(setARAppearCurve:(nonnull NSNumber *)node
                  appearCurve:(nonnull NSNumber)arg)
RCT_EXTERN_METHOD(getARAppearCurve:(nonnull NSNumber *)node
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(setARRevealMaxSpeedPercent:(nonnull NSNumber *)node
                  revealMaxSpeed:(nonnull NSNumber)arg)
RCT_EXTERN_METHOD(getARRevealMaxSpeedPercent:(nonnull NSNumber *)node
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(setARGlideMaxJump:(nonnull NSNumber *)node
                  glideMaxJump:(nonnull NSNumber)arg)
RCT_EXTERN_METHOD(getARGlideMaxJump:(nonnull NSNumber *)node
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(setARSkipTrackedRegions:(nonnull NSNumber *)node
                  skipTrackedRegions:(nonnull BOOL)arg)
RCT_EXTERN_METHOD(getARSkipTrackedRegions:(nonnull NSNumber *)node
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(setARSkipRefreshMs:(nonnull NSNumber *)node
                  skipRefreshMs:(nonnull NSNumber)arg)
RCT_EXTERN_METHOD(getARSkipRefreshMs:(nonnull NSNumber *)node
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(setARSkipMaxResults:(nonnull NSNumber *)node
                  skipMaxResults:(nonnull NSNumber)arg)
RCT_EXTERN_METHOD(getARSkipMaxResults:(nonnull NSNumber *)node
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(setARSkipMaxSpeedPercent:(nonnull NSNumber *)node
                  skipMaxSpeed:(nonnull NSNumber)arg)
RCT_EXTERN_METHOD(getARSkipMaxSpeedPercent:(nonnull NSNumber *)node
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(setARSkipLookWhileMoving:(nonnull NSNumber *)node
                  lookWhileMoving:(nonnull BOOL)arg)
RCT_EXTERN_METHOD(getARSkipLookWhileMoving:(nonnull NSNumber *)node
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(setARShowSkippedShade:(nonnull NSNumber *)node
                  showSkippedShade:(nonnull BOOL)arg)
RCT_EXTERN_METHOD(getARShowSkippedShade:(nonnull NSNumber *)node
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(setARPredictionMaxMs:(nonnull NSNumber *)node
                  predictionMaxMs:(nonnull NSNumber)arg)
RCT_EXTERN_METHOD(getARPredictionMaxMs:(nonnull NSNumber *)node
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(setARDecodingTimeoutMs:(nonnull NSNumber *)node
                  decodingTimeoutMs:(nonnull NSNumber)arg)
RCT_EXTERN_METHOD(getARDecodingTimeoutMs:(nonnull NSNumber *)node
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(setQrEffort:(nonnull NSNumber *)node
                  qrEffort:(nonnull NSNumber)arg)
RCT_EXTERN_METHOD(getQrEffort:(nonnull NSNumber *)node
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(setQrSmartGrid:(nonnull NSNumber *)node
                  qrSmartGrid:(nonnull NSNumber)arg)
RCT_EXTERN_METHOD(getQrSmartGrid:(nonnull NSNumber *)node
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(setQrDeblur:(nonnull NSNumber *)node
                  qrDeblur:(nonnull NSNumber)arg)
RCT_EXTERN_METHOD(getQrDeblur:(nonnull NSNumber *)node
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(setDatamatrixEffort:(nonnull NSNumber *)node
                  datamatrixEffort:(nonnull NSNumber)arg)
RCT_EXTERN_METHOD(getDatamatrixEffort:(nonnull NSNumber *)node
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(setDatamatrixSmartGrid:(nonnull NSNumber *)node
                  datamatrixSmartGrid:(nonnull NSNumber)arg)
RCT_EXTERN_METHOD(getDatamatrixSmartGrid:(nonnull NSNumber *)node
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(setDatamatrixDeblur:(nonnull NSNumber *)node
                  datamatrixDeblur:(nonnull NSNumber)arg)
RCT_EXTERN_METHOD(getDatamatrixDeblur:(nonnull NSNumber *)node
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(setPdf417Effort:(nonnull NSNumber *)node
                  pdf417Effort:(nonnull NSNumber)arg)
RCT_EXTERN_METHOD(getPdf417Effort:(nonnull NSNumber *)node
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(setPdf417Deblur:(nonnull NSNumber *)node
                  pdf417Deblur:(nonnull NSNumber)arg)
RCT_EXTERN_METHOD(getPdf417Deblur:(nonnull NSNumber *)node
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(setAztecSmartGrid:(nonnull NSNumber *)node
                  aztecSmartGrid:(nonnull NSNumber)arg)
RCT_EXTERN_METHOD(getAztecSmartGrid:(nonnull NSNumber *)node
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(setAztecDeblur:(nonnull NSNumber *)node
                  aztecDeblur:(nonnull NSNumber)arg)
RCT_EXTERN_METHOD(getAztecDeblur:(nonnull NSNumber *)node
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(setCode128Deblur:(nonnull NSNumber *)node
                  code128Deblur:(nonnull NSNumber)arg)
RCT_EXTERN_METHOD(getCode128Deblur:(nonnull NSNumber *)node
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(setDecodingTimeoutMs:(nonnull NSNumber *)node
                  decodingTimeoutMs:(nonnull NSNumber)arg)
RCT_EXTERN_METHOD(getDecodingTimeoutMs:(nonnull NSNumber *)node
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(checkScanLayout:(nonnull NSNumber *)node
                  layout:(nonnull NSString)arg
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(resetScanLayout:(nonnull NSNumber *)node)
RCT_EXTERN_METHOD(acceptScanLayout:(nonnull NSNumber *)node)
RCT_EXTERN_METHOD(configureScanLayoutButtons:(nonnull NSNumber *)node
                  optionsJson:(nonnull NSString)arg)
RCT_EXTERN_METHOD(setRoiExposureMetering:(nonnull NSNumber *)node
                  sizePercent:(nonnull NSNumber)arg)
RCT_EXTERN_METHOD(setOcrTextLanguages:(nonnull NSNumber *)node
                  languages:(nonnull NSArray *)arg)
RCT_EXTERN_METHOD(getOcrTextLanguages:(nonnull NSNumber *)node
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(getAvailableTextLanguages:(nonnull NSNumber *)node
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(addMLModelFile:(nonnull NSNumber *)node
                  type:(nonnull NSNumber *)type
                  path:(nonnull NSString *)path
                  name:(NSString *)name
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(addMLModelData:(nonnull NSNumber *)node
                  type:(nonnull NSNumber *)type
                  base64:(nonnull NSString *)base64
                  name:(NSString *)name
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(addMLModelFolder:(nonnull NSNumber *)node
                  type:(nonnull NSNumber *)type
                  path:(nonnull NSString *)path
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(setMLModel:(nonnull NSNumber *)node
                  type:(nonnull NSNumber *)type
                  index:(nonnull NSNumber *)index
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(setMLModelByName:(nonnull NSNumber *)node
                  type:(nonnull NSNumber *)type
                  name:(nonnull NSString *)name
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(getMLModelCount:(nonnull NSNumber *)node
                  type:(nonnull NSNumber *)type
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(getMLModelInfo:(nonnull NSNumber *)node
                  type:(nonnull NSNumber *)type
                  index:(nonnull NSNumber *)index
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(getMLModel:(nonnull NSNumber *)node
                  type:(nonnull NSNumber *)type
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(setBarcodeTypeDecodingMethod:(nonnull NSNumber *)node
                  barcodeType:(nonnull NSNumber *)barcodeType
                  method:(nonnull NSNumber *)method)
RCT_EXTERN_METHOD(getBarcodeTypeDecodingMethod:(nonnull NSNumber *)node
                  barcodeType:(nonnull NSNumber *)barcodeType
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(setCustomOptionString:(nonnull NSNumber *)node
                  option:(nonnull NSString *)option
                  value:(nonnull NSString *)value
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(getCustomOptionString:(nonnull NSNumber *)node
                  option:(nonnull NSString *)option
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(setGlobalOption:(nonnull NSNumber *)node
                  option:(nonnull NSNumber *)option
                  value:(nonnull NSNumber *)value
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(getGlobalOption:(nonnull NSNumber *)node
                  option:(nonnull NSNumber *)option
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(addMLModelAsset:(nonnull NSNumber *)node
                  type:(nonnull NSNumber *)type
                  path:(nonnull NSString *)path
                  name:(NSString *)name
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)
RCT_EXTERN_METHOD(addMLModelAssets:(nonnull NSNumber *)node
                  type:(nonnull NSNumber *)type
                  path:(nonnull NSString *)path
                  resolve:(RCTPromiseResolveBlock)resolver
                  reject:(RCTPromiseRejectBlock)rejecter)

@end
