#import <React/RCTViewManager.h>

// Props and events of BarkoderReactNativeViewManager (BarkoderReactNativeView.swift): the Old Architecture view, also
// the New Architecture's native view config in bridge mode and its interop fallback. Needed on every RN version,
// 0.82+ too: apps that load the package's lib/ build get the view through requireNativeComponent, whose view config
// comes from this manager even in bridgeless mode
@interface RCT_EXTERN_MODULE(BarkoderReactNativeViewManager, RCTViewManager)

RCT_EXPORT_VIEW_PROPERTY(licenseKey, NSString)
// Only the New Architecture view reads it; declared here so this view config matches the generated one
RCT_CUSTOM_VIEW_PROPERTY(hasLicenseKey, BOOL, UIView)
{
}
RCT_EXPORT_VIEW_PROPERTY(onBarkoderConfigCreated, RCTDirectEventBlock)
RCT_EXPORT_VIEW_PROPERTY(onBarkoderResult, RCTDirectEventBlock)
RCT_EXPORT_VIEW_PROPERTY(onCloseButtonTapped, RCTDirectEventBlock)
RCT_EXPORT_VIEW_PROPERTY(onScanLayoutStateChanged, RCTDirectEventBlock)

@end
