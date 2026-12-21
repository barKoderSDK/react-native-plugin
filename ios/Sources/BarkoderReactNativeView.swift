import BarkoderSDK
import React
import UIKit

// Hosts the BarkoderView of BarkoderReactNativeViewNativeComponent and sends its events to JS. The New
// Architecture shows it inside BarkoderReactNativeViewComponentView, the Old one gets it from
// BarkoderReactNativeViewManager
@objc(BarkoderReactNativeView)
class BarkoderReactNativeView: UIView {

    let barkoderView: BarkoderView

    @objc var onBarkoderConfigCreated: RCTDirectEventBlock?
    @objc var onBarkoderResult: RCTDirectEventBlock?
    @objc var onCloseButtonTapped: RCTDirectEventBlock?
    @objc var onScanLayoutStateChanged: RCTDirectEventBlock?

    @objc var licenseKey: String = "" {
        didSet {
            DispatchQueue.main.async {
                self.barkoderView.config = BarkoderConfig(licenseKey: self.licenseKey) { _ in
                    print("License Info: \(Config.getLicenseInfo())")

                    self.send(self.onBarkoderConfigCreated, [:])
                }
            }
        }
    }

    override init(frame: CGRect) {
        barkoderView = BarkoderView(frame: frame)

        super.init(frame: frame)

        addSubview(barkoderView)

        barkoderView.translatesAutoresizingMaskIntoConstraints = false
        barkoderView.leadingAnchor.constraint(equalTo: leadingAnchor).isActive = true
        barkoderView.trailingAnchor.constraint(equalTo: trailingAnchor).isActive = true
        barkoderView.topAnchor.constraint(equalTo: topAnchor).isActive = true
        barkoderView.bottomAnchor.constraint(equalTo: bottomAnchor).isActive = true
    }

    required init?(coder: NSCoder) {
        fatalError("init(coder:) has not been implemented")
    }

    func sendCloseButtonTapped() {
        send(onCloseButtonTapped, [:])
    }

    func sendScanLayoutStateChanged(_ data: String?) {
        guard let data = data else {
            return
        }

        send(onScanLayoutStateChanged, ["data": data])
    }

    // This view is dropped by a recycled Fabric component view (RN 0.70-0.73): no more events, camera stopped
    @objc func tearDown() {
        onBarkoderConfigCreated = nil
        onBarkoderResult = nil
        onCloseButtonTapped = nil
        onScanLayoutStateChanged = nil
        barkoderView.stopScanning()
    }

    // Events always leave from the main thread, where the New Architecture keeps the view's event emitter
    private func send(_ event: RCTDirectEventBlock?, _ body: [AnyHashable: Any]) {
        if Thread.isMainThread {
            event?(body)
        } else {
            DispatchQueue.main.async {
                event?(body)
            }
        }
    }

}

// Camera scan results of this view
extension BarkoderReactNativeView: BarkoderResultDelegate {

    func scanningFinished(_ decoderResults: [DecoderResult], thumbnails: [UIImage]?, image: UIImage?) {
        guard let barkoderResultsToJsonString = Util.barkoderResultsToJsonString(decoderResults, thumbnails: thumbnails, image: image) else {
            return
        }

        send(onBarkoderResult, ["data": barkoderResultsToJsonString])
    }

}

// Creates the BarkoderReactNativeView in the Old Architecture. The New Architecture uses it too: its props and
// events form the native view config in bridge mode (RN 0.70-0.73, or bridgeless turned off), and Fabric falls back
// to it through the interop layer when BarkoderReactNativeViewComponentView isn't registered (e.g. an RN 0.77+ app
// without dependencyProvider). Keep it while RN < 0.82 is supported. Its methods are in BarkoderReactNativeModule
@objc(BarkoderReactNativeViewManager)
class BarkoderReactNativeViewManager: RCTViewManager {

    override func view() -> UIView! {
        return BarkoderReactNativeView(frame: .zero)
    }

    @objc override static func requiresMainQueueSetup() -> Bool {
        return false
    }

}
