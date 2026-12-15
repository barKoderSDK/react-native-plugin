"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.BarkoderView = exports.Barkoder = void 0;
var _react = _interopRequireDefault(require("react"));
var _reactNative = require("react-native");
var _NativeBarkoderReactNativeModule = _interopRequireDefault(require("./NativeBarkoderReactNativeModule"));
var _BarkoderReactNativeViewNativeComponent = _interopRequireDefault(require("./BarkoderReactNativeViewNativeComponent"));
function _interopRequireDefault(e) { return e && e.__esModule ? e : { default: e }; }
const LINKING_ERROR = `The package 'barkoder-react-native' doesn't seem to be linked. Make sure: \n\n` + _reactNative.Platform.select({
  ios: "- You have run 'pod install'\n",
  default: ''
}) + '- You rebuilt the app after installing the package\n' + '- You are not using Expo Go\n';

// Error code of a call that could not run (a missing argument, or an exception in the native code)
const CALL_FAILED_CODE = '16';

// Arguments get the same conversions on both platforms, so a value of the wrong type reaches the native code as
// the type it expects (a wrong type would crash the old architecture on Android). Values that clearly mean
// something are converted the way the iOS bridge converted them: "1.5" -> 1.5, "true"/1 -> true, 5 -> "5".
// Anything else (a missing number or boolean, "abc", an object) cancels the call: methods without an answer drop
// it with a warning, methods with a promise reject it with code 16

function describe(value) {
  return typeof value === 'string' ? `"${value}"` : String(value);
}
function num(value) {
  const input = value;
  if (typeof input === 'number') {
    return input;
  }
  if (typeof input === 'boolean') {
    return input ? 1 : 0;
  }
  if (typeof input === 'string' && input.trim() !== '' && isFinite(Number(input))) {
    return Number(input);
  }
  throw new Error(`Expected a number, got ${describe(input)}`);
}
function bool(value) {
  const input = value;
  if (typeof input === 'boolean') {
    return input;
  }
  if (typeof input === 'number') {
    return input !== 0;
  }
  if (typeof input === 'string') {
    // NSString boolValue: skips leading spaces, a sign and zeros; true when the next character is Y, T or 1-9
    return /^\s*[+-]?0*[YyTt1-9]/.test(input);
  }
  throw new Error(`Expected a boolean, got ${describe(input)}`);
}

// Strings pass through, null and undefined included (the native side treats them as no value)
function str(value) {
  const input = value;
  if (input === null || input === undefined || typeof input === 'string') {
    return input;
  }
  if (typeof input === 'number' || typeof input === 'boolean' || input instanceof String) {
    return String(input);
  }
  throw new Error(`Expected a string, got ${describe(input)}`);
}
function numbers(values) {
  if (!Array.isArray(values)) {
    throw new Error(`Expected an array of numbers, got ${describe(values)}`);
  }
  return values.map(num);
}
function barkoderError(code, message) {
  return new Barkoder.BarkoderError(JSON.stringify({
    code,
    message
  }));
}

// The error a promise rejects with: a Barkoder.BarkoderError (an Error with code and message) on both platforms.
// On iOS it also keeps what the iOS bridge put on its errors before (domain, userInfo, nativeStackIOS, stack)
function toBarkoderError(error) {
  if (error instanceof Barkoder.BarkoderError) {
    return error;
  }
  const barkoderErr = barkoderError(error === null || error === void 0 ? void 0 : error.code, error === null || error === void 0 ? void 0 : error.message);
  if (_reactNative.Platform.OS === 'ios' && error !== null && typeof error === 'object') {
    for (const key of Object.keys(error)) {
      if (!(key in barkoderErr)) {
        barkoderErr[key] = error[key];
      }
    }
    if (typeof error.stack === 'string') {
      barkoderErr.stack = error.stack;
    }
  }
  return barkoderErr;
}

/**
 * Initializes a new instance of the BarkoderView class.
 */
class BarkoderView extends _react.default.Component {
  _myRef = /*#__PURE__*/_react.default.createRef();
  _barkoder = new Barkoder(this._myRef);
  _onBarkoderConfigCreated = () => {
    this.props.onBarkoderViewCreated(this._barkoder);
  };
  _onBarkoderResult = event => {
    this._barkoder._emitResultFromNative(event.nativeEvent.data);
  };
  _onCloseButtonTapped = () => {
    this._barkoder._emitCloseFromNative();
  };

  // Kept so subclasses that call super.componentWillUnmount() keep working
  componentWillUnmount() {}
  render() {
    // Fail early with a clear message when the native package isn't linked, as before
    if (_NativeBarkoderReactNativeModule.default == null) {
      throw new Error(LINKING_ERROR);
    }
    return /*#__PURE__*/_react.default.createElement(_BarkoderReactNativeViewNativeComponent.default, {
      ref: this._myRef,
      licenseKey: this.props.licenseKey
      // The New Architecture on iOS gets "" for a missing licenseKey; this tells it the key wasn't given
      ,
      hasLicenseKey: this.props.licenseKey != null,
      style: this.props.style,
      onBarkoderConfigCreated: this._onBarkoderConfigCreated,
      onBarkoderResult: this._onBarkoderResult,
      onCloseButtonTapped: this._onCloseButtonTapped
    });
  }
}
exports.BarkoderView = BarkoderView;
class Barkoder {
  constructor(barkoderViewRef) {
    this._barkoderViewRef = barkoderViewRef;
  }

  // The native module behind every method (a TurboModule in the New Architecture)
  _native() {
    if (_NativeBarkoderReactNativeModule.default == null) {
      throw new Error(LINKING_ERROR);
    }
    return _NativeBarkoderReactNativeModule.default;
  }

  /** @deprecated Not used any more (results and answers arrive by themselves); kept so existing code still compiles */
  onDataReturned(_event) {}

  // Native tag of the BarkoderView the methods act on (none before it mounts or after it unmounts)
  _findViewTag() {
    return (0, _reactNative.findNodeHandle)(this._barkoderViewRef.current);
  }

  // Calls a native method that answers with a promise. Without a mounted view it fails with
  // "BarkoderView is destroyed." (code 1); a call that can't run fails with code 16; native errors arrive as
  // Barkoder.BarkoderError
  _call(nativeCall) {
    const viewTag = this._findViewTag();
    if (viewTag == null) {
      return Promise.reject(barkoderError('1', 'BarkoderView is destroyed.'));
    }
    let promise;
    try {
      promise = nativeCall(viewTag);
    } catch (error) {
      return Promise.reject(barkoderError(CALL_FAILED_CODE, `Barkoder call failed. ${(error === null || error === void 0 ? void 0 : error.message) ?? error}`));
    }
    return promise.catch(error => {
      throw toBarkoderError(error);
    });
  }

  // Calls a native method without an answer. Does nothing when the view isn't mounted; a call that can't run is
  // dropped with a warning instead of crashing the app, as before
  _run(nativeCall) {
    const viewTag = this._findViewTag();
    if (viewTag == null) {
      return;
    }
    try {
      nativeCall(viewTag);
    } catch (error) {
      console.warn(`barkoder-react-native: Barkoder call failed. ${(error === null || error === void 0 ? void 0 : error.message) ?? error}`);
    }
  }
  _emitResultFromNative = data => {
    if (this._resultCallback) {
      this._resultCallback(new Barkoder.BarkoderResult(JSON.parse(data)));
    }
  };

  /**
   * Registers a callback to handle the Close Button tap event during scanning.
   * The callback will be triggered whenever the user presses the Close Button.
   * 
   * @param callback - Function to execute when the event fires.
   */
  onCloseButtonTapped(callback) {
    this._closeCallback = callback;
  }
  _emitCloseFromNative = () => {
    var _this$_closeCallback;
    (_this$_closeCallback = this._closeCallback) === null || _this$_closeCallback === void 0 || _this$_closeCallback.call(this);
  };

  /**
   * Retrieves the maximum available zoom factor for the device's camera.
   * @returns A promise that resolves with the maximum zoom factor.
   */
  getMaxZoomFactor() {
    return this._call(viewTag => this._native().getMaxZoomFactor(viewTag));
  }

  /**
   * Retrieves the current zoom factor for the device's camera.
   * @returns A promise that resolves with the current zoom factor.
   */
  getCurrentZoomFactor() {
    return this._call(viewTag => this._native().getCurrentZoomFactor(viewTag));
  }

  /**
   * Sets the zoom factor for the device's camera, adjusting the level of zoom during barcode scanning.
   * @param zoomFactor - The zoom factor to set.
   */
  setZoomFactor(zoomFactor) {
    this._run(viewTag => this._native().setZoomFactor(viewTag, num(zoomFactor)));
  }

  /**
  * Checks whether the device has a built-in flash (torch) that can be used for illumination during barcode scanning.
  * @returns A promise that resolves with a boolean indicating whether flash is available.
  */
  isFlashAvailable() {
    return this._call(viewTag => this._native().isFlashAvailable(viewTag));
  }

  /**
   * Enables or disables the device's flash (torch) for illumination during barcode scanning.
   * @param enabled - A boolean indicating whether flash should be enabled.
   */
  setFlashEnabled(enabled) {
    this._run(viewTag => this._native().setFlashEnabled(viewTag, bool(enabled)));
  }

  /**
   * Starts the camera for barcode scanning.
   */
  startCamera() {
    this._run(viewTag => this._native().startCamera(viewTag));
  }

  /**
   * Halts the barcode scanning process, stopping the camera from capturing and processing barcode information.
   */
  stopScanning() {
    this._resultCallback = null;
    this._run(viewTag => this._native().stopScanning(viewTag));
  }

  /**
   * Initiates the barcode scanning process, allowing the application to detect and decode barcodes from the device's camera feed.
   * @param resultsCallback - The callback function to handle barcode scanning events.
   */
  startScanning(resultsCallback) {
    // Results arrive through the view's onBarkoderResult event
    this._resultCallback = resultsCallback;
    this._run(viewTag => this._native().startScanning(viewTag));
  }

  /**
   * Temporarily suspends the barcode scanning process, pausing the camera feed without completely stopping the scanning session.
   */
  pauseScanning() {
    this._resultCallback = null;
    this._run(viewTag => this._native().pauseScanning(viewTag));
  }

  /**
   * Freezes the current AR scanning session by capturing a still image from the camera feed.
   * Use only when AR mode is enabled to temporarily freeze the view while keeping overlays visible.
   */
  freezeScanning() {
    this._run(viewTag => this._native().freezeScanning(viewTag));
  }

  /**
    * Unfreezes the AR scanning session by removing the still image and reactivating the camera and overlays.
    * Use only when AR mode is enabled to restore the live AR view and continue scanning.
   */
  unfreezeScanning() {
    this._run(viewTag => this._native().unfreezeScanning(viewTag));
  }

  /**
    * Captures the latest camera frame
   */
  captureImage() {
    this._run(viewTag => this._native().captureImage(viewTag));
  }

  /**
  * Scan barcodes from base64 string image
  * @param base64 - image string.
  * @param resultsCallback - The callback function to handle barcode scanning events.
  */
  scanImage(base64, resultsCallback) {
    // Each image scan answers through its own promise, so it never takes over the result callback of a camera
    // scan started with startScanning. An image that can't be scanned calls no callback, as before
    this._call(viewTag => this._native().scanImage(viewTag, str(base64))).then(payload => {
      // Without a callback (plain JavaScript) the result is dropped, as before
      if (typeof resultsCallback !== 'function') {
        return;
      }
      try {
        resultsCallback(new Barkoder.BarkoderResult(JSON.parse(payload)));
      } catch (error) {
        // An error in the callback is reported like one in any other event callback, not swallowed by the promise
        setTimeout(() => {
          throw error;
        }, 0);
      }
    }, () => {});
  }

  /**
   * Retrieves the resolution for barcode scanning.
   * @returns A promise that resolves with the Barkoder resolution.
   */
  getBarkoderResolution() {
    return this._call(viewTag => this._native().getBarkoderResolution(viewTag));
  }

  /**
   * Sets the resolution for barcode scanning.
   */
  setBarkoderResolution(barkoderResolution) {
    this._run(viewTag => this._native().setBarkoderResolution(viewTag, num(barkoderResolution)));
  }

