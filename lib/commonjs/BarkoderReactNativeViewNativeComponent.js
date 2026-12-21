"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.default = void 0;
var _reactNative = require("react-native");
// React Native's codegen finds the component by this name and its Babel plugin replaces the export
// below with the generated view config. This function only runs where that plugin doesn't; it avoids
// importing codegenNativeComponent, which React Native 0.70-0.79 export only from a deep path that
// 0.80+ warns about
function codegenNativeComponent(componentName, _options) {
  return (0, _reactNative.requireNativeComponent)(componentName);
}

// iOS is excluded only from React Native's generated component list (RCTThirdPartyFabricComponentsProvider),
// whose reference to the view doesn't link on RN 0.72 with dynamic frameworks; the iOS view registers itself
// instead (BarkoderReactNativeViewComponentView). The C++ props, events and descriptor are still generated
var _default = codegenNativeComponent('BarkoderReactNativeView', {
  excludedPlatforms: ['iOS']
});
exports.default = _default;
//# sourceMappingURL=BarkoderReactNativeViewNativeComponent.js.map