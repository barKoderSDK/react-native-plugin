import type { HostComponent, ViewProps } from 'react-native';
import type { DirectEventHandler } from 'react-native/Libraries/Types/CodegenTypes';
type BarkoderEmptyEvent = Readonly<{}>;
type BarkoderResultEvent = Readonly<{
    data: string;
}>;
export interface NativeProps extends ViewProps {
    licenseKey: string;
    hasLicenseKey?: boolean;
    onBarkoderConfigCreated?: DirectEventHandler<BarkoderEmptyEvent>;
    onBarkoderResult?: DirectEventHandler<BarkoderResultEvent>;
    onCloseButtonTapped?: DirectEventHandler<BarkoderEmptyEvent>;
}
declare const _default: HostComponent<NativeProps>;
export default _default;
//# sourceMappingURL=BarkoderReactNativeViewNativeComponent.d.ts.map