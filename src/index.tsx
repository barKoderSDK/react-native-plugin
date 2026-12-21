import React from 'react';
import { Platform, ViewStyle, findNodeHandle } from 'react-native';

import NativeBarkoder from './NativeBarkoderReactNativeModule';
import type { Spec as NativeBarkoderSpec } from './NativeBarkoderReactNativeModule';
import BarkoderReactNativeView from './BarkoderReactNativeViewNativeComponent';

interface BarkoderViewCreated {
  (barkoder: Barkoder): void;
}

interface DataReturned {
  (event: any): void;
}

interface BarkoderConfigCreated {
  (event: any): void;
}

type BarkoderReactNativeProps = {
  licenseKey: string;
  style: ViewStyle;
  onBarkoderViewCreated: BarkoderViewCreated;
  ref?: React.RefObject<BarkoderView>; //users shouldn't set this
  /** @deprecated Not used any more; kept so existing code still compiles */
  onDataReturned?: DataReturned; //users shouldn't set this
  onBarkoderConfigCreated?: BarkoderConfigCreated; //users shouldn't set this
  onCloseButtonTapped?: () => void;
};

const LINKING_ERROR =
  `The package 'barkoder-react-native' doesn't seem to be linked. Make sure: \n\n` +
  Platform.select({ ios: "- You have run 'pod install'\n", default: '' }) +
  '- You rebuilt the app after installing the package\n' +
  '- You are not using Expo Go\n';

// Error code of a call that could not run (a missing argument, or an exception in the native code)
const CALL_FAILED_CODE = '16';

// Arguments get the same conversions on both platforms, so a value of the wrong type reaches the native code as
// the type it expects (a wrong type would crash the old architecture on Android). Values that clearly mean
// something are converted the way the iOS bridge converted them: "1.5" -> 1.5, "true"/1 -> true, 5 -> "5".
// Anything else (a missing number or boolean, "abc", an object) cancels the call: methods without an answer drop
// it with a warning, methods with a promise reject it with code 16

function describe(value: unknown): string {
  return typeof value === 'string' ? `"${value}"` : String(value);
}