  /**
   * Sets the style of the visual marker drawn at the center of the Region of Interest (ROI).
   * @param roiCenterMark - The ROI center mark style to set.
   */
  setRoiCenterMark(roiCenterMark) {
    this._run(viewTag => this._native().setRoiCenterMark(viewTag, num(roiCenterMark)));
  }

  /**
   * Retrieves the style of the visual marker drawn at the center of the Region of Interest (ROI).
   * @returns A promise that resolves with the ROI center mark style.
   */
  getRoiCenterMark() {
    return this._call(viewTag => this._native().getRoiCenterMark(viewTag));
  }

  /**
   * Sets the decoding speed for barcode scanning.
   */
  setDecodingSpeed(decodingSpeed) {
    this._run(viewTag => this._native().setDecodingSpeed(viewTag, num(decodingSpeed)));
  }

  /**
   * Sets the formatting type for barcode scanning.
   */
  setFormattingType(formatting) {
    this._run(viewTag => this._native().setFormattingType(viewTag, num(formatting)));
  }

  /**
   * Sets the encoding character set for barcode scanning.
   * @param encodingCharacterSet - The encoding character set to be set.
   */
  setEncodingCharacterSet(encodingCharacterSet) {
    this._run(viewTag => this._native().setEncodingCharacterSet(viewTag, str(encodingCharacterSet)));
  }

  /**
   * Defines the string match filter applied to decoded results.
   * Results expose their match status through `isMatched`.
   * @param matchFilter - The match filter string to set.
   */
  setMatchFilter(matchFilter) {
    this._run(viewTag => this._native().setMatchFilter(viewTag, str(matchFilter)));
  }

  /**
   * Controls whether only results matching `matchFilter` are returned.
   * If `false`, all decoded results are returned, including unmatched results.
   * This option only applies when a match filter is active.
   * @param enabled - A boolean indicating whether to return only matched results.
   */
  setReturnOnlyMatchedResults(enabled) {
    this._run(viewTag => this._native().setReturnOnlyMatchedResults(viewTag, bool(enabled)));
  }

  /**
   * Retrieves the hexadecimal color code representing the line color used to indicate the location of detected barcodes.
   * @returns A promise that resolves with the location line color in hexadecimal format.
   */
  getLocationLineColorHex() {
    return this._call(viewTag => this._native().getLocationLineColorHex(viewTag));
  }

  /**
   * Sets the color of the lines used to indicate the location of detected barcodes on the camera feed.
   * @param hexColor - The hexadecimal color value to set.
   * @returns A promise that resolves with a boolean indicating whether the color was successfully set.
   */
  setLocationLineColor(hexColor) {
    return this._call(viewTag => this._native().setLocationLineColor(viewTag, str(hexColor)));
  }

  /**
   * Retrieves the current width setting for the lines indicating the location of detected barcodes on the camera feed.
   * @returns A promise that resolves with the location line width.
   */
  getLocationLineWidth() {
    return this._call(viewTag => this._native().getLocationLineWidth(viewTag));
  }

  /**
   * Sets the width of the lines indicating the location of detected barcodes on the camera feed.
   * @param lineWidth - The width of the location line to set.
   */
  setLocationLineWidth(lineWidth) {
    this._run(viewTag => this._native().setLocationLineWidth(viewTag, num(lineWidth)));
  }

  /**
   * Retrieves the hexadecimal color code representing the line color of the Region of Interest (ROI) on the camera preview.
   * @returns A promise that resolves with the ROI line color in hexadecimal format.
   */
  getRoiLineColorHex() {
    return this._call(viewTag => this._native().getRoiLineColorHex(viewTag));
  }

  /**
   * Sets the color of the lines outlining the Region of Interest (ROI) for barcode scanning on the camera feed.
   * @param hexColor - The hexadecimal representation of the color.
   * @returns A promise that resolves with a boolean indicating whether the color was successfully set.
   */
  setRoiLineColor(hexColor) {
    return this._call(viewTag => this._native().setRoiLineColor(viewTag, str(hexColor)));
  }

  /**
   * Retrieves the current width setting for the lines outlining the Region of Interest (ROI) on the camera preview.
   * @returns A promise that resolves with the ROI line width.
   */
  getRoiLineWidth() {
    return this._call(viewTag => this._native().getRoiLineWidth(viewTag));
  }

  /**
   * Sets the width of the lines outlining the Region of Interest (ROI) for barcode scanning on the camera feed.
   * @param lineWidth - The width of the ROI line to set.
   */
  setRoiLineWidth(lineWidth) {
    this._run(viewTag => this._native().setRoiLineWidth(viewTag, num(lineWidth)));
  }

  /**
   * Retrieves the hexadecimal color code representing the background color of the overlay within the Region of Interest (ROI) on the camera preview.
   * @returns A promise that resolves with the ROI overlay background color in hexadecimal format.
   */
  getRoiOverlayBackgroundColorHex() {
    return this._call(viewTag => this._native().getRoiOverlayBackgroundColorHex(viewTag));
  }

  /**
   * Sets the background color of the overlay within the Region of Interest (ROI) for barcode scanning on the camera feed.
   * @param hexColor - The hexadecimal color value to set for the ROI overlay background.
   * @returns A promise that resolves with a boolean indicating whether the color was successfully set.
   */
  setRoiOverlayBackgroundColor(hexColor) {
    return this._call(viewTag => this._native().setRoiOverlayBackgroundColor(viewTag, str(hexColor)));
  }

  /**
   * Checks if the session is closed on result enabled.
   * @returns A promise that resolves with a boolean indicating whether close session on result is enabled.
   */
  isCloseSessionOnResultEnabled() {
    return this._call(viewTag => this._native().isCloseSessionOnResultEnabled(viewTag));
  }

  /**
   * Enables or disables the automatic closing of the scanning session upon detecting a barcode result.
   * @param enabled - A boolean indicating whether to enable close session on result.
   */
  setCloseSessionOnResultEnabled(enabled) {
    this._run(viewTag => this._native().setCloseSessionOnResultEnabled(viewTag, bool(enabled)));
  }

  /**
   * Checks if image result is enabled.
   * @returns A promise that resolves with a boolean indicating whether image result is enabled.
   */
  isImageResultEnabled() {
    return this._call(viewTag => this._native().isImageResultEnabled(viewTag));
  }

  /**
   * Enables or disables the capturing and processing of image data when a barcode is successfully detected.
   * @param enabled - True to enable image result display, false to disable it.
   */
  setImageResultEnabled(enabled) {
    this._run(viewTag => this._native().setImageResultEnabled(viewTag, bool(enabled)));
  }

  /**
   * Checks if location in image result is enabled.
   * @returns A promise that resolves with a boolean indicating whether location in image result is enabled.
   */
  isLocationInImageResultEnabled() {
    return this._call(viewTag => this._native().isLocationInImageResultEnabled(viewTag));
  }

  /**
   * Enables or disables the inclusion of barcode location information within the image data result.
   * @param enabled - True to display the location, false to hide it.
   */
  setLocationInImageResultEnabled(enabled) {
    this._run(viewTag => this._native().setLocationInImageResultEnabled(viewTag, bool(enabled)));
  }

  /**
   * Retrieves the region of interest (ROI).
   * @returns A promise that resolves with an array representing the region of interest (ROI).
   */
  getRegionOfInterest() {
    return this._call(viewTag => this._native().getRegionOfInterest(viewTag));
  }

  /**
   * Defines the Region of Interest (ROI) on the camera preview for barcode scanning, specifying an area where the application focuses on detecting barcodes.
   * @param left - The left coordinate of the ROI.
   * @param top - The top coordinate of the ROI.
   * @param width - The width of the ROI.
   * @param height - The height of the ROI.
   * @returns A promise that resolves with a boolean indicating whether the ROI was successfully set.
   */
  setRegionOfInterest(left, top, width, height) {
    return this._call(viewTag => this._native().setRegionOfInterest(viewTag, num(left), num(top), num(width), num(height)));
  }

  /**
   * Retrieves the threads limit.
   * @returns {Promise<number>} A promise that resolves with the threads limit.
   */
  getThreadsLimit() {
    return this._call(viewTag => this._native().getThreadsLimit(viewTag));
  }

  /**
   * Sets the threads limit.
   * @param threadsLimit - The limit for the number of threads to set.
   * @returns {Promise<boolean>} A promise that resolves with a boolean indicating whether the threads limit was successfully set.
   */
  setThreadsLimit(threadsLimit) {
    return this._call(viewTag => this._native().setThreadsLimit(viewTag, num(threadsLimit)));
  }

  /**
   * Checks if location in preview is enabled.
   * @returns {Promise<boolean>} A promise that resolves with a boolean indicating whether location in preview is enabled.
   */
  isLocationInPreviewEnabled() {
    return this._call(viewTag => this._native().isLocationInPreviewEnabled(viewTag));
  }

  /**
   * Enables or disables the display of barcode location information on the camera preview.
   * @param enabled - True to display the location, false to hide it.
   */
  setLocationInPreviewEnabled(enabled) {
    this._run(viewTag => this._native().setLocationInPreviewEnabled(viewTag, bool(enabled)));
  }

  /**
   * Retrieves whether the front camera preview is horizontally mirrored.
   * @returns {Promise<boolean>} A promise that resolves with a boolean indicating whether the preview is mirrored.
   */
  isPreviewMirrored() {
    return this._call(viewTag => this._native().isPreviewMirrored(viewTag));
  }

  /**
   * Controls whether the front camera preview is horizontally mirrored.
   * @param enabled - True to mirror the preview, false to disable mirroring.
   */
  setPreviewMirrored(enabled) {
    this._run(viewTag => this._native().setPreviewMirrored(viewTag, bool(enabled)));
  }

  /**
   * Checks if pinch to zoom is enabled.
   * @returns {Promise<boolean>} A promise that resolves with a boolean indicating whether pinch to zoom is enabled.
   */
  isPinchToZoomEnabled() {
    return this._call(viewTag => this._native().isPinchToZoomEnabled(viewTag));
  }

  /**
   * Enables or disables the pinch-to-zoom feature for adjusting the zoom level during barcode scanning.
   * @param enabled - True to enable pinch-to-zoom, false to disable it.
   */
  setPinchToZoomEnabled(enabled) {
    this._run(viewTag => this._native().setPinchToZoomEnabled(viewTag, bool(enabled)));
  }

  /**
   * Checks if the region of interest (ROI) is visible.
   * @returns {Promise<boolean>} A promise that resolves with a boolean indicating whether the ROI is visible.
   */
  isRegionOfInterestVisible() {
    return this._call(viewTag => this._native().isRegionOfInterestVisible(viewTag));
  }

  /**
   * Sets the visibility of the Region of Interest (ROI) on the camera preview.
   * @param visible - True to make the ROI visible, false to hide it.
   */
  setRegionOfInterestVisible(visible) {
    this._run(viewTag => this._native().setRegionOfInterestVisible(viewTag, bool(visible)));
  }

  /**
   * Retrieves the value indicating whether a beep sound is played on successful barcode scanning.
   * @returns {Promise<boolean>} A promise that resolves with a boolean indicating whether the beep on success is enabled.
   */
  isBeepOnSuccessEnabled() {
    return this._call(viewTag => this._native().isBeepOnSuccessEnabled(viewTag));
  }

  /**
   * Enables or disables the audible beep sound upon successfully decoding a barcode.
   * @param enabled - True to enable beep sound, false to disable it.
   */
  setBeepOnSuccessEnabled(enabled) {
    this._run(viewTag => this._native().setBeepOnSuccessEnabled(viewTag, bool(enabled)));
  }

  /**
   * Retrieves the value indicating whether vibration is enabled on successful barcode scanning.
   * @returns {Promise<boolean>} A promise that resolves with a boolean indicating whether vibrate on success is enabled.
   */
  isVibrateOnSuccessEnabled() {
    return this._call(viewTag => this._native().isVibrateOnSuccessEnabled(viewTag));
  }

  /**
   * Enables or disables the vibration on successful barcode scanning.
   * @param enabled - True to enable vibration, false to disable it.
   */
  setVibrateOnSuccessEnabled(enabled) {
    this._run(viewTag => this._native().setVibrateOnSuccessEnabled(viewTag, bool(enabled)));
  }

