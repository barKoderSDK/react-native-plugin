// Without the codegen output (e.g. the pod added by hand while autolinking skips this library, RN 0.76.4+) the
// module stays a regular native module, which the New Architecture reaches through its interop layer
#if defined(RCT_NEW_ARCH_ENABLED) && __has_include(<BarkoderReactNativeSpec/BarkoderReactNativeSpec.h>)

#import <BarkoderReactNativeSpec/BarkoderReactNativeSpec.h>
#import <React/RCTComponentViewFactory.h>

// Written in Swift (BarkoderReactNativeModule.swift)
@interface BarkoderReactNativeModule : NSObject
@end

// New Architecture: makes BarkoderReactNativeModule a TurboModule. JS calls go straight to its Swift methods,
// whose selectors match src/NativeBarkoderReactNativeModule.ts
@interface BarkoderReactNativeModule (TurboModule) <RCTTurboModule>
@end

@implementation BarkoderReactNativeModule (TurboModule)

- (std::shared_ptr<facebook::react::TurboModule>)getTurboModule:
    (const facebook::react::ObjCTurboModule::InitParams &)params
{
  // JS creates this module before it renders a BarkoderView (index.tsx), so the view is registered in time
  static dispatch_once_t onceToken;
  dispatch_once(&onceToken, ^{
    Class viewClass = NSClassFromString(@"BarkoderReactNativeViewComponentView");
    if (viewClass != nil) {
      [[RCTComponentViewFactory currentComponentViewFactory] registerComponentViewClass:viewClass];
    }
  });

  return std::make_shared<facebook::react::NativeBarkoderReactNativeModuleSpecJSI>(params);
}

@end

#endif
