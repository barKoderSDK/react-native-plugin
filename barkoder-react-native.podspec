require "json"

package = JSON.parse(File.read(File.join(__dir__, "package.json")))
folly_compiler_flags = '-DFOLLY_NO_CONFIG -DFOLLY_MOBILE=1 -DFOLLY_USE_LIBCPP=1 -Wno-comma -Wno-shorten-64-to-32'

Pod::Spec.new do |s|
  s.name         = "barkoder-react-native"
  s.version      = package["version"]
  s.summary      = package["description"]
  s.homepage     = package["homepage"]
  s.license      = package["license"]
  s.authors      = package["author"]

  s.platforms    = { :ios => "15.0" }
  # The Swift code is written for Swift 5 language mode; without this an app in Swift 6 mode would build it as Swift 6
  s.swift_version = "5.0"
  s.source       = { :git => "https://barkoder.com.git", :tag => "#{s.version}" }

  s.source_files = "ios/Sources/**/*.{h,m,mm,swift}"
  s.vendored_frameworks = "ios/frameworks/Barkoder.xcframework", "ios/frameworks/BarkoderSDK.xcframework"

  # Minor version of the app's React Native (0.72 -> 72), or nil when it can't be found
  react_native_minor = begin
    rn_package_json = `cd "#{Pod::Config.instance.installation_root}" && node --print "require.resolve('react-native/package.json')" 2>/dev/null`.strip
    JSON.parse(File.read(rn_package_json))["version"].split(".")[1].to_i
  rescue StandardError
    nil
  end

  if react_native_minor == 72 && ENV['RCT_NEW_ARCH_ENABLED'] == '1'
    # React Native 0.72 in the New Architecture: what install_modules_dependencies adds, minus the direct
    # dependencies that define no module on 0.72 (React-Fabric, React-graphics, React-utils and React-debug before
    # 0.72.11, React-jsi with JavaScriptCore). With static libraries CocoaPods refuses them for a Swift pod; their
    # headers still come through React-RCTFabric and React-Codegen
    header_search_paths = ["\"$(PODS_ROOT)/boost\""]
    if ENV['USE_FRAMEWORKS']
      header_search_paths += [
        "\"$(PODS_ROOT)/DoubleConversion\"",
        "\"${PODS_CONFIGURATION_BUILD_DIR}/React-graphics/React_graphics.framework/Headers\"",
        "\"${PODS_CONFIGURATION_BUILD_DIR}/React-graphics/React_graphics.framework/Headers/react/renderer/graphics/platform/ios\"",
        "\"${PODS_CONFIGURATION_BUILD_DIR}/React-Fabric/React_Fabric.framework/Headers\"",
        "\"${PODS_CONFIGURATION_BUILD_DIR}/ReactCommon/ReactCommon.framework/Headers\"",
        "\"${PODS_CONFIGURATION_BUILD_DIR}/ReactCommon/ReactCommon.framework/Headers/react/nativemodule/core\"",
        "\"${PODS_CONFIGURATION_BUILD_DIR}/React-RCTFabric/RCTFabric.framework/Headers\"",
        "\"${PODS_CONFIGURATION_BUILD_DIR}/React-utils/React_utils.framework/Headers\"",
        "\"${PODS_CONFIGURATION_BUILD_DIR}/React-debug/React_debug.framework/Headers\""
      ]
    end
    s.compiler_flags = "$(inherited) #{folly_compiler_flags} -DRCT_NEW_ARCH_ENABLED=1"
    s.pod_target_xcconfig = {
      "HEADER_SEARCH_PATHS" => header_search_paths.join(" "),
      "CLANG_CXX_LANGUAGE_STANDARD" => "c++17",
      "OTHER_CPLUSPLUSFLAGS" => "-DRCT_NEW_ARCH_ENABLED=1 -DFOLLY_NO_CONFIG -DFOLLY_MOBILE=1 -DFOLLY_USE_LIBCPP=1"
    }
    s.dependency "React-Core"
    s.dependency "RCT-Folly"
    s.dependency "React-RCTFabric"
    s.dependency "React-Codegen"
    s.dependency "RCTRequired"
    s.dependency "RCTTypeSafety"
    s.dependency "ReactCommon/turbomodule/bridging"
    s.dependency "ReactCommon/turbomodule/core"
    s.dependency "React-NativeModulesApple"
    s.dependency "Yoga"
  elsif respond_to?(:install_modules_dependencies, true)
    # React Native 0.71+: React Core, plus the codegen, TurboModule and Fabric dependencies in the New Architecture
    install_modules_dependencies(s)
  else
    s.dependency "React-Core"
  end

  # React Native 0.70 in the New Architecture
  if !respond_to?(:install_modules_dependencies, true) && ENV['RCT_NEW_ARCH_ENABLED'] == '1' then
    s.compiler_flags = folly_compiler_flags + " -DRCT_NEW_ARCH_ENABLED=1"
    s.pod_target_xcconfig    = {
        "HEADER_SEARCH_PATHS" => "\"$(PODS_ROOT)/boost\"",
        "OTHER_CPLUSPLUSFLAGS" => "-DFOLLY_NO_CONFIG -DFOLLY_MOBILE=1 -DFOLLY_USE_LIBCPP=1",
        "CLANG_CXX_LANGUAGE_STANDARD" => "c++17"
    }
    s.dependency "React-RCTFabric"
    s.dependency "RCTRequired"
    s.dependency "RCTTypeSafety"
    s.dependency "ReactCommon/turbomodule/core"
  end
end
