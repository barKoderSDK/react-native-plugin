import React from 'react';
import { ViewStyle } from 'react-native';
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
    ref?: React.RefObject<BarkoderView>;
    /** @deprecated Not used any more; kept so existing code still compiles */
    onDataReturned?: DataReturned;
    onBarkoderConfigCreated?: BarkoderConfigCreated;
    onCloseButtonTapped?: () => void;
};
/**
 * Initializes a new instance of the BarkoderView class.
 */
export declare class BarkoderView extends React.Component<BarkoderReactNativeProps> {
    private _myRef;
    private _barkoder;
    private _onBarkoderConfigCreated;
    private _onBarkoderResult;
    private _onCloseButtonTapped;
    private _onScanLayoutStateChanged;
    componentWillUnmount(): void;
    render(): React.ReactElement;
}
interface ResultCallback {
    (result: Barkoder.BarkoderResult): void;
}
export declare class Barkoder {
    private _barkoderViewRef;
    private _resultCallback;
    private _closeCallback?;
    private _scanLayoutStateCallback?;
    constructor(barkoderViewRef: React.RefObject<any>);
    private _native;
    /** @deprecated Not used any more (results and answers arrive by themselves); kept so existing code still compiles */
    onDataReturned(_event: any): void;
    private _findViewTag;
    private _call;
    private _run;
    _emitResultFromNative: (data: string) => void;
    /**
     * Registers a callback to handle the Close Button tap event during scanning.
     * The callback will be triggered whenever the user presses the Close Button.
     *
     * @param callback - Function to execute when the event fires.
     */
    onCloseButtonTapped(callback: () => void): void;
    _emitCloseFromNative: () => void;
    /**
     * Registers a callback for the state of the scan layout Reset / Accept buttons (scan layouts in AR mode).
     * It's called whenever the buttons' state changes or a field is confirmed, also when the buttons are hidden
     * and with auto accept. Set the buttons up with configureScanLayoutButtons.
     *
     * @param callback - Function that receives the Barkoder.BarkoderScanLayoutState.
     */
    onScanLayoutStateChanged(callback: (state: Barkoder.BarkoderScanLayoutState) => void): void;
    _emitScanLayoutStateFromNative: (data: string) => void;
    /**
     * Retrieves the maximum available zoom factor for the device's camera.
     * @returns A promise that resolves with the maximum zoom factor.
     */
    getMaxZoomFactor(): Promise<number>;
    /**
     * Retrieves the current zoom factor for the device's camera.
     * @returns A promise that resolves with the current zoom factor.
     */
    getCurrentZoomFactor(): Promise<number>;
    /**
     * Sets the zoom factor for the device's camera, adjusting the level of zoom during barcode scanning.
     * @param zoomFactor - The zoom factor to set.
     */
    setZoomFactor(zoomFactor: number): void;
    /**
    * Checks whether the device has a built-in flash (torch) that can be used for illumination during barcode scanning.
    * @returns A promise that resolves with a boolean indicating whether flash is available.
    */
    isFlashAvailable(): Promise<boolean>;
    /**
     * Enables or disables the device's flash (torch) for illumination during barcode scanning.
     * @param enabled - A boolean indicating whether flash should be enabled.
     */
    setFlashEnabled(enabled: boolean): void;
    /**
     * Starts the camera for barcode scanning.
     */
    startCamera(): void;
    /**
     * Halts the barcode scanning process, stopping the camera from capturing and processing barcode information.
     */
    stopScanning(): void;
    /**
     * Initiates the barcode scanning process, allowing the application to detect and decode barcodes from the device's camera feed.
     * @param resultsCallback - The callback function to handle barcode scanning events.
     */
    startScanning(resultsCallback: ResultCallback): void;
    /**
     * Temporarily suspends the barcode scanning process, pausing the camera feed without completely stopping the scanning session.
     */
    pauseScanning(): void;
    /**
     * Freezes the current AR scanning session by capturing a still image from the camera feed.
     * Use only when AR mode is enabled to temporarily freeze the view while keeping overlays visible.
     */
    freezeScanning(): void;
    /**
      * Unfreezes the AR scanning session by removing the still image and reactivating the camera and overlays.
      * Use only when AR mode is enabled to restore the live AR view and continue scanning.
     */
    unfreezeScanning(): void;
    /**
      * Captures the latest camera frame
     */
    captureImage(): void;
    /**
   * Scan barcodes from base64 string image
   * @param base64 - image string.
   * @param resultsCallback - The callback function to handle barcode scanning events.
   */
    scanImage(base64: String, resultsCallback: ResultCallback): void;
    /**
     * Retrieves the resolution for barcode scanning.
     * @returns A promise that resolves with the Barkoder resolution.
     */
    getBarkoderResolution(): Promise<Barkoder.BarkoderResolution>;
    /**
     * Sets the resolution for barcode scanning.
     */
    setBarkoderResolution(barkoderResolution: Barkoder.BarkoderResolution): void;
    /**
     * Sets the style of the visual marker drawn at the center of the Region of Interest (ROI).
     * @param roiCenterMark - The ROI center mark style to set.
     */
    setRoiCenterMark(roiCenterMark: Barkoder.BarkoderRoiCenterMark): void;
    /**
     * Retrieves the style of the visual marker drawn at the center of the Region of Interest (ROI).
     * @returns A promise that resolves with the ROI center mark style.
     */
    getRoiCenterMark(): Promise<Barkoder.BarkoderRoiCenterMark>;
    /**
     * Sets the decoding speed for barcode scanning.
     */
    setDecodingSpeed(decodingSpeed: Barkoder.DecodingSpeed): void;
    /**
     * Sets the formatting type for barcode scanning.
     */
    setFormattingType(formatting: Barkoder.FormattingType): void;
    /**
     * Sets the encoding character set for barcode scanning.
     * @param encodingCharacterSet - The encoding character set to be set.
     */
    setEncodingCharacterSet(encodingCharacterSet: String): void;
    /**
     * Defines the string match filter applied to decoded results.
     * Results expose their match status through `isMatched`.
     * @param matchFilter - The match filter string to set.
     */
    setMatchFilter(matchFilter: string): void;
    /**
     * Controls whether only results matching `matchFilter` are returned.
     * If `false`, all decoded results are returned, including unmatched results.
     * This option only applies when a match filter is active.
     * @param enabled - A boolean indicating whether to return only matched results.
     */
    setReturnOnlyMatchedResults(enabled: boolean): void;
    /**
     * Retrieves the hexadecimal color code representing the line color used to indicate the location of detected barcodes.
     * @returns A promise that resolves with the location line color in hexadecimal format.
     */
    getLocationLineColorHex(): Promise<string>;
    /**
     * Sets the color of the lines used to indicate the location of detected barcodes on the camera feed.
     * @param hexColor - The hexadecimal color value to set.
     * @returns A promise that resolves with a boolean indicating whether the color was successfully set.
     */
    setLocationLineColor(hexColor: String): Promise<boolean>;
    /**
     * Retrieves the current width setting for the lines indicating the location of detected barcodes on the camera feed.
     * @returns A promise that resolves with the location line width.
     */
    getLocationLineWidth(): Promise<number>;
    /**
     * Sets the width of the lines indicating the location of detected barcodes on the camera feed.
     * @param lineWidth - The width of the location line to set.
     */
    setLocationLineWidth(lineWidth: number): void;
    /**
     * Retrieves the hexadecimal color code representing the line color of the Region of Interest (ROI) on the camera preview.
     * @returns A promise that resolves with the ROI line color in hexadecimal format.
     */
    getRoiLineColorHex(): Promise<string>;
    /**
     * Sets the color of the lines outlining the Region of Interest (ROI) for barcode scanning on the camera feed.
     * @param hexColor - The hexadecimal representation of the color.
     * @returns A promise that resolves with a boolean indicating whether the color was successfully set.
     */
    setRoiLineColor(hexColor: String): Promise<boolean>;
    /**
     * Retrieves the current width setting for the lines outlining the Region of Interest (ROI) on the camera preview.
     * @returns A promise that resolves with the ROI line width.
     */
    getRoiLineWidth(): Promise<number>;
    /**
     * Sets the width of the lines outlining the Region of Interest (ROI) for barcode scanning on the camera feed.
     * @param lineWidth - The width of the ROI line to set.
     */
    setRoiLineWidth(lineWidth: number): void;
    /**
     * Retrieves the hexadecimal color code representing the background color of the overlay within the Region of Interest (ROI) on the camera preview.
     * @returns A promise that resolves with the ROI overlay background color in hexadecimal format.
     */
    getRoiOverlayBackgroundColorHex(): Promise<string>;
    /**
     * Sets the background color of the overlay within the Region of Interest (ROI) for barcode scanning on the camera feed.
     * @param hexColor - The hexadecimal color value to set for the ROI overlay background.
     * @returns A promise that resolves with a boolean indicating whether the color was successfully set.
     */
    setRoiOverlayBackgroundColor(hexColor: String): Promise<boolean>;
    /**
     * Checks if the session is closed on result enabled.
     * @returns A promise that resolves with a boolean indicating whether close session on result is enabled.
     */
    isCloseSessionOnResultEnabled(): Promise<boolean>;
    /**
     * Enables or disables the automatic closing of the scanning session upon detecting a barcode result.
     * @param enabled - A boolean indicating whether to enable close session on result.
     */
    setCloseSessionOnResultEnabled(enabled: boolean): void;
    /**
     * Checks if image result is enabled.
     * @returns A promise that resolves with a boolean indicating whether image result is enabled.
     */
    isImageResultEnabled(): Promise<boolean>;
    /**
     * Enables or disables the capturing and processing of image data when a barcode is successfully detected.
     * @param enabled - True to enable image result display, false to disable it.
     */
    setImageResultEnabled(enabled: boolean): void;
    /**
     * Checks if location in image result is enabled.
     * @returns A promise that resolves with a boolean indicating whether location in image result is enabled.
     */
    isLocationInImageResultEnabled(): Promise<boolean>;
    /**
     * Enables or disables the inclusion of barcode location information within the image data result.
     * @param enabled - True to display the location, false to hide it.
     */
    setLocationInImageResultEnabled(enabled: boolean): void;
    /**
     * Retrieves the region of interest (ROI).
     * @returns A promise that resolves with an array representing the region of interest (ROI).
     */
    getRegionOfInterest(): Promise<number[]>;
    /**
     * Defines the Region of Interest (ROI) on the camera preview for barcode scanning, specifying an area where the application focuses on detecting barcodes.
     * @param left - The left coordinate of the ROI.
     * @param top - The top coordinate of the ROI.
     * @param width - The width of the ROI.
     * @param height - The height of the ROI.
     * @returns A promise that resolves with a boolean indicating whether the ROI was successfully set.
     */
    setRegionOfInterest(left: number, top: number, width: number, height: number): Promise<boolean>;
    /**
     * Retrieves the threads limit.
     * @returns {Promise<number>} A promise that resolves with the threads limit.
     */
    getThreadsLimit(): Promise<number>;
    /**
     * Sets the threads limit.
     * @param threadsLimit - The limit for the number of threads to set.
     * @returns {Promise<boolean>} A promise that resolves with a boolean indicating whether the threads limit was successfully set.
     */
    setThreadsLimit(threadsLimit: number): Promise<boolean>;
    /**
     * Checks if location in preview is enabled.
     * @returns {Promise<boolean>} A promise that resolves with a boolean indicating whether location in preview is enabled.
     */
    isLocationInPreviewEnabled(): Promise<boolean>;
    /**
     * Enables or disables the display of barcode location information on the camera preview.
     * @param enabled - True to display the location, false to hide it.
     */
    setLocationInPreviewEnabled(enabled: boolean): void;
    /**
     * Retrieves whether the front camera preview is horizontally mirrored.
     * @returns {Promise<boolean>} A promise that resolves with a boolean indicating whether the preview is mirrored.
     */
    isPreviewMirrored(): Promise<boolean>;
    /**
     * Controls whether the front camera preview is horizontally mirrored.
     * @param enabled - True to mirror the preview, false to disable mirroring.
     */
    setPreviewMirrored(enabled: boolean): void;
    /**
     * Checks if pinch to zoom is enabled.
     * @returns {Promise<boolean>} A promise that resolves with a boolean indicating whether pinch to zoom is enabled.
     */
    isPinchToZoomEnabled(): Promise<boolean>;
    /**
     * Enables or disables the pinch-to-zoom feature for adjusting the zoom level during barcode scanning.
     * @param enabled - True to enable pinch-to-zoom, false to disable it.
     */
    setPinchToZoomEnabled(enabled: boolean): void;
    /**
     * Checks if the region of interest (ROI) is visible.
     * @returns {Promise<boolean>} A promise that resolves with a boolean indicating whether the ROI is visible.
     */
    isRegionOfInterestVisible(): Promise<boolean>;
    /**
     * Sets the visibility of the Region of Interest (ROI) on the camera preview.
     * @param visible - True to make the ROI visible, false to hide it.
     */
    setRegionOfInterestVisible(visible: boolean): void;
    /**
     * Retrieves the value indicating whether a beep sound is played on successful barcode scanning.
     * @returns {Promise<boolean>} A promise that resolves with a boolean indicating whether the beep on success is enabled.
     */
    isBeepOnSuccessEnabled(): Promise<boolean>;
    /**
     * Enables or disables the audible beep sound upon successfully decoding a barcode.
     * @param enabled - True to enable beep sound, false to disable it.
     */
    setBeepOnSuccessEnabled(enabled: boolean): void;
    /**
     * Retrieves the value indicating whether vibration is enabled on successful barcode scanning.
     * @returns {Promise<boolean>} A promise that resolves with a boolean indicating whether vibrate on success is enabled.
     */
    isVibrateOnSuccessEnabled(): Promise<boolean>;
    /**
     * Enables or disables the vibration on successful barcode scanning.
     * @param enabled - True to enable vibration, false to disable it.
     */
    setVibrateOnSuccessEnabled(enabled: boolean): void;
    /**
     * Retrieves the character set used for encoding barcode data.
     * @returns {Promise<string>} A promise that resolves with the encoding character set.
     */
    getEncodingCharacterSet(): Promise<string>;
    /**
     * Retrieves the string match filter applied to decoded results.
     * @returns {Promise<string>} A promise that resolves with the match filter string.
     */
    getMatchFilter(): Promise<string>;
    /**
     * Retrieves whether only results matching `matchFilter` are returned.
     * @returns {Promise<boolean>} A promise that resolves with a boolean indicating if only matched results are returned.
     */
    getReturnOnlyMatchedResults(): Promise<boolean>;
    /**
     * Retrieves the version of the Barkoder SDK.
     * @returns {Promise<string>} A promise that resolves with the version of the Barkoder SDK.
     */
    getVersion(): Promise<string>;
    /**
     * Retrieves the version of the Barkoder library.
     * @returns {Promise<string>} A promise that resolves with the version of the Barkoder library.
     */
    getLibVersion(): Promise<string>;
    /**
     * Retrieves the current decoding speed setting for barcode scanning.
     * @returns {Promise<Barkoder.DecodingSpeed>} A promise that resolves with the decoding speed configuration.
     */
    getDecodingSpeed(): Promise<Barkoder.DecodingSpeed>;
    /**
     * Retrieves the formatting type used for presenting decoded barcode data..
     * @returns {Promise<Barkoder.FormattingType>} A promise that resolves with the formatting type configuration.
     */
    getFormattingType(): Promise<Barkoder.FormattingType>;
    /**
     * Checks if a specific barcode type is enabled.
     * @param barcodeType - The barcode type to check.
     * @returns {Promise<boolean>} A promise that resolves with a boolean indicating whether the barcode type is enabled.
     */
    isBarcodeTypeEnabled(barcodeType: Barkoder.BarcodeType): Promise<boolean>;
    /**
     * Retrieves the length range of the specified barcode type.
     * @param barcodeType - The barcode type to get the length range for.
     * @returns {Promise<number[]>} A promise that resolves with an array representing the length range of the barcode type.
     */
    getBarcodeTypeLengthRange(barcodeType: Barkoder.BarcodeType): Promise<number[]>;
    /**
     * Sets the length range for the specified barcode type.
     * @param barcodeType - The barcode type to set the length range for.
     * @param min - The minimum length of the barcode type.
     * @param max - The maximum length of the barcode type.
     * @returns {Promise<boolean>} A promise that resolves with a boolean indicating whether the length range was successfully set.
     */
    setBarcodeTypeLengthRange(barcodeType: Barkoder.BarcodeType, min: number, max: number): Promise<boolean>;
    /**
     * Configures the Barkoder functionality based on the provided configuration.
     * @param barkoderConfig - The configuration parameters for the Barkoder.
     * @returns {Promise<boolean>} A promise that resolves with a boolean indicating whether the configuration was successful.
     */
    configureBarkoder(barkoderConfig: Barkoder.BarkoderConfig): Promise<boolean>;
    /**
     * Enables or disables the specified barcode type for scanning.
     * @param barcodeType - The barcode type to enable or disable.
     * @param enabled - True to enable the barcode type, false to disable it.
     */
    setBarcodeTypeEnabled(barcodeType: Barkoder.BarcodeType, enabled: boolean): void;
    /**
     * Retrieves the MSI checksum type.
     * @returns {Promise<Barkoder.MsiChecksumType>} A promise that resolves with the checksum type for MSI barcodes.
     */
    getMsiChecksumType(): Promise<Barkoder.MsiChecksumType>;
    /**
    * Set the MSI checksum type.
    * @param msiChecksumType - The MSI checksum type to set.
    */
    setMsiChecksumType(msiChecksumType: Barkoder.MsiChecksumType): void;
    /**
     * Retrieves the checksum type for Code 39 barcodes.
     * @returns {Promise<Barkoder.Code39ChecksumType>} A promise that resolves with the checksum type for Code 39 barcodes.
     */
    getCode39ChecksumType(): Promise<Barkoder.Code39ChecksumType>;
    /**
     * Sets the checksum type for Code 39 barcodes.
     * @param code39ChecksumType - The checksum type to set for Code 39 barcodes.
     */
    setCode39ChecksumType(code39ChecksumType: Barkoder.Code39ChecksumType): void;
    /**
     * Retrieves the Code11 checksum type.
     * @returns {Promise<Barkoder.Code11ChecksumType>} A promise that resolves with the checksum type for Code 11 barcodes.
     */
    getCode11ChecksumType(): Promise<Barkoder.Code11ChecksumType>;
    /**
     * Sets the checksum type for Code 11 barcodes.
     * @param code11ChecksumType - The checksum type to set for Code 11 barcodes.
     */
    setCode11ChecksumType(code11ChecksumType: Barkoder.Code11ChecksumType): void;
    /**
     * Sets the maximum number of results to be returned from barcode scanning.
     * @param maximumResultsCount - The maximum number of results to return.
     */
    setMaximumResultsCount(maximumResultsCount: number): void;
    /**
     * Sets the caching duration (in milliseconds) for multi-code results.
     * @param multicodeCachingDuration - The caching duration (in milliseconds) for multi-code results.
     */
    setMulticodeCachingDuration(multicodeCachingDuration: number): any;
    /**
     * Sets whether multi-code caching is enabled.
     * @param multicodeCachingEnabled - A boolean indicating whether to enable multi-code caching.
     */
    setMulticodeCachingEnabled(multicodeCachingEnabled: boolean): any;
    /**
     * Gets the maximum number of results to be returned from barcode scanning.
     * @returns {Promise<number>} A promise that resolves with the maximum number of results to return.
     */
    getMaximumResultsCount(): Promise<number>;
    /**
  * Retrieves whether Direct Part Marking (DPM) mode for Datamatrix barcodes is enabled
  * @returns {Promise<boolean>} A promise that resolves with a boolean indicating whether DPM mode for Datamatrix barcodes is enabled.
  */
    isDatamatrixDpmModeEnabled(): Promise<boolean>;
    /**
     * Sets whether the Direct Part Marking (DPM) mode for Datamatrix barcodes is enabled.
     * @param enabled - True to enable DPM mode, false to disable it.
     */
    setDatamatrixDpmModeEnabled(enabled: boolean): void;
    /**
  * Retrieves whether Direct Part Marking (DPM) mode for QR barcodes is enabled
  * @returns {Promise<boolean>} A promise that resolves with a boolean indicating whether DPM mode for QR barcodes is enabled.
  */
    isQrDpmModeEnabled(): Promise<boolean>;
    /**
   * Sets whether the QR multi-part merge mode is enabled.
   * @param enabled - True to enable multi-part merge mode, false to disable it.
   */
    setQrMultiPartMergeEnabled(enabled: boolean): void;
    /**
* Retrieves whether the QR multi-part merge mode is enabled
* @returns {Promise<boolean>} A promise that resolves with a boolean indicating whether the QR multi-part merge mode is enabled.
*/
    isQrMultiPartMergeEnabled(): Promise<boolean>;
    /**
   * Sets whether the Direct Part Marking (DPM) mode for QR barcodes is enabled.
   * @param enabled - True to enable DPM mode, false to disable it.
   */
    setQrDpmModeEnabled(enabled: boolean): void;
    /**
  * Retrieves whether Direct Part Marking (DPM) mode for QR Micro barcodes is enabled
  * @returns {Promise<boolean>} A promise that resolves with a boolean indicating whether DPM mode for QR Micro barcodes is enabled.
  */
    isQrMicroDpmModeEnabled(): Promise<boolean>;
    /**
  * Sets whether the Direct Part Marking (DPM) mode for QR Micro barcodes is enabled.
  * @param enabled - True to enable DPM mode, false to disable it.
  */
    setQrMicroDpmModeEnabled(enabled: boolean): void;
    /**
  * Retrieves whether Master checksum is enabled when scanning ID Documents
  * @returns {Promise<boolean>} A promise that resolves with a boolean indicating whether Master checksum is enabled when scanning ID Documents
  */
    isIdDocumentMasterChecksumEnabled(): Promise<boolean>;
    /**
  * Sets whether Master checksum should be requiered when scanning ID Documents
  * @param enabled - True to enable Master checksum, false to disable it.
  */
    setIdDocumentMasterChecksumEnabled(enabled: boolean): void;
    /**
     * Gets the value indicating whether deblurring is enabled for UPC/EAN barcodes.
     * @returns {Promise<boolean>} A promise that resolves with a boolean indicating whether the deblurring feature for UPC/EAN barcodes is enabled.
     */
    isUpcEanDeblurEnabled(): Promise<boolean>;
    /**
     * Sets whether the deblurring feature for UPC/EAN barcodes is enabled.
     * @param enabled - A boolean indicating whether to enable the deblurring feature for UPC/EAN barcodes.
     */
    setUpcEanDeblurEnabled(enabled: boolean): void;
    /**
     * Checks if the detection of misshaped 1D barcodes is enabled.
     * @returns {Promise<boolean>} A promise that resolves with a boolean indicating whether the detection of misshaped 1D barcodes is enabled.
     */
    isMisshaped1DEnabled(): Promise<boolean>;
    /**
     * Sets whether the detection of misshaped 1D barcodes is enabled.
     * @param enabled - A boolean indicating whether to enable the detection of misshaped 1D barcodes.
     */
    setEnableMisshaped1DEnabled(enabled: boolean): void;
    /**
     * Sets whether the barcode thumbnail on result is enabled.
     * @param enabled - A boolean indicating whether to enable the barcode thumbnail on result.
     */
    setBarcodeThumbnailOnResultEnabled(enabled: boolean): void;
    /**
     * Sets the threshold between duplicate scans.
     * @param thresholdBetweenDuplicatesScans - The threshold between duplicate scans.
     */
    setThresholdBetweenDuplicatesScans(thresholdBetweenDuplicatesScans: number): void;
    /**
     * Retrieves the threshold between duplicate scans.
     * @returns {Promise<number>} A promise that resolves with the threshold between duplicate scans.
     */
    getThresholdBetweenDuplicatesScans(): Promise<number>;
    /**
     * Sets how many times the same barcode must be detected before it is returned. Default value is 1.
     * @param resultConfirmationCount - The number of detections required before a barcode is returned.
     */
    setResultConfirmationCount(resultConfirmationCount: number): void;
    /**
     * Retrieves how many times the same barcode must be detected before it is returned.
     * @returns {Promise<number>} A promise that resolves with the number of detections required before a barcode is returned.
     */
    getResultConfirmationCount(): Promise<number>;
    /**
     * Sets the time window (in milliseconds) in which the confirmation detections must occur. Default value is 3000.
     * @param resultConfirmationTimeoutMs - The confirmation time window in milliseconds.
     */
    setResultConfirmationTimeoutMs(resultConfirmationTimeoutMs: number): void;
    /**
     * Retrieves the time window (in milliseconds) in which the confirmation detections must occur.
     * @returns {Promise<number>} A promise that resolves with the confirmation time window in milliseconds.
     */
    getResultConfirmationTimeoutMs(): Promise<number>;
    /**
     * Sets the minimum time (in milliseconds) a barcode must stay in view before it is returned. Default value is 0.
     * @param resultConfirmationMinDurationMs - The minimum confirmation duration in milliseconds.
     */
    setResultConfirmationMinDurationMs(resultConfirmationMinDurationMs: number): void;
    /**
     * Retrieves the minimum time (in milliseconds) a barcode must stay in view before it is returned.
     * @returns {Promise<number>} A promise that resolves with the minimum confirmation duration in milliseconds.
     */
    getResultConfirmationMinDurationMs(): Promise<number>;
    /**
     * Checks if the barcode thumbnail on result is enabled.
     * @returns {Promise<boolean>} A promise that resolves with a boolean indicating whether the barcode thumbnail on result is enabled.
     */
    isBarcodeThumbnailOnResultEnabled(): Promise<boolean>;
    /**
     * Retrieves the caching duration (in milliseconds) for multi-code results.
     * @returns {Promise<number>} A promise that resolves with the caching duration (in milliseconds) for multi-code results.
     */
    getMulticodeCachingDuration(): Promise<number>;
    /**
     * Retrieves whether multi-code caching is enabled.
     * @returns {Promise<boolean>} A promise that resolves with a boolean indicating whether multi-code caching is enabled.
     */
    getMulticodeCachingEnabled(): Promise<boolean>;
    /**
     * Checks if Vehicle Identification Number (VIN) restrictions are enabled.
     * @returns {Promise<boolean>} A promise that resolves with a boolean indicating whether VIN restrictions are enabled.
     */
    isVINRestrictionsEnabled(): Promise<boolean>;
    /**
     * Sets whether Vehicle Identification Number (VIN) restrictions are enabled.
     * @param enabled - A boolean indicating whether to enable VIN restrictions.
     */
    setEnableVINRestrictions(enabled: boolean): void;
    /**
   * Sets whether the UPC-E barcodes should be expanded to UPC-A format.
   * @param enabled - A boolean indicating whether to enable the expansion for UPC-E barcodes.
   */
    setUPCEexpandToUPCA(enabled: boolean): void;
    /**
   * Sets whether the UPC-E1 barcodes should be expanded to UPC-A format.
   * @param enabled - A boolean indicating whether to enable the expansion for UPC-E1 barcodes.
   */
    setUPCE1expandToUPCA(enabled: boolean): void;
    /**
   * Retrieves the hexadecimal color code representing the line color of the scanning indicator on the camera preview.
   * @returns A promise that resolves with the scanning indicator line color in hexadecimal format.
   */
    getScanningIndicatorColorHex(): Promise<string>;
    /**
     * Sets the color of the lines outlining the scanning indicator for barcode scanning on the camera feed.
     * @param hexColor - The hexadecimal representation of the color.
     * @returns A promise that resolves with a boolean indicating whether the color was successfully set.
     */
    setScanningIndicatorColor(hexColor: String): Promise<boolean>;
    /**
   * Retrieves the current width setting for the scanning indicator on the camera preview.
   * @returns A promise that resolves with the scanning indicator width.
   */
    getScanningIndicatorWidth(): Promise<number>;
    /**
     * Sets the width of the scanning indicator for barcode scanning on the camera feed.
     * @param lineWidth - The width of the scanning indicator to set.
     */
    setScanningIndicatorWidth(lineWidth: number): void;
    /**
  * Retrieves the current animation setting for the scanning indicator on the camera preview.
  * @returns A promise that resolves the scanning indicator animaiton.
  */
    getScanningIndicatorAnimation(): Promise<number>;
    /**
     * Sets the animation of the scanning indicator for barcode scanning on the camera feed.
     * @param animation - The animation of the scanning indicator to set.
     */
    setScanningIndicatorAnimation(animation: number): void;
    /**
  * Retrieves if the scanning indicator is set to be always visible on the camera preview.
  * @returns A promise that resolves the scanning indicator always visible state.
  */
    isScanningIndicatorAlwaysVisible(): Promise<boolean>;
    /**
     * Sets the scanning indicator to be always shown on the camera feed.
     * @param value - A boolean indicating whether the scanning indicator should always remain visible.
     */
    setScanningIndicatorAlwaysVisible(value: boolean): void;
    /**
   * Setting custom option.
   * @param string - string value
   * @param int - int value
   */
    setCustomOption(string: String, int: number): void;
    /**
     * Sets the camera's exposure dynamically based on the provided intensity, cycling through predefined compensation values.
     * @param intensity - The integer value for the exposure intensity.
     */
    setDynamicExposure(intensity: number): void;
    /**
     * Cycles through the supplied exposure compensation values.
     * @param values - Exposure compensation offsets, such as [-1, 0, 1]. An empty array stops cycling and resets compensation to zero.
     */
    setExposureCompensationSequence(values: number[]): void;
    /**
     * Sets the camera to use the center of the viewfinder for focus and exposure.
     * @param value - A boolean indicating whether the center of the viewfinder should be used.
     */
    setCentricFocusAndExposure(value: boolean): void;
    /**
     * Sets wheter Composite Mode should be enabled when scanning.
     * @param value - The integer value if composite mode should be enabled.
     */
    setEnableComposite(value: number): void;
    /**
     * Enable or disable video stabilization for smoother video capture.
     * @param value - A boolean indicating whether video stabilization should be enabled/disabled.
     */
    setVideoStabilization(value: boolean): void;
    /**
     * Sets the camera to be used for scanning (back/front).
     * @param value - The value which camera should be used.
     */
    setCamera(value: number): Promise<boolean>;
    /**
     * Enables or disables showing duplicate barcode locations on the preview overlay.
     * @param value - `true` to show duplicates locations, `false` to hide them.
     */
    setShowDuplicatesLocations(value: boolean): void;
    /**
     * Sets the AR mode used for barcode scanning visualization.
     * @param value - AR mode from BarkoderARMode enum.
     */
    setARMode(value: Barkoder.BarkoderARMode): void;
    /**
     * Sets the delay (in milliseconds) after which a detected AR result is removed.
     * @param value - Delay in milliseconds.
     */
    setARResultDisappearanceDelayMs(value: number): void;
    /**
     * Sets the speed of AR location overlay transition.
     * @param value - Numeric speed factor.
     */
    setARLocationTransitionSpeed(value: number): void;
    /**
     * Sets the AR overlay refresh mode.
     * @param value - Overlay refresh mode.
     */
    setAROverlayRefresh(value: Barkoder.BarkoderAROverlayRefresh): void;
    /**
     * Sets the color for selected AR overlay locations.
     * @param hexColor - Color in hexadecimal format (e.g., "#FF0000").
     * @returns A promise resolving to a boolean indicating success.
     */
    setARSelectedLocationColor(hexColor: string): Promise<boolean>;
    /**
     * Sets the color for non-selected AR overlay locations.
     * @param hexColor - Color in hexadecimal format (e.g., "#00FF00").
     * @returns A promise resolving to a boolean indicating success.
     */
    setARNonSelectedLocationColor(hexColor: string): Promise<boolean>;
    /**
     * Sets line width for selected barcode overlay.
     * @param value - Line width.
     */
    setARSelectedLocationLineWidth(value: number): void;
    /**
     * Sets line width for non-selected barcode overlay.
     * @param value - Line width.
     */
    setARNonSelectedLocationLineWidth(value: number): void;
    /**
     * Sets AR location overlay type.
     * @param value - Location overlay type.
     */
    setARLocationType(value: Barkoder.BarkoderARLocationType): void;
    /**
     * Enables or disables double-tap to freeze in AR mode.
     * @param enabled - `true` to enable double-tap freezing.
     */
    setARDoubleTapToFreezeEnabled(enabled: boolean): void;
    /**
     * Enables or disables the capturing and processing of image data when a barcode is selected for AR mode.
     * @param enabled - A boolean indicating whether to enable image result.
     */
    setARImageResultEnabled(enabled: boolean): void;
    /**
     * Enables or disables the barcode thumbnail on result for AR mode.
     * @param enabled - A boolean indicating whether to enable barcode thumbnail on result.
     */
    setARBarcodeThumbnailOnResultEnabled(enabled: boolean): void;
    /**
     * Sets the maximum number of results allowed in a single AR scanning session.
     * @param value - Maximum number of results.
     */
    setARResultLimit(value: number): void;
    /**
     * Sets whether scanning continues when the result limit is reached (only in `.interactiveDisabled` mode).
     * @param value - Boolean indicating whether to continue scanning.
     */
    setARContinueScanningOnLimit(value: boolean): void;
    /**
     * Sets whether results are emitted only at AR session end (or when the limit is reached).
     * @param value - Boolean indicating whether to emit results only at session end.
     */
    setAREmitResultsAtSessionEndOnly(value: boolean): void;
    /**
     * When AR mode is `matchFilter`, controls whether only matched results are returned.
     * If `false`, all detected results are returned, while unmatched results remain marked through `isMatched`.
     * This option only applies when `arMode == matchFilter` and a match filter is active.
     * @param value - Boolean indicating whether to return only matched results.
     */
    setARReturnOnlyMatchedResults(value: boolean): void;
    /**
     * When AR mode is `matchFilter`, controls whether only matched results are displayed.
     * If `false`, all decoded results are displayed, including unmatched results.
     * This option only applies when `arMode == matchFilter` and a match filter is active.
     * @param value - Boolean indicating whether to display only matched results.
     */
    setARDisplayOnlyMatchedResults(value: boolean): void;
    /**
     * Sets height of the AR header label.
     * @param value - Header height.
     */
    setARHeaderHeight(value: number): void;
    /**
     * Sets AR header display mode.
     * @param value - Show mode for header (always, never, onSelected).
     */
    setARHeaderShowMode(value: Barkoder.BarkoderARHeaderShowMode): void;
    /**
     * Sets max height of AR header text.
     * @param value - Maximum text height.
     */
    setARHeaderMaxTextHeight(value: number): void;
    /**
     * Sets min height of AR header text.
     * @param value - Minimum text height.
     */
    setARHeaderMinTextHeight(value: number): void;
    /**
     * Sets the text color for selected barcode headers.
     * @param hexColor - Color in hexadecimal format (e.g., "#FFFFFF").
     * @returns A promise resolving to a boolean indicating success.
     */
    setARHeaderTextColorSelected(hexColor: string): Promise<boolean>;
    /**
     * Sets the text color for non-selected barcode headers.
     * @param hexColor - Color in hexadecimal format (e.g., "#888888").
     * @returns A promise resolving to a boolean indicating success.
     */
    setARHeaderTextColorNonSelected(hexColor: string): Promise<boolean>;
    /**
     * Sets the horizontal margin applied to the header text in AR mode, creating equal padding on both sides.
     * @param value - Horizontal Margin.
     */
    setARHeaderHorizontalTextMargin(value: number): void;
    /**
     * Sets the vertical margin applied to the header text in AR mode, creating equal padding on both sides.
     * @param value - Vertical Margin.
     */
    setARHeaderVerticalTextMargin(value: number): void;
    /**
     * Sets format string for AR header text.
     * @param value - Format string (e.g., "[barcode_text]").
     */
    setARHeaderTextFormat(value: string): void;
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
    configureCloseButton(visible: boolean, positionX: number, positionY: number, iconSize: number, tintColor: string, backgroundColor: string, cornerRadius: number, padding: number, useCustomIcon: boolean, customIcon: string): void;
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
    configureFlashButton(visible: boolean, positionX: number, positionY: number, iconSize: number, tintColor: string, backgroundColor: string, cornerRadius: number, padding: number, useCustomIcon: boolean, customIconFlashOn: string, customIconFlashOff: string): void;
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
    configureZoomButton(visible: boolean, positionX: number, positionY: number, iconSize: number, tintColor: string, backgroundColor: string, cornerRadius: number, padding: number, useCustomIcon: boolean, customIconZoomedIn: string, customIconZoomedOut: string, zoomedInFactor: number, zoomedOutFactor: number): void;
    /**
     * Selects all barcodes that are currently visible in AR mode.
     */
    selectVisibleBarcodes(): void;
    /**
     * Clears the current AR result cache and removes all rendered AR barcode overlays without stopping the camera, ending the scanning session, or emitting results.
     */
    resetARCache(): void;
    /**
     * Retrieves whether showing duplicate barcode locations in the AR view is enabled.
     * @returns A promise that resolves with a boolean indicating if duplicates are shown.
     */
    getShowDuplicatesLocations(): Promise<boolean>;
    /**
     * Retrieves the current AR mode used for barcode scanning.
     * @returns A promise that resolves with the current AR mode.
     */
    getARMode(): Promise<any>;
    /**
     * Retrieves the delay after which AR results disappear once detected.
     * @returns A promise that resolves with the disappearance delay in milliseconds.
     */
    getARResultDisappearanceDelayMs(): Promise<number>;
    /**
     * Retrieves the transition speed for AR barcode location overlays.
     * @returns A promise that resolves with the transition speed value.
     */
    getARLocationTransitionSpeed(): Promise<number>;
    /**
     * Retrieves the AR overlay refresh mode.
     * @returns A promise that resolves with the AR overlay refresh mode.
     */
    getAROverlayRefresh(): Promise<Barkoder.BarkoderAROverlayRefresh>;
    /**
     * Retrieves the color used for selected barcode overlays in AR mode.
     * @returns A promise that resolves with a hex color string.
     */
    getARSelectedLocationColor(): Promise<string>;
    /**
     * Retrieves the color used for non-selected barcode overlays in AR mode.
     * @returns A promise that resolves with a hex color string.
     */
    getARNonSelectedLocationColor(): Promise<string>;
    /**
     * Retrieves the line width for selected barcode overlays in AR mode.
     * @returns A promise that resolves with the selected overlay line width.
     */
    getARSelectedLocationLineWidth(): Promise<number>;
    /**
     * Retrieves the line width for non-selected barcode overlays in AR mode.
     * @returns A promise that resolves with the non-selected overlay line width.
     */
    getARNonSelectedLocationLineWidth(): Promise<number>;
    /**
     * Retrieves the style of AR location overlays (tight, bounding box, none).
     * @returns A promise that resolves with the overlay style.
     */
    getARLocationType(): Promise<Barkoder.BarkoderARLocationType>;
    /**
     * Checks whether double-tap to freeze is enabled in AR mode.
     * @returns A promise that resolves with a boolean indicating if the feature is enabled.
     */
    isARDoubleTapToFreezeEnabled(): Promise<boolean>;
    /**
     * Retrieves whether image result is enabled for AR mode.
     * @returns A promise that resolves with a boolean indicating if the feature is enabled.
     */
    isARImageResultEnabled(): Promise<boolean>;
    /**
     * Retrieves whether barcode thumbnail on result is enabled for AR mode.
     * @returns A promise that resolves with a boolean indicating if the feature is enabled.
     */
    isARBarcodeThumbnailOnResultEnabled(): Promise<boolean>;
    /**
     * Retrieves the maximum number of results allowed in a single AR scanning session.
     * @returns A promise resolving to the maximum result limit.
     */
    getARResultLimit(): Promise<number>;
    /**
     * Retrieves whether scanning continues when the result limit is reached (only in `.interactiveDisabled` mode).
     * @returns A promise resolving to a boolean indicating if continue scanning is enabled.
     */
    getARContinueScanningOnLimit(): Promise<boolean>;
    /**
     * Retrieves whether results are emitted only at AR session end (or when the limit is reached).
     * @returns A promise resolving to a boolean indicating if results emit only at session end.
     */
    getAREmitResultsAtSessionEndOnly(): Promise<boolean>;
    /**
     * Retrieves whether only matched results are returned in AR match filter mode.
     * @returns A promise resolving to a boolean indicating if only matched results are returned.
     */
    getARReturnOnlyMatchedResults(): Promise<boolean>;
    /**
     * Retrieves whether only matched results are displayed in AR match filter mode.
     * @returns A promise resolving to a boolean indicating if only matched results are displayed.
     */
    getARDisplayOnlyMatchedResults(): Promise<boolean>;
    /**
     * Retrieves the header height above barcode in AR mode.
     * @returns A promise that resolves with the header height.
     */
    getARHeaderHeight(): Promise<number>;
    /**
     * Retrieves the header display mode (always, on selected, never).
     * @returns A promise that resolves with the header show mode.
     */
    getARHeaderShowMode(): Promise<Barkoder.BarkoderARHeaderShowMode>;
    /**
     * Retrieves the maximum text height for AR headers.
     * @returns A promise that resolves with the maximum text height.
     */
    getARHeaderMaxTextHeight(): Promise<number>;
    /**
     * Retrieves the minimum text height for AR headers.
     * @returns A promise that resolves with the minimum text height.
     */
    getARHeaderMinTextHeight(): Promise<number>;
    /**
     * Retrieves the header text color for selected barcodes.
     * @returns A promise that resolves with the hex color string.
     */
    getARHeaderTextColorSelected(): Promise<string>;
    /**
     * Retrieves the header text color for non-selected barcodes.
     * @returns A promise that resolves with the hex color string.
     */
    getARHeaderTextColorNonSelected(): Promise<string>;
    /**
     * Retrieves the horizontal margin for AR header text.
     * @returns A promise that resolves with the horizontal margin value.
     */
    getARHeaderHorizontalTextMargin(): Promise<number>;
    /**
     * Retrieves the vertical margin for AR header text.
     * @returns A promise that resolves with the vertical margin value.
     */
    getARHeaderVerticalTextMargin(): Promise<number>;
    /**
     * Retrieves the format string used for AR header text.
     * @returns A promise that resolves with the header text format string.
     */
    getARHeaderTextFormat(): Promise<string>;
    /**
    * Retrieves the power saving mode level.
    * @returns A promise that resolves with the power saving mode level.
    */
    getPowerSavingMode(): Promise<number>;
    /**
    * Power saving mode level. Higher values reduce CPU/battery usage by limiting frame processing. 0 = disabled (no constraints).
    * @param powerSavingMode - The power saving mode level to set.
    */
    setPowerSavingMode(powerSavingMode: number): void;
    /**
    * Retrieves the Device ID.
    * @returns A promise that resolves with the Device ID.
    */
    getDeviceId(): Promise<string>;
    showLogMessages(show: boolean): void;
    /**
     * Sets the corner radius (in points) of everything drawn outside AR mode: barcode locations, frame candidates and the outlines in result images. 0 gives sharp corners. Default is 4.
     * @param cornerRadius - The corner radius in points.
     */
    setLocationCornerRadius(cornerRadius: number): void;
    /**
     * Retrieves the corner radius (in points) of everything drawn outside AR mode.
     * @returns A promise that resolves with the corner radius (in points) of everything drawn outside AR mode.
     */
    getLocationCornerRadius(): Promise<number>;
    /**
     * Shows a gray outline where the decoder sees a barcode it hasn't read yet. The outline appears once the barcode has been seen for about 1 second (camera scanning only).
     * @param showFrameCandidates - A boolean indicating whether to show frame candidates.
     */
    setShowFrameCandidates(showFrameCandidates: boolean): void;
    /**
     * Retrieves whether frame candidates (barcodes seen but not read yet) are shown.
     * @returns A promise that resolves with a boolean indicating whether frame candidates (barcodes seen but not read yet) are shown.
     */
    getShowFrameCandidates(): Promise<boolean>;
    /**
     * Enables or disables auto boost: while the user keeps aiming at a barcode the decoder sees but can't read, some frames decode it with stronger settings.
     * Applies to the whole app. A result from a boosted frame has `extra.boosted == "1"`.
     * @param autoBoostEnabled - A boolean indicating whether to enable auto boost.
     */
    setAutoBoostEnabled(autoBoostEnabled: boolean): void;
    /**
     * Retrieves whether auto boost is enabled.
     * @returns A promise that resolves with a boolean indicating whether auto boost is enabled.
     */
    isAutoBoostEnabled(): Promise<boolean>;
    /**
     * With result confirmation on: a barcode still being confirmed starts its confirmation over when another barcode is read and it hasn't been read for this many milliseconds. 0 turns it off (default).
     * @param resetMs - The time in milliseconds.
     */
    setResultConfirmationResetOnNewBarcodeMs(resetMs: number): void;
    /**
     * Retrieves the time (in milliseconds) after which a barcode still being confirmed starts its confirmation over when another barcode is read.
     * @returns A promise that resolves with the time (in milliseconds) after which a barcode still being confirmed starts its confirmation over when another barcode is read.
     */
    getResultConfirmationResetOnNewBarcodeMs(): Promise<number>;
    /**
     * Sets the scan layout: the layout JSON, or the layout editor's packed form, as one string. An empty string removes the layout.
     * Needs the OCR Text licence and the custom option `enable_ocr_functionality` set to 1. Every label comes back as one result of the `layout` type (barcodeType 44).
     * @param scanLayout - The scan layout as one string.
     */
    setScanLayout(scanLayout: string): void;
    /**
     * Retrieves the scan layout that is set; an empty string when there is none.
     * @returns A promise that resolves with the scan layout that is set; an empty string when there is none.
     */
    getScanLayout(): Promise<string>;
    /**
     * Enables or disables the use of the gyroscope for AR tracking, which helps on fast turns and through blurred frames.
     * @param useGyroscope - A boolean indicating whether to use the gyroscope.
     */
    setARUseGyroscope(useGyroscope: boolean): void;
    /**
     * Retrieves whether the gyroscope is used for AR tracking.
     * @returns A promise that resolves with a boolean indicating whether the gyroscope is used for AR tracking.
     */
    getARUseGyroscope(): Promise<boolean>;
    /**
     * Sets whether a barcode's AR box is hidden while the barcode is outside where the decoder reads (outside the region of interest, off the scan line, or away from the centre with center scan). Default is true.
     * @param hideOutsideScanArea - A boolean indicating whether to hide the box.
     */
    setARHideOutsideScanArea(hideOutsideScanArea: boolean): void;
    /**
     * Retrieves whether a barcode's AR box is hidden while the barcode is outside where the decoder reads.
     * @returns A promise that resolves with a boolean indicating whether a barcode's AR box is hidden while the barcode is outside where the decoder reads.
     */
    getARHideOutsideScanArea(): Promise<boolean>;
    /**
     * Sets the corner radius of the AR boxes in points (scan layout boxes too). 0 gives sharp corners. Default is 4.
     * @param cornerRadius - The corner radius in points.
     */
    setARCornerRadius(cornerRadius: number): void;
    /**
     * Retrieves the corner radius of the AR boxes in points.
     * @returns A promise that resolves with the corner radius of the AR boxes in points.
     */
    getARCornerRadius(): Promise<number>;
    /**
     * Scan layouts in AR mode: returns the label by itself, without Accept / Reset buttons, once every field is confirmed, or 10 seconds after it was first read when its required fields are read.
     * @param autoAccept - A boolean indicating whether to accept labels automatically.
     */
    setARScanLayoutAutoAccept(autoAccept: boolean): void;
    /**
     * Retrieves whether scan layout labels are returned by themselves in AR mode, without Accept / Reset buttons.
     * @returns A promise that resolves with a boolean indicating whether scan layout labels are returned by themselves in AR mode, without Accept / Reset buttons.
     */
    getARScanLayoutAutoAccept(): Promise<boolean>;
    /**
     * Scan layouts in AR mode: writes a text field's value inside its box. False writes it above the box, like a header. Default is true.
     * @param textInside - A boolean indicating whether to write the value inside the box.
     */
    setARScanLayoutTextInside(textInside: boolean): void;
    /**
     * Retrieves whether a scan layout text field's value is written inside its box in AR mode.
     * @returns A promise that resolves with a boolean indicating whether a scan layout text field's value is written inside its box in AR mode.
     */
    getARScanLayoutTextInside(): Promise<boolean>;
    /**
     * Sets how gently an AR box starts gliding (0 to 1). Works like a CSS cubic-bezier curve together with the deceleration.
     * @param acceleration - A value from 0 to 1.
     */
    setARLocationTransitionAcceleration(acceleration: number): void;
    /**
     * Retrieves how gently an AR box starts gliding (0 to 1).
     * @returns A promise that resolves with a value from 0 to 1.
     */
    getARLocationTransitionAcceleration(): Promise<number>;
    /**
     * Sets how gently an AR box stops gliding (0 to 1).
     * @param deceleration - A value from 0 to 1.
     */
    setARLocationTransitionDeceleration(deceleration: number): void;
    /**
     * Retrieves how gently an AR box stops gliding (0 to 1).
     * @returns A promise that resolves with a value from 0 to 1.
     */
    getARLocationTransitionDeceleration(): Promise<number>;
    /**
     * Sets how long a new AR box takes to fade in, in milliseconds.
     * @param appearDurationMs - The duration in milliseconds.
     */
    setARAppearDurationMs(appearDurationMs: number): void;
    /**
     * Retrieves how long a new AR box takes to fade in, in milliseconds.
     * @returns A promise that resolves with the duration in milliseconds.
     */
    getARAppearDurationMs(): Promise<number>;
    /**
     * Sets the size a new AR box starts at, as a percent of the box: above 100 it shrinks onto the barcode, below 100 it grows.
     * @param appearStartPercent - The start size as a percent of the box.
     */
    setARAppearStartPercent(appearStartPercent: number): void;
    /**
     * Retrieves the size a new AR box starts at, as a percent of the box.
     * @returns A promise that resolves with the size a new AR box starts at, as a percent of the box.
     */
    getARAppearStartPercent(): Promise<number>;
    /**
     * Sets how a new AR box settles onto the barcode: 0 smoothstep, 1 linear, 2 to 4 ease-out (quadratic, cubic, quintic).
     * @param appearCurve - The curve, 0 to 4.
     */
    setARAppearCurve(appearCurve: number): void;
    /**
     * Retrieves how a new AR box settles onto the barcode: 0 smoothstep, 1 linear, 2 to 4 ease-out.
     * @returns A promise that resolves with the curve, 0 to 4.
     */
    getARAppearCurve(): Promise<number>;
    /**
     * Sets the camera speed (percent of the image per frame) below which an AR box hidden after a fast move shows again. 0 shows it at once.
     * @param revealMaxSpeed - The speed as a percent of the image per frame.
     */
    setARRevealMaxSpeedPercent(revealMaxSpeed: number): void;
    /**
     * Retrieves the camera speed (percent of the image per frame) below which a hidden AR box shows again.
     * @returns A promise that resolves with the camera speed (percent of the image per frame) below which a hidden AR box shows again.
     */
    getARRevealMaxSpeedPercent(): Promise<number>;
    /**
     * Sets how far (in barcode sizes) an AR box glides to a corrected position; farther, it's drawn anew. 0 never glides.
     * @param glideMaxJump - The distance in barcode sizes.
     */
    setARGlideMaxJump(glideMaxJump: number): void;
    /**
     * Retrieves how far (in barcode sizes) an AR box glides to a corrected position.
     * @returns A promise that resolves with the distance in barcode sizes.
     */
    getARGlideMaxJump(): Promise<number>;
    /**
     * Lets the decoder skip the codes AR tracking holds steadily, so each frame it only looks for new codes (much less work with many codes in view). A skipped code is still read again every `skipRefreshMs`. Default is true.
     * @param skipTrackedRegions - A boolean indicating whether to skip the codes AR tracking holds.
     */
    setARSkipTrackedRegions(skipTrackedRegions: boolean): void;
    /**
     * Retrieves whether the decoder skips the codes AR tracking holds steadily.
     * @returns A promise that resolves with a boolean indicating whether the decoder skips the codes AR tracking holds steadily.
     */
    getARSkipTrackedRegions(): Promise<boolean>;
    /**
     * With the skip on (`setARSkipTrackedRegions`): a skipped code is read again this long after its last read, in milliseconds (give or take a fifth per code). Default is 1500.
     * @param skipRefreshMs - The time in milliseconds.
     */
    setARSkipRefreshMs(skipRefreshMs: number): void;
    /**
     * Retrieves how long after its last read a skipped code is read again, in milliseconds.
     * @returns A promise that resolves with how long after its last read a skipped code is read again, in milliseconds.
     */
    getARSkipRefreshMs(): Promise<number>;
    /**
     * With the skip on: the decoder stops after this many results per frame (only new codes are left to find). 0 keeps 200, as without the skip. Default is 0.
     * @param skipMaxResults - The number of results; 0 for 200.
     */
    setARSkipMaxResults(skipMaxResults: number): void;
    /**
     * Retrieves the decoder's results limit per frame while the skip is on (0: 200).
     * @returns A promise that resolves with the decoder's results limit per frame while the skip is on (0: 200).
     */
    getARSkipMaxResults(): Promise<number>;
    /**
     * With the skip on: codes are skipped only while the camera moves slower than this percent of the image's long side per frame; faster, every code is read. Default is 5.
     * @param skipMaxSpeed - The speed as a percent of the image per frame.
     */
    setARSkipMaxSpeedPercent(skipMaxSpeed: number): void;
    /**
     * Retrieves the camera speed (percent of the image's long side per frame) below which codes are skipped.
     * @returns A promise that resolves with the camera speed (percent of the image's long side per frame) below which codes are skipped.
     */
    getARSkipMaxSpeedPercent(): Promise<number>;
    /**
     * With the skip on: codes are also skipped while the camera moves, as long as their look was confirmed in the last 300 ms (a blurred look isn't, so a fast pan reads them again). False skips them only while the camera is still. Default is false.
     * @param lookWhileMoving - A boolean indicating whether to skip codes while the camera moves.
     */
    setARSkipLookWhileMoving(lookWhileMoving: boolean): void;
    /**
     * Retrieves whether codes are also skipped while the camera moves.
     * @returns A promise that resolves with a boolean indicating whether codes are also skipped while the camera moves.
     */
    getARSkipLookWhileMoving(): Promise<boolean>;
    /**
     * With the skip on: the box of a code the decoder skipped on its last frame is drawn a shade darker. Default is false.
     * @param showSkippedShade - A boolean indicating whether to draw skipped codes a shade darker.
     */
    setARShowSkippedShade(showSkippedShade: boolean): void;
    /**
     * Retrieves whether the box of a skipped code is drawn a shade darker.
     * @returns A promise that resolves with a boolean indicating whether the box of a skipped code is drawn a shade darker.
     */
    getARShowSkippedShade(): Promise<boolean>;
    /**
     * Sets how far ahead (at most, in milliseconds) an AR box is drawn along its motion, making up for the camera's delay. 0 draws it where its camera frame had it. Default is 120.
     * @param predictionMaxMs - The time in milliseconds.
     */
    setARPredictionMaxMs(predictionMaxMs: number): void;
    /**
     * Sets AR mode's decoding timeout in milliseconds: a frame's decode stops after this long. Used instead of the decoder's decoding timeout. 0 means no limit. Default is 400.
     * @param decodingTimeoutMs - The time in milliseconds.
     */
    setARDecodingTimeoutMs(decodingTimeoutMs: number): void;
    /**
     * Retrieves how far ahead (at most, in milliseconds) an AR box is drawn along its motion.
     * @returns A promise that resolves with how far ahead (at most, in milliseconds) an AR box is drawn along its motion.
     */
    getARPredictionMaxMs(): Promise<number>;
    /**
     * Retrieves AR mode's decoding timeout in milliseconds.
     * @returns A promise that resolves with AR mode's decoding timeout in milliseconds.
     */
    getARDecodingTimeoutMs(): Promise<number>;
    /**
     * Sets the QR decoding effort: -1 by decoding speed (default), 0 to 3.
     * @param qrEffort - The level.
     */
    setQrEffort(qrEffort: number): void;
    /**
     * Retrieves the QR decoding effort.
     * @returns A promise that resolves with the QR decoding effort.
     */
    getQrEffort(): Promise<number>;
    /**
     * Sets the QR module grid pass on unread 2D regions: -1 by decoding speed (default), 0 off, 1 to 3.
     * @param qrSmartGrid - The level.
     */
    setQrSmartGrid(qrSmartGrid: number): void;
    /**
     * Retrieves the QR module grid pass level.
     * @returns A promise that resolves with the QR module grid pass level.
     */
    getQrSmartGrid(): Promise<number>;
    /**
     * Sets QR deblurring for blurred symbols: 0 off (default), 1 fast to 3 best and slowest.
     * @param qrDeblur - The level.
     */
    setQrDeblur(qrDeblur: number): void;
    /**
     * Retrieves the QR deblurring level.
     * @returns A promise that resolves with the QR deblurring level.
     */
    getQrDeblur(): Promise<number>;
    /**
     * Sets the Datamatrix decoding effort: -1 by decoding speed (default), 0 to 2.
     * @param datamatrixEffort - The level.
     */
    setDatamatrixEffort(datamatrixEffort: number): void;
    /**
     * Retrieves the Datamatrix decoding effort.
     * @returns A promise that resolves with the Datamatrix decoding effort.
     */
    getDatamatrixEffort(): Promise<number>;
    /**
     * Sets the Datamatrix module grid pass on unread 2D regions: -1 by decoding speed (default), 0 off, 1 to 3.
     * @param datamatrixSmartGrid - The level.
     */
    setDatamatrixSmartGrid(datamatrixSmartGrid: number): void;
    /**
     * Retrieves the Datamatrix module grid pass level.
     * @returns A promise that resolves with the Datamatrix module grid pass level.
     */
    getDatamatrixSmartGrid(): Promise<number>;
    /**
     * Sets Datamatrix deblurring for blurred symbols: 0 off (default), 1 fast to 3 best and slowest.
     * @param datamatrixDeblur - The level.
     */
    setDatamatrixDeblur(datamatrixDeblur: number): void;
    /**
     * Retrieves the Datamatrix deblurring level.
     * @returns A promise that resolves with the Datamatrix deblurring level.
     */
    getDatamatrixDeblur(): Promise<number>;
    /**
     * Sets the PDF417 decoding effort (also MicroPDF417): -1 by decoding speed (default), 0 to 3.
     * @param pdf417Effort - The level.
     */
    setPdf417Effort(pdf417Effort: number): void;
    /**
     * Retrieves the PDF417 decoding effort.
     * @returns A promise that resolves with the PDF417 decoding effort.
     */
    getPdf417Effort(): Promise<number>;
    /**
     * Sets PDF417 deblurring for blurred symbols: 0 off (default), 1 fast to 3 best and slowest.
     * @param pdf417Deblur - The level.
     */
    setPdf417Deblur(pdf417Deblur: number): void;
    /**
     * Retrieves the PDF417 deblurring level.
     * @returns A promise that resolves with the PDF417 deblurring level.
     */
    getPdf417Deblur(): Promise<number>;
    /**
     * Sets the Aztec module grid pass on unread 2D regions (also Aztec Compact): -1 by decoding speed (default), 0 off, 1 to 3.
     * @param aztecSmartGrid - The level.
     */
    setAztecSmartGrid(aztecSmartGrid: number): void;
    /**
     * Retrieves the Aztec module grid pass level.
     * @returns A promise that resolves with the Aztec module grid pass level.
     */
    getAztecSmartGrid(): Promise<number>;
    /**
     * Sets Aztec deblurring for blurred symbols (also Aztec Compact): 0 off (default), 1 to 2 best and slowest.
     * @param aztecDeblur - The level.
     */
    setAztecDeblur(aztecDeblur: number): void;
    /**
     * Retrieves the Aztec deblurring level.
     * @returns A promise that resolves with the Aztec deblurring level.
     */
    getAztecDeblur(): Promise<number>;
    /**
     * Sets Code 128 deblurring: 0 off, 1 fast, 2 normal, 3 slow.
     * @param code128Deblur - The level.
     */
    setCode128Deblur(code128Deblur: number): void;
    /**
     * Sets the decoding timeout in milliseconds: a frame's decode stops after this long. 0 means no limit (default). AR mode uses setARDecodingTimeoutMs instead.
     * @param decodingTimeoutMs - The time in milliseconds.
     */
    setDecodingTimeoutMs(decodingTimeoutMs: number): void;
    /**
     * Retrieves the Code 128 deblurring level.
     * @returns A promise that resolves with the Code 128 deblurring level.
     */
    getCode128Deblur(): Promise<number>;
    /**
     * Retrieves the decoding timeout in milliseconds.
     * @returns A promise that resolves with the decoding timeout in milliseconds.
     */
    getDecodingTimeoutMs(): Promise<number>;
    /**
     * Checks a scan layout without setting it.
     * @param layout - The scan layout as one string.
     * @returns A promise that resolves with an empty string when the layout can be used, otherwise with what's wrong with it.
     */
    checkScanLayout(layout: string): Promise<string>;
    /**
     * Drops the scan layout label being collected; the next frame starts a new one. In AR mode this is the Reset button.
     */
    resetScanLayout(): void;
    /**
     * Returns the scan layout label collected so far (once its required fields are read) and starts the next one.
     * In AR mode this is the Accept button.
     */
    acceptScanLayout(): void;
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
    configureScanLayoutButtons(options?: {
        visible?: boolean;
        frame?: {
            x: number;
            y: number;
            width: number;
            height: number;
        };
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
    }): void;
    /**
     * Meters auto exposure on the middle of the region of interest instead of the camera's own metering.
     * @param sizePercent - The metered area as a percent of the region (for example 30). 0 turns it off (default).
     */
    setRoiExposureMetering(sizePercent: number): void;
    /**
     * Sets the OCR Text recognition languages, for example ["en", "de"]; the order is the priority. An empty array uses the recognizer's defaults. `getAvailableTextLanguages` lists the codes this build accepts.
     * @param languages - Language codes.
     */
    setOcrTextLanguages(languages: string[]): void;
    /**
     * Retrieves the OCR Text recognition languages.
     * @returns A promise that resolves with the language codes.
     */
    getOcrTextLanguages(): Promise<string[]>;
    /**
     * Retrieves the OCR Text recognition languages this build can read, the codes `setOcrTextLanguages` accepts. Empty without the OCR Text decoder.
     * @returns A promise that resolves with the language codes.
     */
    getAvailableTextLanguages(): Promise<string[]>;
    /**
     * Adds an ML model (a .bkm file) for the given type from a file path.
     * @param type - The model type.
     * @param path - The path of the model file.
     * @param name - Optional name for the model.
     * @returns A promise that resolves with a Barkoder.BarkoderMLModelResult: `result` is the model's index within its type, -1 refused, -2 a model of another type; `error` has the reason.
     */
    addMLModelFile(type: Barkoder.BarkoderMLModelType, path: string, name?: string): Promise<Barkoder.BarkoderMLModelResult>;
    /**
     * Adds an ML model for the given type from its bytes.
     * @param type - The model type.
     * @param base64 - The model's bytes as a Base64 string.
     * @param name - Optional name for the model.
     * @returns A promise that resolves with a Barkoder.BarkoderMLModelResult, like addMLModelFile.
     */
    addMLModelData(type: Barkoder.BarkoderMLModelType, base64: string, name?: string): Promise<Barkoder.BarkoderMLModelResult>;
    /**
     * Adds every ML model of the given type in a folder.
     * @param type - The model type.
     * @param path - The path of the folder.
     * @returns A promise that resolves with a Barkoder.BarkoderMLModelResult: `result` is how many models of that type are now available, -1 when the folder can't be read; `error` lists the refused files.
     */
    addMLModelFolder(type: Barkoder.BarkoderMLModelType, path: string): Promise<Barkoder.BarkoderMLModelResult>;
    /**
     * Selects the ML model of the given type by its index (0 = the built-in default).
     * @param type - The model type.
     * @param index - The model's index within its type.
     * @returns A promise that resolves with a Barkoder.BarkoderMLModelResult: `result` 0, or -1 with the reason in `error` (the current model stays selected).
     */
    setMLModel(type: Barkoder.BarkoderMLModelType, index: number): Promise<Barkoder.BarkoderMLModelResult>;
    /**
     * Selects the ML model of the given type by its name.
     * @param type - The model type.
     * @param name - The model's name.
     * @returns A promise that resolves with a Barkoder.BarkoderMLModelResult, like setMLModel.
     */
    setMLModelByName(type: Barkoder.BarkoderMLModelType, name: string): Promise<Barkoder.BarkoderMLModelResult>;
    /**
     * Retrieves how many ML models of the given type there are (built-in plus added).
     * @param type - The model type.
     * @returns A promise that resolves with the number of models.
     */
    getMLModelCount(type: Barkoder.BarkoderMLModelType): Promise<number>;
    /**
     * Retrieves information about the ML model of the given type at the given index (name, source, state, ...).
     * @param type - The model type.
     * @param index - The model's index within its type.
     * @returns A promise that resolves with the model's information, or null for a wrong index.
     */
    getMLModelInfo(type: Barkoder.BarkoderMLModelType, index: number): Promise<Record<string, any> | null>;
    /**
     * Retrieves the index of the selected ML model of the given type (0 = the built-in default, -1 when there is no model of that type).
     * @param type - The model type.
     * @returns A promise that resolves with the index of the selected model.
     */
    getMLModel(type: Barkoder.BarkoderMLModelType): Promise<number>;
    /**
     * Sets how a 1D barcode type is read: the SDK's choice (default), by segments, along lines, or both. Barcode types that aren't 1D ignore it. UPC-A / UPC-E / UPC-E1 / EAN-13 / EAN-8, ITF / ITF-14 and Code 39 / Code 32 share one decoder each, which uses the union of their methods.
     * @param barcodeType - The barcode type.
     * @param method - How it's read.
     */
    setBarcodeTypeDecodingMethod(barcodeType: Barkoder.BarcodeType, method: Barkoder.BarkoderDecodingMethod): void;
    /**
     * Retrieves how a 1D barcode type is read.
     * @param barcodeType - The barcode type.
     * @returns A promise that resolves with the Barkoder.BarkoderDecodingMethod.
     */
    getBarcodeTypeDecodingMethod(barcodeType: Barkoder.BarcodeType): Promise<Barkoder.BarkoderDecodingMethod>;
    /**
     * Sets a custom option of the barKoder lib whose value is text (setCustomOption is for numbers).
     * @param option - The option's name.
     * @param value - Its text.
     * @returns A promise that resolves with 0, or -1 when this lib doesn't know the option.
     */
    setCustomOptionString(option: string, value: string): Promise<number>;
    /**
     * Retrieves the text of a custom option set with setCustomOptionString; empty when the option isn't known or set.
     * @param option - The option's name.
     * @returns A promise that resolves with the option's text.
     */
    getCustomOptionString(option: string): Promise<string>;
    /**
     * Sets a global option of the barKoder lib; it applies to every scanner in the app.
     * @param option - The option.
     * @param value - Its value.
     * @returns A promise that resolves with the lib's result code.
     */
    setGlobalOption(option: Barkoder.BarkoderGlobalOption, value: number): Promise<number>;
    /**
     * Retrieves a global option of the barKoder lib.
     * @param option - The option.
     * @returns A promise that resolves with the option's value.
     */
    getGlobalOption(option: Barkoder.BarkoderGlobalOption): Promise<number>;
    /**
     * Adds an ML model shipped inside the app: on Android a file in android/app/src/main/assets, on iOS a file in the app
     * bundle (Copy Bundle Resources); the path is relative to those (for example "models/my_model.bkm").
     * @param type - The model type.
     * @param path - The path in the app's assets / bundle.
     * @param name - Optional name for the model.
     * @returns A promise that resolves with a Barkoder.BarkoderMLModelResult, like addMLModelFile.
     */
    addMLModelAsset(type: Barkoder.BarkoderMLModelType, path: string, name?: string): Promise<Barkoder.BarkoderMLModelResult>;
    /**
     * Adds every ML model of the given type in a folder shipped inside the app (as addMLModelAsset: android/app/src/main/assets
     * on Android, the app bundle on iOS).
     * @param type - The model type.
     * @param path - The folder's path in the app's assets / bundle.
     * @returns A promise that resolves with a Barkoder.BarkoderMLModelResult, like addMLModelFolder.
     */
    addMLModelAssets(type: Barkoder.BarkoderMLModelType, path: string): Promise<Barkoder.BarkoderMLModelResult>;
}
export declare namespace Barkoder {
    export enum DecodingSpeed {
        fast = 0,
        normal = 1,
        slow = 2,
        rigorous = 3
    }
    export enum FormattingType {
        disabled = 0,
        automatic = 1,
        gs1 = 2,
        aamva = 3,
        sadl = 4,
        bcbp = 5
    }
    export enum MsiChecksumType {
        disabled = 0,
        mod10 = 1,
        mod11 = 2,
        mod1010 = 3,
        mod1110 = 4,
        mod11IBM = 5,
        mod1110IBM = 6
    }
    export enum Code39ChecksumType {
        disabled = 0,
        enabled = 1
    }
    export enum Code11ChecksumType {
        disabled = 0,
        single = 1,
        double = 2
    }
    export enum BarkoderCameraPosition {
        BACK = 0,
        FRONT = 1
    }
    export enum BarkoderResolution {
        HD = 0,
        FHD = 1,
        UHD = 2
    }
    export enum BarkoderRoiCenterMark {
        none = 0,
        crosshair = 1,
        point = 2
    }
    export enum BarkoderARMode {
        off = 0,
        interactiveDisabled = 1,
        interactiveEnabled = 2,
        nonInteractive = 3,
        matchFilter = 4
    }
    export enum BarkoderAROverlayRefresh {
        smooth = 0,
        normal = 1
    }
    export enum BarkoderARLocationType {
        none = 0,
        tight = 1,
        boundingBox = 2
    }
    export enum BarkoderARHeaderShowMode {
        never = 0,
        always = 1,
        onSelected = 2
    }
    export enum BarcodeType {
        aztec = 0,
        aztecCompact = 1,
        qr = 2,
        qrMicro = 3,
        code128 = 4,
        code93 = 5,
        code39 = 6,
        codabar = 7,
        code11 = 8,
        msi = 9,
        upcA = 10,
        upcE = 11,
        upcE1 = 12,
        ean13 = 13,
        ean8 = 14,
        pdf417 = 15,
        pdf417Micro = 16,
        datamatrix = 17,
        code25 = 18,
        interleaved25 = 19,
        itf14 = 20,
        iata25 = 21,
        matrix25 = 22,
        datalogic25 = 23,
        coop25 = 24,
        code32 = 25,
        telepen = 26,
        dotcode = 27,
        idDocument = 28,
        databar14 = 29,
        databarLimited = 30,
        databarExpanded = 31,
        postalIMB = 32,
        postnet = 33,
        planet = 34,
        australianPost = 35,
        royalMail = 36,
        kix = 37,
        japanesePost = 38,
        maxiCode = 39,
        ocrText = 40,
        rmqr = 41,
        pharmacode = 42,
        pharmacodeTwoTrack = 43,
        upu4State = 44,
        canadaPost = 45,
        hanXin = 46,
        mailmark = 47,
        cepnet = 48
    }
    export enum BarkoderScanLayoutAcceptState {
        waiting = 0,
        required = 1,
        complete = 2
    }
    export enum BarkoderMLModelType {
        locator = 0,
        mrzOcr = 1
    }
    export enum BarkoderDecodingMethod {
        automatic = 0,
        segmented = 1,
        line = 2,
        lineAndSegmented = 3
    }
    export enum BarkoderGlobalOption {
        mlInputSizeFast = 7,
        mlInputSizeNormal = 8,
        mlInputSizeSlow = 9,
        mlInputSizeRigorous = 10,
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
        constructor(config: Partial<BarkoderConfig>);
        toJsonString(): string;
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
        constructor(config: Partial<DekoderConfig>);
        toMap(): {
            Aztec: {
                [key: string]: any;
            } | undefined;
            'Aztec Compact': {
                enabled: boolean | undefined;
            } | undefined;
            QR: {
                [key: string]: any;
            } | undefined;
            'QR Micro': {
                [key: string]: any;
            } | undefined;
            'Code 128': {
                enabled: boolean | undefined;
                minimumLength: number | undefined;
                maximumLength: number | undefined;
            } | undefined;
            'Code 93': {
                enabled: boolean | undefined;
                minimumLength: number | undefined;
                maximumLength: number | undefined;
            } | undefined;
            'Code 39': {
                [key: string]: any;
            } | undefined;
            Codabar: {
                enabled: boolean | undefined;
                minimumLength: number | undefined;
                maximumLength: number | undefined;
            } | undefined;
            'Code 11': {
                [key: string]: any;
            } | undefined;
            MSI: {
                [key: string]: any;
            } | undefined;
            'Upc-A': {
                enabled: boolean | undefined;
            } | undefined;
            'Upc-E': {
                enabled: boolean | undefined;
            } | undefined;
            'Upc-E1': {
                enabled: boolean | undefined;
            } | undefined;
            'Ean-13': {
                enabled: boolean | undefined;
            } | undefined;
            'Ean-8': {
                enabled: boolean | undefined;
            } | undefined;
            'PDF 417': {
                [key: string]: any;
            } | undefined;
            'PDF 417 Micro': {
                enabled: boolean | undefined;
            } | undefined;
            Datamatrix: {
                [key: string]: any;
            } | undefined;
            'Code 25': {
                enabled: boolean | undefined;
            } | undefined;
            'Interleaved 2 of 5': {
                enabled: boolean | undefined;
            } | undefined;
            'ITF 14': {
                enabled: boolean | undefined;
            } | undefined;
            'IATA 25': {
                enabled: boolean | undefined;
            } | undefined;
            'Matrix 25': {
                enabled: boolean | undefined;
            } | undefined;
            'Datalogic 25': {
                enabled: boolean | undefined;
            } | undefined;
            'COOP 25': {
                enabled: boolean | undefined;
            } | undefined;
            'Code 32': {
                enabled: boolean | undefined;
            } | undefined;
            Telepen: {
                enabled: boolean | undefined;
            } | undefined;
            Dotcode: {
                enabled: boolean | undefined;
            } | undefined;
            'ID Document': {
                [key: string]: any;
            } | undefined;
            'Databar 14': {
                enabled: boolean | undefined;
            } | undefined;
            'Databar Limited': {
                enabled: boolean | undefined;
            } | undefined;
            'Databar Expanded': {
                enabled: boolean | undefined;
            } | undefined;
            'Postal IMB': {
                enabled: boolean | undefined;
            } | undefined;
            Postnet: {
                enabled: boolean | undefined;
            } | undefined;
            Planet: {
                enabled: boolean | undefined;
            } | undefined;
            'Australian Post': {
                enabled: boolean | undefined;
            } | undefined;
            'Royal Mail': {
                enabled: boolean | undefined;
            } | undefined;
            KIX: {
                enabled: boolean | undefined;
            } | undefined;
            'Japanese Post': {
                enabled: boolean | undefined;
            } | undefined;
            MaxiCode: {
                enabled: boolean | undefined;
            } | undefined;
            'OCR Text': {
                enabled: boolean | undefined;
            } | undefined;
            rMQR: {
                enabled: boolean | undefined;
            } | undefined;
            Pharmacode: {
                enabled: boolean | undefined;
                minimumLength: number | undefined;
                maximumLength: number | undefined;
            } | undefined;
            'Pharmacode Two-Track': {
                enabled: boolean | undefined;
                minimumLength: number | undefined;
                maximumLength: number | undefined;
            } | undefined;
            'UPU 4-State': {
                enabled: boolean | undefined;
            } | undefined;
            'Canada Post': {
                enabled: boolean | undefined;
            } | undefined;
            'Han Xin': {
                enabled: boolean | undefined;
            } | undefined;
            Mailmark: {
                enabled: boolean | undefined;
            } | undefined;
            CEPNet: {
                enabled: boolean | undefined;
            } | undefined;
            general: {
                [key: string]: any;
            } | undefined;
        };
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
        constructor(config: Partial<BarkoderARConfig>);
        toMap(): {
            arMode: BarkoderARMode | undefined;
            resultDisappearanceDelayMs: number | undefined;
            locationTransitionSpeed: number | undefined;
            overlayRefresh: BarkoderAROverlayRefresh | undefined;
            selectedLocationColor: string | undefined;
            nonSelectedLocationColor: string | undefined;
            selectedLocationLineWidth: number | undefined;
            nonSelectedLocationLineWidth: number | undefined;
            locationType: BarkoderARLocationType | undefined;
            doubleTapToFreezeEnabled: boolean | undefined;
            imageResultEnabled: boolean | undefined;
            barcodeThumbnailOnResult: boolean | undefined;
            resultLimit: number | undefined;
            continueScanningOnLimit: boolean | undefined;
            emitResultsAtSessionEndOnly: boolean | undefined;
            returnOnlyMatchedResults: boolean | undefined;
            displayOnlyMatchedResults: boolean | undefined;
            headerHeight: number | undefined;
            headerShowMode: BarkoderARHeaderShowMode | undefined;
            headerMaxTextHeight: number | undefined;
            headerMinTextHeight: number | undefined;
            headerTextColorSelected: string | undefined;
            headerTextColorNonSelected: string | undefined;
            headerHorizontalTextMargin: number | undefined;
            headerVerticalTextMargin: number | undefined;
            headerTextFormat: string | undefined;
            useGyroscope: boolean | undefined;
            hideOutsideScanArea: boolean | undefined;
            cornerRadius: number | undefined;
            scanLayoutAutoAccept: boolean | undefined;
            scanLayoutTextInside: boolean | undefined;
            locationTransitionAcceleration: number | undefined;
            locationTransitionDeceleration: number | undefined;
            appearDurationMs: number | undefined;
            appearStartPercent: number | undefined;
            appearCurve: number | undefined;
            revealMaxSpeedPercent: number | undefined;
            glideMaxJump: number | undefined;
            skipTrackedRegions: boolean | undefined;
            skipRefreshMs: number | undefined;
            skipMaxResults: number | undefined;
            skipMaxSpeedPercent: number | undefined;
            skipLookWhileMoving: boolean | undefined;
            showSkippedShade: boolean | undefined;
            predictionMaxMs: number | undefined;
            decodingTimeoutMs: number | undefined;
        };
    }
    export class BarcodeConfig {
        enabled?: boolean;
        constructor(config: Partial<BarcodeConfig>);
        toMap(): {
            enabled: boolean | undefined;
        };
    }
    export class BarcodeConfigWithLength {
        enabled?: boolean;
        minLength?: number;
        maxLength?: number;
        constructor(config: Partial<BarcodeConfigWithLength>);
        toMap(): {
            enabled: boolean | undefined;
            minimumLength: number | undefined;
            maximumLength: number | undefined;
        };
        setLengthRange(minLength: number, maxLength: number): void;
    }
    export class MSIBarcodeConfig {
        enabled?: boolean;
        minLength?: number;
        maxLength?: number;
        checksum?: MsiChecksumType;
        constructor(config: Partial<MSIBarcodeConfig>);
        toMap(): {
            [key: string]: any;
        };
        setLengthRange(minLength: number, maxLength: number): void;
    }
    export class Code39BarcodeConfig {
        enabled?: boolean;
        minLength?: number;
        maxLength?: number;
        checksum?: Code39ChecksumType;
        constructor(config: Partial<Code39BarcodeConfig>);
        toMap(): {
            [key: string]: any;
        };
        setLengthRange(minLength: number, maxLength: number): void;
    }
    export class Code11BarcodeConfig {
        enabled?: boolean;
        minLength?: number;
        maxLength?: number;
        checksum?: Code11ChecksumType;
        constructor(config: Partial<Code11BarcodeConfig>);
        toMap(): {
            [key: string]: any;
        };
        setLengthRange(minLength: number, maxLength: number): void;
    }
    export class BarcodeConfigWithDpmMode {
        enabled?: boolean;
        dpmMode?: number;
        minLength?: number;
        maxLength?: number;
        constructor(config: Partial<BarcodeConfigWithDpmMode>);
        toMap(): {
            [key: string]: any;
        };
        setLengthRange(minLength: number, maxLength: number): void;
    }
    export class DatamatrixBarcodeConfig {
        enabled?: boolean;
        dpmMode?: number;
        minLength?: number;
        maxLength?: number;
        effort?: number;
        smartGrid?: number;
        deblur?: number;
        constructor(config: Partial<DatamatrixBarcodeConfig>);
        toMap(): {
            [key: string]: any;
        };
        setLengthRange(minLength: number, maxLength: number): void;
    }
    export class PDF417BarcodeConfig {
        enabled?: boolean;
        effort?: number;
        deblur?: number;
        constructor(config: Partial<PDF417BarcodeConfig>);
        toMap(): {
            [key: string]: any;
        };
    }
    export class AztecBarcodeConfig {
        enabled?: boolean;
        smartGrid?: number;
        deblur?: number;
        constructor(config: Partial<AztecBarcodeConfig>);
        toMap(): {
            [key: string]: any;
        };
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
        constructor(config: Partial<QRBarcodeConfig>);
        toMap(): {
            [key: string]: any;
        };
        setLengthRange(minLength: number, maxLength: number): void;
    }
    export enum IdDocumentMasterChecksumType {
        disabled = 0,
        enabled = 1
    }
    export class IdDocumentBarcodeConfig {
        enabled?: boolean;
        masterChecksum?: IdDocumentMasterChecksumType;
        constructor(config: Partial<IdDocumentBarcodeConfig>);
        toMap(): {
            [key: string]: any;
        };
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
        constructor(config: Partial<GeneralSettings>);
        toMap(): {
            [key: string]: any;
        };
        setROI(x: number, y: number, width: number, height: number): void;
    }
    export class BarkoderResult {
        decoderResults: DecoderResult[];
        resultThumbnailsAsBase64?: string[] | null;
        resultImageAsBase64?: string | null;
        constructor(resultMap: Record<string, any>);
        private convertToBase64;
    }
    export class DecoderResult {
        barcodeType: number;
        barcodeTypeName: string;
        binaryDataAsBase64: string;
        textualData: string;
        characterSet?: string | null;
        extra?: Record<string, any> | null;
        mrzImagesAsBase64?: {
            name: string;
            base64: string;
        }[];
        locationPoints?: {
            x: number;
            y: number;
        }[];
        sadlImageAsBase64?: string | null;
        isMatched: boolean;
        constructor(resultMap: Record<string, any>);
        private convertToBase64;
    }
    export class BarkoderScanLayoutState {
        acceptState: BarkoderScanLayoutAcceptState;
        canReset: boolean;
        fieldsRead: number;
        fieldCount: number;
        missing: string[];
        label: DecoderResult | null;
        constructor(stateMap: Record<string, any>);
    }
    export class BarkoderMLModelResult {
        result: number;
        error: string;
        constructor(resultMap: Record<string, any>);
    }
    const BarkoderError_base: new (message?: string) => {};
    export class BarkoderError extends BarkoderError_base {
        code: string;
        message: string;
        constructor(jsonString: string);
    }
    export {};
}
export {};
//# sourceMappingURL=index.d.ts.map