function num(value: number): number {
  const input: unknown = value;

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

function bool(value: boolean): boolean {
  const input: unknown = value;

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
function str(value: String | string): string {
  const input: unknown = value;

  if (input === null || input === undefined || typeof input === 'string') {
    return input as string;
  }

  if (typeof input === 'number' || typeof input === 'boolean' || input instanceof String) {
    return String(input);
  }

  throw new Error(`Expected a string, got ${describe(input)}`);
}

function numbers(values: number[]): number[] {
  if (!Array.isArray(values)) {
    throw new Error(`Expected an array of numbers, got ${describe(values)}`);
  }

  return values.map(num);
}

function strings(values: string[]): string[] {
  if (!Array.isArray(values)) {
    throw new Error(`Expected an array of strings, got ${describe(values)}`);
  }

  return values.map((value) => {
    if (value === null || value === undefined) {
      throw new Error(`Expected a string, got ${describe(value)}`);
    }

    return str(value);
  });
}

function barkoderError(code: string | undefined, message: string | undefined): Barkoder.BarkoderError {
  return new Barkoder.BarkoderError(JSON.stringify({ code, message }));
}

// The error a promise rejects with: a Barkoder.BarkoderError (an Error with code and message) on both platforms.
// On iOS it also keeps what the iOS bridge put on its errors before (domain, userInfo, nativeStackIOS, stack)
function toBarkoderError(error: any): Barkoder.BarkoderError {
  if (error instanceof Barkoder.BarkoderError) {
    return error;
  }

  const barkoderErr: any = barkoderError(error?.code, error?.message);

  if (Platform.OS === 'ios' && error !== null && typeof error === 'object') {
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
export class BarkoderView extends React.Component<BarkoderReactNativeProps> {
  private _myRef = React.createRef<any>();
  private _barkoder = new Barkoder(this._myRef);

  private _onBarkoderConfigCreated = () => {
    this.props.onBarkoderViewCreated(this._barkoder);
  };

  private _onBarkoderResult = (event: { nativeEvent: { data: string } }) => {
    this._barkoder._emitResultFromNative(event.nativeEvent.data);
  };

  private _onCloseButtonTapped = () => {
    this._barkoder._emitCloseFromNative();
  };

  private _onScanLayoutStateChanged = (event: { nativeEvent: { data: string } }) => {
    this._barkoder._emitScanLayoutStateFromNative(event.nativeEvent.data);
  };

  // Kept so subclasses that call super.componentWillUnmount() keep working
  componentWillUnmount(): void {}

  render(): React.ReactElement {
    // Fail early with a clear message when the native package isn't linked, as before
    if (NativeBarkoder == null) {
      throw new Error(LINKING_ERROR);
    }

    return (
      <BarkoderReactNativeView
        ref={this._myRef}
        licenseKey={this.props.licenseKey}
        // The New Architecture on iOS gets "" for a missing licenseKey; this tells it the key wasn't given
        hasLicenseKey={this.props.licenseKey != null}
        style={this.props.style}
        onBarkoderConfigCreated={this._onBarkoderConfigCreated}
        onBarkoderResult={this._onBarkoderResult}
        onCloseButtonTapped={this._onCloseButtonTapped}
        onScanLayoutStateChanged={this._onScanLayoutStateChanged}
      />
    );
  }
}

interface ResultCallback { (result: Barkoder.BarkoderResult): void }

export class Barkoder {
  private _barkoderViewRef: React.RefObject<any>;
  private _resultCallback: ResultCallback | undefined | null;

  private _closeCallback?: () => void;

  private _scanLayoutStateCallback?: (state: Barkoder.BarkoderScanLayoutState) => void;

  constructor(barkoderViewRef: React.RefObject<any>) {
    this._barkoderViewRef = barkoderViewRef;
  }

  // The native module behind every method (a TurboModule in the New Architecture)
  private _native(): NativeBarkoderSpec {
    if (NativeBarkoder == null) {
      throw new Error(LINKING_ERROR);
    }

    return NativeBarkoder;
  }

  /** @deprecated Not used any more (results and answers arrive by themselves); kept so existing code still compiles */
  onDataReturned(_event: any) {}

  // Native tag of the BarkoderView the methods act on (none before it mounts or after it unmounts)
  private _findViewTag(): number | null {
    return findNodeHandle(this._barkoderViewRef.current);
  }

  // Calls a native method that answers with a promise. Without a mounted view it fails with
  // "BarkoderView is destroyed." (code 1); a call that can't run fails with code 16; native errors arrive as
  // Barkoder.BarkoderError
  private _call<T>(nativeCall: (viewTag: number) => Promise<T>): Promise<T> {
    const viewTag = this._findViewTag();

    if (viewTag == null) {
      return Promise.reject(barkoderError('1', 'BarkoderView is destroyed.'));
    }

    let promise: Promise<T>;
    try {
      promise = nativeCall(viewTag);
    } catch (error: any) {
      return Promise.reject(barkoderError(CALL_FAILED_CODE, `Barkoder call failed. ${error?.message ?? error}`));
    }

    return promise.catch((error: any) => {
      throw toBarkoderError(error);
    });
  }

  // Calls a native method without an answer. Does nothing when the view isn't mounted; a call that can't run is
  // dropped with a warning instead of crashing the app, as before
  private _run(nativeCall: (viewTag: number) => void) {
    const viewTag = this._findViewTag();

    if (viewTag == null) {
      return;
    }

    try {
      nativeCall(viewTag);
    } catch (error: any) {
      console.warn(`barkoder-react-native: Barkoder call failed. ${error?.message ?? error}`);
    }
  }

  _emitResultFromNative = (data: string) => {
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
  onCloseButtonTapped(callback: () => void) {
    this._closeCallback = callback;
  }

  _emitCloseFromNative = () => {
    this._closeCallback?.();
  };

  /**
   * Registers a callback for the state of the scan layout Reset / Accept buttons (scan layouts in AR mode).
   * It's called whenever the buttons' state changes or a field is confirmed, also when the buttons are hidden
   * and with auto accept. Set the buttons up with configureScanLayoutButtons.
   *
   * @param callback - Function that receives the Barkoder.BarkoderScanLayoutState.
   */
  onScanLayoutStateChanged(callback: (state: Barkoder.BarkoderScanLayoutState) => void) {
    this._scanLayoutStateCallback = callback;
  }

  _emitScanLayoutStateFromNative = (data: string) => {
    this._scanLayoutStateCallback?.(new Barkoder.BarkoderScanLayoutState(JSON.parse(data)));
  };

  /**
   * Retrieves the maximum available zoom factor for the device's camera.
   * @returns A promise that resolves with the maximum zoom factor.
   */
  getMaxZoomFactor(): Promise<number> {
    return this._call((viewTag) => this._native().getMaxZoomFactor(viewTag));
  }

  /**
   * Retrieves the current zoom factor for the device's camera.
   * @returns A promise that resolves with the current zoom factor.
   */
    getCurrentZoomFactor(): Promise<number> {
      return this._call((viewTag) => this._native().getCurrentZoomFactor(viewTag));
    }

  /**
   * Sets the zoom factor for the device's camera, adjusting the level of zoom during barcode scanning.
   * @param zoomFactor - The zoom factor to set.
   */
  setZoomFactor(zoomFactor: number) {
    this._run((viewTag) => this._native().setZoomFactor(viewTag, num(zoomFactor)));
  }

  /**
  * Checks whether the device has a built-in flash (torch) that can be used for illumination during barcode scanning.
  * @returns A promise that resolves with a boolean indicating whether flash is available.
  */
  isFlashAvailable(): Promise<boolean> {
    return this._call((viewTag) => this._native().isFlashAvailable(viewTag));
  }

  /**
   * Enables or disables the device's flash (torch) for illumination during barcode scanning.
   * @param enabled - A boolean indicating whether flash should be enabled.
   */
  setFlashEnabled(enabled: boolean) {
    this._run((viewTag) => this._native().setFlashEnabled(viewTag, bool(enabled)));
  }

  /**
   * Starts the camera for barcode scanning.
   */
  startCamera() {
    this._run((viewTag) => this._native().startCamera(viewTag));
  }

  /**
   * Halts the barcode scanning process, stopping the camera from capturing and processing barcode information.
   */
  stopScanning() {
    this._resultCallback = null;

    this._run((viewTag) => this._native().stopScanning(viewTag));
  }

  /**
   * Initiates the barcode scanning process, allowing the application to detect and decode barcodes from the device's camera feed.
   * @param resultsCallback - The callback function to handle barcode scanning events.
   */
  startScanning(resultsCallback: ResultCallback) {
    // Results arrive through the view's onBarkoderResult event
    this._resultCallback = resultsCallback;

    this._run((viewTag) => this._native().startScanning(viewTag));
  }

  /**
   * Temporarily suspends the barcode scanning process, pausing the camera feed without completely stopping the scanning session.
   */
  pauseScanning() {
    this._resultCallback = null;

    this._run((viewTag) => this._native().pauseScanning(viewTag));
  }

  /**
   * Freezes the current AR scanning session by capturing a still image from the camera feed.
   * Use only when AR mode is enabled to temporarily freeze the view while keeping overlays visible.
   */
    freezeScanning() {
      this._run((viewTag) => this._native().freezeScanning(viewTag));
    }
  
  /**
    * Unfreezes the AR scanning session by removing the still image and reactivating the camera and overlays.
    * Use only when AR mode is enabled to restore the live AR view and continue scanning.
   */
    unfreezeScanning() {
      this._run((viewTag) => this._native().unfreezeScanning(viewTag));
    }

  /**
    * Captures the latest camera frame
   */
    captureImage() {
      this._run((viewTag) => this._native().captureImage(viewTag));
    }

  /**
 * Scan barcodes from base64 string image
 * @param base64 - image string.
 * @param resultsCallback - The callback function to handle barcode scanning events.
 */
  scanImage(base64: String, resultsCallback: ResultCallback) {
    // Each image scan answers through its own promise, so it never takes over the result callback of a camera
    // scan started with startScanning. An image that can't be scanned calls no callback, as before
    this._call((viewTag) => this._native().scanImage(viewTag, str(base64))).then(
      (payload) => {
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
      },
      () => {}
    );
  }

  /**
   * Retrieves the resolution for barcode scanning.
   * @returns A promise that resolves with the Barkoder resolution.
   */
  getBarkoderResolution(): Promise<Barkoder.BarkoderResolution> {
    return this._call((viewTag) => this._native().getBarkoderResolution(viewTag));
  }

  /**
   * Sets the resolution for barcode scanning.
   */
  setBarkoderResolution(barkoderResolution: Barkoder.BarkoderResolution) {
    this._run((viewTag) => this._native().setBarkoderResolution(viewTag, num(barkoderResolution)));
  }

  /**
   * Sets the style of the visual marker drawn at the center of the Region of Interest (ROI).
   * @param roiCenterMark - The ROI center mark style to set.
   */
  setRoiCenterMark(roiCenterMark: Barkoder.BarkoderRoiCenterMark) {
    this._run((viewTag) => this._native().setRoiCenterMark(viewTag, num(roiCenterMark)));
  }

  /**
   * Retrieves the style of the visual marker drawn at the center of the Region of Interest (ROI).
   * @returns A promise that resolves with the ROI center mark style.
   */
  getRoiCenterMark(): Promise<Barkoder.BarkoderRoiCenterMark> {
    return this._call((viewTag) => this._native().getRoiCenterMark(viewTag));
  }

  /**
   * Sets the decoding speed for barcode scanning.
   */
  setDecodingSpeed(decodingSpeed: Barkoder.DecodingSpeed) {
    this._run((viewTag) => this._native().setDecodingSpeed(viewTag, num(decodingSpeed)));
  }

  /**
   * Sets the formatting type for barcode scanning.
   */
  setFormattingType(formatting: Barkoder.FormattingType) {
    this._run((viewTag) => this._native().setFormattingType(viewTag, num(formatting)));
  }

  /**
   * Sets the encoding character set for barcode scanning.
   * @param encodingCharacterSet - The encoding character set to be set.
   */
  setEncodingCharacterSet(encodingCharacterSet: String) {
    this._run((viewTag) => this._native().setEncodingCharacterSet(viewTag, str(encodingCharacterSet)));
  }

  /**
   * Defines the string match filter applied to decoded results.
   * Results expose their match status through `isMatched`.
   * @param matchFilter - The match filter string to set.
   */
  setMatchFilter(matchFilter: string) {
    this._run((viewTag) => this._native().setMatchFilter(viewTag, str(matchFilter)));
  }

  /**
   * Controls whether only results matching `matchFilter` are returned.
   * If `false`, all decoded results are returned, including unmatched results.
   * This option only applies when a match filter is active.
   * @param enabled - A boolean indicating whether to return only matched results.
   */
  setReturnOnlyMatchedResults(enabled: boolean) {
    this._run((viewTag) => this._native().setReturnOnlyMatchedResults(viewTag, bool(enabled)));
  }

  /**
   * Retrieves the hexadecimal color code representing the line color used to indicate the location of detected barcodes.
   * @returns A promise that resolves with the location line color in hexadecimal format.
   */
  getLocationLineColorHex(): Promise<string> {
    return this._call((viewTag) => this._native().getLocationLineColorHex(viewTag));
  }

  /**
   * Sets the color of the lines used to indicate the location of detected barcodes on the camera feed.
   * @param hexColor - The hexadecimal color value to set.
   * @returns A promise that resolves with a boolean indicating whether the color was successfully set.
   */
  setLocationLineColor(hexColor: String): Promise<boolean> {
    return this._call((viewTag) => this._native().setLocationLineColor(viewTag, str(hexColor)));
  }

  /**
   * Retrieves the current width setting for the lines indicating the location of detected barcodes on the camera feed.
   * @returns A promise that resolves with the location line width.
   */
  getLocationLineWidth(): Promise<number> {
    return this._call((viewTag) => this._native().getLocationLineWidth(viewTag));
  }

  /**
   * Sets the width of the lines indicating the location of detected barcodes on the camera feed.
   * @param lineWidth - The width of the location line to set.
   */
  setLocationLineWidth(lineWidth: number) {
    this._run((viewTag) => this._native().setLocationLineWidth(viewTag, num(lineWidth)));
  }

  /**
   * Retrieves the hexadecimal color code representing the line color of the Region of Interest (ROI) on the camera preview.
   * @returns A promise that resolves with the ROI line color in hexadecimal format.
   */
  getRoiLineColorHex(): Promise<string> {
    return this._call((viewTag) => this._native().getRoiLineColorHex(viewTag));
  }

  /**
   * Sets the color of the lines outlining the Region of Interest (ROI) for barcode scanning on the camera feed.
   * @param hexColor - The hexadecimal representation of the color.
   * @returns A promise that resolves with a boolean indicating whether the color was successfully set.
   */
  setRoiLineColor(hexColor: String): Promise<boolean> {
    return this._call((viewTag) => this._native().setRoiLineColor(viewTag, str(hexColor)));
  }

  /**
   * Retrieves the current width setting for the lines outlining the Region of Interest (ROI) on the camera preview.
   * @returns A promise that resolves with the ROI line width.
   */
  getRoiLineWidth(): Promise<number> {
    return this._call((viewTag) => this._native().getRoiLineWidth(viewTag));
  }

  /**
   * Sets the width of the lines outlining the Region of Interest (ROI) for barcode scanning on the camera feed.
   * @param lineWidth - The width of the ROI line to set.
   */
  setRoiLineWidth(lineWidth: number) {
    this._run((viewTag) => this._native().setRoiLineWidth(viewTag, num(lineWidth)));
  }

  /**
   * Retrieves the hexadecimal color code representing the background color of the overlay within the Region of Interest (ROI) on the camera preview.
   * @returns A promise that resolves with the ROI overlay background color in hexadecimal format.
   */
  getRoiOverlayBackgroundColorHex(): Promise<string> {
    return this._call((viewTag) => this._native().getRoiOverlayBackgroundColorHex(viewTag));
  }

  /**
   * Sets the background color of the overlay within the Region of Interest (ROI) for barcode scanning on the camera feed.
   * @param hexColor - The hexadecimal color value to set for the ROI overlay background.
   * @returns A promise that resolves with a boolean indicating whether the color was successfully set.
   */
  setRoiOverlayBackgroundColor(hexColor: String): Promise<boolean> {
    return this._call((viewTag) => this._native().setRoiOverlayBackgroundColor(viewTag, str(hexColor)));
  }

  /**
   * Checks if the session is closed on result enabled.
   * @returns A promise that resolves with a boolean indicating whether close session on result is enabled.
   */
  isCloseSessionOnResultEnabled(): Promise<boolean> {
    return this._call((viewTag) => this._native().isCloseSessionOnResultEnabled(viewTag));
  }

  /**
   * Enables or disables the automatic closing of the scanning session upon detecting a barcode result.
   * @param enabled - A boolean indicating whether to enable close session on result.
   */
  setCloseSessionOnResultEnabled(enabled: boolean) {
    this._run((viewTag) => this._native().setCloseSessionOnResultEnabled(viewTag, bool(enabled)));
  }

  /**
   * Checks if image result is enabled.
   * @returns A promise that resolves with a boolean indicating whether image result is enabled.
   */
  isImageResultEnabled(): Promise<boolean> {
    return this._call((viewTag) => this._native().isImageResultEnabled(viewTag));
  }

  /**
   * Enables or disables the capturing and processing of image data when a barcode is successfully detected.
   * @param enabled - True to enable image result display, false to disable it.
   */
  setImageResultEnabled(enabled: boolean) {
    this._run((viewTag) => this._native().setImageResultEnabled(viewTag, bool(enabled)));
  }

  /**
   * Checks if location in image result is enabled.
   * @returns A promise that resolves with a boolean indicating whether location in image result is enabled.
   */
  isLocationInImageResultEnabled(): Promise<boolean> {
    return this._call((viewTag) => this._native().isLocationInImageResultEnabled(viewTag));
  }

  /**
   * Enables or disables the inclusion of barcode location information within the image data result.
   * @param enabled - True to display the location, false to hide it.
   */
  setLocationInImageResultEnabled(enabled: boolean) {
    this._run((viewTag) => this._native().setLocationInImageResultEnabled(viewTag, bool(enabled)));
  }

  /**
   * Retrieves the region of interest (ROI).
   * @returns A promise that resolves with an array representing the region of interest (ROI).
   */
  getRegionOfInterest(): Promise<number[]> {
    return this._call((viewTag) => this._native().getRegionOfInterest(viewTag));
  }

  /**
   * Defines the Region of Interest (ROI) on the camera preview for barcode scanning, specifying an area where the application focuses on detecting barcodes.
   * @param left - The left coordinate of the ROI.
   * @param top - The top coordinate of the ROI.
   * @param width - The width of the ROI.
   * @param height - The height of the ROI.
   * @returns A promise that resolves with a boolean indicating whether the ROI was successfully set.
   */
  setRegionOfInterest(
    left: number,
    top: number,
    width: number,
    height: number
  ): Promise<boolean> {
    return this._call((viewTag) => this._native().setRegionOfInterest(viewTag, num(left), num(top), num(width), num(height)));
  }

  /**
   * Retrieves the threads limit.
   * @returns {Promise<number>} A promise that resolves with the threads limit.
   */
  getThreadsLimit(): Promise<number> {
    return this._call((viewTag) => this._native().getThreadsLimit(viewTag));
  }

  /**
   * Sets the threads limit.
   * @param threadsLimit - The limit for the number of threads to set.
   * @returns {Promise<boolean>} A promise that resolves with a boolean indicating whether the threads limit was successfully set.
   */
  setThreadsLimit(threadsLimit: number): Promise<boolean> {
    return this._call((viewTag) => this._native().setThreadsLimit(viewTag, num(threadsLimit)));
  }

  /**
   * Checks if location in preview is enabled.
   * @returns {Promise<boolean>} A promise that resolves with a boolean indicating whether location in preview is enabled.
   */
  isLocationInPreviewEnabled(): Promise<boolean> {
    return this._call((viewTag) => this._native().isLocationInPreviewEnabled(viewTag));
  }

  /**
   * Enables or disables the display of barcode location information on the camera preview.
   * @param enabled - True to display the location, false to hide it.
   */
  setLocationInPreviewEnabled(enabled: boolean) {
    this._run((viewTag) => this._native().setLocationInPreviewEnabled(viewTag, bool(enabled)));
  }

  /**
   * Retrieves whether the front camera preview is horizontally mirrored.
   * @returns {Promise<boolean>} A promise that resolves with a boolean indicating whether the preview is mirrored.
   */
  isPreviewMirrored(): Promise<boolean> {
    return this._call((viewTag) => this._native().isPreviewMirrored(viewTag));
  }

  /**
   * Controls whether the front camera preview is horizontally mirrored.
   * @param enabled - True to mirror the preview, false to disable mirroring.
   */
  setPreviewMirrored(enabled: boolean) {
    this._run((viewTag) => this._native().setPreviewMirrored(viewTag, bool(enabled)));
  }

  /**
   * Checks if pinch to zoom is enabled.
   * @returns {Promise<boolean>} A promise that resolves with a boolean indicating whether pinch to zoom is enabled.
   */
  isPinchToZoomEnabled(): Promise<boolean> {
    return this._call((viewTag) => this._native().isPinchToZoomEnabled(viewTag));
  }

  /**
   * Enables or disables the pinch-to-zoom feature for adjusting the zoom level during barcode scanning.
   * @param enabled - True to enable pinch-to-zoom, false to disable it.
   */
  setPinchToZoomEnabled(enabled: boolean) {
    this._run((viewTag) => this._native().setPinchToZoomEnabled(viewTag, bool(enabled)));
  }

  /**
   * Checks if the region of interest (ROI) is visible.
   * @returns {Promise<boolean>} A promise that resolves with a boolean indicating whether the ROI is visible.
   */
  isRegionOfInterestVisible(): Promise<boolean> {
    return this._call((viewTag) => this._native().isRegionOfInterestVisible(viewTag));
  }

  /**
   * Sets the visibility of the Region of Interest (ROI) on the camera preview.
   * @param visible - True to make the ROI visible, false to hide it.
   */
  setRegionOfInterestVisible(visible: boolean) {
    this._run((viewTag) => this._native().setRegionOfInterestVisible(viewTag, bool(visible)));
  }

  /**
   * Retrieves the value indicating whether a beep sound is played on successful barcode scanning.
   * @returns {Promise<boolean>} A promise that resolves with a boolean indicating whether the beep on success is enabled.
   */
  isBeepOnSuccessEnabled(): Promise<boolean> {
    return this._call((viewTag) => this._native().isBeepOnSuccessEnabled(viewTag));
  }

  /**
   * Enables or disables the audible beep sound upon successfully decoding a barcode.
   * @param enabled - True to enable beep sound, false to disable it.
   */
  setBeepOnSuccessEnabled(enabled: boolean) {
    this._run((viewTag) => this._native().setBeepOnSuccessEnabled(viewTag, bool(enabled)));
  }

  /**
   * Retrieves the value indicating whether vibration is enabled on successful barcode scanning.
   * @returns {Promise<boolean>} A promise that resolves with a boolean indicating whether vibrate on success is enabled.
   */
  isVibrateOnSuccessEnabled(): Promise<boolean> {
    return this._call((viewTag) => this._native().isVibrateOnSuccessEnabled(viewTag));
  }

  /**
   * Enables or disables the vibration on successful barcode scanning.
   * @param enabled - True to enable vibration, false to disable it.
   */
  setVibrateOnSuccessEnabled(enabled: boolean) {
    this._run((viewTag) => this._native().setVibrateOnSuccessEnabled(viewTag, bool(enabled)));
  }

  /**
   * Retrieves the character set used for encoding barcode data.
   * @returns {Promise<string>} A promise that resolves with the encoding character set.
   */
  getEncodingCharacterSet(): Promise<string> {
    return this._call((viewTag) => this._native().getEncodingCharacterSet(viewTag));
  }

  /**
   * Retrieves the string match filter applied to decoded results.
   * @returns {Promise<string>} A promise that resolves with the match filter string.
   */
  getMatchFilter(): Promise<string> {
    return this._call((viewTag) => this._native().getMatchFilter(viewTag));
  }

  /**
   * Retrieves whether only results matching `matchFilter` are returned.
   * @returns {Promise<boolean>} A promise that resolves with a boolean indicating if only matched results are returned.
   */
  getReturnOnlyMatchedResults(): Promise<boolean> {
    return this._call((viewTag) => this._native().getReturnOnlyMatchedResults(viewTag));
  }

  /**
   * Retrieves the version of the Barkoder SDK.
   * @returns {Promise<string>} A promise that resolves with the version of the Barkoder SDK.
   */
  getVersion(): Promise<string> {
    return this._call((viewTag) => this._native().getVersion(viewTag));
  }

  /**
   * Retrieves the version of the Barkoder library.
   * @returns {Promise<string>} A promise that resolves with the version of the Barkoder library.
   */
    getLibVersion(): Promise<string> {
      return this._call((viewTag) => this._native().getLibVersion(viewTag));
    }

  /**
   * Retrieves the current decoding speed setting for barcode scanning.
   * @returns {Promise<Barkoder.DecodingSpeed>} A promise that resolves with the decoding speed configuration.
   */
  getDecodingSpeed(): Promise<Barkoder.DecodingSpeed> {
    return this._call((viewTag) => this._native().getDecodingSpeed(viewTag));
  }

  /**
   * Retrieves the formatting type used for presenting decoded barcode data..
   * @returns {Promise<Barkoder.FormattingType>} A promise that resolves with the formatting type configuration.
   */
  getFormattingType(): Promise<Barkoder.FormattingType> {
    return this._call((viewTag) => this._native().getFormattingType(viewTag));
  }

  /**
   * Checks if a specific barcode type is enabled.
   * @param barcodeType - The barcode type to check.
   * @returns {Promise<boolean>} A promise that resolves with a boolean indicating whether the barcode type is enabled.
   */
  isBarcodeTypeEnabled(barcodeType: Barkoder.BarcodeType): Promise<boolean> {
    return this._call((viewTag) => this._native().isBarcodeTypeEnabled(viewTag, num(barcodeType)));
  }

  /**
   * Retrieves the length range of the specified barcode type.
   * @param barcodeType - The barcode type to get the length range for.
   * @returns {Promise<number[]>} A promise that resolves with an array representing the length range of the barcode type.
   */
  getBarcodeTypeLengthRange(barcodeType: Barkoder.BarcodeType): Promise<number[]> {
    return this._call((viewTag) => this._native().getBarcodeTypeLengthRange(viewTag, num(barcodeType)));
  }

  /**
   * Sets the length range for the specified barcode type.
   * @param barcodeType - The barcode type to set the length range for.
   * @param min - The minimum length of the barcode type.
   * @param max - The maximum length of the barcode type.
   * @returns {Promise<boolean>} A promise that resolves with a boolean indicating whether the length range was successfully set.
   */
  setBarcodeTypeLengthRange(barcodeType: Barkoder.BarcodeType, min: number, max: number): Promise<boolean> {
    return this._call((viewTag) => this._native().setBarcodeTypeLengthRange(viewTag, num(barcodeType), num(min), num(max)));
  }

  /**
   * Configures the Barkoder functionality based on the provided configuration.
   * @param barkoderConfig - The configuration parameters for the Barkoder.
   * @returns {Promise<boolean>} A promise that resolves with a boolean indicating whether the configuration was successful.
   */
  configureBarkoder(barkoderConfig: Barkoder.BarkoderConfig): Promise<boolean> {
    const jsonString = barkoderConfig.toJsonString();

    return this._call((viewTag) => this._native().configureBarkoder(viewTag, str(jsonString)));
  }

  /**
   * Enables or disables the specified barcode type for scanning.
   * @param barcodeType - The barcode type to enable or disable.
   * @param enabled - True to enable the barcode type, false to disable it.
   */
  setBarcodeTypeEnabled(barcodeType: Barkoder.BarcodeType, enabled: boolean) {
    this._run((viewTag) => this._native().setBarcodeTypeEnabled(viewTag, num(barcodeType), bool(enabled)));
  }

  /**
   * Retrieves the MSI checksum type.
   * @returns {Promise<Barkoder.MsiChecksumType>} A promise that resolves with the checksum type for MSI barcodes.
   */
  getMsiChecksumType(): Promise<Barkoder.MsiChecksumType> {
    return this._call((viewTag) => this._native().getMsiChecksumType(viewTag));
  }

  /**
  * Set the MSI checksum type.
  * @param msiChecksumType - The MSI checksum type to set.
  */
  setMsiChecksumType(msiChecksumType: Barkoder.MsiChecksumType) {
    this._run((viewTag) => this._native().setMsiChecksumType(viewTag, num(msiChecksumType)));
  }

  /**
   * Retrieves the checksum type for Code 39 barcodes.
   * @returns {Promise<Barkoder.Code39ChecksumType>} A promise that resolves with the checksum type for Code 39 barcodes.
   */
  getCode39ChecksumType(): Promise<Barkoder.Code39ChecksumType> {
    return this._call((viewTag) => this._native().getCode39ChecksumType(viewTag));
  }

  /**
   * Sets the checksum type for Code 39 barcodes.
   * @param code39ChecksumType - The checksum type to set for Code 39 barcodes.
   */
  setCode39ChecksumType(code39ChecksumType: Barkoder.Code39ChecksumType) {
    this._run((viewTag) => this._native().setCode39ChecksumType(viewTag, num(code39ChecksumType)));
  }

  /**
   * Retrieves the Code11 checksum type.
   * @returns {Promise<Barkoder.Code11ChecksumType>} A promise that resolves with the checksum type for Code 11 barcodes.
   */
  getCode11ChecksumType(): Promise<Barkoder.Code11ChecksumType> {
    return this._call((viewTag) => this._native().getCode11ChecksumType(viewTag));
  }

  /**
   * Sets the checksum type for Code 11 barcodes.
   * @param code11ChecksumType - The checksum type to set for Code 11 barcodes.
   */
  setCode11ChecksumType(code11ChecksumType: Barkoder.Code11ChecksumType) {
    this._run((viewTag) => this._native().setCode11ChecksumType(viewTag, num(code11ChecksumType)));
  }

  /**
   * Sets the maximum number of results to be returned from barcode scanning.
   * @param maximumResultsCount - The maximum number of results to return.
   */
  setMaximumResultsCount(maximumResultsCount: number) {
    this._run((viewTag) => this._native().setMaximumResultsCount(viewTag, num(maximumResultsCount)));
  }

  /**
   * Sets the caching duration (in milliseconds) for multi-code results.
   * @param multicodeCachingDuration - The caching duration (in milliseconds) for multi-code results.
   */
  // Typed as before (any), so existing code still compiles. The promise resolves with true
  setMulticodeCachingDuration(multicodeCachingDuration: number): any {
    const promise = this._call((viewTag) => this._native().setMulticodeCachingDuration(viewTag, num(multicodeCachingDuration)));
    // Callers that ignore the answer get no unhandled-rejection warning (these returned nothing on iOS before)
    promise.catch(() => {});
    return promise;
  }

  /**
   * Sets whether multi-code caching is enabled.
   * @param multicodeCachingEnabled - A boolean indicating whether to enable multi-code caching.
   */
  // Typed as before (any), so existing code still compiles. The promise resolves with true
  setMulticodeCachingEnabled(multicodeCachingEnabled: boolean): any {
    const promise = this._call((viewTag) => this._native().setMulticodeCachingEnabled(viewTag, bool(multicodeCachingEnabled)));
    // Callers that ignore the answer get no unhandled-rejection warning (these returned nothing on iOS before)
    promise.catch(() => {});
    return promise;
  }

  /**
   * Gets the maximum number of results to be returned from barcode scanning.
   * @returns {Promise<number>} A promise that resolves with the maximum number of results to return.
   */
  getMaximumResultsCount(): Promise<number> {
    return this._call((viewTag) => this._native().getMaximumResultsCount(viewTag));
  }

  /**
* Retrieves whether Direct Part Marking (DPM) mode for Datamatrix barcodes is enabled
* @returns {Promise<boolean>} A promise that resolves with a boolean indicating whether DPM mode for Datamatrix barcodes is enabled.
*/
  isDatamatrixDpmModeEnabled(): Promise<boolean> {
    return this._call((viewTag) => this._native().isDatamatrixDpmModeEnabled(viewTag));
  }

  /**
   * Sets whether the Direct Part Marking (DPM) mode for Datamatrix barcodes is enabled.
   * @param enabled - True to enable DPM mode, false to disable it.
   */
  setDatamatrixDpmModeEnabled(enabled: boolean) {
    this._run((viewTag) => this._native().setDatamatrixDpmModeEnabled(viewTag, bool(enabled)));
  }

  /**
* Retrieves whether Direct Part Marking (DPM) mode for QR barcodes is enabled
* @returns {Promise<boolean>} A promise that resolves with a boolean indicating whether DPM mode for QR barcodes is enabled.
*/
  isQrDpmModeEnabled(): Promise<boolean> {
    return this._call((viewTag) => this._native().isQrDpmModeEnabled(viewTag));
  }

  /**
 * Sets whether the QR multi-part merge mode is enabled.
 * @param enabled - True to enable multi-part merge mode, false to disable it.
 */
  setQrMultiPartMergeEnabled(enabled: boolean) {
    this._run((viewTag) => this._native().setQrMultiPartMergeEnabled(viewTag, bool(enabled)));
  }

    /**
* Retrieves whether the QR multi-part merge mode is enabled
* @returns {Promise<boolean>} A promise that resolves with a boolean indicating whether the QR multi-part merge mode is enabled.
*/
  isQrMultiPartMergeEnabled(): Promise<boolean> {
    return this._call((viewTag) => this._native().isQrMultiPartMergeEnabled(viewTag));
  }

  /**
 * Sets whether the Direct Part Marking (DPM) mode for QR barcodes is enabled.
 * @param enabled - True to enable DPM mode, false to disable it.
 */
  setQrDpmModeEnabled(enabled: boolean) {
    this._run((viewTag) => this._native().setQrDpmModeEnabled(viewTag, bool(enabled)));
  }

  /**
* Retrieves whether Direct Part Marking (DPM) mode for QR Micro barcodes is enabled
* @returns {Promise<boolean>} A promise that resolves with a boolean indicating whether DPM mode for QR Micro barcodes is enabled.
*/
  isQrMicroDpmModeEnabled(): Promise<boolean> {
    return this._call((viewTag) => this._native().isQrMicroDpmModeEnabled(viewTag));
  }

  /**
* Sets whether the Direct Part Marking (DPM) mode for QR Micro barcodes is enabled.
* @param enabled - True to enable DPM mode, false to disable it.
*/
  setQrMicroDpmModeEnabled(enabled: boolean) {
    this._run((viewTag) => this._native().setQrMicroDpmModeEnabled(viewTag, bool(enabled)));
  }

  /**
* Retrieves whether Master checksum is enabled when scanning ID Documents 
* @returns {Promise<boolean>} A promise that resolves with a boolean indicating whether Master checksum is enabled when scanning ID Documents 
*/
  isIdDocumentMasterChecksumEnabled(): Promise<boolean> {
    return this._call((viewTag) => this._native().isIdDocumentMasterChecksumEnabled(viewTag));
  }

  /**
* Sets whether Master checksum should be requiered when scanning ID Documents
* @param enabled - True to enable Master checksum, false to disable it.
*/
  setIdDocumentMasterChecksumEnabled(enabled: boolean) {
    this._run((viewTag) => this._native().setIdDocumentMasterChecksumEnabled(viewTag, bool(enabled)));
  }

  /**
   * Gets the value indicating whether deblurring is enabled for UPC/EAN barcodes.
   * @returns {Promise<boolean>} A promise that resolves with a boolean indicating whether the deblurring feature for UPC/EAN barcodes is enabled.
   */
  isUpcEanDeblurEnabled(): Promise<boolean> {
    return this._call((viewTag) => this._native().isUpcEanDeblurEnabled(viewTag));
  }

  /**
   * Sets whether the deblurring feature for UPC/EAN barcodes is enabled.
   * @param enabled - A boolean indicating whether to enable the deblurring feature for UPC/EAN barcodes.
   */
  setUpcEanDeblurEnabled(enabled: boolean) {
    this._run((viewTag) => this._native().setUpcEanDeblurEnabled(viewTag, bool(enabled)));
  }

  /**
   * Checks if the detection of misshaped 1D barcodes is enabled.
   * @returns {Promise<boolean>} A promise that resolves with a boolean indicating whether the detection of misshaped 1D barcodes is enabled.
   */
  isMisshaped1DEnabled(): Promise<boolean> {
    return this._call((viewTag) => this._native().isMisshaped1DEnabled(viewTag));
  }

  /**
   * Sets whether the detection of misshaped 1D barcodes is enabled.
   * @param enabled - A boolean indicating whether to enable the detection of misshaped 1D barcodes.
   */
  setEnableMisshaped1DEnabled(enabled: boolean) {
    this._run((viewTag) => this._native().setEnableMisshaped1DEnabled(viewTag, bool(enabled)));
  }

  /**
   * Sets whether the barcode thumbnail on result is enabled.
   * @param enabled - A boolean indicating whether to enable the barcode thumbnail on result.
   */
  setBarcodeThumbnailOnResultEnabled(enabled: boolean) {
    this._run((viewTag) => this._native().setBarcodeThumbnailOnResultEnabled(viewTag, bool(enabled)));
  }

  /**
   * Sets the threshold between duplicate scans.
   * @param thresholdBetweenDuplicatesScans - The threshold between duplicate scans.
   */
  setThresholdBetweenDuplicatesScans(thresholdBetweenDuplicatesScans: number) {
    this._run((viewTag) => this._native().setThresholdBetweenDuplicatesScans(viewTag, num(thresholdBetweenDuplicatesScans)));
  }

  /**
   * Retrieves the threshold between duplicate scans.
   * @returns {Promise<number>} A promise that resolves with the threshold between duplicate scans.
   */
  getThresholdBetweenDuplicatesScans(): Promise<number> {
    return this._call((viewTag) => this._native().getThresholdBetweenDuplicatesScans(viewTag));
  }

  /**
   * Sets how many times the same barcode must be detected before it is returned. Default value is 1.
   * @param resultConfirmationCount - The number of detections required before a barcode is returned.
   */
  setResultConfirmationCount(resultConfirmationCount: number) {
    this._run((viewTag) => this._native().setResultConfirmationCount(viewTag, num(resultConfirmationCount)));
  }

  /**
   * Retrieves how many times the same barcode must be detected before it is returned.
   * @returns {Promise<number>} A promise that resolves with the number of detections required before a barcode is returned.
   */
  getResultConfirmationCount(): Promise<number> {
    return this._call((viewTag) => this._native().getResultConfirmationCount(viewTag));
  }

  /**
   * Sets the time window (in milliseconds) in which the confirmation detections must occur. Default value is 3000.
   * @param resultConfirmationTimeoutMs - The confirmation time window in milliseconds.
   */
  setResultConfirmationTimeoutMs(resultConfirmationTimeoutMs: number) {
    this._run((viewTag) => this._native().setResultConfirmationTimeoutMs(viewTag, num(resultConfirmationTimeoutMs)));
  }

  /**
   * Retrieves the time window (in milliseconds) in which the confirmation detections must occur.
   * @returns {Promise<number>} A promise that resolves with the confirmation time window in milliseconds.
   */
  getResultConfirmationTimeoutMs(): Promise<number> {
    return this._call((viewTag) => this._native().getResultConfirmationTimeoutMs(viewTag));
  }

  /**
   * Sets the minimum time (in milliseconds) a barcode must stay in view before it is returned. Default value is 0.
   * @param resultConfirmationMinDurationMs - The minimum confirmation duration in milliseconds.
   */
  setResultConfirmationMinDurationMs(resultConfirmationMinDurationMs: number) {
    this._run((viewTag) => this._native().setResultConfirmationMinDurationMs(viewTag, num(resultConfirmationMinDurationMs)));
  }

  /**
   * Retrieves the minimum time (in milliseconds) a barcode must stay in view before it is returned.
   * @returns {Promise<number>} A promise that resolves with the minimum confirmation duration in milliseconds.
   */
  getResultConfirmationMinDurationMs(): Promise<number> {
    return this._call((viewTag) => this._native().getResultConfirmationMinDurationMs(viewTag));
  }

  /**
   * Checks if the barcode thumbnail on result is enabled.
   * @returns {Promise<boolean>} A promise that resolves with a boolean indicating whether the barcode thumbnail on result is enabled.
   */
  isBarcodeThumbnailOnResultEnabled(): Promise<boolean> {
    return this._call((viewTag) => this._native().isBarcodeThumbnailOnResultEnabled(viewTag));
  }

  /**
   * Retrieves the caching duration (in milliseconds) for multi-code results.
   * @returns {Promise<number>} A promise that resolves with the caching duration (in milliseconds) for multi-code results.
   */
  getMulticodeCachingDuration(): Promise<number> {
    return this._call((viewTag) => this._native().getMulticodeCachingDuration(viewTag));
  }

  /**
   * Retrieves whether multi-code caching is enabled.
   * @returns {Promise<boolean>} A promise that resolves with a boolean indicating whether multi-code caching is enabled.
   */
  getMulticodeCachingEnabled(): Promise<boolean> {
    return this._call((viewTag) => this._native().getMulticodeCachingEnabled(viewTag));
  }

  /**
   * Checks if Vehicle Identification Number (VIN) restrictions are enabled.
   * @returns {Promise<boolean>} A promise that resolves with a boolean indicating whether VIN restrictions are enabled.
   */
  isVINRestrictionsEnabled(): Promise<boolean> {
    return this._call((viewTag) => this._native().isVINRestrictionsEnabled(viewTag));
  }

  /**
   * Sets whether Vehicle Identification Number (VIN) restrictions are enabled.
   * @param enabled - A boolean indicating whether to enable VIN restrictions.
   */
  setEnableVINRestrictions(enabled: boolean) {
    this._run((viewTag) => this._native().setEnableVINRestrictions(viewTag, bool(enabled)));
  }

  /**
 * Sets whether the UPC-E barcodes should be expanded to UPC-A format.
 * @param enabled - A boolean indicating whether to enable the expansion for UPC-E barcodes.
 */
  setUPCEexpandToUPCA(enabled: boolean) {
    this._run((viewTag) => this._native().setUPCEexpandToUPCA(viewTag, bool(enabled)));
  }

  /**
 * Sets whether the UPC-E1 barcodes should be expanded to UPC-A format.
 * @param enabled - A boolean indicating whether to enable the expansion for UPC-E1 barcodes.
 */
  setUPCE1expandToUPCA(enabled: boolean) {
    this._run((viewTag) => this._native().setUPCE1expandToUPCA(viewTag, bool(enabled)));
  }

  /**
 * Retrieves the hexadecimal color code representing the line color of the scanning indicator on the camera preview.
 * @returns A promise that resolves with the scanning indicator line color in hexadecimal format.
 */
  getScanningIndicatorColorHex(): Promise<string> {
    return this._call((viewTag) => this._native().getScanningIndicatorColorHex(viewTag));
  }

  /**
   * Sets the color of the lines outlining the scanning indicator for barcode scanning on the camera feed.
   * @param hexColor - The hexadecimal representation of the color.
   * @returns A promise that resolves with a boolean indicating whether the color was successfully set.
   */
  setScanningIndicatorColor(hexColor: String): Promise<boolean> {
    return this._call((viewTag) => this._native().setScanningIndicatorColor(viewTag, str(hexColor)));
  }

  /**
 * Retrieves the current width setting for the scanning indicator on the camera preview.
 * @returns A promise that resolves with the scanning indicator width.
 */
  getScanningIndicatorWidth(): Promise<number> {
    return this._call((viewTag) => this._native().getScanningIndicatorWidth(viewTag));
  }

  /**
   * Sets the width of the scanning indicator for barcode scanning on the camera feed.
   * @param lineWidth - The width of the scanning indicator to set.
   */
  setScanningIndicatorWidth(lineWidth: number) {
    this._run((viewTag) => this._native().setScanningIndicatorWidth(viewTag, num(lineWidth)));
  }

  /**
* Retrieves the current animation setting for the scanning indicator on the camera preview.
* @returns A promise that resolves the scanning indicator animaiton.
*/
  getScanningIndicatorAnimation(): Promise<number> {
    return this._call((viewTag) => this._native().getScanningIndicatorAnimation(viewTag));
  }

  /**
   * Sets the animation of the scanning indicator for barcode scanning on the camera feed.
   * @param animation - The animation of the scanning indicator to set.
   */
  setScanningIndicatorAnimation(animation: number) {
    this._run((viewTag) => this._native().setScanningIndicatorAnimation(viewTag, num(animation)));
  }

  /**
* Retrieves if the scanning indicator is set to be always visible on the camera preview.
* @returns A promise that resolves the scanning indicator always visible state.
*/
  isScanningIndicatorAlwaysVisible(): Promise<boolean> {
    return this._call((viewTag) => this._native().isScanningIndicatorAlwaysVisible(viewTag));
  }

  /**
   * Sets the scanning indicator to be always shown on the camera feed.
   * @param value - A boolean indicating whether the scanning indicator should always remain visible.
   */
  setScanningIndicatorAlwaysVisible(value: boolean) {
    this._run((viewTag) => this._native().setScanningIndicatorAlwaysVisible(viewTag, bool(value)));
  }

  /**
 * Setting custom option.
 * @param string - string value
 * @param int - int value
 */
  setCustomOption(string: String, int: number) {
    this._run((viewTag) => this._native().setCustomOption(viewTag, str(string), num(int)));
  }

  /**
   * Sets the camera's exposure dynamically based on the provided intensity, cycling through predefined compensation values.
   * @param intensity - The integer value for the exposure intensity.
   */
  setDynamicExposure(intensity: number) {
    this._run((viewTag) => this._native().setDynamicExposure(viewTag, num(intensity)));
  }

  /**
   * Cycles through the supplied exposure compensation values.
   * @param values - Exposure compensation offsets, such as [-1, 0, 1]. An empty array stops cycling and resets compensation to zero.
   */
  setExposureCompensationSequence(values: number[]) {
    this._run((viewTag) => this._native().setExposureCompensationSequence(viewTag, numbers(values)));
  }

  /**
   * Sets the camera to use the center of the viewfinder for focus and exposure.
   * @param value - A boolean indicating whether the center of the viewfinder should be used.
   */
  setCentricFocusAndExposure(value: boolean) {
    this._run((viewTag) => this._native().setCentricFocusAndExposure(viewTag, bool(value)));
  }

  /**
   * Sets wheter Composite Mode should be enabled when scanning.
   * @param value - The integer value if composite mode should be enabled.
   */
  setEnableComposite(value: number) {
    this._run((viewTag) => this._native().setEnableComposite(viewTag, num(value)));
  }

  /**
   * Enable or disable video stabilization for smoother video capture.
   * @param value - A boolean indicating whether video stabilization should be enabled/disabled.
   */
  setVideoStabilization(value: boolean) {
      this._run((viewTag) => this._native().setVideoStabilization(viewTag, bool(value)));
  }

  /**
   * Sets the camera to be used for scanning (back/front).
   * @param value - The value which camera should be used.
   */
  setCamera(value: number): Promise<boolean> {
    return this._call((viewTag) => this._native().setCamera(viewTag, num(value)));
  }

  /**
   * Enables or disables showing duplicate barcode locations on the preview overlay.
   * @param value - `true` to show duplicates locations, `false` to hide them.
   */
  setShowDuplicatesLocations(value: boolean) {
    this._run((viewTag) => this._native().setShowDuplicatesLocations(viewTag, bool(value)));
  }

  /**
   * Sets the AR mode used for barcode scanning visualization.
   * @param value - AR mode from BarkoderARMode enum.
   */
  setARMode(value: Barkoder.BarkoderARMode) {
    this._run((viewTag) => this._native().setARMode(viewTag, num(value)));
  }

  /**
   * Sets the delay (in milliseconds) after which a detected AR result is removed.
   * @param value - Delay in milliseconds.
   */
  setARResultDisappearanceDelayMs(value: number) {
    this._run((viewTag) => this._native().setARResultDisappearanceDelayMs(viewTag, num(value)));
  }

  /**
   * Sets the speed of AR location overlay transition.
   * @param value - Numeric speed factor.
   */
  setARLocationTransitionSpeed(value: number) {
    this._run((viewTag) => this._native().setARLocationTransitionSpeed(viewTag, num(value)));
  }

  /**
   * Sets the AR overlay refresh mode.
   * @param value - Overlay refresh mode.
   */
  setAROverlayRefresh(value: Barkoder.BarkoderAROverlayRefresh) {
    this._run((viewTag) => this._native().setAROverlayRefresh(viewTag, num(value)));
  }

  /**
   * Sets the color for selected AR overlay locations.
   * @param hexColor - Color in hexadecimal format (e.g., "#FF0000").
   * @returns A promise resolving to a boolean indicating success.
   */
  setARSelectedLocationColor(hexColor: string): Promise<boolean> {
    return this._call((viewTag) => this._native().setARSelectedLocationColor(viewTag, str(hexColor)));
  }

  /**
   * Sets the color for non-selected AR overlay locations.
   * @param hexColor - Color in hexadecimal format (e.g., "#00FF00").
   * @returns A promise resolving to a boolean indicating success.
   */
  setARNonSelectedLocationColor(hexColor: string): Promise<boolean> {
    return this._call((viewTag) => this._native().setARNonSelectedLocationColor(viewTag, str(hexColor)));
  }

  /**
   * Sets line width for selected barcode overlay.
   * @param value - Line width.
   */
  setARSelectedLocationLineWidth(value: number) {
    this._run((viewTag) => this._native().setARSelectedLocationLineWidth(viewTag, num(value)));
  }

  /**
   * Sets line width for non-selected barcode overlay.
   * @param value - Line width.
   */
  setARNonSelectedLocationLineWidth(value: number) {
    this._run((viewTag) => this._native().setARNonSelectedLocationLineWidth(viewTag, num(value)));
  }

  /**
   * Sets AR location overlay type.
   * @param value - Location overlay type.
   */
  setARLocationType(value: Barkoder.BarkoderARLocationType) {
    this._run((viewTag) => this._native().setARLocationType(viewTag, num(value)));
  }

  /**
   * Enables or disables double-tap to freeze in AR mode.
   * @param enabled - `true` to enable double-tap freezing.
   */
  setARDoubleTapToFreezeEnabled(enabled: boolean) {
    this._run((viewTag) => this._native().setARDoubleTapToFreezeEnabled(viewTag, bool(enabled)));
  }

  /**
   * Enables or disables the capturing and processing of image data when a barcode is selected for AR mode.
   * @param enabled - A boolean indicating whether to enable image result.
   */
  setARImageResultEnabled(enabled: boolean) {
    this._run((viewTag) => this._native().setARImageResultEnabled(viewTag, bool(enabled)));
  }

  /**
   * Enables or disables the barcode thumbnail on result for AR mode.
   * @param enabled - A boolean indicating whether to enable barcode thumbnail on result.
   */
  setARBarcodeThumbnailOnResultEnabled(enabled: boolean) {
    this._run((viewTag) => this._native().setARBarcodeThumbnailOnResultEnabled(viewTag, bool(enabled)));
  }

  /**
   * Sets the maximum number of results allowed in a single AR scanning session.
   * @param value - Maximum number of results.
   */
  setARResultLimit(value: number) {
    this._run((viewTag) => this._native().setARResultLimit(viewTag, num(value)));
  }

  /**
   * Sets whether scanning continues when the result limit is reached (only in `.interactiveDisabled` mode).
   * @param value - Boolean indicating whether to continue scanning.
   */
  setARContinueScanningOnLimit(value: boolean) {
    this._run((viewTag) => this._native().setARContinueScanningOnLimit(viewTag, bool(value)));
  }

  /**
   * Sets whether results are emitted only at AR session end (or when the limit is reached).
   * @param value - Boolean indicating whether to emit results only at session end.
   */
  setAREmitResultsAtSessionEndOnly(value: boolean) {
    this._run((viewTag) => this._native().setAREmitResultsAtSessionEndOnly(viewTag, bool(value)));
  }

  /**
   * When AR mode is `matchFilter`, controls whether only matched results are returned.
   * If `false`, all detected results are returned, while unmatched results remain marked through `isMatched`.
   * This option only applies when `arMode == matchFilter` and a match filter is active.
   * @param value - Boolean indicating whether to return only matched results.
   */
  setARReturnOnlyMatchedResults(value: boolean) {
    this._run((viewTag) => this._native().setARReturnOnlyMatchedResults(viewTag, bool(value)));
  }

  /**
   * When AR mode is `matchFilter`, controls whether only matched results are displayed.
   * If `false`, all decoded results are displayed, including unmatched results.
   * This option only applies when `arMode == matchFilter` and a match filter is active.
   * @param value - Boolean indicating whether to display only matched results.
   */
  setARDisplayOnlyMatchedResults(value: boolean) {
    this._run((viewTag) => this._native().setARDisplayOnlyMatchedResults(viewTag, bool(value)));
  }

  /**
   * Sets height of the AR header label.
   * @param value - Header height.
   */
  setARHeaderHeight(value: number) {
    this._run((viewTag) => this._native().setARHeaderHeight(viewTag, num(value)));
  }

  /**
   * Sets AR header display mode.
   * @param value - Show mode for header (always, never, onSelected).
   */
  setARHeaderShowMode(value: Barkoder.BarkoderARHeaderShowMode) {
    this._run((viewTag) => this._native().setARHeaderShowMode(viewTag, num(value)));
  }

  /**
   * Sets max height of AR header text.
   * @param value - Maximum text height.
   */
  setARHeaderMaxTextHeight(value: number) {
    this._run((viewTag) => this._native().setARHeaderMaxTextHeight(viewTag, num(value)));
  }

  /**
   * Sets min height of AR header text.
   * @param value - Minimum text height.
   */
  setARHeaderMinTextHeight(value: number) {
    this._run((viewTag) => this._native().setARHeaderMinTextHeight(viewTag, num(value)));
  }

  /**
   * Sets the text color for selected barcode headers.
   * @param hexColor - Color in hexadecimal format (e.g., "#FFFFFF").
   * @returns A promise resolving to a boolean indicating success.
   */
  setARHeaderTextColorSelected(hexColor: string): Promise<boolean> {
    return this._call((viewTag) => this._native().setARHeaderTextColorSelected(viewTag, str(hexColor)));
  }

  /**
   * Sets the text color for non-selected barcode headers.
   * @param hexColor - Color in hexadecimal format (e.g., "#888888").
   * @returns A promise resolving to a boolean indicating success.
   */
  setARHeaderTextColorNonSelected(hexColor: string): Promise<boolean> {
    return this._call((viewTag) => this._native().setARHeaderTextColorNonSelected(viewTag, str(hexColor)));
  }

  /**
   * Sets the horizontal margin applied to the header text in AR mode, creating equal padding on both sides.
   * @param value - Horizontal Margin.
   */
  setARHeaderHorizontalTextMargin(value: number) {
    this._run((viewTag) => this._native().setARHeaderHorizontalTextMargin(viewTag, num(value)));
  }

  /**
   * Sets the vertical margin applied to the header text in AR mode, creating equal padding on both sides.
   * @param value - Vertical Margin.
   */
  setARHeaderVerticalTextMargin(value: number) {
    this._run((viewTag) => this._native().setARHeaderVerticalTextMargin(viewTag, num(value)));
  }

  /**
   * Sets format string for AR header text.
   * @param value - Format string (e.g., "[barcode_text]").
   */
  setARHeaderTextFormat(value: string) {
    this._run((viewTag) => this._native().setARHeaderTextFormat(viewTag, str(value)));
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
  configureCloseButton(
    visible: boolean,
    positionX: number,
    positionY: number,
    iconSize: number,
    tintColor: string,
    backgroundColor: string,
    cornerRadius: number,
    padding: number,
    useCustomIcon: boolean,
    customIcon: string
  ) {
    this._run((viewTag) => this._native().configureCloseButton(viewTag, bool(visible), num(positionX), num(positionY), num(iconSize), str(tintColor), str(backgroundColor), num(cornerRadius), num(padding), bool(useCustomIcon), str(customIcon)));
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
  configureFlashButton(
    visible: boolean,
    positionX: number,
    positionY: number,
    iconSize: number,
    tintColor: string,
    backgroundColor: string,
    cornerRadius: number,
    padding: number,
    useCustomIcon: boolean,
    customIconFlashOn: string,
    customIconFlashOff: string
  ) {
    this._run((viewTag) => this._native().configureFlashButton(viewTag, bool(visible), num(positionX), num(positionY), num(iconSize), str(tintColor), str(backgroundColor), num(cornerRadius), num(padding), bool(useCustomIcon), str(customIconFlashOn), str(customIconFlashOff)));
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
  configureZoomButton(
    visible: boolean,
    positionX: number,
    positionY: number,
    iconSize: number,
    tintColor: string,
    backgroundColor: string,
    cornerRadius: number,
    padding: number,
    useCustomIcon: boolean,
    customIconZoomedIn: string,
    customIconZoomedOut: string,
    zoomedInFactor: number,
    zoomedOutFactor: number
  ) {
    this._run((viewTag) => this._native().configureZoomButton(viewTag, bool(visible), num(positionX), num(positionY), num(iconSize), str(tintColor), str(backgroundColor), num(cornerRadius), num(padding), bool(useCustomIcon), str(customIconZoomedIn), str(customIconZoomedOut), num(zoomedInFactor), num(zoomedOutFactor)));
  }

  /**
   * Selects all barcodes that are currently visible in AR mode.
   */
  selectVisibleBarcodes() {
      this._run((viewTag) => this._native().selectVisibleBarcodes(viewTag));
    }

  /**
   * Clears the current AR result cache and removes all rendered AR barcode overlays without stopping the camera, ending the scanning session, or emitting results.
   */
  resetARCache() {
      this._run((viewTag) => this._native().resetARCache(viewTag));
    }

  /**
   * Retrieves whether showing duplicate barcode locations in the AR view is enabled.
   * @returns A promise that resolves with a boolean indicating if duplicates are shown.
   */
  getShowDuplicatesLocations(): Promise<boolean> {
      return this._call((viewTag) => this._native().getShowDuplicatesLocations(viewTag));
    }

  /**
   * Retrieves the current AR mode used for barcode scanning.
   * @returns A promise that resolves with the current AR mode.
   */
  // Typed as before (any), so code that stored the value in another type still compiles
  getARMode(): Promise<any> {
    return this._call((viewTag) => this._native().getARMode(viewTag));
  }
  
  /**
   * Retrieves the delay after which AR results disappear once detected.
   * @returns A promise that resolves with the disappearance delay in milliseconds.
   */
  getARResultDisappearanceDelayMs(): Promise<number> {
    return this._call((viewTag) => this._native().getARResultDisappearanceDelayMs(viewTag));
  }

  /**
   * Retrieves the transition speed for AR barcode location overlays.
   * @returns A promise that resolves with the transition speed value.
   */
  getARLocationTransitionSpeed(): Promise<number> {
    return this._call((viewTag) => this._native().getARLocationTransitionSpeed(viewTag));
  }

  /**
   * Retrieves the AR overlay refresh mode.
   * @returns A promise that resolves with the AR overlay refresh mode.
   */
  getAROverlayRefresh(): Promise<Barkoder.BarkoderAROverlayRefresh> {
    return this._call((viewTag) => this._native().getAROverlayRefresh(viewTag));
  }

  /**
   * Retrieves the color used for selected barcode overlays in AR mode.
   * @returns A promise that resolves with a hex color string.
   */
  getARSelectedLocationColor(): Promise<string> {
    return this._call((viewTag) => this._native().getARSelectedLocationColor(viewTag));
  }

  /**
   * Retrieves the color used for non-selected barcode overlays in AR mode.
   * @returns A promise that resolves with a hex color string.
   */
  getARNonSelectedLocationColor(): Promise<string> {
    return this._call((viewTag) => this._native().getARNonSelectedLocationColor(viewTag));
  }

  /**
   * Retrieves the line width for selected barcode overlays in AR mode.
   * @returns A promise that resolves with the selected overlay line width.
   */
  getARSelectedLocationLineWidth(): Promise<number> {
    return this._call((viewTag) => this._native().getARSelectedLocationLineWidth(viewTag));
  }

  /**
   * Retrieves the line width for non-selected barcode overlays in AR mode.
   * @returns A promise that resolves with the non-selected overlay line width.
   */
  getARNonSelectedLocationLineWidth(): Promise<number> {
    return this._call((viewTag) => this._native().getARNonSelectedLocationLineWidth(viewTag));
  }

  /**
   * Retrieves the style of AR location overlays (tight, bounding box, none).
   * @returns A promise that resolves with the overlay style.
   */
  getARLocationType(): Promise<Barkoder.BarkoderARLocationType> {
    return this._call((viewTag) => this._native().getARLocationType(viewTag));
  }

  /**
   * Checks whether double-tap to freeze is enabled in AR mode.
   * @returns A promise that resolves with a boolean indicating if the feature is enabled.
   */
  isARDoubleTapToFreezeEnabled(): Promise<boolean> {
    return this._call((viewTag) => this._native().isARDoubleTapToFreezeEnabled(viewTag));
  }

  /**
   * Retrieves whether image result is enabled for AR mode.
   * @returns A promise that resolves with a boolean indicating if the feature is enabled.
   */
  isARImageResultEnabled(): Promise<boolean> {
    return this._call((viewTag) => this._native().isARImageResultEnabled(viewTag));
  }

  /**
   * Retrieves whether barcode thumbnail on result is enabled for AR mode.
   * @returns A promise that resolves with a boolean indicating if the feature is enabled.
   */
  isARBarcodeThumbnailOnResultEnabled(): Promise<boolean> {
    return this._call((viewTag) => this._native().isARBarcodeThumbnailOnResultEnabled(viewTag));
  }

  /**
   * Retrieves the maximum number of results allowed in a single AR scanning session.
   * @returns A promise resolving to the maximum result limit.
   */
  getARResultLimit(): Promise<number> {
    return this._call((viewTag) => this._native().getARResultLimit(viewTag));
  }
  
  /**
   * Retrieves whether scanning continues when the result limit is reached (only in `.interactiveDisabled` mode).
   * @returns A promise resolving to a boolean indicating if continue scanning is enabled.
   */
  getARContinueScanningOnLimit(): Promise<boolean> {
    return this._call((viewTag) => this._native().getARContinueScanningOnLimit(viewTag));
  }
  
  /**
   * Retrieves whether results are emitted only at AR session end (or when the limit is reached).
   * @returns A promise resolving to a boolean indicating if results emit only at session end.
   */
  getAREmitResultsAtSessionEndOnly(): Promise<boolean> {
    return this._call((viewTag) => this._native().getAREmitResultsAtSessionEndOnly(viewTag));
  }

  /**
   * Retrieves whether only matched results are returned in AR match filter mode.
   * @returns A promise resolving to a boolean indicating if only matched results are returned.
   */
  getARReturnOnlyMatchedResults(): Promise<boolean> {
    return this._call((viewTag) => this._native().getARReturnOnlyMatchedResults(viewTag));
  }

  /**
   * Retrieves whether only matched results are displayed in AR match filter mode.
   * @returns A promise resolving to a boolean indicating if only matched results are displayed.
   */
  getARDisplayOnlyMatchedResults(): Promise<boolean> {
    return this._call((viewTag) => this._native().getARDisplayOnlyMatchedResults(viewTag));
  }
  
  /**
   * Retrieves the header height above barcode in AR mode.
   * @returns A promise that resolves with the header height.
   */
  getARHeaderHeight(): Promise<number> {
    return this._call((viewTag) => this._native().getARHeaderHeight(viewTag));
  }

  /**
   * Retrieves the header display mode (always, on selected, never).
   * @returns A promise that resolves with the header show mode.
   */
  getARHeaderShowMode(): Promise<Barkoder.BarkoderARHeaderShowMode> {
    return this._call((viewTag) => this._native().getARHeaderShowMode(viewTag));
  }

  /**
   * Retrieves the maximum text height for AR headers.
   * @returns A promise that resolves with the maximum text height.
   */
  getARHeaderMaxTextHeight(): Promise<number> {
    return this._call((viewTag) => this._native().getARHeaderMaxTextHeight(viewTag));
  }

  /**
   * Retrieves the minimum text height for AR headers.
   * @returns A promise that resolves with the minimum text height.
   */
  getARHeaderMinTextHeight(): Promise<number> {
    return this._call((viewTag) => this._native().getARHeaderMinTextHeight(viewTag));
  }

  /**
   * Retrieves the header text color for selected barcodes.
   * @returns A promise that resolves with the hex color string.
   */
  getARHeaderTextColorSelected(): Promise<string> {
    return this._call((viewTag) => this._native().getARHeaderTextColorSelected(viewTag));
  }

  /**
   * Retrieves the header text color for non-selected barcodes.
   * @returns A promise that resolves with the hex color string.
   */
  getARHeaderTextColorNonSelected(): Promise<string> {
    return this._call((viewTag) => this._native().getARHeaderTextColorNonSelected(viewTag));
  }

  /**
   * Retrieves the horizontal margin for AR header text.
   * @returns A promise that resolves with the horizontal margin value.
   */
  getARHeaderHorizontalTextMargin(): Promise<number> {
    return this._call((viewTag) => this._native().getARHeaderHorizontalTextMargin(viewTag));
  }

  /**
   * Retrieves the vertical margin for AR header text.
   * @returns A promise that resolves with the vertical margin value.
   */
  getARHeaderVerticalTextMargin(): Promise<number> {
    return this._call((viewTag) => this._native().getARHeaderVerticalTextMargin(viewTag));
  }

  /**
   * Retrieves the format string used for AR header text.
   * @returns A promise that resolves with the header text format string.
   */
  getARHeaderTextFormat(): Promise<string> {
    return this._call((viewTag) => this._native().getARHeaderTextFormat(viewTag));
  }

  /**
  * Retrieves the power saving mode level.
  * @returns A promise that resolves with the power saving mode level.
  */
  getPowerSavingMode(): Promise<number> {
    return this._call((viewTag) => this._native().getPowerSavingMode(viewTag));
  }

  /**
  * Power saving mode level. Higher values reduce CPU/battery usage by limiting frame processing. 0 = disabled (no constraints).
  * @param powerSavingMode - The power saving mode level to set.
  */
  setPowerSavingMode(powerSavingMode: number) {
    this._run((viewTag) => this._native().setPowerSavingMode(viewTag, num(powerSavingMode)));
  }

  /**
  * Retrieves the Device ID.
  * @returns A promise that resolves with the Device ID.
  */
  getDeviceId(): Promise<string> {
    return this._call((viewTag) => this._native().getDeviceId(viewTag));
  }

  showLogMessages(show: boolean) {
    this._run((viewTag) => this._native().showLogMessages(viewTag, bool(show)));
  }

  /**
   * Sets the corner radius (in points) of everything drawn outside AR mode: barcode locations, frame candidates and the outlines in result images. 0 gives sharp corners. Default is 4.
   * @param cornerRadius - The corner radius in points.
   */
  setLocationCornerRadius(cornerRadius: number) {
    this._run((viewTag) => this._native().setLocationCornerRadius(viewTag, num(cornerRadius)));
  }

  /**
   * Retrieves the corner radius (in points) of everything drawn outside AR mode.
   * @returns A promise that resolves with the corner radius (in points) of everything drawn outside AR mode.
   */
  getLocationCornerRadius(): Promise<number> {
    return this._call((viewTag) => this._native().getLocationCornerRadius(viewTag));
  }

  /**
   * Shows a gray outline where the decoder sees a barcode it hasn't read yet. The outline appears once the barcode has been seen for about 1 second (camera scanning only).
   * @param showFrameCandidates - A boolean indicating whether to show frame candidates.
   */
  setShowFrameCandidates(showFrameCandidates: boolean) {
    this._run((viewTag) => this._native().setShowFrameCandidates(viewTag, bool(showFrameCandidates)));
  }

  /**
   * Retrieves whether frame candidates (barcodes seen but not read yet) are shown.
   * @returns A promise that resolves with a boolean indicating whether frame candidates (barcodes seen but not read yet) are shown.
   */
  getShowFrameCandidates(): Promise<boolean> {
    return this._call((viewTag) => this._native().getShowFrameCandidates(viewTag));
  }

  /**
   * Enables or disables auto boost: while the user keeps aiming at a barcode the decoder sees but can't read, some frames decode it with stronger settings.
   * Applies to the whole app. A result from a boosted frame has `extra.boosted == "1"`.
   * @param autoBoostEnabled - A boolean indicating whether to enable auto boost.
   */
  setAutoBoostEnabled(autoBoostEnabled: boolean) {
    this._run((viewTag) => this._native().setAutoBoostEnabled(viewTag, bool(autoBoostEnabled)));
  }

  /**
   * Retrieves whether auto boost is enabled.
   * @returns A promise that resolves with a boolean indicating whether auto boost is enabled.
   */
  isAutoBoostEnabled(): Promise<boolean> {
    return this._call((viewTag) => this._native().isAutoBoostEnabled(viewTag));
  }

  /**
   * With result confirmation on: a barcode still being confirmed starts its confirmation over when another barcode is read and it hasn't been read for this many milliseconds. 0 turns it off (default).
   * @param resetMs - The time in milliseconds.
   */
  setResultConfirmationResetOnNewBarcodeMs(resetMs: number) {
    this._run((viewTag) => this._native().setResultConfirmationResetOnNewBarcodeMs(viewTag, num(resetMs)));
  }

  /**
   * Retrieves the time (in milliseconds) after which a barcode still being confirmed starts its confirmation over when another barcode is read.
   * @returns A promise that resolves with the time (in milliseconds) after which a barcode still being confirmed starts its confirmation over when another barcode is read.
   */
  getResultConfirmationResetOnNewBarcodeMs(): Promise<number> {
    return this._call((viewTag) => this._native().getResultConfirmationResetOnNewBarcodeMs(viewTag));
  }

  /**
   * Sets the scan layout: the layout JSON, or the layout editor's packed form, as one string. An empty string removes the layout.
   * Needs the OCR Text licence and the custom option `enable_ocr_functionality` set to 1. Every label comes back as one result of the `layout` type (barcodeType 44).
   * @param scanLayout - The scan layout as one string.
   */
  setScanLayout(scanLayout: string) {
    this._run((viewTag) => this._native().setScanLayout(viewTag, str(scanLayout)));
  }

  /**
   * Retrieves the scan layout that is set; an empty string when there is none.
   * @returns A promise that resolves with the scan layout that is set; an empty string when there is none.
   */
  getScanLayout(): Promise<string> {
    return this._call((viewTag) => this._native().getScanLayout(viewTag));
  }

  /**
   * Enables or disables the use of the gyroscope for AR tracking, which helps on fast turns and through blurred frames.
   * @param useGyroscope - A boolean indicating whether to use the gyroscope.
   */
  setARUseGyroscope(useGyroscope: boolean) {
    this._run((viewTag) => this._native().setARUseGyroscope(viewTag, bool(useGyroscope)));
  }

  /**
   * Retrieves whether the gyroscope is used for AR tracking.
   * @returns A promise that resolves with a boolean indicating whether the gyroscope is used for AR tracking.
   */
  getARUseGyroscope(): Promise<boolean> {
    return this._call((viewTag) => this._native().getARUseGyroscope(viewTag));
  }

  /**
   * Sets whether a barcode's AR box is hidden while the barcode is outside where the decoder reads (outside the region of interest, off the scan line, or away from the centre with center scan). Default is true.
   * @param hideOutsideScanArea - A boolean indicating whether to hide the box.
   */
  setARHideOutsideScanArea(hideOutsideScanArea: boolean) {
    this._run((viewTag) => this._native().setARHideOutsideScanArea(viewTag, bool(hideOutsideScanArea)));
  }

  /**
   * Retrieves whether a barcode's AR box is hidden while the barcode is outside where the decoder reads.
   * @returns A promise that resolves with a boolean indicating whether a barcode's AR box is hidden while the barcode is outside where the decoder reads.
   */
  getARHideOutsideScanArea(): Promise<boolean> {
    return this._call((viewTag) => this._native().getARHideOutsideScanArea(viewTag));
  }

  /**
   * Sets the corner radius of the AR boxes in points (scan layout boxes too). 0 gives sharp corners. Default is 4.
   * @param cornerRadius - The corner radius in points.
   */
  setARCornerRadius(cornerRadius: number) {
    this._run((viewTag) => this._native().setARCornerRadius(viewTag, num(cornerRadius)));
  }

  /**
   * Retrieves the corner radius of the AR boxes in points.
   * @returns A promise that resolves with the corner radius of the AR boxes in points.
   */
  getARCornerRadius(): Promise<number> {
    return this._call((viewTag) => this._native().getARCornerRadius(viewTag));
  }

  /**
   * Scan layouts in AR mode: returns the label by itself, without Accept / Reset buttons, once every field is confirmed, or 10 seconds after it was first read when its required fields are read.
   * @param autoAccept - A boolean indicating whether to accept labels automatically.
   */
  setARScanLayoutAutoAccept(autoAccept: boolean) {
    this._run((viewTag) => this._native().setARScanLayoutAutoAccept(viewTag, bool(autoAccept)));
  }

  /**
   * Retrieves whether scan layout labels are returned by themselves in AR mode, without Accept / Reset buttons.
   * @returns A promise that resolves with a boolean indicating whether scan layout labels are returned by themselves in AR mode, without Accept / Reset buttons.
   */
  getARScanLayoutAutoAccept(): Promise<boolean> {
    return this._call((viewTag) => this._native().getARScanLayoutAutoAccept(viewTag));
  }

  /**
   * Scan layouts in AR mode: writes a text field's value inside its box. False writes it above the box, like a header. Default is true.
   * @param textInside - A boolean indicating whether to write the value inside the box.
   */
  setARScanLayoutTextInside(textInside: boolean) {
    this._run((viewTag) => this._native().setARScanLayoutTextInside(viewTag, bool(textInside)));
  }

  /**
   * Retrieves whether a scan layout text field's value is written inside its box in AR mode.
   * @returns A promise that resolves with a boolean indicating whether a scan layout text field's value is written inside its box in AR mode.
   */
  getARScanLayoutTextInside(): Promise<boolean> {
    return this._call((viewTag) => this._native().getARScanLayoutTextInside(viewTag));
  }

  /**
   * Sets how gently an AR box starts gliding (0 to 1). Works like a CSS cubic-bezier curve together with the deceleration.
   * @param acceleration - A value from 0 to 1.
   */
  setARLocationTransitionAcceleration(acceleration: number) {
    this._run((viewTag) => this._native().setARLocationTransitionAcceleration(viewTag, num(acceleration)));
  }

  /**
   * Retrieves how gently an AR box starts gliding (0 to 1).
   * @returns A promise that resolves with a value from 0 to 1.
   */
  getARLocationTransitionAcceleration(): Promise<number> {
    return this._call((viewTag) => this._native().getARLocationTransitionAcceleration(viewTag));
  }

  /**
   * Sets how gently an AR box stops gliding (0 to 1).
   * @param deceleration - A value from 0 to 1.
   */
  setARLocationTransitionDeceleration(deceleration: number) {
    this._run((viewTag) => this._native().setARLocationTransitionDeceleration(viewTag, num(deceleration)));
  }

  /**
   * Retrieves how gently an AR box stops gliding (0 to 1).
   * @returns A promise that resolves with a value from 0 to 1.
   */
  getARLocationTransitionDeceleration(): Promise<number> {
    return this._call((viewTag) => this._native().getARLocationTransitionDeceleration(viewTag));
  }

  /**
   * Sets how long a new AR box takes to fade in, in milliseconds.
   * @param appearDurationMs - The duration in milliseconds.
   */
  setARAppearDurationMs(appearDurationMs: number) {
    this._run((viewTag) => this._native().setARAppearDurationMs(viewTag, num(appearDurationMs)));
  }

  /**
   * Retrieves how long a new AR box takes to fade in, in milliseconds.
   * @returns A promise that resolves with the duration in milliseconds.
   */
  getARAppearDurationMs(): Promise<number> {
    return this._call((viewTag) => this._native().getARAppearDurationMs(viewTag));
  }

  /**
   * Sets the size a new AR box starts at, as a percent of the box: above 100 it shrinks onto the barcode, below 100 it grows.
   * @param appearStartPercent - The start size as a percent of the box.
   */
  setARAppearStartPercent(appearStartPercent: number) {
    this._run((viewTag) => this._native().setARAppearStartPercent(viewTag, num(appearStartPercent)));
  }

  /**
   * Retrieves the size a new AR box starts at, as a percent of the box.
   * @returns A promise that resolves with the size a new AR box starts at, as a percent of the box.
   */
  getARAppearStartPercent(): Promise<number> {
    return this._call((viewTag) => this._native().getARAppearStartPercent(viewTag));
  }

  /**
   * Sets how a new AR box settles onto the barcode: 0 smoothstep, 1 linear, 2 to 4 ease-out (quadratic, cubic, quintic).
   * @param appearCurve - The curve, 0 to 4.
   */
  setARAppearCurve(appearCurve: number) {
    this._run((viewTag) => this._native().setARAppearCurve(viewTag, num(appearCurve)));
  }

  /**
   * Retrieves how a new AR box settles onto the barcode: 0 smoothstep, 1 linear, 2 to 4 ease-out.
   * @returns A promise that resolves with the curve, 0 to 4.
   */
  getARAppearCurve(): Promise<number> {
    return this._call((viewTag) => this._native().getARAppearCurve(viewTag));
  }

  /**
   * Sets the camera speed (percent of the image per frame) below which an AR box hidden after a fast move shows again. 0 shows it at once.
   * @param revealMaxSpeed - The speed as a percent of the image per frame.
   */
  setARRevealMaxSpeedPercent(revealMaxSpeed: number) {
    this._run((viewTag) => this._native().setARRevealMaxSpeedPercent(viewTag, num(revealMaxSpeed)));
  }

  /**
   * Retrieves the camera speed (percent of the image per frame) below which a hidden AR box shows again.
   * @returns A promise that resolves with the camera speed (percent of the image per frame) below which a hidden AR box shows again.
   */
  getARRevealMaxSpeedPercent(): Promise<number> {
    return this._call((viewTag) => this._native().getARRevealMaxSpeedPercent(viewTag));
  }

  /**
   * Sets how far (in barcode sizes) an AR box glides to a corrected position; farther, it's drawn anew. 0 never glides.
   * @param glideMaxJump - The distance in barcode sizes.
   */
  setARGlideMaxJump(glideMaxJump: number) {
    this._run((viewTag) => this._native().setARGlideMaxJump(viewTag, num(glideMaxJump)));
  }

  /**
   * Retrieves how far (in barcode sizes) an AR box glides to a corrected position.
   * @returns A promise that resolves with the distance in barcode sizes.
   */
  getARGlideMaxJump(): Promise<number> {
    return this._call((viewTag) => this._native().getARGlideMaxJump(viewTag));
  }

  /**
   * Lets the decoder skip the codes AR tracking holds steadily, so each frame it only looks for new codes (much less work with many codes in view). A skipped code is still read again every `skipRefreshMs`. Default is true.
   * @param skipTrackedRegions - A boolean indicating whether to skip the codes AR tracking holds.
   */
  setARSkipTrackedRegions(skipTrackedRegions: boolean) {
    this._run((viewTag) => this._native().setARSkipTrackedRegions(viewTag, bool(skipTrackedRegions)));
  }

  /**
   * Retrieves whether the decoder skips the codes AR tracking holds steadily.
   * @returns A promise that resolves with a boolean indicating whether the decoder skips the codes AR tracking holds steadily.
   */
  getARSkipTrackedRegions(): Promise<boolean> {
    return this._call((viewTag) => this._native().getARSkipTrackedRegions(viewTag));
  }

  /**
   * With the skip on (`setARSkipTrackedRegions`): a skipped code is read again this long after its last read, in milliseconds (give or take a fifth per code). Default is 1500.
   * @param skipRefreshMs - The time in milliseconds.
   */
  setARSkipRefreshMs(skipRefreshMs: number) {
    this._run((viewTag) => this._native().setARSkipRefreshMs(viewTag, num(skipRefreshMs)));
  }

  /**
   * Retrieves how long after its last read a skipped code is read again, in milliseconds.
   * @returns A promise that resolves with how long after its last read a skipped code is read again, in milliseconds.
   */
  getARSkipRefreshMs(): Promise<number> {
    return this._call((viewTag) => this._native().getARSkipRefreshMs(viewTag));
  }

  /**
   * With the skip on: the decoder stops after this many results per frame (only new codes are left to find). 0 keeps 200, as without the skip. Default is 0.
   * @param skipMaxResults - The number of results; 0 for 200.
   */
  setARSkipMaxResults(skipMaxResults: number) {
    this._run((viewTag) => this._native().setARSkipMaxResults(viewTag, num(skipMaxResults)));
  }

  /**
   * Retrieves the decoder's results limit per frame while the skip is on (0: 200).
   * @returns A promise that resolves with the decoder's results limit per frame while the skip is on (0: 200).
   */
  getARSkipMaxResults(): Promise<number> {
    return this._call((viewTag) => this._native().getARSkipMaxResults(viewTag));
  }

  /**
   * With the skip on: codes are skipped only while the camera moves slower than this percent of the image's long side per frame; faster, every code is read. Default is 5.
   * @param skipMaxSpeed - The speed as a percent of the image per frame.
   */
  setARSkipMaxSpeedPercent(skipMaxSpeed: number) {
    this._run((viewTag) => this._native().setARSkipMaxSpeedPercent(viewTag, num(skipMaxSpeed)));
  }

  /**
   * Retrieves the camera speed (percent of the image's long side per frame) below which codes are skipped.
   * @returns A promise that resolves with the camera speed (percent of the image's long side per frame) below which codes are skipped.
   */
  getARSkipMaxSpeedPercent(): Promise<number> {
    return this._call((viewTag) => this._native().getARSkipMaxSpeedPercent(viewTag));
  }

  /**
   * With the skip on: codes are also skipped while the camera moves, as long as their look was confirmed in the last 300 ms (a blurred look isn't, so a fast pan reads them again). False skips them only while the camera is still. Default is false.
   * @param lookWhileMoving - A boolean indicating whether to skip codes while the camera moves.
   */
  setARSkipLookWhileMoving(lookWhileMoving: boolean) {
    this._run((viewTag) => this._native().setARSkipLookWhileMoving(viewTag, bool(lookWhileMoving)));
  }

  /**
   * Retrieves whether codes are also skipped while the camera moves.
   * @returns A promise that resolves with a boolean indicating whether codes are also skipped while the camera moves.
   */
  getARSkipLookWhileMoving(): Promise<boolean> {
    return this._call((viewTag) => this._native().getARSkipLookWhileMoving(viewTag));
  }

  /**
   * With the skip on: the box of a code the decoder skipped on its last frame is drawn a shade darker. Default is false.
   * @param showSkippedShade - A boolean indicating whether to draw skipped codes a shade darker.
   */
  setARShowSkippedShade(showSkippedShade: boolean) {
    this._run((viewTag) => this._native().setARShowSkippedShade(viewTag, bool(showSkippedShade)));
  }

  /**
   * Retrieves whether the box of a skipped code is drawn a shade darker.
   * @returns A promise that resolves with a boolean indicating whether the box of a skipped code is drawn a shade darker.
   */
  getARShowSkippedShade(): Promise<boolean> {
    return this._call((viewTag) => this._native().getARShowSkippedShade(viewTag));
  }

  /**
   * Sets how far ahead (at most, in milliseconds) an AR box is drawn along its motion, making up for the camera's delay. 0 draws it where its camera frame had it. Default is 120.
   * @param predictionMaxMs - The time in milliseconds.
   */
  setARPredictionMaxMs(predictionMaxMs: number) {
    this._run((viewTag) => this._native().setARPredictionMaxMs(viewTag, num(predictionMaxMs)));
  }

  /**
   * Sets AR mode's decoding timeout in milliseconds: a frame's decode stops after this long. Used instead of the decoder's decoding timeout. 0 means no limit. Default is 400.
   * @param decodingTimeoutMs - The time in milliseconds.
   */
  setARDecodingTimeoutMs(decodingTimeoutMs: number) {
    this._run((viewTag) => this._native().setARDecodingTimeoutMs(viewTag, num(decodingTimeoutMs)));
  }

  /**
   * Retrieves how far ahead (at most, in milliseconds) an AR box is drawn along its motion.
   * @returns A promise that resolves with how far ahead (at most, in milliseconds) an AR box is drawn along its motion.
   */
  getARPredictionMaxMs(): Promise<number> {
    return this._call((viewTag) => this._native().getARPredictionMaxMs(viewTag));
  }

  /**
   * Retrieves AR mode's decoding timeout in milliseconds.
   * @returns A promise that resolves with AR mode's decoding timeout in milliseconds.
   */
  getARDecodingTimeoutMs(): Promise<number> {
    return this._call((viewTag) => this._native().getARDecodingTimeoutMs(viewTag));
  }

  /**
   * Sets the QR decoding effort: -1 by decoding speed (default), 0 to 3.
   * @param qrEffort - The level.
   */
  setQrEffort(qrEffort: number) {
    this._run((viewTag) => this._native().setQrEffort(viewTag, num(qrEffort)));
  }

  /**
   * Retrieves the QR decoding effort.
   * @returns A promise that resolves with the QR decoding effort.
   */
  getQrEffort(): Promise<number> {
    return this._call((viewTag) => this._native().getQrEffort(viewTag));
  }

  /**
   * Sets the QR module grid pass on unread 2D regions: -1 by decoding speed (default), 0 off, 1 to 3.
   * @param qrSmartGrid - The level.
   */
  setQrSmartGrid(qrSmartGrid: number) {
    this._run((viewTag) => this._native().setQrSmartGrid(viewTag, num(qrSmartGrid)));
  }

  /**
   * Retrieves the QR module grid pass level.
   * @returns A promise that resolves with the QR module grid pass level.
   */
  getQrSmartGrid(): Promise<number> {
    return this._call((viewTag) => this._native().getQrSmartGrid(viewTag));
  }

  /**
   * Sets QR deblurring for blurred symbols: 0 off (default), 1 fast to 3 best and slowest.
   * @param qrDeblur - The level.
   */
  setQrDeblur(qrDeblur: number) {
    this._run((viewTag) => this._native().setQrDeblur(viewTag, num(qrDeblur)));
  }

  /**
   * Retrieves the QR deblurring level.
   * @returns A promise that resolves with the QR deblurring level.
   */
  getQrDeblur(): Promise<number> {
    return this._call((viewTag) => this._native().getQrDeblur(viewTag));
  }

  /**
   * Sets the Datamatrix decoding effort: -1 by decoding speed (default), 0 to 2.
   * @param datamatrixEffort - The level.
   */
  setDatamatrixEffort(datamatrixEffort: number) {
    this._run((viewTag) => this._native().setDatamatrixEffort(viewTag, num(datamatrixEffort)));
  }

  /**
   * Retrieves the Datamatrix decoding effort.
   * @returns A promise that resolves with the Datamatrix decoding effort.
   */
  getDatamatrixEffort(): Promise<number> {
    return this._call((viewTag) => this._native().getDatamatrixEffort(viewTag));
  }

  /**
   * Sets the Datamatrix module grid pass on unread 2D regions: -1 by decoding speed (default), 0 off, 1 to 3.
   * @param datamatrixSmartGrid - The level.
   */
  setDatamatrixSmartGrid(datamatrixSmartGrid: number) {
    this._run((viewTag) => this._native().setDatamatrixSmartGrid(viewTag, num(datamatrixSmartGrid)));
  }

  /**
   * Retrieves the Datamatrix module grid pass level.
   * @returns A promise that resolves with the Datamatrix module grid pass level.
   */
  getDatamatrixSmartGrid(): Promise<number> {
    return this._call((viewTag) => this._native().getDatamatrixSmartGrid(viewTag));
  }

  /**
   * Sets Datamatrix deblurring for blurred symbols: 0 off (default), 1 fast to 3 best and slowest.
   * @param datamatrixDeblur - The level.
   */
  setDatamatrixDeblur(datamatrixDeblur: number) {
    this._run((viewTag) => this._native().setDatamatrixDeblur(viewTag, num(datamatrixDeblur)));
  }

  /**
   * Retrieves the Datamatrix deblurring level.
   * @returns A promise that resolves with the Datamatrix deblurring level.
   */
  getDatamatrixDeblur(): Promise<number> {
    return this._call((viewTag) => this._native().getDatamatrixDeblur(viewTag));
  }

  /**
   * Sets the PDF417 decoding effort (also MicroPDF417): -1 by decoding speed (default), 0 to 3.
   * @param pdf417Effort - The level.
   */
  setPdf417Effort(pdf417Effort: number) {
    this._run((viewTag) => this._native().setPdf417Effort(viewTag, num(pdf417Effort)));
  }

  /**
   * Retrieves the PDF417 decoding effort.
   * @returns A promise that resolves with the PDF417 decoding effort.
   */
  getPdf417Effort(): Promise<number> {
    return this._call((viewTag) => this._native().getPdf417Effort(viewTag));
  }

  /**
   * Sets PDF417 deblurring for blurred symbols: 0 off (default), 1 fast to 3 best and slowest.
   * @param pdf417Deblur - The level.
   */
  setPdf417Deblur(pdf417Deblur: number) {
    this._run((viewTag) => this._native().setPdf417Deblur(viewTag, num(pdf417Deblur)));
  }

  /**
   * Retrieves the PDF417 deblurring level.
   * @returns A promise that resolves with the PDF417 deblurring level.
   */
  getPdf417Deblur(): Promise<number> {
    return this._call((viewTag) => this._native().getPdf417Deblur(viewTag));
  }

  /**
   * Sets the Aztec module grid pass on unread 2D regions (also Aztec Compact): -1 by decoding speed (default), 0 off, 1 to 3.
   * @param aztecSmartGrid - The level.
   */
  setAztecSmartGrid(aztecSmartGrid: number) {
    this._run((viewTag) => this._native().setAztecSmartGrid(viewTag, num(aztecSmartGrid)));
  }

  /**
   * Retrieves the Aztec module grid pass level.
   * @returns A promise that resolves with the Aztec module grid pass level.
   */
  getAztecSmartGrid(): Promise<number> {
    return this._call((viewTag) => this._native().getAztecSmartGrid(viewTag));
  }

  /**
   * Sets Aztec deblurring for blurred symbols (also Aztec Compact): 0 off (default), 1 to 2 best and slowest.
   * @param aztecDeblur - The level.
   */
  setAztecDeblur(aztecDeblur: number) {
    this._run((viewTag) => this._native().setAztecDeblur(viewTag, num(aztecDeblur)));
  }

  /**
   * Retrieves the Aztec deblurring level.
   * @returns A promise that resolves with the Aztec deblurring level.
   */
  getAztecDeblur(): Promise<number> {
    return this._call((viewTag) => this._native().getAztecDeblur(viewTag));
  }

  /**
   * Sets Code 128 deblurring: 0 off, 1 fast, 2 normal, 3 slow.
   * @param code128Deblur - The level.
   */
  setCode128Deblur(code128Deblur: number) {
    this._run((viewTag) => this._native().setCode128Deblur(viewTag, num(code128Deblur)));
  }

  /**
   * Sets the decoding timeout in milliseconds: a frame's decode stops after this long. 0 means no limit (default). AR mode uses setARDecodingTimeoutMs instead.
   * @param decodingTimeoutMs - The time in milliseconds.
   */
  setDecodingTimeoutMs(decodingTimeoutMs: number) {
    this._run((viewTag) => this._native().setDecodingTimeoutMs(viewTag, num(decodingTimeoutMs)));
  }

  /**
   * Retrieves the Code 128 deblurring level.
   * @returns A promise that resolves with the Code 128 deblurring level.
   */
  getCode128Deblur(): Promise<number> {
    return this._call((viewTag) => this._native().getCode128Deblur(viewTag));
  }

  /**
   * Retrieves the decoding timeout in milliseconds.
   * @returns A promise that resolves with the decoding timeout in milliseconds.
   */
  getDecodingTimeoutMs(): Promise<number> {
    return this._call((viewTag) => this._native().getDecodingTimeoutMs(viewTag));
  }

  /**
   * Checks a scan layout without setting it.
   * @param layout - The scan layout as one string.
   * @returns A promise that resolves with an empty string when the layout can be used, otherwise with what's wrong with it.
   */
  checkScanLayout(layout: string): Promise<string> {
    return this._call((viewTag) => this._native().checkScanLayout(viewTag, str(layout)));
  }

  /**
   * Drops the scan layout label being collected; the next frame starts a new one. In AR mode this is the Reset button.
   */
  resetScanLayout() {
    this._run((viewTag) => this._native().resetScanLayout(viewTag));
  }

  /**
   * Returns the scan layout label collected so far (once its required fields are read) and starts the next one.
   * In AR mode this is the Accept button.
   */
  acceptScanLayout() {
    this._run((viewTag) => this._native().acceptScanLayout(viewTag));
  }

  /**
   * Configures the Reset / Accept buttons shown inside the preview for scan layouts in AR mode. Every option is optional; one left out keeps its default.
   * Their state comes to the onScanLayoutStateChanged callback, also when the buttons are hidden and with auto accept.
   * @param options - An object with any of:
   * visible - Show the buttons. False hides them so the app can draw its own; the callback still gets their state.
   * frame - Position and size of the buttons in points, inside the scanner view. Default: at the bottom, centred, about 80 % of the width, 46 points high.
   * resetTitle, acceptTitle - Button titles. Default "Reset" and "Accept".
   * resetIcon, acceptIcon - Button icons as Base64-encoded image strings.
   * titleColor - Title color. Hex string; default white.
   * resetColor - Reset button color. Hex string; default red.
   * acceptColorWaiting - Accept button color while required fields aren't read yet (the button is disabled). Hex string; default dark gray.
   * acceptColorRequired - Accept button color when the required fields are read but an optional one isn't. Hex string; default orange.
   * acceptColorComplete - Accept button color when every field is read. Hex string; default green.
   * cornerRadius - Corner radius of the buttons in points. Default 12.
   */
  configureScanLayoutButtons(options: {
    visible?: boolean;
    frame?: { x: number; y: number; width: number; height: number };
    resetTitle?: string;
    acceptTitle?: string;
    resetIcon?: string;
    acceptIcon?: string;
    titleColor?: string;
    resetColor?: string;
    acceptColorWaiting?: string;
    acceptColorRequired?: string;
    acceptColorComplete?: string;
    cornerRadius?: number;
  } = {}) {
    this._run((viewTag) => {
      // Sent as JSON, so every option can be left out; one left out (or null) keeps its default
      const given = options ?? {};
      const optionsJson: { [key: string]: any } = {};

      if (given.visible != null) optionsJson.visible = bool(given.visible);
      if (given.frame != null) {
        optionsJson.frame = {
          x: num(given.frame.x),
          y: num(given.frame.y),
          width: num(given.frame.width),
          height: num(given.frame.height),
        };
      }
      for (const key of ['resetTitle', 'acceptTitle', 'resetIcon', 'acceptIcon', 'titleColor', 'resetColor',
        'acceptColorWaiting', 'acceptColorRequired', 'acceptColorComplete'] as const) {
        if (given[key] != null) optionsJson[key] = str(given[key] as string);
      }
      if (given.cornerRadius != null) optionsJson.cornerRadius = num(given.cornerRadius);

      this._native().configureScanLayoutButtons(viewTag, JSON.stringify(optionsJson));
    });
  }

  /**
   * Meters auto exposure on the middle of the region of interest instead of the camera's own metering.
   * @param sizePercent - The metered area as a percent of the region (for example 30). 0 turns it off (default).
   */
  setRoiExposureMetering(sizePercent: number) {
    this._run((viewTag) => this._native().setRoiExposureMetering(viewTag, num(sizePercent)));
  }

  /**
   * Sets the OCR Text recognition languages, for example ["en", "de"]; the order is the priority. An empty array uses the recognizer's defaults. `getAvailableTextLanguages` lists the codes this build accepts.
   * @param languages - Language codes.
   */
  setOcrTextLanguages(languages: string[]) {
    this._run((viewTag) => this._native().setOcrTextLanguages(viewTag, strings(languages)));
  }

  /**
   * Retrieves the OCR Text recognition languages.
   * @returns A promise that resolves with the language codes.
   */
  getOcrTextLanguages(): Promise<string[]> {
    return this._call((viewTag) => this._native().getOcrTextLanguages(viewTag));
  }

  /**
   * Retrieves the OCR Text recognition languages this build can read, the codes `setOcrTextLanguages` accepts. Empty without the OCR Text decoder.
   * @returns A promise that resolves with the language codes.
   */
  getAvailableTextLanguages(): Promise<string[]> {
    return this._call((viewTag) => this._native().getAvailableTextLanguages(viewTag));
  }

  /**
   * Adds an ML model (a .bkm file) for the given type from a file path.
   * @param type - The model type.
   * @param path - The path of the model file.
   * @param name - Optional name for the model.
   * @returns A promise that resolves with a Barkoder.BarkoderMLModelResult: `result` is the model's index within its type, -1 refused, -2 a model of another type; `error` has the reason.
   */
  addMLModelFile(type: Barkoder.BarkoderMLModelType, path: string, name?: string): Promise<Barkoder.BarkoderMLModelResult> {
    return this._call((viewTag) => this._native().addMLModelFile(viewTag, num(type), str(path), str(name ?? '')))
      .then((result) => new Barkoder.BarkoderMLModelResult(result));
  }

  /**
   * Adds an ML model for the given type from its bytes.
   * @param type - The model type.
   * @param base64 - The model's bytes as a Base64 string.
   * @param name - Optional name for the model.
   * @returns A promise that resolves with a Barkoder.BarkoderMLModelResult, like addMLModelFile.
   */
  addMLModelData(type: Barkoder.BarkoderMLModelType, base64: string, name?: string): Promise<Barkoder.BarkoderMLModelResult> {
    return this._call((viewTag) => this._native().addMLModelData(viewTag, num(type), str(base64), str(name ?? '')))
      .then((result) => new Barkoder.BarkoderMLModelResult(result));
  }

  /**
   * Adds every ML model of the given type in a folder.
   * @param type - The model type.
   * @param path - The path of the folder.
   * @returns A promise that resolves with a Barkoder.BarkoderMLModelResult: `result` is how many models of that type are now available, -1 when the folder can't be read; `error` lists the refused files.
   */
  addMLModelFolder(type: Barkoder.BarkoderMLModelType, path: string): Promise<Barkoder.BarkoderMLModelResult> {
    return this._call((viewTag) => this._native().addMLModelFolder(viewTag, num(type), str(path)))
      .then((result) => new Barkoder.BarkoderMLModelResult(result));
  }

  /**
   * Selects the ML model of the given type by its index (0 = the built-in default).
   * @param type - The model type.
   * @param index - The model's index within its type.
   * @returns A promise that resolves with a Barkoder.BarkoderMLModelResult: `result` 0, or -1 with the reason in `error` (the current model stays selected).
   */
  setMLModel(type: Barkoder.BarkoderMLModelType, index: number): Promise<Barkoder.BarkoderMLModelResult> {
    return this._call((viewTag) => this._native().setMLModel(viewTag, num(type), num(index)))
      .then((result) => new Barkoder.BarkoderMLModelResult(result));
  }

  /**
   * Selects the ML model of the given type by its name.
   * @param type - The model type.
   * @param name - The model's name.
   * @returns A promise that resolves with a Barkoder.BarkoderMLModelResult, like setMLModel.
   */
  setMLModelByName(type: Barkoder.BarkoderMLModelType, name: string): Promise<Barkoder.BarkoderMLModelResult> {
    return this._call((viewTag) => this._native().setMLModelByName(viewTag, num(type), str(name)))
      .then((result) => new Barkoder.BarkoderMLModelResult(result));
  }

  /**
   * Retrieves how many ML models of the given type there are (built-in plus added).
   * @param type - The model type.
   * @returns A promise that resolves with the number of models.
   */
  getMLModelCount(type: Barkoder.BarkoderMLModelType): Promise<number> {
    return this._call((viewTag) => this._native().getMLModelCount(viewTag, num(type)));
  }

  /**
   * Retrieves information about the ML model of the given type at the given index (name, source, state, ...).
   * @param type - The model type.
   * @param index - The model's index within its type.
   * @returns A promise that resolves with the model's information, or null for a wrong index.
   */
  getMLModelInfo(type: Barkoder.BarkoderMLModelType, index: number): Promise<Record<string, any> | null> {
    // The native side gives the information as JSON
    return this._call((viewTag) => this._native().getMLModelInfo(viewTag, num(type), num(index)))
      .then((info) => (info ? JSON.parse(info) : null));
  }

  /**
   * Retrieves the index of the selected ML model of the given type (0 = the built-in default, -1 when there is no model of that type).
   * @param type - The model type.
   * @returns A promise that resolves with the index of the selected model.
   */
  getMLModel(type: Barkoder.BarkoderMLModelType): Promise<number> {
    return this._call((viewTag) => this._native().getMLModel(viewTag, num(type)));
  }

  /**
   * Sets how a 1D barcode type is read: the SDK's choice (default), by segments, along lines, or both. Barcode types that aren't 1D ignore it. UPC-A / UPC-E / UPC-E1 / EAN-13 / EAN-8, ITF / ITF-14 and Code 39 / Code 32 share one decoder each, which uses the union of their methods.
   * @param barcodeType - The barcode type.
   * @param method - How it's read.
   */
  setBarcodeTypeDecodingMethod(barcodeType: Barkoder.BarcodeType, method: Barkoder.BarkoderDecodingMethod) {
    this._run((viewTag) => this._native().setBarcodeTypeDecodingMethod(viewTag, num(barcodeType), num(method)));
  }

  /**
   * Retrieves how a 1D barcode type is read.
   * @param barcodeType - The barcode type.
   * @returns A promise that resolves with the Barkoder.BarkoderDecodingMethod.
   */
  getBarcodeTypeDecodingMethod(barcodeType: Barkoder.BarcodeType): Promise<Barkoder.BarkoderDecodingMethod> {
    return this._call((viewTag) => this._native().getBarcodeTypeDecodingMethod(viewTag, num(barcodeType)));
  }

  /**
   * Sets a custom option of the barKoder lib whose value is text (setCustomOption is for numbers).
   * @param option - The option's name.
   * @param value - Its text.
   * @returns A promise that resolves with 0, or -1 when this lib doesn't know the option.
   */
  setCustomOptionString(option: string, value: string): Promise<number> {
    return this._call((viewTag) => this._native().setCustomOptionString(viewTag, str(option), str(value)));
  }

  /**
   * Retrieves the text of a custom option set with setCustomOptionString; empty when the option isn't known or set.
   * @param option - The option's name.
   * @returns A promise that resolves with the option's text.
   */
  getCustomOptionString(option: string): Promise<string> {
    return this._call((viewTag) => this._native().getCustomOptionString(viewTag, str(option)));
  }

  /**
   * Sets a global option of the barKoder lib; it applies to every scanner in the app.
   * @param option - The option.
   * @param value - Its value.
   * @returns A promise that resolves with the lib's result code.
   */
  setGlobalOption(option: Barkoder.BarkoderGlobalOption, value: number): Promise<number> {
    return this._call((viewTag) => this._native().setGlobalOption(viewTag, num(option), num(value)));
  }

  /**
   * Retrieves a global option of the barKoder lib.
   * @param option - The option.
   * @returns A promise that resolves with the option's value.
   */
  getGlobalOption(option: Barkoder.BarkoderGlobalOption): Promise<number> {
    return this._call((viewTag) => this._native().getGlobalOption(viewTag, num(option)));
  }

  /**
   * Adds an ML model shipped inside the app: on Android a file in android/app/src/main/assets, on iOS a file in the app
   * bundle (Copy Bundle Resources); the path is relative to those (for example "models/my_model.bkm").
   * @param type - The model type.
   * @param path - The path in the app's assets / bundle.
   * @param name - Optional name for the model.
   * @returns A promise that resolves with a Barkoder.BarkoderMLModelResult, like addMLModelFile.
   */
  addMLModelAsset(type: Barkoder.BarkoderMLModelType, path: string, name?: string): Promise<Barkoder.BarkoderMLModelResult> {
    return this._call((viewTag) => this._native().addMLModelAsset(viewTag, num(type), str(path), str(name ?? '')))
      .then((result) => new Barkoder.BarkoderMLModelResult(result));
  }

  /**
   * Adds every ML model of the given type in a folder shipped inside the app (as addMLModelAsset: android/app/src/main/assets
   * on Android, the app bundle on iOS).
   * @param type - The model type.
   * @param path - The folder's path in the app's assets / bundle.
   * @returns A promise that resolves with a Barkoder.BarkoderMLModelResult, like addMLModelFolder.
   */
  addMLModelAssets(type: Barkoder.BarkoderMLModelType, path: string): Promise<Barkoder.BarkoderMLModelResult> {
    return this._call((viewTag) => this._native().addMLModelAssets(viewTag, num(type), str(path)))
      .then((result) => new Barkoder.BarkoderMLModelResult(result));
  }
}

// Keep these classes in this file, so we can have same "Barkoder" alias for the class and for the namespace
export namespace Barkoder {

  export enum DecodingSpeed {
    fast,
    normal,
    slow,
    rigorous,
  }

  export enum FormattingType {
    disabled,
    automatic,
    gs1,
    aamva,
    sadl,
    bcbp,
  }

  export enum MsiChecksumType {
    disabled,
    mod10,
    mod11,
    mod1010,
    mod1110,
    mod11IBM,
    mod1110IBM,
  }

  export enum Code39ChecksumType {
    disabled,
    enabled,
  }

  export enum Code11ChecksumType {
    disabled,
    single,
    double,
  }

  export enum BarkoderCameraPosition {
    BACK,
    FRONT,
  }

  export enum BarkoderResolution {
    HD,
    FHD,
    UHD,
  }

  export enum BarkoderRoiCenterMark {
    none,
    crosshair,
    point,
  }

  export enum BarkoderARMode {
    off,
    interactiveDisabled,
    interactiveEnabled,
    nonInteractive,
    matchFilter
  }
  
  export enum BarkoderAROverlayRefresh {
    smooth,
    normal
  }
  
  export enum BarkoderARLocationType {
    none,
    tight,
    boundingBox
  }
  
  export enum BarkoderARHeaderShowMode {
    never,
    always,
    onSelected
  }

  export enum BarcodeType {
    aztec,
    aztecCompact,
    qr,
    qrMicro,
    code128,
    code93,
    code39,
    codabar,
    code11,
    msi,
    upcA,
    upcE,
    upcE1,
    ean13,
    ean8,
    pdf417,
    pdf417Micro,
    datamatrix,
    code25,
    interleaved25,
    itf14,
    iata25,
    matrix25,
    datalogic25,
    coop25,
    code32,
    telepen,
    dotcode,
    idDocument,
    databar14,         
    databarLimited,
    databarExpanded,
    postalIMB,
    postnet,
    planet,
    australianPost,
    royalMail,
    kix,
    japanesePost,
    maxiCode,
    ocrText,
    rmqr,
    pharmacode,
    pharmacodeTwoTrack,
    upu4State,
    canadaPost,
    hanXin,
    mailmark,
    cepnet
  }

  // What the scan layout Accept button can do now (Barkoder.BarkoderScanLayoutState)
  export enum BarkoderScanLayoutAcceptState {
    waiting,
    required,
    complete
  }

  export enum BarkoderMLModelType {
    locator = 0,
    mrzOcr = 1
  }

  // How a 1D barcode type is read (setBarcodeTypeDecodingMethod); barcode types that aren't 1D ignore it
  export enum BarkoderDecodingMethod {
    // The SDK's choice (default)
    automatic = 0,
    segmented = 1,
    line = 2,
    lineAndSegmented = 3
  }

  // Global options of the barKoder lib (setGlobalOption / getGlobalOption); they apply to every scanner in the app
  export enum BarkoderGlobalOption {
    // ML locator input size at decoding speed fast: long side in pixels (64-2048, rounded up to 32; 0 = built-in).
    // Set before the scanner starts
    mlInputSizeFast = 7,
    // The same at decoding speed normal
    mlInputSizeNormal = 8,
    // The same at decoding speed slow
    mlInputSizeSlow = 9,
    // The same at decoding speed rigorous
    mlInputSizeRigorous = 10,
    // All CPU threads for decoding together (1-64; default 4, at most the cores; 0 = no limit)
    maximumTotalThreads = 11
  }

  export class BarkoderConfig {
    locationLineColor?: string;
    locationLineWidth?: number;
    roiLineColor?: string;
    roiLineWidth?: number;
    roiOverlayBackgroundColor?: string;
    scanningIndicatorColor?: string;
    scanningIndicatorWidth?: number;
    scanningIndicatorAnimation?: number;
    scanningIndicatorAlwaysVisible?: boolean;
    closeSessionOnResultEnabled?: boolean;
    imageResultEnabled?: boolean;
    barcodeThumbnailOnResult?: boolean;
    locationInImageResultEnabled?: boolean;
    locationInPreviewEnabled?: boolean;
    pinchToZoomEnabled?: boolean;
    regionOfInterestVisible?: boolean;
    barkoderResolution?: BarkoderResolution;
    roiCenterMark?: BarkoderRoiCenterMark;
    powerSavingMode?: number;
    beepOnSuccessEnabled?: boolean;
    vibrateOnSuccessEnabled?: boolean;
    thresholdBetweenDuplicatesScans?: number;
    showDuplicatesLocations?: boolean;
    resultConfirmationCount?: number;
    resultConfirmationTimeoutMs?: number;
    resultConfirmationMinDurationMs?: number;
    resultConfirmationResetOnNewBarcodeMs?: number;
    locationCornerRadius?: number;
    showFrameCandidates?: boolean;
    autoBoostEnabled?: boolean;
    decoder?: DekoderConfig;
    arConfig?: BarkoderARConfig;

    constructor(config: Partial<BarkoderConfig>) {
      Object.assign(this, config);
    }

    toJsonString() {
      let configAsJson: { [key: string]: any } = {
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
        "locationCornerRadius": this.locationCornerRadius,
        "showFrameCandidates": this.showFrameCandidates,
        "autoBoostEnabled": this.autoBoostEnabled,
        "decoder": this.decoder?.toMap(),
        "arConfig": this.arConfig?.toMap()
      };

      return JSON.stringify(configAsJson);
    }
  }

  export class DekoderConfig {
    aztec?: AztecBarcodeConfig;
    aztecCompact?: BarcodeConfig;
    qr?: QRBarcodeConfig;
    qrMicro?: BarcodeConfigWithDpmMode;
    code128?: BarcodeConfigWithLength;
    code93?: BarcodeConfigWithLength;
    code39?: Code39BarcodeConfig;
    codabar?: BarcodeConfigWithLength;
    code11?: Code11BarcodeConfig;
    msi?: MSIBarcodeConfig;
    upcA?: BarcodeConfig;
    upcE?: BarcodeConfig;
    upcE1?: BarcodeConfig;
    ean13?: BarcodeConfig;
    ean8?: BarcodeConfig;
    pdf417?: PDF417BarcodeConfig;
    pdf417Micro?: BarcodeConfig;
    datamatrix?: DatamatrixBarcodeConfig;
    code25?: BarcodeConfig;
    interleaved25?: BarcodeConfig;
    itf14?: BarcodeConfig;
    iata25?: BarcodeConfig;
    matrix25?: BarcodeConfig;
    datalogic25?: BarcodeConfig;
    coop25?: BarcodeConfig;
    code32?: BarcodeConfig;
    telepen?: BarcodeConfig;
    dotcode?: BarcodeConfig;
    idDocument?: IdDocumentBarcodeConfig;
    databar14?: BarcodeConfig;         
    databarLimited?: BarcodeConfig;
    databarExpanded?: BarcodeConfig;
    postalIMB?: BarcodeConfig;
    postnet?: BarcodeConfig;
    planet?: BarcodeConfig;
    australianPost?: BarcodeConfig;
    royalMail?: BarcodeConfig;
    kix?: BarcodeConfig;
    japanesePost?: BarcodeConfig;
    maxiCode?: BarcodeConfig;
    ocrText?: BarcodeConfig;
    rmqr?: BarcodeConfig;
    pharmacode?: BarcodeConfigWithLength;
    pharmacodeTwoTrack?: BarcodeConfigWithLength;
    upu4State?: BarcodeConfig;
    canadaPost?: BarcodeConfig;
    hanXin?: BarcodeConfig;
    mailmark?: BarcodeConfig;
    cepnet?: BarcodeConfig;
    general?: GeneralSettings;

    constructor(config: Partial<DekoderConfig>) {
      Object.assign(this, config);
    }

    toMap() {
      const map = {
        'Aztec': this.aztec?.toMap(),
        'Aztec Compact': this.aztecCompact?.toMap(),
        'QR': this.qr?.toMap(),
        'QR Micro': this.qrMicro?.toMap(),
        'Code 128': this.code128?.toMap(),
        'Code 93': this.code93?.toMap(),
        'Code 39': this.code39?.toMap(),
        'Codabar': this.codabar?.toMap(),
        'Code 11': this.code11?.toMap(),
        'MSI': this.msi?.toMap(),
        'Upc-A': this.upcA?.toMap(),
        'Upc-E': this.upcE?.toMap(),
        'Upc-E1': this.upcE1?.toMap(),
        'Ean-13': this.ean13?.toMap(),
        'Ean-8': this.ean8?.toMap(),
        'PDF 417': this.pdf417?.toMap(),
        'PDF 417 Micro': this.pdf417Micro?.toMap(),
        'Datamatrix': this.datamatrix?.toMap(),
        'Code 25': this.code25?.toMap(),
        'Interleaved 2 of 5': this.interleaved25?.toMap(),
        'ITF 14': this.itf14?.toMap(),
        'IATA 25': this.iata25?.toMap(),
        'Matrix 25': this.matrix25?.toMap(),
        'Datalogic 25': this.datalogic25?.toMap(),
        'COOP 25': this.coop25?.toMap(),
        'Code 32': this.code32?.toMap(),
        'Telepen': this.telepen?.toMap(),
        'Dotcode': this.dotcode?.toMap(),
        'ID Document': this.idDocument?.toMap(),
        'Databar 14': this.databar14?.toMap(),
        'Databar Limited': this.databarLimited?.toMap(),
        'Databar Expanded': this.databarExpanded?.toMap(),
        'Postal IMB': this.postalIMB?.toMap(),
        'Postnet': this.postnet?.toMap(),
        'Planet': this.planet?.toMap(),
        'Australian Post': this.australianPost?.toMap(),
        'Royal Mail': this.royalMail?.toMap(),
        'KIX': this.kix?.toMap(),
        'Japanese Post': this.japanesePost?.toMap(),
        'MaxiCode': this.maxiCode?.toMap(),
        'OCR Text': this.ocrText?.toMap(),
        'rMQR': this.rmqr?.toMap(),
        'Pharmacode': this.pharmacode?.toMap(),
        'Pharmacode Two-Track': this.pharmacodeTwoTrack?.toMap(),
        'UPU 4-State': this.upu4State?.toMap(),
        'Canada Post': this.canadaPost?.toMap(),
        'Han Xin': this.hanXin?.toMap(),
        'Mailmark': this.mailmark?.toMap(),
        'CEPNet': this.cepnet?.toMap(),
        'general': this.general?.toMap()
      }

      return map;
    }
  }

  export class BarkoderARConfig {
    arMode?: BarkoderARMode;
    resultDisappearanceDelayMs?: number;
    locationTransitionSpeed?: number;
    overlayRefresh?: BarkoderAROverlayRefresh;
    selectedLocationColor?: string;
    nonSelectedLocationColor?: string;
    selectedLocationLineWidth?: number;
    nonSelectedLocationLineWidth?: number;
    locationType?: BarkoderARLocationType;
    doubleTapToFreezeEnabled?: boolean;
    imageResultEnabled?: boolean;
    barcodeThumbnailOnResult?: boolean;
    resultLimit?: number;
    continueScanningOnLimit?: boolean;
    emitResultsAtSessionEndOnly?: boolean;
    returnOnlyMatchedResults?: boolean;
    displayOnlyMatchedResults?: boolean;
    headerHeight?: number;
    headerShowMode?: BarkoderARHeaderShowMode;
    headerMaxTextHeight?: number;
    headerMinTextHeight?: number;
    headerTextColorSelected?: string;
    headerTextColorNonSelected?: string;
    headerHorizontalTextMargin?: number;
    headerVerticalTextMargin?: number;
    headerTextFormat?: string;
    useGyroscope?: boolean;
    hideOutsideScanArea?: boolean;
    cornerRadius?: number;
    scanLayoutAutoAccept?: boolean;
    scanLayoutTextInside?: boolean;
    locationTransitionAcceleration?: number;
    locationTransitionDeceleration?: number;
    appearDurationMs?: number;
    appearStartPercent?: number;
    appearCurve?: number;
    revealMaxSpeedPercent?: number;
    glideMaxJump?: number;
    skipTrackedRegions?: boolean;
    skipRefreshMs?: number;
    skipMaxResults?: number;
    skipMaxSpeedPercent?: number;
    skipLookWhileMoving?: boolean;
    showSkippedShade?: boolean;
    predictionMaxMs?: number;
    decodingTimeoutMs?: number;

    constructor(config: Partial<BarkoderARConfig>) {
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
        "headerTextFormat": this.headerTextFormat,
        "useGyroscope": this.useGyroscope,
        "hideOutsideScanArea": this.hideOutsideScanArea,
        "cornerRadius": this.cornerRadius,
        "scanLayoutAutoAccept": this.scanLayoutAutoAccept,
        "scanLayoutTextInside": this.scanLayoutTextInside,
        "locationTransitionAcceleration": this.locationTransitionAcceleration,
        "locationTransitionDeceleration": this.locationTransitionDeceleration,
        "appearDurationMs": this.appearDurationMs,
        "appearStartPercent": this.appearStartPercent,
        "appearCurve": this.appearCurve,
        "revealMaxSpeedPercent": this.revealMaxSpeedPercent,
        "glideMaxJump": this.glideMaxJump,
        "skipTrackedRegions": this.skipTrackedRegions,
        "skipRefreshMs": this.skipRefreshMs,
        "skipMaxResults": this.skipMaxResults,
        "skipMaxSpeedPercent": this.skipMaxSpeedPercent,
        "skipLookWhileMoving": this.skipLookWhileMoving,
        "showSkippedShade": this.showSkippedShade,
        "predictionMaxMs": this.predictionMaxMs,
        "decodingTimeoutMs": this.decodingTimeoutMs
      };
    }
  }

  export class BarcodeConfig {
    enabled?: boolean;

    constructor(config: Partial<BarcodeConfig>) {
      Object.assign(this, config);
    }

    toMap() {
      const map = {
        "enabled": this.enabled
      }

      return map;
    }
  }

  export class BarcodeConfigWithLength {
    enabled?: boolean;
    minLength?: number;
    maxLength?: number;

    constructor(config: Partial<BarcodeConfigWithLength>) {
      Object.assign(this, config);
    }

    toMap() {
      const map = {
        "enabled": this.enabled,
        "minimumLength": this.minLength,
        "maximumLength": this.maxLength
      }

      return map;
    }

    setLengthRange(minLength: number, maxLength: number) {
      this.minLength = minLength;
      this.maxLength = maxLength;
    }
  }

  export class MSIBarcodeConfig {
    enabled?: boolean;
    minLength?: number;
    maxLength?: number;
    checksum?: MsiChecksumType;

    constructor(config: Partial<MSIBarcodeConfig>) {
      Object.assign(this, config);
    }

    toMap() {
      let map: { [key: string]: any } = {
        "enabled": this.enabled,
        "minimumLength": this.minLength,
        "maximumLength": this.maxLength,
        "checksum": this.checksum
      }

      return map;
    }

    setLengthRange(minLength: number, maxLength: number) {
      this.minLength = minLength;
      this.maxLength = maxLength;
    }
  }

  export class Code39BarcodeConfig {
    enabled?: boolean;
    minLength?: number;
    maxLength?: number;
    checksum?: Code39ChecksumType;

    constructor(config: Partial<Code39BarcodeConfig>) {
      Object.assign(this, config);
    }

    toMap() {
      let map: { [key: string]: any } = {
        "enabled": this.enabled,
        "minimumLength": this.minLength,
        "maximumLength": this.maxLength,
        "checksum": this.checksum
      }

      return map;
    }

    setLengthRange(minLength: number, maxLength: number) {
      this.minLength = minLength;
      this.maxLength = maxLength;
    }
  }

  export class Code11BarcodeConfig {
    enabled?: boolean;
    minLength?: number;
    maxLength?: number;
    checksum?: Code11ChecksumType;

    constructor(config: Partial<Code11BarcodeConfig>) {
      Object.assign(this, config);
    }

    toMap() {
      let map: { [key: string]: any } = {
        "enabled": this.enabled,
        "minimumLength": this.minLength,
        "maximumLength": this.maxLength,
        "checksum": this.checksum
      }

      return map;
    }

    setLengthRange(minLength: number, maxLength: number) {
      this.minLength = minLength;
      this.maxLength = maxLength;
    }
  }

  export class BarcodeConfigWithDpmMode {
    enabled?: boolean;
    dpmMode?: number;
    minLength?: number;
    maxLength?: number;

    constructor(config: Partial<BarcodeConfigWithDpmMode>) {
      Object.assign(this, config);
    }

    toMap() {
      let map: { [key: string]: any } = {
        "enabled": this.enabled,
        "dpmMode": this.dpmMode,
        "minimumLength": this.minLength,
        "maximumLength": this.maxLength,
      }

      return map;
    }

    setLengthRange(minLength: number, maxLength: number) {
      this.minLength = minLength;
      this.maxLength = maxLength;
    }
  }

  // Datamatrix settings with the decoding levels. Can be set where a BarcodeConfigWithDpmMode was (DekoderConfig.datamatrix)
  export class DatamatrixBarcodeConfig {
    enabled?: boolean;
    dpmMode?: number;
    minLength?: number;
    maxLength?: number;
    effort?: number;
    smartGrid?: number;
    deblur?: number;

    constructor(config: Partial<DatamatrixBarcodeConfig>) {
      Object.assign(this, config);
    }

    toMap() {
      let map: { [key: string]: any } = {
        "enabled": this.enabled,
        "dpmMode": this.dpmMode,
        "minimumLength": this.minLength,
        "maximumLength": this.maxLength,
        "effort": this.effort,
        "smartGrid": this.smartGrid,
        "deblur": this.deblur,
      }

      return map;
    }

    setLengthRange(minLength: number, maxLength: number) {
      this.minLength = minLength;
      this.maxLength = maxLength;
    }
  }

  // PDF417 settings with the decoding levels. Can be set where a BarcodeConfig was (DekoderConfig.pdf417)
  export class PDF417BarcodeConfig {
    enabled?: boolean;
    effort?: number;
    deblur?: number;

    constructor(config: Partial<PDF417BarcodeConfig>) {
      Object.assign(this, config);
    }

    toMap() {
      let map: { [key: string]: any } = {
        "enabled": this.enabled,
        "effort": this.effort,
        "deblur": this.deblur,
      }

      return map;
    }
  }

  // Aztec settings with the decoding levels (they apply to Aztec Compact too). Can be set where a BarcodeConfig was
  // (DekoderConfig.aztec)
  export class AztecBarcodeConfig {
    enabled?: boolean;
    smartGrid?: number;
    deblur?: number;

    constructor(config: Partial<AztecBarcodeConfig>) {
      Object.assign(this, config);
    }

    toMap() {
      let map: { [key: string]: any } = {
        "enabled": this.enabled,
        "smartGrid": this.smartGrid,
        "deblur": this.deblur,
      }

      return map;
    }
  }

    export class QRBarcodeConfig {
    enabled?: boolean;
    dpmMode?: number;
    multiPartMerge?: boolean;
    minLength?: number;
    maxLength?: number;
    effort?: number;
    smartGrid?: number;
    deblur?: number;

    constructor(config: Partial<QRBarcodeConfig>) {
      Object.assign(this, config);
    }

    toMap() {
      let map: { [key: string]: any } = {
        "enabled": this.enabled,
        "dpmMode": this.dpmMode,
        "multiPartMerge": this.multiPartMerge,
        "minimumLength": this.minLength,
        "maximumLength": this.maxLength,
        "effort": this.effort,
        "smartGrid": this.smartGrid,
        "deblur": this.deblur,
      }

      return map;
    }

    setLengthRange(minLength: number, maxLength: number) {
      this.minLength = minLength;
      this.maxLength = maxLength;
    }
  }

  export enum IdDocumentMasterChecksumType {
    disabled,
    enabled,
  }

  export class IdDocumentBarcodeConfig {
    enabled?: boolean;
    masterChecksum?: IdDocumentMasterChecksumType;

    constructor(config: Partial<IdDocumentBarcodeConfig>) {
      Object.assign(this, config);
    }

    toMap() {
      let map: { [key: string]: any } = {
        "enabled": this.enabled,
        "masterChecksum": this.masterChecksum
      }

      return map;
    }
  }

  export class GeneralSettings {
    threadsLimit?: number;
    decodingSpeed?: DecodingSpeed;
    roiX?: number;
    roiY?: number;
    roiWidth?: number;
    roiHeight?: number;
    formattingType?: FormattingType;
    encodingCharacterSet?: string;
    upcEanDeblur?: boolean;
    enableMisshaped1D?: boolean;
    maximumResultsCount?: number;
    multicodeCachingDuration?: number;
    multicodeCachingEnabled?: boolean;
    matchFilter?: string;
    returnOnlyMatchedResults?: boolean;
    code128Deblur?: number;
    decodingTimeoutMs?: number;
    scanLayout?: string;

    constructor(config: Partial<GeneralSettings>) {
      Object.assign(this, config);
    }

    toMap() {
      let map: { [key: string]: any } = {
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
        "returnOnlyMatchedResults": this.returnOnlyMatchedResults,
        "code128Deblur": this.code128Deblur,
        "decodingTimeoutMs": this.decodingTimeoutMs,
        "scanLayout": this.scanLayout
      }

      return map;
    }

    setROI(x: number, y: number, width: number, height: number) {
      this.roiX = x;
      this.roiY = y;
      this.roiWidth = width;
      this.roiHeight = height;
    }
  }

  export class BarkoderResult {
    decoderResults: DecoderResult[];
    resultThumbnailsAsBase64?: string[] | null;
    resultImageAsBase64?: string | null;

    constructor(resultMap: Record<string, any>) {
      if (Array.isArray(resultMap['decoderResults'])) {
        this.decoderResults = resultMap['decoderResults'].map((result: any) => new DecoderResult(result));
      } else {
        this.decoderResults = [];
      }

      this.resultThumbnailsAsBase64 = Array.isArray(resultMap['resultThumbnailsAsBase64'])
        ? resultMap['resultThumbnailsAsBase64']
          .map(thumbnail => this.convertToBase64(thumbnail))
          .filter((thumbnail): thumbnail is string => thumbnail !== null)
        : null;

      this.resultImageAsBase64 = this.convertToBase64(resultMap['resultImageAsBase64']);
    }

    private convertToBase64(data: string | null | undefined): string | null {
      return data ? `data:image/jpeg;base64,${data}` : null;
    }
  }

  export class DecoderResult {
    barcodeType: number;
    barcodeTypeName: string;
    binaryDataAsBase64: string;
    textualData: string;
    characterSet?: string | null;
    extra?: Record<string, any> | null;
    mrzImagesAsBase64?: { name: string; base64: string }[];
    locationPoints?: { x: number; y: number }[];
    sadlImageAsBase64?: string | null;
    isMatched: boolean;

    constructor(resultMap: Record<string, any>) {
      this.barcodeType = resultMap['barcodeType'];
      this.barcodeTypeName = resultMap['barcodeTypeName'];
      this.binaryDataAsBase64 = resultMap['binaryDataAsBase64'];
      this.textualData = resultMap['textualData'];
      this.characterSet = resultMap['characterSet'] || null;
      this.extra = 'extra' in resultMap ? JSON.parse(resultMap['extra']) : null;
      this.mrzImagesAsBase64 = Array.isArray(resultMap['mrzImagesAsBase64'])
        ? resultMap['mrzImagesAsBase64'].map((image: { name: string; base64: string }) => ({
          name: image.name,
          base64: `data:image/jpeg;base64,${image.base64}`,
        }))
        : [];
      this.locationPoints = Array.isArray(resultMap['locationPoints'])
      ? resultMap['locationPoints']
      : undefined;

      this.sadlImageAsBase64 = this.convertToBase64(
        resultMap['sadlImageAsBase64'],
      );
      this.isMatched = resultMap['isMatched'];
    }

      private convertToBase64(data: string | null | undefined): string | null {
        return data ? `data:image/jpeg;base64,${data}` : null;
      }
  }

  // The state of the scan layout Reset / Accept buttons, from Barkoder.onScanLayoutStateChanged
  export class BarkoderScanLayoutState {
    // What Accept can do now
    acceptState: BarkoderScanLayoutAcceptState;
    // Whether something of a label is read, so Reset has something to drop
    canReset: boolean;
    // The fields confirmed so far
    fieldsRead: number;
    // All the layout's fields
    fieldCount: number;
    // The ids of the required fields not read yet
    missing: string[];
    // The label collected so far (a layout result), or null
    label: DecoderResult | null;

    constructor(stateMap: Record<string, any>) {
      this.acceptState = stateMap['acceptState'];
      this.canReset = stateMap['canReset'];
      this.fieldsRead = stateMap['fieldsRead'];
      this.fieldCount = stateMap['fieldCount'];
      this.missing = Array.isArray(stateMap['missing']) ? stateMap['missing'] : [];
      this.label = stateMap['label'] ? new DecoderResult(stateMap['label']) : null;
    }
  }

  // The result of an ML model call: the SDK's number and its error text
  export class BarkoderMLModelResult {
    // The SDK's number: an index, a count, 0 for success, or a negative value when the call was refused
    result: number;
    // Why the call was refused; empty when it wasn't
    error: string;

    constructor(resultMap: Record<string, any>) {
      this.result = resultMap['result'];
      this.error = resultMap['error'] ?? '';
    }
  }

  // What Barkoder promises reject with: an Error that also has the error code. code and message stay plain
  // (enumerable) fields, so JSON.stringify(error) still gives { code, message }. It extends Error only at run time:
  // its type keeps just code and message, as in 1.7.2, so code that builds one as an object literal still compiles
  export class BarkoderError extends (Error as unknown as new (message?: string) => {}) {
    code!: string;
    message!: string;

    constructor(jsonString: string) {
      const errorMap: Record<string, any> = JSON.parse(jsonString);

      super(errorMap['message']);
      // Keeps instanceof working (also for subclasses) where classes are compiled down to functions
      Object.setPrototypeOf(this, new.target.prototype);

      Object.defineProperty(this, 'code', { value: errorMap['code'], enumerable: true, writable: true, configurable: true });
      Object.defineProperty(this, 'message', { value: errorMap['message'], enumerable: true, writable: true, configurable: true });
    }
  }

}
