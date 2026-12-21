// Without the codegen output (e.g. the pod added by hand while autolinking skips this library, RN 0.76.4+) Fabric
// shows BarkoderReactNativeViewManager's view through its interop layer instead
#if defined(RCT_NEW_ARCH_ENABLED) && __has_include(<react/renderer/components/BarkoderReactNativeSpec/ComponentDescriptors.h>)

#import <React/RCTComponent.h>
#import <React/RCTViewComponentView.h>

#import <react/renderer/components/BarkoderReactNativeSpec/ComponentDescriptors.h>
#import <react/renderer/components/BarkoderReactNativeSpec/EventEmitters.h>
#import <react/renderer/components/BarkoderReactNativeSpec/Props.h>

using namespace facebook::react;

// Written in Swift (BarkoderReactNativeView.swift)
@interface BarkoderReactNativeView : UIView
@property (nonatomic, copy) NSString *licenseKey;
@property (nonatomic, copy, nullable) RCTDirectEventBlock onBarkoderConfigCreated;
@property (nonatomic, copy, nullable) RCTDirectEventBlock onBarkoderResult;
@property (nonatomic, copy, nullable) RCTDirectEventBlock onCloseButtonTapped;
@property (nonatomic, copy, nullable) RCTDirectEventBlock onScanLayoutStateChanged;
- (void)tearDown;
@end

// New Architecture view of BarkoderReactNativeViewNativeComponent: shows a BarkoderReactNativeView and passes
// its events to the generated event emitter. React Native's generated component list leaves it out
// (excludedPlatforms in the spec); BarkoderReactNativeTurboModule.mm registers it before the first BarkoderView
@interface BarkoderReactNativeViewComponentView : RCTViewComponentView
@end

@implementation BarkoderReactNativeViewComponentView {
  BarkoderReactNativeView *_view;
  BOOL _licenseKeySet;
}

+ (ComponentDescriptorProvider)componentDescriptorProvider
{
  return concreteComponentDescriptorProvider<BarkoderReactNativeViewComponentDescriptor>();
}

// The camera session belongs to one mount, so a view is never reused for another one (honored from RN 0.74;
// older versions recycle anyway, see prepareForRecycle)
+ (BOOL)shouldBeRecycled
{
  return NO;
}

- (instancetype)initWithFrame:(CGRect)frame
{
  if (self = [super initWithFrame:frame]) {
    static const auto defaultProps = std::make_shared<const BarkoderReactNativeViewProps>();
    _props = defaultProps;

    [self createBarkoderView];
  }

  return self;
}

// RN 0.70-0.73 reuse component views even with shouldBeRecycled NO. A reused view must behave like a new one:
// a fresh BarkoderView that gets the licenseKey again (so onBarkoderViewCreated fires), and the old camera stopped
- (void)prepareForRecycle
{
  [super prepareForRecycle];

  [_view tearDown];
  [self createBarkoderView];
}

- (void)createBarkoderView
{
  _view = [[BarkoderReactNativeView alloc] initWithFrame:self.bounds];
  _licenseKeySet = NO;

  __weak __typeof(self) weakSelf = self;
  _view.onBarkoderConfigCreated = ^(NSDictionary *body) {
    [weakSelf sendConfigCreated];
  };
  _view.onBarkoderResult = ^(NSDictionary *body) {
    [weakSelf sendResult:body[@"data"]];
  };
  _view.onCloseButtonTapped = ^(NSDictionary *body) {
    [weakSelf sendCloseButtonTapped];
  };
  _view.onScanLayoutStateChanged = ^(NSDictionary *body) {
    [weakSelf sendScanLayoutStateChanged:body[@"data"]];
  };

  // Replaces (and removes) the previous content view
  self.contentView = _view;
}

- (void)updateProps:(const Props::Shared &)props oldProps:(const Props::Shared &)oldProps
{
  const auto &oldViewProps = *std::static_pointer_cast<const BarkoderReactNativeViewProps>(_props);
  const auto &newViewProps = *std::static_pointer_cast<const BarkoderReactNativeViewProps>(props);

  // The first licenseKey creates the BarkoderConfig, even when it equals the default. A missing licenseKey (which
  // arrives as "") creates none, like the Old Architecture
  if (newViewProps.hasLicenseKey && (!_licenseKeySet || oldViewProps.licenseKey != newViewProps.licenseKey)) {
    _licenseKeySet = YES;
    _view.licenseKey = [NSString stringWithUTF8String:newViewProps.licenseKey.c_str()];
  }

  [super updateProps:props oldProps:oldProps];
}

#pragma mark - Events

- (std::shared_ptr<const BarkoderReactNativeViewEventEmitter>)barkoderEventEmitter
{
  return std::static_pointer_cast<const BarkoderReactNativeViewEventEmitter>(_eventEmitter);
}

- (void)sendConfigCreated
{
  if (auto emitter = [self barkoderEventEmitter]) {
    emitter->onBarkoderConfigCreated({});
  }
}

- (void)sendResult:(NSString *)data
{
  auto emitter = [self barkoderEventEmitter];
  if (!emitter || data == nil) {
    return;
  }

  BarkoderReactNativeViewEventEmitter::OnBarkoderResult event;
  event.data = std::string(data.UTF8String);
  emitter->onBarkoderResult(event);
}

- (void)sendCloseButtonTapped
{
  if (auto emitter = [self barkoderEventEmitter]) {
    emitter->onCloseButtonTapped({});
  }
}

- (void)sendScanLayoutStateChanged:(NSString *)data
{
  auto emitter = [self barkoderEventEmitter];
  if (!emitter || data == nil) {
    return;
  }

  BarkoderReactNativeViewEventEmitter::OnScanLayoutStateChanged event;
  event.data = std::string(data.UTF8String);
  emitter->onScanLayoutStateChanged(event);
}

@end

// The lookup function React Native's generated component list used to call (no longer listed, see above)
extern "C" Class<RCTComponentViewProtocol> BarkoderReactNativeViewCls(void)
{
  return BarkoderReactNativeViewComponentView.class;
}

#endif