  /**
   * Retrieves the character set used for encoding barcode data.
   * @returns {Promise<string>} A promise that resolves with the encoding character set.
   */
  getEncodingCharacterSet() {
    return this._call(viewTag => this._native().getEncodingCharacterSet(viewTag));
  }

  /**
   * Retrieves the string match filter applied to decoded results.
   * @returns {Promise<string>} A promise that resolves with the match filter string.
   */
  getMatchFilter() {
    return this._call(viewTag => this._native().getMatchFilter(viewTag));
  }

  /**
   * Retrieves whether only results matching `matchFilter` are returned.
   * @returns {Promise<boolean>} A promise that resolves with a boolean indicating if only matched results are returned.
   */
  getReturnOnlyMatchedResults() {
    return this._call(viewTag => this._native().getReturnOnlyMatchedResults(viewTag));
  }

  /**
   * Retrieves the version of the Barkoder SDK.
   * @returns {Promise<string>} A promise that resolves with the version of the Barkoder SDK.
   */
  getVersion() {
    return this._call(viewTag => this._native().getVersion(viewTag));
  }

  /**
   * Retrieves the version of the Barkoder library.
   * @returns {Promise<string>} A promise that resolves with the version of the Barkoder library.
   */
  getLibVersion() {
    return this._call(viewTag => this._native().getLibVersion(viewTag));
  }

  /**
   * Retrieves the current decoding speed setting for barcode scanning.
   * @returns {Promise<Barkoder.DecodingSpeed>} A promise that resolves with the decoding speed configuration.
   */
  getDecodingSpeed() {
    return this._call(viewTag => this._native().getDecodingSpeed(viewTag));
  }

  /**
   * Retrieves the formatting type used for presenting decoded barcode data..
   * @returns {Promise<Barkoder.FormattingType>} A promise that resolves with the formatting type configuration.
   */
  getFormattingType() {
    return this._call(viewTag => this._native().getFormattingType(viewTag));
  }

  /**
   * Checks if a specific barcode type is enabled.
   * @param barcodeType - The barcode type to check.
   * @returns {Promise<boolean>} A promise that resolves with a boolean indicating whether the barcode type is enabled.
   */
  isBarcodeTypeEnabled(barcodeType) {
    return this._call(viewTag => this._native().isBarcodeTypeEnabled(viewTag, num(barcodeType)));
  }

  /**
   * Retrieves the length range of the specified barcode type.
   * @param barcodeType - The barcode type to get the length range for.
   * @returns {Promise<number[]>} A promise that resolves with an array representing the length range of the barcode type.
   */
  getBarcodeTypeLengthRange(barcodeType) {
    return this._call(viewTag => this._native().getBarcodeTypeLengthRange(viewTag, num(barcodeType)));
  }

  /**
   * Sets the length range for the specified barcode type.
   * @param barcodeType - The barcode type to set the length range for.
   * @param min - The minimum length of the barcode type.
   * @param max - The maximum length of the barcode type.
   * @returns {Promise<boolean>} A promise that resolves with a boolean indicating whether the length range was successfully set.
   */
  setBarcodeTypeLengthRange(barcodeType, min, max) {
    return this._call(viewTag => this._native().setBarcodeTypeLengthRange(viewTag, num(barcodeType), num(min), num(max)));
  }

  /**
   * Configures the Barkoder functionality based on the provided configuration.
   * @param barkoderConfig - The configuration parameters for the Barkoder.
   * @returns {Promise<boolean>} A promise that resolves with a boolean indicating whether the configuration was successful.
   */
  configureBarkoder(barkoderConfig) {
    const jsonString = barkoderConfig.toJsonString();
    return this._call(viewTag => this._native().configureBarkoder(viewTag, str(jsonString)));
  }

  /**
   * Enables or disables the specified barcode type for scanning.
   * @param barcodeType - The barcode type to enable or disable.
   * @param enabled - True to enable the barcode type, false to disable it.
   */
  setBarcodeTypeEnabled(barcodeType, enabled) {
    this._run(viewTag => this._native().setBarcodeTypeEnabled(viewTag, num(barcodeType), bool(enabled)));
  }

  /**
   * Retrieves the MSI checksum type.
   * @returns {Promise<Barkoder.MsiChecksumType>} A promise that resolves with the checksum type for MSI barcodes.
   */
  getMsiChecksumType() {
    return this._call(viewTag => this._native().getMsiChecksumType(viewTag));
  }

  /**
  * Set the MSI checksum type.
  * @param msiChecksumType - The MSI checksum type to set.
  */
  setMsiChecksumType(msiChecksumType) {
    this._run(viewTag => this._native().setMsiChecksumType(viewTag, num(msiChecksumType)));
  }

  /**
   * Retrieves the checksum type for Code 39 barcodes.
   * @returns {Promise<Barkoder.Code39ChecksumType>} A promise that resolves with the checksum type for Code 39 barcodes.
   */
  getCode39ChecksumType() {
    return this._call(viewTag => this._native().getCode39ChecksumType(viewTag));
  }

  /**
   * Sets the checksum type for Code 39 barcodes.
   * @param code39ChecksumType - The checksum type to set for Code 39 barcodes.
   */
  setCode39ChecksumType(code39ChecksumType) {
    this._run(viewTag => this._native().setCode39ChecksumType(viewTag, num(code39ChecksumType)));
  }

  /**
   * Retrieves the Code11 checksum type.
   * @returns {Promise<Barkoder.Code11ChecksumType>} A promise that resolves with the checksum type for Code 11 barcodes.
   */
  getCode11ChecksumType() {
    return this._call(viewTag => this._native().getCode11ChecksumType(viewTag));
  }

  /**
   * Sets the checksum type for Code 11 barcodes.
   * @param code11ChecksumType - The checksum type to set for Code 11 barcodes.
   */
  setCode11ChecksumType(code11ChecksumType) {
    this._run(viewTag => this._native().setCode11ChecksumType(viewTag, num(code11ChecksumType)));
  }

  /**
   * Sets the maximum number of results to be returned from barcode scanning.
   * @param maximumResultsCount - The maximum number of results to return.
   */
  setMaximumResultsCount(maximumResultsCount) {
    this._run(viewTag => this._native().setMaximumResultsCount(viewTag, num(maximumResultsCount)));
  }

  /**
   * Sets the caching duration (in milliseconds) for multi-code results.
   * @param multicodeCachingDuration - The caching duration (in milliseconds) for multi-code results.
   */
  // Typed as before (any), so existing code still compiles. The promise resolves with true
  setMulticodeCachingDuration(multicodeCachingDuration) {
    const promise = this._call(viewTag => this._native().setMulticodeCachingDuration(viewTag, num(multicodeCachingDuration)));
    // Callers that ignore the answer get no unhandled-rejection warning (these returned nothing on iOS before)
    promise.catch(() => {});
    return promise;
  }

  /**
   * Sets whether multi-code caching is enabled.
   * @param multicodeCachingEnabled - A boolean indicating whether to enable multi-code caching.
   */
  // Typed as before (any), so existing code still compiles. The promise resolves with true
  setMulticodeCachingEnabled(multicodeCachingEnabled) {
    const promise = this._call(viewTag => this._native().setMulticodeCachingEnabled(viewTag, bool(multicodeCachingEnabled)));
    // Callers that ignore the answer get no unhandled-rejection warning (these returned nothing on iOS before)
    promise.catch(() => {});
    return promise;
  }

  /**
   * Gets the maximum number of results to be returned from barcode scanning.
   * @returns {Promise<number>} A promise that resolves with the maximum number of results to return.
   */
  getMaximumResultsCount() {
    return this._call(viewTag => this._native().getMaximumResultsCount(viewTag));
  }

  /**
  * Retrieves whether Direct Part Marking (DPM) mode for Datamatrix barcodes is enabled
  * @returns {Promise<boolean>} A promise that resolves with a boolean indicating whether DPM mode for Datamatrix barcodes is enabled.
  */
  isDatamatrixDpmModeEnabled() {
    return this._call(viewTag => this._native().isDatamatrixDpmModeEnabled(viewTag));
  }

  /**
   * Sets whether the Direct Part Marking (DPM) mode for Datamatrix barcodes is enabled.
   * @param enabled - True to enable DPM mode, false to disable it.
   */
  setDatamatrixDpmModeEnabled(enabled) {
    this._run(viewTag => this._native().setDatamatrixDpmModeEnabled(viewTag, bool(enabled)));
  }

  /**
  * Retrieves whether Direct Part Marking (DPM) mode for QR barcodes is enabled
  * @returns {Promise<boolean>} A promise that resolves with a boolean indicating whether DPM mode for QR barcodes is enabled.
  */
  isQrDpmModeEnabled() {
    return this._call(viewTag => this._native().isQrDpmModeEnabled(viewTag));
  }

  /**
  * Sets whether the QR multi-part merge mode is enabled.
  * @param enabled - True to enable multi-part merge mode, false to disable it.
  */
  setQrMultiPartMergeEnabled(enabled) {
    this._run(viewTag => this._native().setQrMultiPartMergeEnabled(viewTag, bool(enabled)));
  }

  /**
  * Retrieves whether the QR multi-part merge mode is enabled
  * @returns {Promise<boolean>} A promise that resolves with a boolean indicating whether the QR multi-part merge mode is enabled.
  */
  isQrMultiPartMergeEnabled() {
    return this._call(viewTag => this._native().isQrMultiPartMergeEnabled(viewTag));
  }

  /**
  * Sets whether the Direct Part Marking (DPM) mode for QR barcodes is enabled.
  * @param enabled - True to enable DPM mode, false to disable it.
  */
  setQrDpmModeEnabled(enabled) {
    this._run(viewTag => this._native().setQrDpmModeEnabled(viewTag, bool(enabled)));
  }

  /**
  * Retrieves whether Direct Part Marking (DPM) mode for QR Micro barcodes is enabled
  * @returns {Promise<boolean>} A promise that resolves with a boolean indicating whether DPM mode for QR Micro barcodes is enabled.
  */
  isQrMicroDpmModeEnabled() {
    return this._call(viewTag => this._native().isQrMicroDpmModeEnabled(viewTag));
  }

  /**
  * Sets whether the Direct Part Marking (DPM) mode for QR Micro barcodes is enabled.
  * @param enabled - True to enable DPM mode, false to disable it.
  */
  setQrMicroDpmModeEnabled(enabled) {
    this._run(viewTag => this._native().setQrMicroDpmModeEnabled(viewTag, bool(enabled)));
  }

  /**
  * Retrieves whether Master checksum is enabled when scanning ID Documents 
  * @returns {Promise<boolean>} A promise that resolves with a boolean indicating whether Master checksum is enabled when scanning ID Documents 
  */
  isIdDocumentMasterChecksumEnabled() {
    return this._call(viewTag => this._native().isIdDocumentMasterChecksumEnabled(viewTag));
  }

  /**
  * Sets whether Master checksum should be requiered when scanning ID Documents
  * @param enabled - True to enable Master checksum, false to disable it.
  */
  setIdDocumentMasterChecksumEnabled(enabled) {
    this._run(viewTag => this._native().setIdDocumentMasterChecksumEnabled(viewTag, bool(enabled)));
  }

  /**
   * Gets the value indicating whether deblurring is enabled for UPC/EAN barcodes.
   * @returns {Promise<boolean>} A promise that resolves with a boolean indicating whether the deblurring feature for UPC/EAN barcodes is enabled.
   */
  isUpcEanDeblurEnabled() {
    return this._call(viewTag => this._native().isUpcEanDeblurEnabled(viewTag));
  }

  /**
   * Sets whether the deblurring feature for UPC/EAN barcodes is enabled.
   * @param enabled - A boolean indicating whether to enable the deblurring feature for UPC/EAN barcodes.
   */
  setUpcEanDeblurEnabled(enabled) {
    this._run(viewTag => this._native().setUpcEanDeblurEnabled(viewTag, bool(enabled)));
  }

  /**
   * Checks if the detection of misshaped 1D barcodes is enabled.
   * @returns {Promise<boolean>} A promise that resolves with a boolean indicating whether the detection of misshaped 1D barcodes is enabled.
   */
  isMisshaped1DEnabled() {
    return this._call(viewTag => this._native().isMisshaped1DEnabled(viewTag));
  }

