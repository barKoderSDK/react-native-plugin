import { requireNativeComponent } from 'react-native';
import type { HostComponent, ViewProps } from 'react-native';
import type { DirectEventHandler } from 'react-native/Libraries/Types/CodegenTypes';

type BarkoderEmptyEvent = Readonly<{}>;

type BarkoderResultEvent = Readonly<{
  // Scanning results as a JSON string
  data: string;
}>;

type BarkoderScanLayoutStateEvent = Readonly<{
  // The state of the scan layout buttons as a JSON string
  data: string;
}>;

export interface NativeProps extends ViewProps {
  licenseKey: string;
  // Whether licenseKey was given. The New Architecture on iOS gets "" for a missing string prop, and must not
  // create a BarkoderConfig (and fire onBarkoderViewCreated) before the app passes its key
  hasLicenseKey?: boolean;
  onBarkoderConfigCreated?: DirectEventHandler<BarkoderEmptyEvent>;
  onBarkoderResult?: DirectEventHandler<BarkoderResultEvent>;
  onCloseButtonTapped?: DirectEventHandler<BarkoderEmptyEvent>;
  onScanLayoutStateChanged?: DirectEventHandler<BarkoderScanLayoutStateEvent>;
}

// React Native's codegen finds the component by this name and its Babel plugin replaces the export
// below with the generated view config. This function only runs where that plugin doesn't; it avoids
// importing codegenNativeComponent, which React Native 0.70-0.79 export only from a deep path that
// 0.80+ warns about
function codegenNativeComponent<Props extends object>(
  componentName: string,
  _options?: { excludedPlatforms?: ReadonlyArray<'iOS' | 'android'> }
): HostComponent<Props> {
  return requireNativeComponent<Props>(componentName);
}

// iOS is excluded only from React Native's generated component list (RCTThirdPartyFabricComponentsProvider),
// whose reference to the view doesn't link on RN 0.72 with dynamic frameworks; the iOS view registers itself
// instead (BarkoderReactNativeViewComponentView). The C++ props, events and descriptor are still generated
export default codegenNativeComponent<NativeProps>('BarkoderReactNativeView', {
  excludedPlatforms: ['iOS'],
});