  /**
   * Sets whether the detection of misshaped 1D barcodes is enabled.
   * @param enabled - A boolean indicating whether to enable the detection of misshaped 1D barcodes.
   */
  setEnableMisshaped1DEnabled(enabled) {
    this._run(viewTag => this._native().setEnableMisshaped1DEnabled(viewTag, bool(enabled)));
  }

  /**
   * Sets whether the barcode thumbnail on result is enabled.
   * @param enabled - A boolean indicating whether to enable the barcode thumbnail on result.
   */
  setBarcodeThumbnailOnResultEnabled(enabled) {
    this._run(viewTag => this._native().setBarcodeThumbnailOnResultEnabled(viewTag, bool(enabled)));
  }

  /**
   * Sets the threshold between duplicate scans.
   * @param thresholdBetweenDuplicatesScans - The threshold between duplicate scans.
   */
  setThresholdBetweenDuplicatesScans(thresholdBetweenDuplicatesScans) {
    this._run(viewTag => this._native().setThresholdBetweenDuplicatesScans(viewTag, num(thresholdBetweenDuplicatesScans)));
  }

  /**
   * Retrieves the threshold between duplicate scans.
   * @returns {Promise<number>} A promise that resolves with the threshold between duplicate scans.
   */
  getThresholdBetweenDuplicatesScans() {
    return this._call(viewTag => this._native().getThresholdBetweenDuplicatesScans(viewTag));
  }

  /**
   * Sets how many times the same barcode must be detected before it is returned. Default value is 1.
   * @param resultConfirmationCount - The number of detections required before a barcode is returned.
   */
  setResultConfirmationCount(resultConfirmationCount) {
    this._run(viewTag => this._native().setResultConfirmationCount(viewTag, num(resultConfirmationCount)));
  }

  /**
   * Retrieves how many times the same barcode must be detected before it is returned.
   * @returns {Promise<number>} A promise that resolves with the number of detections required before a barcode is returned.
   */
  getResultConfirmationCount() {
    return this._call(viewTag => this._native().getResultConfirmationCount(viewTag));
  }

  /**
   * Sets the time window (in milliseconds) in which the confirmation detections must occur. Default value is 3000.
   * @param resultConfirmationTimeoutMs - The confirmation time window in milliseconds.
   */
  setResultConfirmationTimeoutMs(resultConfirmationTimeoutMs) {
    this._run(viewTag => this._native().setResultConfirmationTimeoutMs(viewTag, num(resultConfirmationTimeoutMs)));
  }

  /**
   * Retrieves the time window (in milliseconds) in which the confirmation detections must occur.
   * @returns {Promise<number>} A promise that resolves with the confirmation time window in milliseconds.
   */
  getResultConfirmationTimeoutMs() {
    return this._call(viewTag => this._native().getResultConfirmationTimeoutMs(viewTag));
  }

  /**
   * Sets the minimum time (in milliseconds) a barcode must stay in view before it is returned. Default value is 0.
   * @param resultConfirmationMinDurationMs - The minimum confirmation duration in milliseconds.
   */
  setResultConfirmationMinDurationMs(resultConfirmationMinDurationMs) {
    this._run(viewTag => this._native().setResultConfirmationMinDurationMs(viewTag, num(resultConfirmationMinDurationMs)));
  }

  /**
   * With result confirmation on: a barcode still being confirmed starts its confirmation over when another barcode is read and it hasn't been read for this many milliseconds. 0 turns it off (default).
   * @param resetMs - The time in milliseconds.
   */
  setResultConfirmationResetOnNewBarcodeMs(resetMs) {
    this._run(viewTag => this._native().setResultConfirmationResetOnNewBarcodeMs(viewTag, num(resetMs)));
  }

  /**
   * Retrieves the minimum time (in milliseconds) a barcode must stay in view before it is returned.
   * @returns {Promise<number>} A promise that resolves with the minimum confirmation duration in milliseconds.
   */
  getResultConfirmationMinDurationMs() {
    return this._call(viewTag => this._native().getResultConfirmationMinDurationMs(viewTag));
  }

  /**
   * Retrieves the time (in milliseconds) after which a barcode still being confirmed starts its confirmation over when another barcode is read.
   * @returns A promise that resolves with the time (in milliseconds) after which a barcode still being confirmed starts its confirmation over when another barcode is read.
   */
  getResultConfirmationResetOnNewBarcodeMs() {
    return this._call(viewTag => this._native().getResultConfirmationResetOnNewBarcodeMs(viewTag));
  }

  /**
   * Checks if the barcode thumbnail on result is enabled.
   * @returns {Promise<boolean>} A promise that resolves with a boolean indicating whether the barcode thumbnail on result is enabled.
   */
  isBarcodeThumbnailOnResultEnabled() {
    return this._call(viewTag => this._native().isBarcodeThumbnailOnResultEnabled(viewTag));
  }

  /**
   * Retrieves the caching duration (in milliseconds) for multi-code results.
   * @returns {Promise<number>} A promise that resolves with the caching duration (in milliseconds) for multi-code results.
   */
  getMulticodeCachingDuration() {
    return this._call(viewTag => this._native().getMulticodeCachingDuration(viewTag));
  }

  /**
   * Retrieves whether multi-code caching is enabled.
   * @returns {Promise<boolean>} A promise that resolves with a boolean indicating whether multi-code caching is enabled.
   */
  getMulticodeCachingEnabled() {
    return this._call(viewTag => this._native().getMulticodeCachingEnabled(viewTag));
  }

  /**
   * Checks if Vehicle Identification Number (VIN) restrictions are enabled.
   * @returns {Promise<boolean>} A promise that resolves with a boolean indicating whether VIN restrictions are enabled.
   */
  isVINRestrictionsEnabled() {
    return this._call(viewTag => this._native().isVINRestrictionsEnabled(viewTag));
  }

  /**
   * Sets whether Vehicle Identification Number (VIN) restrictions are enabled.
   * @param enabled - A boolean indicating whether to enable VIN restrictions.
   */
  setEnableVINRestrictions(enabled) {
    this._run(viewTag => this._native().setEnableVINRestrictions(viewTag, bool(enabled)));
  }

  /**
  * Sets whether the UPC-E barcodes should be expanded to UPC-A format.
  * @param enabled - A boolean indicating whether to enable the expansion for UPC-E barcodes.
  */
  setUPCEexpandToUPCA(enabled) {
    this._run(viewTag => this._native().setUPCEexpandToUPCA(viewTag, bool(enabled)));
  }

  /**
  * Sets whether the UPC-E1 barcodes should be expanded to UPC-A format.
  * @param enabled - A boolean indicating whether to enable the expansion for UPC-E1 barcodes.
  */
  setUPCE1expandToUPCA(enabled) {
    this._run(viewTag => this._native().setUPCE1expandToUPCA(viewTag, bool(enabled)));
  }

  /**
  * Retrieves the hexadecimal color code representing the line color of the scanning indicator on the camera preview.
  * @returns A promise that resolves with the scanning indicator line color in hexadecimal format.
  */
  getScanningIndicatorColorHex() {
    return this._call(viewTag => this._native().getScanningIndicatorColorHex(viewTag));
  }

  /**
   * Sets the color of the lines outlining the scanning indicator for barcode scanning on the camera feed.
   * @param hexColor - The hexadecimal representation of the color.
   * @returns A promise that resolves with a boolean indicating whether the color was successfully set.
   */
  setScanningIndicatorColor(hexColor) {
    return this._call(viewTag => this._native().setScanningIndicatorColor(viewTag, str(hexColor)));
  }

  /**
  * Retrieves the current width setting for the scanning indicator on the camera preview.
  * @returns A promise that resolves with the scanning indicator width.
  */
  getScanningIndicatorWidth() {
    return this._call(viewTag => this._native().getScanningIndicatorWidth(viewTag));
  }

  /**
   * Sets the width of the scanning indicator for barcode scanning on the camera feed.
   * @param lineWidth - The width of the scanning indicator to set.
   */
  setScanningIndicatorWidth(lineWidth) {
    this._run(viewTag => this._native().setScanningIndicatorWidth(viewTag, num(lineWidth)));
  }

  /**
  * Retrieves the current animation setting for the scanning indicator on the camera preview.
  * @returns A promise that resolves the scanning indicator animaiton.
  */
  getScanningIndicatorAnimation() {
    return this._call(viewTag => this._native().getScanningIndicatorAnimation(viewTag));
  }

  /**
   * Sets the animation of the scanning indicator for barcode scanning on the camera feed.
   * @param animation - The animation of the scanning indicator to set.
   */
  setScanningIndicatorAnimation(animation) {
    this._run(viewTag => this._native().setScanningIndicatorAnimation(viewTag, num(animation)));
  }

  /**
  * Retrieves if the scanning indicator is set to be always visible on the camera preview.
  * @returns A promise that resolves the scanning indicator always visible state.
  */
  isScanningIndicatorAlwaysVisible() {
    return this._call(viewTag => this._native().isScanningIndicatorAlwaysVisible(viewTag));
  }

  /**
   * Sets the scanning indicator to be always shown on the camera feed.
   * @param value - A boolean indicating whether the scanning indicator should always remain visible.
   */
  setScanningIndicatorAlwaysVisible(value) {
    this._run(viewTag => this._native().setScanningIndicatorAlwaysVisible(viewTag, bool(value)));
  }

  /**
  * Setting custom option.
  * @param string - string value
  * @param int - int value
  */
  setCustomOption(string, int) {
    this._run(viewTag => this._native().setCustomOption(viewTag, str(string), num(int)));
  }

  /**
   * Sets the camera's exposure dynamically based on the provided intensity, cycling through predefined compensation values.
   * @param intensity - The integer value for the exposure intensity.
   */
  setDynamicExposure(intensity) {
    this._run(viewTag => this._native().setDynamicExposure(viewTag, num(intensity)));
  }

  /**
   * Cycles through the supplied exposure compensation values.
   * @param values - Exposure compensation offsets, such as [-1, 0, 1]. An empty array stops cycling and resets compensation to zero.
   */
  setExposureCompensationSequence(values) {
    this._run(viewTag => this._native().setExposureCompensationSequence(viewTag, numbers(values)));
  }

  /**
   * Sets the camera to use the center of the viewfinder for focus and exposure.
   * @param value - A boolean indicating whether the center of the viewfinder should be used.
   */
  setCentricFocusAndExposure(value) {
    this._run(viewTag => this._native().setCentricFocusAndExposure(viewTag, bool(value)));
  }

  /**
   * Sets wheter Composite Mode should be enabled when scanning.
   * @param value - The integer value if composite mode should be enabled.
   */
  setEnableComposite(value) {
    this._run(viewTag => this._native().setEnableComposite(viewTag, num(value)));
  }

  /**
   * Enable or disable video stabilization for smoother video capture.
   * @param value - A boolean indicating whether video stabilization should be enabled/disabled.
   */
  setVideoStabilization(value) {
    this._run(viewTag => this._native().setVideoStabilization(viewTag, bool(value)));
  }

  /**
   * Sets the camera to be used for scanning (back/front).
   * @param value - The value which camera should be used.
   */
  setCamera(value) {
    return this._call(viewTag => this._native().setCamera(viewTag, num(value)));
  }

  /**
   * Enables or disables showing duplicate barcode locations on the preview overlay.
   * @param value - `true` to show duplicates locations, `false` to hide them.
   */
  setShowDuplicatesLocations(value) {
    this._run(viewTag => this._native().setShowDuplicatesLocations(viewTag, bool(value)));
  }

  /**
   * Sets the AR mode used for barcode scanning visualization.
   * @param value - AR mode from BarkoderARMode enum.
   */
  setARMode(value) {
    this._run(viewTag => this._native().setARMode(viewTag, num(value)));
  }

  /**
   * Sets the delay (in milliseconds) after which a detected AR result is removed.
   * @param value - Delay in milliseconds.
   */
  setARResultDisappearanceDelayMs(value) {
    this._run(viewTag => this._native().setARResultDisappearanceDelayMs(viewTag, num(value)));
  }

  /**
   * Sets the speed of AR location overlay transition.
   * @param value - Numeric speed factor.
   */
  setARLocationTransitionSpeed(value) {
    this._run(viewTag => this._native().setARLocationTransitionSpeed(viewTag, num(value)));
  }

  /**
   * Sets the AR overlay refresh mode.
   * @param value - Overlay refresh mode.
   */
  setAROverlayRefresh(value) {
    this._run(viewTag => this._native().setAROverlayRefresh(viewTag, num(value)));
  }

  /**
   * Sets the color for selected AR overlay locations.
   * @param hexColor - Color in hexadecimal format (e.g., "#FF0000").
   * @returns A promise resolving to a boolean indicating success.
   */
  setARSelectedLocationColor(hexColor) {
    return this._call(viewTag => this._native().setARSelectedLocationColor(viewTag, str(hexColor)));
  }

  /**
   * Sets the color for non-selected AR overlay locations.
   * @param hexColor - Color in hexadecimal format (e.g., "#00FF00").
   * @returns A promise resolving to a boolean indicating success.
   */
  setARNonSelectedLocationColor(hexColor) {
    return this._call(viewTag => this._native().setARNonSelectedLocationColor(viewTag, str(hexColor)));
  }

  /**
   * Sets line width for selected barcode overlay.
   * @param value - Line width.
   */
  setARSelectedLocationLineWidth(value) {
    this._run(viewTag => this._native().setARSelectedLocationLineWidth(viewTag, num(value)));
  }

  /**
   * Sets line width for non-selected barcode overlay.
   * @param value - Line width.
   */
  setARNonSelectedLocationLineWidth(value) {
    this._run(viewTag => this._native().setARNonSelectedLocationLineWidth(viewTag, num(value)));
  }

  /**
   * Sets AR location overlay type.
   * @param value - Location overlay type.
   */
  setARLocationType(value) {
    this._run(viewTag => this._native().setARLocationType(viewTag, num(value)));
  }

  /**
   * Enables or disables double-tap to freeze in AR mode.
   * @param enabled - `true` to enable double-tap freezing.
   */
  setARDoubleTapToFreezeEnabled(enabled) {
    this._run(viewTag => this._native().setARDoubleTapToFreezeEnabled(viewTag, bool(enabled)));
  }

  /**
   * Enables or disables the capturing and processing of image data when a barcode is selected for AR mode.
   * @param enabled - A boolean indicating whether to enable image result.
   */
  setARImageResultEnabled(enabled) {
    this._run(viewTag => this._native().setARImageResultEnabled(viewTag, bool(enabled)));
  }

  /**
   * Enables or disables the barcode thumbnail on result for AR mode.
   * @param enabled - A boolean indicating whether to enable barcode thumbnail on result.
   */
  setARBarcodeThumbnailOnResultEnabled(enabled) {
    this._run(viewTag => this._native().setARBarcodeThumbnailOnResultEnabled(viewTag, bool(enabled)));
  }

  /**
   * Sets the maximum number of results allowed in a single AR scanning session.
   * @param value - Maximum number of results.
   */
  setARResultLimit(value) {
    this._run(viewTag => this._native().setARResultLimit(viewTag, num(value)));
  }

  /**
   * Sets whether scanning continues when the result limit is reached (only in `.interactiveDisabled` mode).
   * @param value - Boolean indicating whether to continue scanning.
   */
  setARContinueScanningOnLimit(value) {
    this._run(viewTag => this._native().setARContinueScanningOnLimit(viewTag, bool(value)));
  }

  /**
   * Sets whether results are emitted only at AR session end (or when the limit is reached).
   * @param value - Boolean indicating whether to emit results only at session end.
   */
  setAREmitResultsAtSessionEndOnly(value) {
    this._run(viewTag => this._native().setAREmitResultsAtSessionEndOnly(viewTag, bool(value)));
  }

  /**
   * When AR mode is `matchFilter`, controls whether only matched results are returned.
   * If `false`, all detected results are returned, while unmatched results remain marked through `isMatched`.
   * This option only applies when `arMode == matchFilter` and a match filter is active.
   * @param value - Boolean indicating whether to return only matched results.
   */
  setARReturnOnlyMatchedResults(value) {
    this._run(viewTag => this._native().setARReturnOnlyMatchedResults(viewTag, bool(value)));
  }

  /**
   * When AR mode is `matchFilter`, controls whether only matched results are displayed.
   * If `false`, all decoded results are displayed, including unmatched results.
   * This option only applies when `arMode == matchFilter` and a match filter is active.
   * @param value - Boolean indicating whether to display only matched results.
   */
  setARDisplayOnlyMatchedResults(value) {
    this._run(viewTag => this._native().setARDisplayOnlyMatchedResults(viewTag, bool(value)));
  }

  /**
   * Sets height of the AR header label.
   * @param value - Header height.
   */
  setARHeaderHeight(value) {
    this._run(viewTag => this._native().setARHeaderHeight(viewTag, num(value)));
  }

  /**
   * Sets AR header display mode.
   * @param value - Show mode for header (always, never, onSelected).
   */
  setARHeaderShowMode(value) {
    this._run(viewTag => this._native().setARHeaderShowMode(viewTag, num(value)));
  }

  /**
   * Sets max height of AR header text.
   * @param value - Maximum text height.
   */
  setARHeaderMaxTextHeight(value) {
    this._run(viewTag => this._native().setARHeaderMaxTextHeight(viewTag, num(value)));
  }

  /**
   * Sets min height of AR header text.
   * @param value - Minimum text height.
   */
  setARHeaderMinTextHeight(value) {
    this._run(viewTag => this._native().setARHeaderMinTextHeight(viewTag, num(value)));
  }

  /**
   * Sets the text color for selected barcode headers.
   * @param hexColor - Color in hexadecimal format (e.g., "#FFFFFF").
   * @returns A promise resolving to a boolean indicating success.
   */
  setARHeaderTextColorSelected(hexColor) {
    return this._call(viewTag => this._native().setARHeaderTextColorSelected(viewTag, str(hexColor)));
  }

  /**
   * Sets the text color for non-selected barcode headers.
   * @param hexColor - Color in hexadecimal format (e.g., "#888888").
   * @returns A promise resolving to a boolean indicating success.
   */
  setARHeaderTextColorNonSelected(hexColor) {
    return this._call(viewTag => this._native().setARHeaderTextColorNonSelected(viewTag, str(hexColor)));
  }

  /**
   * Sets the horizontal margin applied to the header text in AR mode, creating equal padding on both sides.
   * @param value - Horizontal Margin.
   */
  setARHeaderHorizontalTextMargin(value) {
    this._run(viewTag => this._native().setARHeaderHorizontalTextMargin(viewTag, num(value)));
  }

  /**
   * Sets the vertical margin applied to the header text in AR mode, creating equal padding on both sides.
   * @param value - Vertical Margin.
   */
  setARHeaderVerticalTextMargin(value) {
    this._run(viewTag => this._native().setARHeaderVerticalTextMargin(viewTag, num(value)));
  }

  /**
   * Sets format string for AR header text.
   * @param value - Format string (e.g., "[barcode_text]").
   */
  setARHeaderTextFormat(value) {
    this._run(viewTag => this._native().setARHeaderTextFormat(viewTag, str(value)));
  }

  /**
   * Configures the close button shown during scanning.
   * @param visible - Show the button while scanning.
   * @param positionX - X position in points.
   * @param positionY - Y position in points.
   * @param iconSize - Glyph point size.
   * @param tintColor - Icon tint as a hex string (e.g., "#3472c9"); leave "" to use the default.
   * @param backgroundColor - Button background as a hex string; leave "" for default (clear).
   * @param cornerRadius - Corner radius.
   * @param padding - Inner padding around the glyph.
   * @param useCustomIcon - Set true to use a provided custom icon.
   * @param customIcon - Custom icon as a Base64-encoded image string.
   */
  configureCloseButton(visible, positionX, positionY, iconSize, tintColor, backgroundColor, cornerRadius, padding, useCustomIcon, customIcon) {
    this._run(viewTag => this._native().configureCloseButton(viewTag, bool(visible), num(positionX), num(positionY), num(iconSize), str(tintColor), str(backgroundColor), num(cornerRadius), num(padding), bool(useCustomIcon), str(customIcon)));
  }

  /**
   * Configures the flash (torch) button shown during scanning; auto-hides if the device torch is unavailable.
   * @param visible - Show the button while scanning.
   * @param positionX - X position in points.
   * @param positionY - Y position in points.
   * @param iconSize - Glyph point size.
   * @param tintColor - Icon tint as a hex string (e.g., "#3472c9"); leave "" to use the default.
   * @param backgroundColor - Button background as a hex string; leave "" for default (clear).
   * @param cornerRadius - Corner radius.
   * @param padding - Inner padding around the glyph.
   * @param useCustomIcon - Set true to use provided custom icons.
   * @param customIconFlashOn - ON-state icon as a Base64-encoded image string.
   * @param customIconFlashOff - OFF-state icon as a Base64-encoded image string.
   */
  configureFlashButton(visible, positionX, positionY, iconSize, tintColor, backgroundColor, cornerRadius, padding, useCustomIcon, customIconFlashOn, customIconFlashOff) {
    this._run(viewTag => this._native().configureFlashButton(viewTag, bool(visible), num(positionX), num(positionY), num(iconSize), str(tintColor), str(backgroundColor), num(cornerRadius), num(padding), bool(useCustomIcon), str(customIconFlashOn), str(customIconFlashOff)));
  }

  /**
   * Configures the zoom button shown during scanning.
   * @param visible - Show the button while scanning.
   * @param positionX - X position in points.
   * @param positionY - Y position in points.
   * @param iconSize - Glyph point size.
   * @param tintColor - Icon tint as a hex string (e.g., "#3472c9"); leave "" to use the default.
   * @param backgroundColor - Button background as a hex string; leave "" for default (clear).
   * @param cornerRadius - Corner radius.
   * @param padding - Inner padding around the glyph.
   * @param useCustomIcon - Set true to use provided custom icons.
   * @param customIconZoomedIn - Zoomed-in state icon as a Base64-encoded image string.
   * @param customIconZoomedOut - Zoomed-out state icon as a Base64-encoded image string.
   * @param zoomedInFactor - Zoom factor when toggled in (e.g., 2.0).
   * @param zoomedOutFactor - Zoom factor when toggled out (e.g., 1.0).
   */
  configureZoomButton(visible, positionX, positionY, iconSize, tintColor, backgroundColor, cornerRadius, padding, useCustomIcon, customIconZoomedIn, customIconZoomedOut, zoomedInFactor, zoomedOutFactor) {
    this._run(viewTag => this._native().configureZoomButton(viewTag, bool(visible), num(positionX), num(positionY), num(iconSize), str(tintColor), str(backgroundColor), num(cornerRadius), num(padding), bool(useCustomIcon), str(customIconZoomedIn), str(customIconZoomedOut), num(zoomedInFactor), num(zoomedOutFactor)));
  }

  /**
   * Selects all barcodes that are currently visible in AR mode.
   */
  selectVisibleBarcodes() {
    this._run(viewTag => this._native().selectVisibleBarcodes(viewTag));
  }

  /**
   * Clears the current AR result cache and removes all rendered AR barcode overlays without stopping the camera, ending the scanning session, or emitting results.
   */
  resetARCache() {
    this._run(viewTag => this._native().resetARCache(viewTag));
  }

  /**
   * Retrieves whether showing duplicate barcode locations in the AR view is enabled.
   * @returns A promise that resolves with a boolean indicating if duplicates are shown.
   */
  getShowDuplicatesLocations() {
    return this._call(viewTag => this._native().getShowDuplicatesLocations(viewTag));
  }

  /**
   * Retrieves the current AR mode used for barcode scanning.
   * @returns A promise that resolves with the current AR mode.
   */
  // Typed as before (any), so code that stored the value in another type still compiles
  getARMode() {
    return this._call(viewTag => this._native().getARMode(viewTag));
  }

  /**
   * Retrieves the delay after which AR results disappear once detected.
   * @returns A promise that resolves with the disappearance delay in milliseconds.
   */
  getARResultDisappearanceDelayMs() {
    return this._call(viewTag => this._native().getARResultDisappearanceDelayMs(viewTag));
  }

  /**
   * Retrieves the transition speed for AR barcode location overlays.
   * @returns A promise that resolves with the transition speed value.
   */
  getARLocationTransitionSpeed() {
    return this._call(viewTag => this._native().getARLocationTransitionSpeed(viewTag));
  }

  /**
   * Retrieves the AR overlay refresh mode.
   * @returns A promise that resolves with the AR overlay refresh mode.
   */
  getAROverlayRefresh() {
    return this._call(viewTag => this._native().getAROverlayRefresh(viewTag));
  }

  /**
   * Retrieves the color used for selected barcode overlays in AR mode.
   * @returns A promise that resolves with a hex color string.
   */
  getARSelectedLocationColor() {
    return this._call(viewTag => this._native().getARSelectedLocationColor(viewTag));
  }

  /**
   * Retrieves the color used for non-selected barcode overlays in AR mode.
   * @returns A promise that resolves with a hex color string.
   */
  getARNonSelectedLocationColor() {
    return this._call(viewTag => this._native().getARNonSelectedLocationColor(viewTag));
  }

  /**
   * Retrieves the line width for selected barcode overlays in AR mode.
   * @returns A promise that resolves with the selected overlay line width.
   */
  getARSelectedLocationLineWidth() {
    return this._call(viewTag => this._native().getARSelectedLocationLineWidth(viewTag));
  }

  /**
   * Retrieves the line width for non-selected barcode overlays in AR mode.
   * @returns A promise that resolves with the non-selected overlay line width.
   */
  getARNonSelectedLocationLineWidth() {
    return this._call(viewTag => this._native().getARNonSelectedLocationLineWidth(viewTag));
  }

  /**
   * Retrieves the style of AR location overlays (tight, bounding box, none).
   * @returns A promise that resolves with the overlay style.
   */
  getARLocationType() {
    return this._call(viewTag => this._native().getARLocationType(viewTag));
  }

  /**
   * Checks whether double-tap to freeze is enabled in AR mode.
   * @returns A promise that resolves with a boolean indicating if the feature is enabled.
   */
  isARDoubleTapToFreezeEnabled() {
    return this._call(viewTag => this._native().isARDoubleTapToFreezeEnabled(viewTag));
  }

  /**
   * Retrieves whether image result is enabled for AR mode.
   * @returns A promise that resolves with a boolean indicating if the feature is enabled.
   */
  isARImageResultEnabled() {
    return this._call(viewTag => this._native().isARImageResultEnabled(viewTag));
  }

  /**
   * Retrieves whether barcode thumbnail on result is enabled for AR mode.
   * @returns A promise that resolves with a boolean indicating if the feature is enabled.
   */
  isARBarcodeThumbnailOnResultEnabled() {
    return this._call(viewTag => this._native().isARBarcodeThumbnailOnResultEnabled(viewTag));
  }

  /**
   * Retrieves the maximum number of results allowed in a single AR scanning session.
   * @returns A promise resolving to the maximum result limit.
   */
  getARResultLimit() {
    return this._call(viewTag => this._native().getARResultLimit(viewTag));
  }

  /**
   * Retrieves whether scanning continues when the result limit is reached (only in `.interactiveDisabled` mode).
   * @returns A promise resolving to a boolean indicating if continue scanning is enabled.
   */
  getARContinueScanningOnLimit() {
    return this._call(viewTag => this._native().getARContinueScanningOnLimit(viewTag));
  }

  /**
   * Retrieves whether results are emitted only at AR session end (or when the limit is reached).
   * @returns A promise resolving to a boolean indicating if results emit only at session end.
   */
  getAREmitResultsAtSessionEndOnly() {
    return this._call(viewTag => this._native().getAREmitResultsAtSessionEndOnly(viewTag));
  }

  /**
   * Retrieves whether only matched results are returned in AR match filter mode.
   * @returns A promise resolving to a boolean indicating if only matched results are returned.
   */
  getARReturnOnlyMatchedResults() {
    return this._call(viewTag => this._native().getARReturnOnlyMatchedResults(viewTag));
  }

  /**
   * Retrieves whether only matched results are displayed in AR match filter mode.
   * @returns A promise resolving to a boolean indicating if only matched results are displayed.
   */
  getARDisplayOnlyMatchedResults() {
    return this._call(viewTag => this._native().getARDisplayOnlyMatchedResults(viewTag));
  }

  /**
   * Retrieves the header height above barcode in AR mode.
   * @returns A promise that resolves with the header height.
   */
  getARHeaderHeight() {
    return this._call(viewTag => this._native().getARHeaderHeight(viewTag));
  }

  /**
   * Retrieves the header display mode (always, on selected, never).
   * @returns A promise that resolves with the header show mode.
   */
  getARHeaderShowMode() {
    return this._call(viewTag => this._native().getARHeaderShowMode(viewTag));
  }

  /**
   * Retrieves the maximum text height for AR headers.
   * @returns A promise that resolves with the maximum text height.
   */
  getARHeaderMaxTextHeight() {
    return this._call(viewTag => this._native().getARHeaderMaxTextHeight(viewTag));
  }

  /**
   * Retrieves the minimum text height for AR headers.
   * @returns A promise that resolves with the minimum text height.
   */
  getARHeaderMinTextHeight() {
    return this._call(viewTag => this._native().getARHeaderMinTextHeight(viewTag));
  }

  /**
   * Retrieves the header text color for selected barcodes.
   * @returns A promise that resolves with the hex color string.
   */
  getARHeaderTextColorSelected() {
    return this._call(viewTag => this._native().getARHeaderTextColorSelected(viewTag));
  }

  /**
   * Retrieves the header text color for non-selected barcodes.
   * @returns A promise that resolves with the hex color string.
   */
  getARHeaderTextColorNonSelected() {
    return this._call(viewTag => this._native().getARHeaderTextColorNonSelected(viewTag));
  }

  /**
   * Retrieves the horizontal margin for AR header text.
   * @returns A promise that resolves with the horizontal margin value.
   */
  getARHeaderHorizontalTextMargin() {
    return this._call(viewTag => this._native().getARHeaderHorizontalTextMargin(viewTag));
  }

  /**
   * Retrieves the vertical margin for AR header text.
   * @returns A promise that resolves with the vertical margin value.
   */
  getARHeaderVerticalTextMargin() {
    return this._call(viewTag => this._native().getARHeaderVerticalTextMargin(viewTag));
  }

  /**
   * Retrieves the format string used for AR header text.
   * @returns A promise that resolves with the header text format string.
   */
  getARHeaderTextFormat() {
    return this._call(viewTag => this._native().getARHeaderTextFormat(viewTag));
  }

  /**
  * Retrieves the power saving mode level.
  * @returns A promise that resolves with the power saving mode level.
  */
  getPowerSavingMode() {
    return this._call(viewTag => this._native().getPowerSavingMode(viewTag));
  }

  /**
  * Power saving mode level. Higher values reduce CPU/battery usage by limiting frame processing. 0 = disabled (no constraints).
  * @param powerSavingMode - The power saving mode level to set.
  */
  setPowerSavingMode(powerSavingMode) {
    this._run(viewTag => this._native().setPowerSavingMode(viewTag, num(powerSavingMode)));
  }

  /**
  * Retrieves the Device ID.
  * @returns A promise that resolves with the Device ID.
  */
  getDeviceId() {
    return this._call(viewTag => this._native().getDeviceId(viewTag));
  }
  showLogMessages(show) {
    this._run(viewTag => this._native().showLogMessages(viewTag, bool(show)));
  }
}

// Keep these classes in this file, so we can have same "Barkoder" alias for the class and for the namespace
exports.Barkoder = Barkoder;
(function (_Barkoder) {
  let DecodingSpeed = /*#__PURE__*/function (DecodingSpeed) {
    DecodingSpeed[DecodingSpeed["fast"] = 0] = "fast";
    DecodingSpeed[DecodingSpeed["normal"] = 1] = "normal";
    DecodingSpeed[DecodingSpeed["slow"] = 2] = "slow";
    DecodingSpeed[DecodingSpeed["rigorous"] = 3] = "rigorous";
    return DecodingSpeed;
  }({});
  _Barkoder.DecodingSpeed = DecodingSpeed;
  let FormattingType = /*#__PURE__*/function (FormattingType) {
    FormattingType[FormattingType["disabled"] = 0] = "disabled";
    FormattingType[FormattingType["automatic"] = 1] = "automatic";
    FormattingType[FormattingType["gs1"] = 2] = "gs1";
    FormattingType[FormattingType["aamva"] = 3] = "aamva";
    FormattingType[FormattingType["sadl"] = 4] = "sadl";
    FormattingType[FormattingType["bcbp"] = 5] = "bcbp";
    return FormattingType;
  }({});
  _Barkoder.FormattingType = FormattingType;
  let MsiChecksumType = /*#__PURE__*/function (MsiChecksumType) {
    MsiChecksumType[MsiChecksumType["disabled"] = 0] = "disabled";
    MsiChecksumType[MsiChecksumType["mod10"] = 1] = "mod10";
    MsiChecksumType[MsiChecksumType["mod11"] = 2] = "mod11";
    MsiChecksumType[MsiChecksumType["mod1010"] = 3] = "mod1010";
    MsiChecksumType[MsiChecksumType["mod1110"] = 4] = "mod1110";
    MsiChecksumType[MsiChecksumType["mod11IBM"] = 5] = "mod11IBM";
    MsiChecksumType[MsiChecksumType["mod1110IBM"] = 6] = "mod1110IBM";
    return MsiChecksumType;
  }({});
  _Barkoder.MsiChecksumType = MsiChecksumType;
  let Code39ChecksumType = /*#__PURE__*/function (Code39ChecksumType) {
    Code39ChecksumType[Code39ChecksumType["disabled"] = 0] = "disabled";
    Code39ChecksumType[Code39ChecksumType["enabled"] = 1] = "enabled";
    return Code39ChecksumType;
  }({});
  _Barkoder.Code39ChecksumType = Code39ChecksumType;
  let Code11ChecksumType = /*#__PURE__*/function (Code11ChecksumType) {
    Code11ChecksumType[Code11ChecksumType["disabled"] = 0] = "disabled";
    Code11ChecksumType[Code11ChecksumType["single"] = 1] = "single";
    Code11ChecksumType[Code11ChecksumType["double"] = 2] = "double";
    return Code11ChecksumType;
  }({});
  _Barkoder.Code11ChecksumType = Code11ChecksumType;
  let BarkoderCameraPosition = /*#__PURE__*/function (BarkoderCameraPosition) {
    BarkoderCameraPosition[BarkoderCameraPosition["BACK"] = 0] = "BACK";
    BarkoderCameraPosition[BarkoderCameraPosition["FRONT"] = 1] = "FRONT";
    return BarkoderCameraPosition;
  }({});
  _Barkoder.BarkoderCameraPosition = BarkoderCameraPosition;
  let BarkoderResolution = /*#__PURE__*/function (BarkoderResolution) {
    BarkoderResolution[BarkoderResolution["HD"] = 0] = "HD";
    BarkoderResolution[BarkoderResolution["FHD"] = 1] = "FHD";
    BarkoderResolution[BarkoderResolution["UHD"] = 2] = "UHD";
    return BarkoderResolution;
  }({});
  _Barkoder.BarkoderResolution = BarkoderResolution;
  let BarkoderRoiCenterMark = /*#__PURE__*/function (BarkoderRoiCenterMark) {
    BarkoderRoiCenterMark[BarkoderRoiCenterMark["none"] = 0] = "none";
    BarkoderRoiCenterMark[BarkoderRoiCenterMark["crosshair"] = 1] = "crosshair";
    BarkoderRoiCenterMark[BarkoderRoiCenterMark["point"] = 2] = "point";
    return BarkoderRoiCenterMark;
  }({});
  _Barkoder.BarkoderRoiCenterMark = BarkoderRoiCenterMark;
  let BarkoderARMode = /*#__PURE__*/function (BarkoderARMode) {
    BarkoderARMode[BarkoderARMode["off"] = 0] = "off";
    BarkoderARMode[BarkoderARMode["interactiveDisabled"] = 1] = "interactiveDisabled";
    BarkoderARMode[BarkoderARMode["interactiveEnabled"] = 2] = "interactiveEnabled";
    BarkoderARMode[BarkoderARMode["nonInteractive"] = 3] = "nonInteractive";
    BarkoderARMode[BarkoderARMode["matchFilter"] = 4] = "matchFilter";
    return BarkoderARMode;
  }({});
  _Barkoder.BarkoderARMode = BarkoderARMode;
  let BarkoderAROverlayRefresh = /*#__PURE__*/function (BarkoderAROverlayRefresh) {
    BarkoderAROverlayRefresh[BarkoderAROverlayRefresh["smooth"] = 0] = "smooth";
    BarkoderAROverlayRefresh[BarkoderAROverlayRefresh["normal"] = 1] = "normal";
    return BarkoderAROverlayRefresh;
  }({});
  _Barkoder.BarkoderAROverlayRefresh = BarkoderAROverlayRefresh;
  let BarkoderARLocationType = /*#__PURE__*/function (BarkoderARLocationType) {
    BarkoderARLocationType[BarkoderARLocationType["none"] = 0] = "none";
    BarkoderARLocationType[BarkoderARLocationType["tight"] = 1] = "tight";
    BarkoderARLocationType[BarkoderARLocationType["boundingBox"] = 2] = "boundingBox";
    return BarkoderARLocationType;
  }({});
  _Barkoder.BarkoderARLocationType = BarkoderARLocationType;
  let BarkoderARHeaderShowMode = /*#__PURE__*/function (BarkoderARHeaderShowMode) {
    BarkoderARHeaderShowMode[BarkoderARHeaderShowMode["never"] = 0] = "never";
    BarkoderARHeaderShowMode[BarkoderARHeaderShowMode["always"] = 1] = "always";
    BarkoderARHeaderShowMode[BarkoderARHeaderShowMode["onSelected"] = 2] = "onSelected";
    return BarkoderARHeaderShowMode;
  }({});
  _Barkoder.BarkoderARHeaderShowMode = BarkoderARHeaderShowMode;
  let BarcodeType = /*#__PURE__*/function (BarcodeType) {
    BarcodeType[BarcodeType["aztec"] = 0] = "aztec";
    BarcodeType[BarcodeType["aztecCompact"] = 1] = "aztecCompact";
    BarcodeType[BarcodeType["qr"] = 2] = "qr";
    BarcodeType[BarcodeType["qrMicro"] = 3] = "qrMicro";
    BarcodeType[BarcodeType["code128"] = 4] = "code128";
    BarcodeType[BarcodeType["code93"] = 5] = "code93";
    BarcodeType[BarcodeType["code39"] = 6] = "code39";
    BarcodeType[BarcodeType["codabar"] = 7] = "codabar";
    BarcodeType[BarcodeType["code11"] = 8] = "code11";
    BarcodeType[BarcodeType["msi"] = 9] = "msi";
    BarcodeType[BarcodeType["upcA"] = 10] = "upcA";
    BarcodeType[BarcodeType["upcE"] = 11] = "upcE";
    BarcodeType[BarcodeType["upcE1"] = 12] = "upcE1";
    BarcodeType[BarcodeType["ean13"] = 13] = "ean13";
    BarcodeType[BarcodeType["ean8"] = 14] = "ean8";
    BarcodeType[BarcodeType["pdf417"] = 15] = "pdf417";
    BarcodeType[BarcodeType["pdf417Micro"] = 16] = "pdf417Micro";
    BarcodeType[BarcodeType["datamatrix"] = 17] = "datamatrix";
    BarcodeType[BarcodeType["code25"] = 18] = "code25";
    BarcodeType[BarcodeType["interleaved25"] = 19] = "interleaved25";
    BarcodeType[BarcodeType["itf14"] = 20] = "itf14";
    BarcodeType[BarcodeType["iata25"] = 21] = "iata25";
    BarcodeType[BarcodeType["matrix25"] = 22] = "matrix25";
    BarcodeType[BarcodeType["datalogic25"] = 23] = "datalogic25";
    BarcodeType[BarcodeType["coop25"] = 24] = "coop25";
    BarcodeType[BarcodeType["code32"] = 25] = "code32";
    BarcodeType[BarcodeType["telepen"] = 26] = "telepen";
    BarcodeType[BarcodeType["dotcode"] = 27] = "dotcode";
    BarcodeType[BarcodeType["idDocument"] = 28] = "idDocument";
    BarcodeType[BarcodeType["databar14"] = 29] = "databar14";
    BarcodeType[BarcodeType["databarLimited"] = 30] = "databarLimited";
    BarcodeType[BarcodeType["databarExpanded"] = 31] = "databarExpanded";
    BarcodeType[BarcodeType["postalIMB"] = 32] = "postalIMB";
    BarcodeType[BarcodeType["postnet"] = 33] = "postnet";
    BarcodeType[BarcodeType["planet"] = 34] = "planet";
    BarcodeType[BarcodeType["australianPost"] = 35] = "australianPost";
    BarcodeType[BarcodeType["royalMail"] = 36] = "royalMail";
    BarcodeType[BarcodeType["kix"] = 37] = "kix";
    BarcodeType[BarcodeType["japanesePost"] = 38] = "japanesePost";
    BarcodeType[BarcodeType["maxiCode"] = 39] = "maxiCode";
    BarcodeType[BarcodeType["ocrText"] = 40] = "ocrText";
    return BarcodeType;
  }({});
  _Barkoder.BarcodeType = BarcodeType;
  class BarkoderConfig {
    constructor(config) {
      Object.assign(this, config);
    }
    toJsonString() {
      var _this$decoder, _this$arConfig;
      let configAsJson = {
        "locationLineColor": this.locationLineColor,
        "locationLineWidth": this.locationLineWidth,
        "roiLineColor": this.roiLineColor,
        "roiLineWidth": this.roiLineWidth,
        "roiOverlayBackgroundColor": this.roiOverlayBackgroundColor,
        "scanningIndicatorColor": this.scanningIndicatorColor,
        "scanningIndicatorWidth": this.scanningIndicatorWidth,
        "scanningIndicatorAnimation": this.scanningIndicatorAnimation,
        "scanningIndicatorAlwaysVisible": this.scanningIndicatorAlwaysVisible,
        "closeSessionOnResultEnabled": this.closeSessionOnResultEnabled,
        "imageResultEnabled": this.imageResultEnabled,
        "barcodeThumbnailOnResult": this.barcodeThumbnailOnResult,
        "locationInImageResultEnabled": this.locationInImageResultEnabled,
        "locationInPreviewEnabled": this.locationInPreviewEnabled,
        "pinchToZoomEnabled": this.pinchToZoomEnabled,
        "regionOfInterestVisible": this.regionOfInterestVisible,
        "barkoderResolution": this.barkoderResolution,
        "roiCenterMark": this.roiCenterMark,
        "powerSavingMode": this.powerSavingMode,
        "beepOnSuccessEnabled": this.beepOnSuccessEnabled,
        "vibrateOnSuccessEnabled": this.vibrateOnSuccessEnabled,
        "thresholdBetweenDuplicatesScans": this.thresholdBetweenDuplicatesScans,
        "showDuplicatesLocations": this.showDuplicatesLocations,
        "resultConfirmationCount": this.resultConfirmationCount,
        "resultConfirmationTimeoutMs": this.resultConfirmationTimeoutMs,
        "resultConfirmationMinDurationMs": this.resultConfirmationMinDurationMs,
        "resultConfirmationResetOnNewBarcodeMs": this.resultConfirmationResetOnNewBarcodeMs,
        "decoder": (_this$decoder = this.decoder) === null || _this$decoder === void 0 ? void 0 : _this$decoder.toMap(),
        "arConfig": (_this$arConfig = this.arConfig) === null || _this$arConfig === void 0 ? void 0 : _this$arConfig.toMap()
      };
      return JSON.stringify(configAsJson);
    }
  }
  _Barkoder.BarkoderConfig = BarkoderConfig;
  class DekoderConfig {
    constructor(config) {
      Object.assign(this, config);
    }
    toMap() {
      var _this$aztec, _this$aztecCompact, _this$qr, _this$qrMicro, _this$code, _this$code2, _this$code3, _this$codabar, _this$code4, _this$msi, _this$upcA, _this$upcE, _this$upcE2, _this$ean, _this$ean2, _this$pdf, _this$pdf417Micro, _this$datamatrix, _this$code5, _this$interleaved, _this$itf, _this$iata, _this$matrix, _this$datalogic, _this$coop, _this$code6, _this$telepen, _this$dotcode, _this$idDocument, _this$databar, _this$databarLimited, _this$databarExpanded, _this$postalIMB, _this$postnet, _this$planet, _this$australianPost, _this$royalMail, _this$kix, _this$japanesePost, _this$maxiCode, _this$ocrText, _this$general;
      const map = {
        'Aztec': (_this$aztec = this.aztec) === null || _this$aztec === void 0 ? void 0 : _this$aztec.toMap(),
        'Aztec Compact': (_this$aztecCompact = this.aztecCompact) === null || _this$aztecCompact === void 0 ? void 0 : _this$aztecCompact.toMap(),
        'QR': (_this$qr = this.qr) === null || _this$qr === void 0 ? void 0 : _this$qr.toMap(),
        'QR Micro': (_this$qrMicro = this.qrMicro) === null || _this$qrMicro === void 0 ? void 0 : _this$qrMicro.toMap(),
        'Code 128': (_this$code = this.code128) === null || _this$code === void 0 ? void 0 : _this$code.toMap(),
        'Code 93': (_this$code2 = this.code93) === null || _this$code2 === void 0 ? void 0 : _this$code2.toMap(),
        'Code 39': (_this$code3 = this.code39) === null || _this$code3 === void 0 ? void 0 : _this$code3.toMap(),
        'Codabar': (_this$codabar = this.codabar) === null || _this$codabar === void 0 ? void 0 : _this$codabar.toMap(),
        'Code 11': (_this$code4 = this.code11) === null || _this$code4 === void 0 ? void 0 : _this$code4.toMap(),
        'MSI': (_this$msi = this.msi) === null || _this$msi === void 0 ? void 0 : _this$msi.toMap(),
        'Upc-A': (_this$upcA = this.upcA) === null || _this$upcA === void 0 ? void 0 : _this$upcA.toMap(),
        'Upc-E': (_this$upcE = this.upcE) === null || _this$upcE === void 0 ? void 0 : _this$upcE.toMap(),
        'Upc-E1': (_this$upcE2 = this.upcE1) === null || _this$upcE2 === void 0 ? void 0 : _this$upcE2.toMap(),
        'Ean-13': (_this$ean = this.ean13) === null || _this$ean === void 0 ? void 0 : _this$ean.toMap(),
        'Ean-8': (_this$ean2 = this.ean8) === null || _this$ean2 === void 0 ? void 0 : _this$ean2.toMap(),
        'PDF 417': (_this$pdf = this.pdf417) === null || _this$pdf === void 0 ? void 0 : _this$pdf.toMap(),
        'PDF 417 Micro': (_this$pdf417Micro = this.pdf417Micro) === null || _this$pdf417Micro === void 0 ? void 0 : _this$pdf417Micro.toMap(),
        'Datamatrix': (_this$datamatrix = this.datamatrix) === null || _this$datamatrix === void 0 ? void 0 : _this$datamatrix.toMap(),
        'Code 25': (_this$code5 = this.code25) === null || _this$code5 === void 0 ? void 0 : _this$code5.toMap(),
        'Interleaved 2 of 5': (_this$interleaved = this.interleaved25) === null || _this$interleaved === void 0 ? void 0 : _this$interleaved.toMap(),
        'ITF 14': (_this$itf = this.itf14) === null || _this$itf === void 0 ? void 0 : _this$itf.toMap(),
        'IATA 25': (_this$iata = this.iata25) === null || _this$iata === void 0 ? void 0 : _this$iata.toMap(),
        'Matrix 25': (_this$matrix = this.matrix25) === null || _this$matrix === void 0 ? void 0 : _this$matrix.toMap(),
        'Datalogic 25': (_this$datalogic = this.datalogic25) === null || _this$datalogic === void 0 ? void 0 : _this$datalogic.toMap(),
        'COOP 25': (_this$coop = this.coop25) === null || _this$coop === void 0 ? void 0 : _this$coop.toMap(),
        'Code 32': (_this$code6 = this.code32) === null || _this$code6 === void 0 ? void 0 : _this$code6.toMap(),
        'Telepen': (_this$telepen = this.telepen) === null || _this$telepen === void 0 ? void 0 : _this$telepen.toMap(),
        'Dotcode': (_this$dotcode = this.dotcode) === null || _this$dotcode === void 0 ? void 0 : _this$dotcode.toMap(),
        'ID Document': (_this$idDocument = this.idDocument) === null || _this$idDocument === void 0 ? void 0 : _this$idDocument.toMap(),
        'Databar 14': (_this$databar = this.databar14) === null || _this$databar === void 0 ? void 0 : _this$databar.toMap(),
        'Databar Limited': (_this$databarLimited = this.databarLimited) === null || _this$databarLimited === void 0 ? void 0 : _this$databarLimited.toMap(),
        'Databar Expanded': (_this$databarExpanded = this.databarExpanded) === null || _this$databarExpanded === void 0 ? void 0 : _this$databarExpanded.toMap(),
        'Postal IMB': (_this$postalIMB = this.postalIMB) === null || _this$postalIMB === void 0 ? void 0 : _this$postalIMB.toMap(),
        'Postnet': (_this$postnet = this.postnet) === null || _this$postnet === void 0 ? void 0 : _this$postnet.toMap(),
        'Planet': (_this$planet = this.planet) === null || _this$planet === void 0 ? void 0 : _this$planet.toMap(),
        'Australian Post': (_this$australianPost = this.australianPost) === null || _this$australianPost === void 0 ? void 0 : _this$australianPost.toMap(),
        'Royal Mail': (_this$royalMail = this.royalMail) === null || _this$royalMail === void 0 ? void 0 : _this$royalMail.toMap(),
        'KIX': (_this$kix = this.kix) === null || _this$kix === void 0 ? void 0 : _this$kix.toMap(),
        'Japanese Post': (_this$japanesePost = this.japanesePost) === null || _this$japanesePost === void 0 ? void 0 : _this$japanesePost.toMap(),
        'MaxiCode': (_this$maxiCode = this.maxiCode) === null || _this$maxiCode === void 0 ? void 0 : _this$maxiCode.toMap(),
        'OCR Text': (_this$ocrText = this.ocrText) === null || _this$ocrText === void 0 ? void 0 : _this$ocrText.toMap(),
        'general': (_this$general = this.general) === null || _this$general === void 0 ? void 0 : _this$general.toMap()
      };
      return map;
    }
  }
  _Barkoder.DekoderConfig = DekoderConfig;
  class BarkoderARConfig {
    constructor(config) {
      Object.assign(this, config);
    }
    toMap() {
      return {
        "arMode": this.arMode,
        "resultDisappearanceDelayMs": this.resultDisappearanceDelayMs,
        "locationTransitionSpeed": this.locationTransitionSpeed,
        "overlayRefresh": this.overlayRefresh,
        "selectedLocationColor": this.selectedLocationColor,
        "nonSelectedLocationColor": this.nonSelectedLocationColor,
        "selectedLocationLineWidth": this.selectedLocationLineWidth,
        "nonSelectedLocationLineWidth": this.nonSelectedLocationLineWidth,
        "locationType": this.locationType,
        "doubleTapToFreezeEnabled": this.doubleTapToFreezeEnabled,
        "imageResultEnabled": this.imageResultEnabled,
        "barcodeThumbnailOnResult": this.barcodeThumbnailOnResult,
        "resultLimit": this.resultLimit,
        "continueScanningOnLimit": this.continueScanningOnLimit,
        "emitResultsAtSessionEndOnly": this.emitResultsAtSessionEndOnly,
        "returnOnlyMatchedResults": this.returnOnlyMatchedResults,
        "displayOnlyMatchedResults": this.displayOnlyMatchedResults,
        "headerHeight": this.headerHeight,
        "headerShowMode": this.headerShowMode,
        "headerMaxTextHeight": this.headerMaxTextHeight,
        "headerMinTextHeight": this.headerMinTextHeight,
        "headerTextColorSelected": this.headerTextColorSelected,
        "headerTextColorNonSelected": this.headerTextColorNonSelected,
        "headerHorizontalTextMargin": this.headerHorizontalTextMargin,
        "headerVerticalTextMargin": this.headerVerticalTextMargin,
        "headerTextFormat": this.headerTextFormat
      };
    }
  }
  _Barkoder.BarkoderARConfig = BarkoderARConfig;
  class BarcodeConfig {
    constructor(config) {
      Object.assign(this, config);
    }
    toMap() {
      const map = {
        "enabled": this.enabled
      };
      return map;
    }
  }
  _Barkoder.BarcodeConfig = BarcodeConfig;
  class BarcodeConfigWithLength {
    constructor(config) {
      Object.assign(this, config);
    }
    toMap() {
      const map = {
        "enabled": this.enabled,
        "minimumLength": this.minLength,
        "maximumLength": this.maxLength
      };
      return map;
    }
    setLengthRange(minLength, maxLength) {
      this.minLength = minLength;
      this.maxLength = maxLength;
    }
  }
  _Barkoder.BarcodeConfigWithLength = BarcodeConfigWithLength;
  class MSIBarcodeConfig {
    constructor(config) {
      Object.assign(this, config);
    }
    toMap() {
      let map = {
        "enabled": this.enabled,
        "minimumLength": this.minLength,
        "maximumLength": this.maxLength,
        "checksum": this.checksum
      };
      return map;
    }
    setLengthRange(minLength, maxLength) {
      this.minLength = minLength;
      this.maxLength = maxLength;
    }
  }
  _Barkoder.MSIBarcodeConfig = MSIBarcodeConfig;
  class Code39BarcodeConfig {
    constructor(config) {
      Object.assign(this, config);
    }
    toMap() {
      let map = {
        "enabled": this.enabled,
        "minimumLength": this.minLength,
        "maximumLength": this.maxLength,
        "checksum": this.checksum
      };
      return map;
    }
    setLengthRange(minLength, maxLength) {
      this.minLength = minLength;
      this.maxLength = maxLength;
    }
  }
  _Barkoder.Code39BarcodeConfig = Code39BarcodeConfig;
  class Code11BarcodeConfig {
    constructor(config) {
      Object.assign(this, config);
    }
    toMap() {
      let map = {
        "enabled": this.enabled,
        "minimumLength": this.minLength,
        "maximumLength": this.maxLength,
        "checksum": this.checksum
      };
      return map;
    }
    setLengthRange(minLength, maxLength) {
      this.minLength = minLength;
      this.maxLength = maxLength;
    }
  }
  _Barkoder.Code11BarcodeConfig = Code11BarcodeConfig;
  class BarcodeConfigWithDpmMode {
    constructor(config) {
      Object.assign(this, config);
    }
    toMap() {
      let map = {
        "enabled": this.enabled,
        "dpmMode": this.dpmMode,
        "minimumLength": this.minLength,
        "maximumLength": this.maxLength
      };
      return map;
    }
    setLengthRange(minLength, maxLength) {
      this.minLength = minLength;
      this.maxLength = maxLength;
    }
  }
  _Barkoder.BarcodeConfigWithDpmMode = BarcodeConfigWithDpmMode;
  class QRBarcodeConfig {
    constructor(config) {
      Object.assign(this, config);
    }
    toMap() {
      let map = {
        "enabled": this.enabled,
        "dpmMode": this.dpmMode,
        "multiPartMerge": this.multiPartMerge,
        "minimumLength": this.minLength,
        "maximumLength": this.maxLength
      };
      return map;
    }
    setLengthRange(minLength, maxLength) {
      this.minLength = minLength;
      this.maxLength = maxLength;
    }
  }
  _Barkoder.QRBarcodeConfig = QRBarcodeConfig;
  let IdDocumentMasterChecksumType = /*#__PURE__*/function (IdDocumentMasterChecksumType) {
    IdDocumentMasterChecksumType[IdDocumentMasterChecksumType["disabled"] = 0] = "disabled";
    IdDocumentMasterChecksumType[IdDocumentMasterChecksumType["enabled"] = 1] = "enabled";
    return IdDocumentMasterChecksumType;
  }({});
  _Barkoder.IdDocumentMasterChecksumType = IdDocumentMasterChecksumType;
  class IdDocumentBarcodeConfig {
    constructor(config) {
      Object.assign(this, config);
    }
    toMap() {
      let map = {
        "enabled": this.enabled,
        "masterChecksum": this.masterChecksum
      };
      return map;
    }
  }
  _Barkoder.IdDocumentBarcodeConfig = IdDocumentBarcodeConfig;
  class GeneralSettings {
    constructor(config) {
      Object.assign(this, config);
    }
    toMap() {
      let map = {
        "maxThreads": this.threadsLimit,
        "decodingSpeed": this.decodingSpeed,
        "roi_x": this.roiX,
        "roi_y": this.roiY,
        "roi_w": this.roiWidth,
        "roi_h": this.roiHeight,
        "formattingType": this.formattingType,
        "encodingCharacterSet": this.encodingCharacterSet,
        "upcEanDeblur": this.upcEanDeblur,
        "enableMisshaped1D": this.enableMisshaped1D,
        "maximumResultsCount": this.maximumResultsCount,
        "multicodeCachingDuration": this.multicodeCachingDuration,
        "multicodeCachingEnabled": this.multicodeCachingEnabled,
        "matchFilter": this.matchFilter,
        "returnOnlyMatchedResults": this.returnOnlyMatchedResults
      };
      return map;
    }
    setROI(x, y, width, height) {
      this.roiX = x;
      this.roiY = y;
      this.roiWidth = width;
      this.roiHeight = height;
    }
  }
  _Barkoder.GeneralSettings = GeneralSettings;
  class BarkoderResult {
    constructor(resultMap) {
      if (Array.isArray(resultMap['decoderResults'])) {
        this.decoderResults = resultMap['decoderResults'].map(result => new DecoderResult(result));
      } else {
        this.decoderResults = [];
      }
      this.resultThumbnailsAsBase64 = Array.isArray(resultMap['resultThumbnailsAsBase64']) ? resultMap['resultThumbnailsAsBase64'].map(thumbnail => this.convertToBase64(thumbnail)).filter(thumbnail => thumbnail !== null) : null;
      this.resultImageAsBase64 = this.convertToBase64(resultMap['resultImageAsBase64']);
    }
    convertToBase64(data) {
      return data ? `data:image/jpeg;base64,${data}` : null;
    }
  }
  _Barkoder.BarkoderResult = BarkoderResult;
  class DecoderResult {
    constructor(resultMap) {
      this.barcodeType = resultMap['barcodeType'];
      this.barcodeTypeName = resultMap['barcodeTypeName'];
      this.binaryDataAsBase64 = resultMap['binaryDataAsBase64'];
      this.textualData = resultMap['textualData'];
      this.characterSet = resultMap['characterSet'] || null;
      this.extra = 'extra' in resultMap ? JSON.parse(resultMap['extra']) : null;
      this.mrzImagesAsBase64 = Array.isArray(resultMap['mrzImagesAsBase64']) ? resultMap['mrzImagesAsBase64'].map(image => ({
        name: image.name,
        base64: `data:image/jpeg;base64,${image.base64}`
      })) : [];
      this.locationPoints = Array.isArray(resultMap['locationPoints']) ? resultMap['locationPoints'] : undefined;
      this.sadlImageAsBase64 = this.convertToBase64(resultMap['sadlImageAsBase64']);
      this.isMatched = resultMap['isMatched'];
    }
    convertToBase64(data) {
      return data ? `data:image/jpeg;base64,${data}` : null;
    }
  }
  _Barkoder.DecoderResult = DecoderResult;
  class BarkoderError extends Error {
    constructor(jsonString) {
      const errorMap = JSON.parse(jsonString);
      super(errorMap['message']);
      // Keeps instanceof working (also for subclasses) where classes are compiled down to functions
      Object.setPrototypeOf(this, new.target.prototype);
      Object.defineProperty(this, 'code', {
        value: errorMap['code'],
        enumerable: true,
        writable: true,
        configurable: true
      });
      Object.defineProperty(this, 'message', {
        value: errorMap['message'],
        enumerable: true,
        writable: true,
        configurable: true
      });
    }
  }
  _Barkoder.BarkoderError = BarkoderError;
})(Barkoder || (exports.Barkoder = Barkoder = {}));
//# sourceMappingURL=index.js.map