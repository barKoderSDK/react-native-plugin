import BarkoderSDK
import UIKit
import Foundation
import React

// The TurboModule behind the Barkoder JS class (a regular native module in the Old Architecture).
// Every method gets the native tag of a BarkoderView and acts on that view
@objc(BarkoderReactNativeModule)
class BarkoderReactNativeModule: NSObject {

    // Set by React Native (Old Architecture, and New Architecture from about RN 0.73): finds a view by its tag
    @objc var viewRegistry_DEPRECATED: RCTViewRegistry?

    // Set by React Native. The only way to find views on RN 0.70 New Architecture, which sets no view registry
    @objc var bridge: RCTBridge?

    @objc static func requiresMainQueueSetup() -> Bool {
        return false
    }

    @objc
    func startScanning(_ node: NSNumber) {
        getReactNativeView(node: node) { rnView in
            do {
                // Results go to the view, so the JS of that view gets them
                try rnView.barkoderView.startScanning(rnView)
            } catch let error {
                print("BarkoderReactNativeModule startScanning: \(error)")
            }
        }
    }

    @objc
    func stopScanning(
        _ node: NSNumber
    ) {
        getBarkoderView(node: node) { barkoderView in
            barkoderView.stopScanning()
        }
    }
    
    @objc
    func pauseScanning(
        _ node: NSNumber
    ) {
        getBarkoderView(node: node) { barkoderView in
            barkoderView.pauseScanning()
        }
    }
  
  @objc
  func freezeScanning(
      _ node: NSNumber
  ) {
    getBarkoderView(node: node) { barkoderView in
      barkoderView.freezeScanning()
    }
  }
  
  @objc
  func unfreezeScanning(
      _ node: NSNumber
  ) {
    getBarkoderView(node: node) { barkoderView in
      barkoderView.unfreezeScanning()
    }
  }
  
  @objc
  func captureImage(
      _ node: NSNumber
  ) {
    getBarkoderView(node: node) { barkoderView in
      barkoderView.captureImage()
    }
  }
  
  @objc
  func scanImage(
    _ node: NSNumber,
    base64 arg: NSString,
    resolve resolver: @escaping RCTPromiseResolveBlock,
    reject rejecter: @escaping RCTPromiseRejectBlock
  ) {
    
    getBarkoderView(node: node, rejecter: rejecter) { barkoderView in
      let base64Image = arg as String
      
      guard let imageData = Data(base64Encoded: base64Image, options: .ignoreUnknownCharacters),
            let image = UIImage(data: imageData) else {
        self.handleBarkoderError(BarkoderReactNativeErrors.IMAGE_NOT_DECODED, rejecter: rejecter)
        return
      }
      
      //      DispatchQueue.main.async {
      guard let config = barkoderView.config else {
        self.handleBarkoderError(BarkoderReactNativeErrors.CALL_FAILED, rejecter: rejecter)
        return
      }
      
      BarkoderHelper.scanImage(image, bkdConfig: config, resultDelegate: ImageScanResultDelegate(resolver: resolver))
      //      }
    }
    
  }
    
    @objc
    func startCamera(
        _ node: NSNumber
    ) {
        getBarkoderView(node: node) { barkoderView in
            barkoderView.startCamera()
        }
    }
    
    @objc
    func isFlashAvailable(
        _ node: NSNumber,
        resolve resolver: @escaping RCTPromiseResolveBlock,
        reject rejecter: @escaping RCTPromiseRejectBlock
    ) {
        getBarkoderView(node: node, rejecter: rejecter) { barkoderView in
            barkoderView.isFlashAvailable({ flashAvailable in
                resolver(flashAvailable)
            })
        }
    }
    
    @objc
    func setFlashEnabled(
        _ node: NSNumber,
        enabled arg: Bool
    ) {
        getBarkoderView(node: node) { barkoderView in
            barkoderView.setFlash(arg)
        }
    }

    @objc
    func setPreviewMirrored(
      _ node: NSNumber,
      enabled arg: Bool
    ) {
      getBarkoderView(node: node) { barkoderView in
         barkoderView.previewMirrored = arg
      }
    }

    @objc
    func isPreviewMirrored(
      _ node: NSNumber,
      resolve resolver: @escaping RCTPromiseResolveBlock,
      reject rejecter: @escaping RCTPromiseRejectBlock
    ) {
      getBarkoderView(node: node, rejecter: rejecter) { barkoderView in
         resolver(barkoderView.previewMirrored)
      }
    }
    
    @objc
    func getMaxZoomFactor(
        _ node: NSNumber,
        resolve resolver: @escaping RCTPromiseResolveBlock,
        reject rejecter: @escaping RCTPromiseRejectBlock
    ) {
        getBarkoderView(node: node, rejecter: rejecter) { barkoderView in
            barkoderView.getMaxZoomFactor { maxZoomFactor in
                resolver(maxZoomFactor)
            }
        }
    }
  
    @objc
    func getCurrentZoomFactor(
        _ node: NSNumber,
        resolve resolver: @escaping RCTPromiseResolveBlock,
        reject rejecter: @escaping RCTPromiseRejectBlock
    ) {
        getBarkoderView(node: node, rejecter: rejecter) { barkoderView in
            resolver(barkoderView.getCurrentZoomFactor())
        }
    }
    
    @objc
    func setZoomFactor(
        _ node: NSNumber,
        zoomFactor arg: NSNumber
    ) {
        getBarkoderView(node: node) { barkoderView in
            barkoderView.setZoomFactor(Float(truncating: arg))
        }
    }
    
    @objc
    func setLocationLineWidth(
        _ node: NSNumber,
        lineWidth arg: NSNumber
    ) {
        getBarkoderView(node: node) { barkoderView in
            barkoderView.config?.locationLineWidth = Float(truncating: arg)
        }
    }
    
    @objc
    func getLocationLineColorHex(
        _ node: NSNumber,
        resolve resolver: @escaping RCTPromiseResolveBlock,
        reject rejecter: @escaping RCTPromiseRejectBlock
    ) {
        getBarkoderView(node: node, rejecter: rejecter) { barkoderView in
            resolver(barkoderView.config?.locationLineColor.toHex())
        }
    }
    
    @objc
    func setLocationLineColor(
        _ node: NSNumber,
        hexColor arg: NSString,
        resolve resolver: @escaping RCTPromiseResolveBlock,
        reject rejecter: @escaping RCTPromiseRejectBlock
    ) {
        guard let uiColor = Util.initColorWith(hexString: arg as String) else  {
            self.handleBarkoderError(BarkoderReactNativeErrors.COLOR_NOT_SET, rejecter: rejecter)

            return
        }
        
        getBarkoderView(node: node, rejecter: rejecter) { barkoderView in
            barkoderView.config?.locationLineColor = uiColor
            resolver(true)
        }
    }
    
    @objc
    func setRoiLineColor(
        _ node: NSNumber,
        hexColor arg: NSString,
        resolve resolver: @escaping RCTPromiseResolveBlock,
        reject rejecter: @escaping RCTPromiseRejectBlock
    ) {
        guard let uiColor = Util.initColorWith(hexString: arg as String) else  {
            self.handleBarkoderError(BarkoderReactNativeErrors.COLOR_NOT_SET, rejecter: rejecter)
            
            return
        }
        
        getBarkoderView(node: node, rejecter: rejecter) { barkoderView in
            barkoderView.config?.roiLineColor = uiColor
            resolver(true)
        }
    }
    
    @objc
    func setRoiLineWidth(
        _ node: NSNumber,
        lineWidth arg: NSNumber
    ) {
        getBarkoderView(node: node) { barkoderView in
            barkoderView.config?.roiLineWidth = Float(truncating: arg)
        }
    }
    
    @objc
    func setRoiOverlayBackgroundColor(
        _ node: NSNumber,
        hexColor arg: NSString,
        resolve resolver: @escaping RCTPromiseResolveBlock,
        reject rejecter: @escaping RCTPromiseRejectBlock
    ) {
        guard let uiColor = Util.initColorWith(hexString: arg as String) else  {
            self.handleBarkoderError(BarkoderReactNativeErrors.COLOR_NOT_SET, rejecter: rejecter)

            return
        }

        getBarkoderView(node: node, rejecter: rejecter) { barkoderView in
            barkoderView.config?.roiOverlayBackgroundColor = uiColor
            resolver(true)
        }
    }
    
    @objc
    func setCloseSessionOnResultEnabled(
        _ node: NSNumber,
        enabled arg: Bool
    ) {
        getBarkoderView(node: node) { barkoderView in
            barkoderView.config?.closeSessionOnResultEnabled = arg
        }
    }
    
    @objc
    func setImageResultEnabled(
        _ node: NSNumber,
        enabled arg: Bool
    ) {
        getBarkoderView(node: node) { barkoderView in
            barkoderView.config?.imageResultEnabled = arg
        }
    }
    
    @objc
    func setLocationInImageResultEnabled(
        _ node: NSNumber,
        enabled arg: Bool
    ) {
        getBarkoderView(node: node) { barkoderView in
            barkoderView.config?.locationInImageResultEnabled = arg
        }
    }
    
    @objc
    func setLocationInPreviewEnabled(
        _ node: NSNumber,
        enabled arg: Bool
    ) {
        getBarkoderView(node: node) { barkoderView in
            barkoderView.config?.locationInPreviewEnabled = arg
        }
    }
    
    @objc
    func setPinchToZoomEnabled(
        _ node: NSNumber,
        enabled arg: Bool
    ) {
        getBarkoderView(node: node) { barkoderView in
            barkoderView.config?.pinchToZoomEnabled = arg
        }
    }
    
    @objc
    func setRegionOfInterestVisible(
        _ node: NSNumber,
        visible arg: Bool
    ) {
        getBarkoderView(node: node) { barkoderView in
            barkoderView.config?.regionOfInterestVisible = arg
        }
    }
    
    @objc
    func setRegionOfInterest(
        _ node: NSNumber,
        left: NSNumber,
        top: NSNumber,
        width: NSNumber,
        height: NSNumber,
        resolve resolver: @escaping RCTPromiseResolveBlock,
        reject rejecter: @escaping RCTPromiseRejectBlock
    ) {
        guard let leftValue = left as? CGFloat,
              let topValue = top as? CGFloat,
              let widthValue = width as? CGFloat,
              let heightValue = height as? CGFloat else {
            self.handleBarkoderError(BarkoderReactNativeErrors.ROI_NOT_SET, rejecter: rejecter)

            return
        }
        
        
        getBarkoderView(node: node, rejecter: rejecter) { barkoderView in
            let roi = CGRect(
                x: leftValue,
                y: topValue,
                width: widthValue,
                height: heightValue
            )

            do {
                try barkoderView.config?.setRegionOfInterest(roi)
                resolver(true)
            } catch {
                self.handleBarkoderError(BarkoderReactNativeErrors.ROI_NOT_SET, rejecter: rejecter)
            }
        }
    }
    
    @objc
    func setBeepOnSuccessEnabled(
        _ node: NSNumber,
        enabled arg: Bool
    ) {
        getBarkoderView(node: node) { barkoderView in
            barkoderView.config?.beepOnSuccessEnabled = arg
        }
    }
    
    @objc
    func setVibrateOnSuccessEnabled(
        _ node: NSNumber,
        enabled arg: Bool
    ) {
        getBarkoderView(node: node) { barkoderView in
            barkoderView.config?.vibrateOnSuccessEnabled = arg
        }
    }
    
    @objc
    func getEncodingCharacterSet(
        _ node: NSNumber,
        resolve resolver: @escaping RCTPromiseResolveBlock,
        reject rejecter: @escaping RCTPromiseRejectBlock
    ) {
        getBarkoderView(node: node, rejecter: rejecter) { barkoderView in
            resolver(barkoderView.config?.decoderConfig?.encodingCharacterSet)
        }
    }

    @objc
    func getMatchFilter(
        _ node: NSNumber,
        resolve resolver: @escaping RCTPromiseResolveBlock,
        reject rejecter: @escaping RCTPromiseRejectBlock
    ) {
        getBarkoderView(node: node, rejecter: rejecter) { barkoderView in
            resolver(barkoderView.config?.decoderConfig?.matchFilter)
        }
    }

    @objc
    func getReturnOnlyMatchedResults(
        _ node: NSNumber,
        resolve resolver: @escaping RCTPromiseResolveBlock,
        reject rejecter: @escaping RCTPromiseRejectBlock
    ) {
        getBarkoderView(node: node, rejecter: rejecter) { barkoderView in
            resolver(barkoderView.config?.decoderConfig?.returnOnlyMatchedResults)
        }
    }
    
    @objc
    func getDecodingSpeed(
        _ node: NSNumber,
        resolve resolver: @escaping RCTPromiseResolveBlock,
        reject rejecter: @escaping RCTPromiseRejectBlock
    ) {
        getBarkoderView(node: node, rejecter: rejecter) { barkoderView in
            resolver(barkoderView.config?.decoderConfig?.decodingSpeed.rawValue)
        }
    }
    
    @objc
    func getFormattingType(
        _ node: NSNumber,
        resolve resolver: @escaping RCTPromiseResolveBlock,
        reject rejecter: @escaping RCTPromiseRejectBlock
    ) {
        getBarkoderView(node: node, rejecter: rejecter) { barkoderView in
            resolver(barkoderView.config?.decoderConfig?.formatting.rawValue)
        }
    }
    
    @objc
    func getLocationLineWidth(
        _ node: NSNumber,
        resolve resolver: @escaping RCTPromiseResolveBlock,
        reject rejecter: @escaping RCTPromiseRejectBlock
    ) {
        getBarkoderView(node: node, rejecter: rejecter) { barkoderView in
            resolver(barkoderView.config?.locationLineWidth)
        }
    }
    
    @objc
    func getRoiLineColorHex(
        _ node: NSNumber,
        resolve resolver: @escaping RCTPromiseResolveBlock,
        reject rejecter: @escaping RCTPromiseRejectBlock
    ) {
        getBarkoderView(node: node, rejecter: rejecter) { barkoderView in
            resolver(barkoderView.config?.roiLineColor.toHex())
        }
    }
    
    @objc
    func getRoiLineWidth(
        _ node: NSNumber,
        resolve resolver: @escaping RCTPromiseResolveBlock,
        reject rejecter: @escaping RCTPromiseRejectBlock
    ) {
        getBarkoderView(node: node, rejecter: rejecter) { barkoderView in
            resolver(barkoderView.config?.roiLineWidth)
        }
    }
    
    @objc
    func getRoiOverlayBackgroundColorHex(
        _ node: NSNumber,
        resolve resolver: @escaping RCTPromiseResolveBlock,
        reject rejecter: @escaping RCTPromiseRejectBlock
    ) {
        getBarkoderView(node: node, rejecter: rejecter) { barkoderView in
            resolver(barkoderView.config?.roiOverlayBackgroundColor.toHex())
        }
    }
    
    @objc
    func isCloseSessionOnResultEnabled(
        _ node: NSNumber,
        resolve resolver: @escaping RCTPromiseResolveBlock,
        reject rejecter: @escaping RCTPromiseRejectBlock
    ) {
        getBarkoderView(node: node, rejecter: rejecter) { barkoderView in
            resolver(barkoderView.config?.closeSessionOnResultEnabled)
        }
    }
    
    @objc
    func isImageResultEnabled(
        _ node: NSNumber,
        resolve resolver: @escaping RCTPromiseResolveBlock,
        reject rejecter: @escaping RCTPromiseRejectBlock
    ) {
        getBarkoderView(node: node, rejecter: rejecter) { barkoderView in
            resolver(barkoderView.config?.imageResultEnabled)
        }
    }
    
    @objc
    func isLocationInImageResultEnabled(
        _ node: NSNumber,
        resolve resolver: @escaping RCTPromiseResolveBlock,
        reject rejecter: @escaping RCTPromiseRejectBlock
    ) {
        getBarkoderView(node: node, rejecter: rejecter) { barkoderView in
            resolver(barkoderView.config?.locationInImageResultEnabled)
        }
    }
    
    @objc
    func getRegionOfInterest(
        _ node: NSNumber,
        resolve resolver: @escaping RCTPromiseResolveBlock,
        reject rejecter: @escaping RCTPromiseRejectBlock
    ) {
        getBarkoderView(node: node, rejecter: rejecter) { barkoderView in
            guard let roi = barkoderView.config?.getRegionOfInterest() else {
                self.handleBarkoderError(BarkoderReactNativeErrors.ROI_NOT_SET, rejecter: rejecter)

                return
            }
            resolver([roi.minX, roi.minY, roi.width, roi.height])
        }
    }
    
    @objc
    func getThreadsLimit(
        _ node: NSNumber,
        resolve resolver: @escaping RCTPromiseResolveBlock,
        reject rejecter: @escaping RCTPromiseRejectBlock
    ) {
        getBarkoderView(node: node, rejecter: rejecter) { barkoderView in
            guard let threadsLimit = barkoderView.config?.getThreadsLimit() else {
                self.handleBarkoderError(BarkoderReactNativeErrors.THREADS_LIMIT_NOT_SET, rejecter: rejecter)

                return
            }
            resolver(threadsLimit)
        }
    }
    
    @objc
    func setThreadsLimit(
        _ node: NSNumber,
        threadsLimit: NSNumber,
        resolve resolver: @escaping RCTPromiseResolveBlock,
        reject rejecter: @escaping RCTPromiseRejectBlock
    ) {
        getBarkoderView(node: node, rejecter: rejecter) { barkoderView in
            do {
                try barkoderView.config?.setThreadsLimit(Int(truncating: threadsLimit))
                resolver(true)
            } catch {
                self.handleBarkoderError(BarkoderReactNativeErrors.THREADS_LIMIT_NOT_SET, rejecter: rejecter)
            }
        }
    }
    
    @objc
    func isLocationInPreviewEnabled(
        _ node: NSNumber,
        resolve resolver: @escaping RCTPromiseResolveBlock,
        reject rejecter: @escaping RCTPromiseRejectBlock
    ) {
        getBarkoderView(node: node, rejecter: rejecter) { barkoderView in
            resolver(barkoderView.config?.locationInPreviewEnabled)
        }
    }
    
    @objc
    func isPinchToZoomEnabled(
        _ node: NSNumber,
        resolve resolver: @escaping RCTPromiseResolveBlock,
        reject rejecter: @escaping RCTPromiseRejectBlock
    ) {
        getBarkoderView(node: node, rejecter: rejecter) { barkoderView in
            resolver(barkoderView.config?.pinchToZoomEnabled)
        }
    }
    
    @objc
    func isRegionOfInterestVisible(
        _ node: NSNumber,
        resolve resolver: @escaping RCTPromiseResolveBlock,
        reject rejecter: @escaping RCTPromiseRejectBlock
    ) {
        getBarkoderView(node: node, rejecter: rejecter) { barkoderView in
            resolver(barkoderView.config?.regionOfInterestVisible)
        }
    }
    
    @objc
    func isBeepOnSuccessEnabled(
        _ node: NSNumber,
        resolve resolver: @escaping RCTPromiseResolveBlock,
        reject rejecter: @escaping RCTPromiseRejectBlock
    ) {
        getBarkoderView(node: node, rejecter: rejecter) { barkoderView in
            resolver(barkoderView.config?.beepOnSuccessEnabled)
        }
    }
    
    @objc
    func isVibrateOnSuccessEnabled(
        _ node: NSNumber,
        resolve resolver: @escaping RCTPromiseResolveBlock,
        reject rejecter: @escaping RCTPromiseRejectBlock
    ) {
        getBarkoderView(node: node, rejecter: rejecter) { barkoderView in
            resolver(barkoderView.config?.vibrateOnSuccessEnabled)
        }
    }
    
    @objc
    func getVersion(
        _ node: NSNumber,
        resolve resolver: @escaping RCTPromiseResolveBlock,
        reject rejecter: @escaping RCTPromiseRejectBlock
    ) {
        getBarkoderView(node: node, rejecter: rejecter) { barkoderView in
            resolver(iBarkoder.GetVersion())
        }
    }
  
    @objc
    func getLibVersion(
        _ node: NSNumber,
        resolve resolver: @escaping RCTPromiseResolveBlock,
        reject rejecter: @escaping RCTPromiseRejectBlock
    ) {
        getBarkoderView(node: node, rejecter: rejecter) { barkoderView in
            resolver(iBarkoder.getLibVersion())
        }
    }
    
    @objc
    func getMsiChecksumType(
        _ node: NSNumber,
        resolve resolver: @escaping RCTPromiseResolveBlock,
        reject rejecter: @escaping RCTPromiseRejectBlock
    ) {
        getBarkoderView(node: node, rejecter: rejecter) { barkoderView in
            resolver(barkoderView.config?.decoderConfig?.msi.checksum.rawValue)
        }
    }
    
    @objc
    func setMsiChecksumType(
        _ node: NSNumber,
        msiChecksumType arg: NSNumber
    ) {
        guard let index = arg as? Int else { return }
        
        getBarkoderView(node: node) { barkoderView in
            barkoderView.config?.decoderConfig?.msi.checksum = .init(UInt32(index))
        }
    }
    
    @objc
    func getCode39ChecksumType(
        _ node: NSNumber,
        resolve resolver: @escaping RCTPromiseResolveBlock,
        reject rejecter: @escaping RCTPromiseRejectBlock
    ) {
        getBarkoderView(node: node, rejecter: rejecter) { barkoderView in
            resolver(barkoderView.config?.decoderConfig?.code39.checksum.rawValue)
        }
    }
    
    @objc
    func setCode39ChecksumType(
        _ node: NSNumber,
        code39ChecksumType arg: NSNumber
    ) {
        guard let index = arg as? Int else { return }
        
        getBarkoderView(node: node) { barkoderView in
            barkoderView.config?.decoderConfig?.code39.checksum = .init(UInt32(index))
        }
    }
    
    @objc
    func getCode11ChecksumType(
        _ node: NSNumber,
        resolve resolver: @escaping RCTPromiseResolveBlock,
        reject rejecter: @escaping RCTPromiseRejectBlock
    ) {
        getBarkoderView(node: node, rejecter: rejecter) { barkoderView in
            resolver(barkoderView.config?.decoderConfig?.code11.checksum.rawValue)
        }
    }
    
    @objc
    func setCode11ChecksumType(
        _ node: NSNumber,
        code11ChecksumType arg: NSNumber
    ) {
        guard let index = arg as? Int else { return }
        
        getBarkoderView(node: node) { barkoderView in
            barkoderView.config?.decoderConfig?.code11.checksum = .init(UInt32(index))
        }
    }
    
    @objc
    func setBarkoderResolution(
        _ node: NSNumber,
        barkoderResolution arg: NSNumber
    ) {
        guard let index = arg as? Int else { return }
        
        getBarkoderView(node: node) { barkoderView in
            if let barkoderResolution = BarkoderView.BarkoderResolution.init(rawValue: index) {
                barkoderView.config?.barkoderResolution = barkoderResolution
            }
        }
    }

        @objc
        func setRoiCenterMark(
          _ node: NSNumber,
          roiCenterMark arg: NSNumber
        ) {
          guard let index = arg as? Int else { return }
          guard let roiCenterMark = BarkoderView.BarkoderRoiCenterMark(rawValue: index) else {
            return
          }

          getBarkoderView(node: node) { barkoderView in
            barkoderView.config?.roiCenterMark = roiCenterMark
          }
        }
    
    @objc
    func getBarkoderResolution(
        _ node: NSNumber,
        resolve resolver: @escaping RCTPromiseResolveBlock,
        reject rejecter: @escaping RCTPromiseRejectBlock
    ) {
        getBarkoderView(node: node, rejecter: rejecter) { barkoderView in
            resolver(barkoderView.config?.barkoderResolution.rawValue)
        }
    }

    @objc
    func getRoiCenterMark(
      _ node: NSNumber,
      resolve resolver: @escaping RCTPromiseResolveBlock,
      reject rejecter: @escaping RCTPromiseRejectBlock
    ) {
      getBarkoderView(node: node, rejecter: rejecter) { barkoderView in
        resolver(barkoderView.config?.roiCenterMark.rawValue)
      }
    }
    
    @objc
    func setDecodingSpeed(
        _ node: NSNumber,
        decodingSpeed arg: NSNumber
    ) {
        guard let index = arg as? Int else { return }
        
        getBarkoderView(node: node) { barkoderView in
            barkoderView.config?.decoderConfig?.decodingSpeed = DecodingSpeed.init(UInt32(index))
        }
    }
    
    @objc
    func setEncodingCharacterSet(
        _ node: NSNumber,
        encodingCharacterSet arg: NSString
    ) {
        getBarkoderView(node: node) { barkoderView in
            barkoderView.config?.decoderConfig?.encodingCharacterSet = arg as String
        }
    }

    @objc
    func setMatchFilter(
        _ node: NSNumber,
        matchFilter arg: NSString
    ) {
        getBarkoderView(node: node) { barkoderView in
            barkoderView.config?.decoderConfig?.matchFilter = arg as String
        }
    }

    @objc
    func setReturnOnlyMatchedResults(
        _ node: NSNumber,
        enabled arg: Bool
    ) {
        getBarkoderView(node: node) { barkoderView in
            barkoderView.config?.decoderConfig?.returnOnlyMatchedResults = arg
        }
    }

    @objc
    func setFormattingType(
        _ node: NSNumber,
        formatting arg: NSNumber
    ) {
        guard let index = arg as? Int else { return }
        
        getBarkoderView(node: node) { barkoderView in
            barkoderView.config?.decoderConfig?.formatting = Formatting.init(UInt32(index))
        }
    }
    
    @objc
    func setMaximumResultsCount(
        _ node: NSNumber,
        maximumResultsCount arg: NSNumber
    ) {
        getBarkoderView(node: node) { barkoderView in
            barkoderView.config?.decoderConfig?.maximumResultsCount = Int32(truncating: arg)
        }
    }

    @objc
    func setMulticodeCachingDuration(
        _ node: NSNumber,
        multicodeCachingDuration arg: NSNumber,
        resolve resolver: @escaping RCTPromiseResolveBlock,
        reject rejecter: @escaping RCTPromiseRejectBlock
    ) {
        getBarkoderView(node: node, rejecter: rejecter) { barkoderView in
            barkoderView.config?.setMulticodeCachingDuration(Int(truncating: arg))
            resolver(true)
        }
    }

    @objc
    func setMulticodeCachingEnabled(
        _ node: NSNumber,
        multicodeCachingEnabled arg: Bool,
        resolve resolver: @escaping RCTPromiseResolveBlock,
        reject rejecter: @escaping RCTPromiseRejectBlock
    ) {
        getBarkoderView(node: node, rejecter: rejecter) { barkoderView in
            barkoderView.config?.setMulticodeCachingEnabled(arg)
            resolver(true)
        }
    }
        
    @objc
    func getMaximumResultsCount(
        _ node: NSNumber,
        resolve resolver: @escaping RCTPromiseResolveBlock,
        reject rejecter: @escaping RCTPromiseRejectBlock
    ) {
        getBarkoderView(node: node, rejecter: rejecter) { barkoderView in
            resolver(barkoderView.config?.decoderConfig?.maximumResultsCount)
        }
    }
  
    @objc
    func isDatamatrixDpmModeEnabled(
        _ node: NSNumber,
        resolve resolver: @escaping RCTPromiseResolveBlock,
        reject rejecter: @escaping RCTPromiseRejectBlock
    ) {
        getBarkoderView(node: node, rejecter: rejecter) { barkoderView in
            resolver(barkoderView.config?.decoderConfig?.datamatrix.dpmMode == 1 ? true : false)
        }
    }
    
    @objc
    func setDatamatrixDpmModeEnabled(
        _ node: NSNumber,
        enabled arg: Bool
    ) {
        getBarkoderView(node: node) { barkoderView in
            barkoderView.config?.decoderConfig?.datamatrix.dpmMode = arg ? 1 : 0
        }
    }
  
  @objc
  func isQrDpmModeEnabled(
      _ node: NSNumber,
      resolve resolver: @escaping RCTPromiseResolveBlock,
      reject rejecter: @escaping RCTPromiseRejectBlock
  ) {
      getBarkoderView(node: node, rejecter: rejecter) { barkoderView in
          resolver(barkoderView.config?.decoderConfig?.qr.dpmMode == 1 ? true : false)
      }
  }
  
  @objc
  func setQrDpmModeEnabled(
      _ node: NSNumber,
      enabled arg: Bool
  ) {
      getBarkoderView(node: node) { barkoderView in
        barkoderView.config?.decoderConfig?.qr.dpmMode = arg ? 1 : 0
      }
  }
  
  @objc
  func isQrMultiPartMergeEnabled(
      _ node: NSNumber,
      resolve resolver: @escaping RCTPromiseResolveBlock,
      reject rejecter: @escaping RCTPromiseRejectBlock
  ) {
      getBarkoderView(node: node, rejecter: rejecter) { barkoderView in
          resolver(barkoderView.config?.decoderConfig?.qr.multiPartMerge)
      }
  }
  
  @objc
  func setQrMultiPartMergeEnabled(
      _ node: NSNumber,
      enabled arg: Bool
  ) {
      getBarkoderView(node: node) { barkoderView in
        barkoderView.config?.decoderConfig?.qr.multiPartMerge = arg
      }
  }
  
  @objc
  func isQrMicroDpmModeEnabled(
      _ node: NSNumber,
      resolve resolver: @escaping RCTPromiseResolveBlock,
      reject rejecter: @escaping RCTPromiseRejectBlock
  ) {
      getBarkoderView(node: node, rejecter: rejecter) { barkoderView in
          resolver(barkoderView.config?.decoderConfig?.qrMicro.dpmMode == 1 ? true : false)
      }
  }
  
  @objc
  func setQrMicroDpmModeEnabled(
      _ node: NSNumber,
      enabled arg: Bool
  ) {
      getBarkoderView(node: node) { barkoderView in
        barkoderView.config?.decoderConfig?.qrMicro.dpmMode = arg ? 1 : 0
      }
  }
  
  @objc
  func isIdDocumentMasterChecksumEnabled(
      _ node: NSNumber,
      resolve resolver: @escaping RCTPromiseResolveBlock,
      reject rejecter: @escaping RCTPromiseRejectBlock
  ) {
      getBarkoderView(node: node, rejecter: rejecter) { barkoderView in
          resolver(barkoderView.config?.decoderConfig?.idDocument.masterChecksum.rawValue == 1 ? true : false)
      }
  }
  
  @objc
  func setIdDocumentMasterChecksumEnabled(
      _ node: NSNumber,
      enabled arg: Bool
  ) {
      getBarkoderView(node: node) { barkoderView in
          barkoderView.config?.decoderConfig?.idDocument.masterChecksum = StandardChecksum(rawValue: arg == true ? 1 : 0)
      }
  }
    
    @objc
    func isUpcEanDeblurEnabled(
        _ node: NSNumber,
        resolve resolver: @escaping RCTPromiseResolveBlock,
        reject rejecter: @escaping RCTPromiseRejectBlock
    ) {
        getBarkoderView(node: node, rejecter: rejecter) { barkoderView in
            resolver(barkoderView.config?.decoderConfig?.upcEanDeblur)
        }
    }
    
    @objc
    func setUpcEanDeblurEnabled(
        _ node: NSNumber,
        enabled arg: Bool
    ) {
        getBarkoderView(node: node) { barkoderView in
            barkoderView.config?.decoderConfig?.upcEanDeblur = arg
        }
    }
  
  @objc
  func setUPCEexpandToUPCA(
      _ node: NSNumber,
      enabled arg: Bool
  ) {
      getBarkoderView(node: node) { barkoderView in
        barkoderView.config?.decoderConfig?.upcE.expandToUPCA = arg
      }
  }
  
  @objc
  func setUPCE1expandToUPCA(
      _ node: NSNumber,
      enabled arg: Bool
  ) {
      getBarkoderView(node: node) { barkoderView in
        barkoderView.config?.decoderConfig?.upcE1.expandToUPCA = arg
      }
  }
    
    @objc
    func isMisshaped1DEnabled(
        _ node: NSNumber,
        resolve resolver: @escaping RCTPromiseResolveBlock,
        reject rejecter: @escaping RCTPromiseRejectBlock
    ) {
        getBarkoderView(node: node, rejecter: rejecter) { barkoderView in
            resolver(barkoderView.config?.decoderConfig?.enableMisshaped1D)
        }
    }
    
    @objc
    func setEnableMisshaped1DEnabled(
        _ node: NSNumber,
        enabled arg: Bool
    ) {
        getBarkoderView(node: node) { barkoderView in
            barkoderView.config?.decoderConfig?.enableMisshaped1D = arg
        }
    }
    
    @objc
    func setBarcodeThumbnailOnResultEnabled(
        _ node: NSNumber,
        enabled arg: Bool
    ) {
        getBarkoderView(node: node) { barkoderView in
            barkoderView.config?.barcodeThumbnailOnResult = arg
        }
    }
    
    @objc
    func isBarcodeThumbnailOnResultEnabled(
        _ node: NSNumber,
        resolve resolver: @escaping RCTPromiseResolveBlock,
        reject rejecter: @escaping RCTPromiseRejectBlock
    ) {
        getBarkoderView(node: node, rejecter: rejecter) { barkoderView in
            resolver(barkoderView.config?.barcodeThumbnailOnResult)
        }
    }
    
    @objc
    func setThresholdBetweenDuplicatesScans(
        _ node: NSNumber,
        thresholdBetweenDuplicatesScans arg: NSNumber
    ) {
        getBarkoderView(node: node) { barkoderView in
            barkoderView.config?.thresholdBetweenDuplicatesScans = Int(truncating: arg)
        }
    }
    
    @objc
    func getThresholdBetweenDuplicatesScans(
        _ node: NSNumber,
        resolve resolver: @escaping RCTPromiseResolveBlock,
        reject rejecter: @escaping RCTPromiseRejectBlock
    ) {
        getBarkoderView(node: node, rejecter: rejecter) { barkoderView in
            resolver(barkoderView.config?.thresholdBetweenDuplicatesScans)
        }
    }
    
    @objc
    func setResultConfirmationCount(
        _ node: NSNumber,
        resultConfirmationCount arg: NSNumber
    ) {
        getBarkoderView(node: node) { barkoderView in
            barkoderView.config?.resultConfirmationCount = Int(truncating: arg)
        }
    }
    
    @objc
    func getResultConfirmationCount(
        _ node: NSNumber,
        resolve resolver: @escaping RCTPromiseResolveBlock,
        reject rejecter: @escaping RCTPromiseRejectBlock
    ) {
        getBarkoderView(node: node, rejecter: rejecter) { barkoderView in
            resolver(barkoderView.config?.resultConfirmationCount)
        }
    }
    
    @objc
    func setResultConfirmationTimeoutMs(
        _ node: NSNumber,
        resultConfirmationTimeoutMs arg: NSNumber
    ) {
        getBarkoderView(node: node) { barkoderView in
            barkoderView.config?.resultConfirmationTimeoutMs = Int(truncating: arg)
        }
    }
    
    @objc
    func getResultConfirmationTimeoutMs(
        _ node: NSNumber,
        resolve resolver: @escaping RCTPromiseResolveBlock,
        reject rejecter: @escaping RCTPromiseRejectBlock
    ) {
        getBarkoderView(node: node, rejecter: rejecter) { barkoderView in
            resolver(barkoderView.config?.resultConfirmationTimeoutMs)
        }
    }
    
    @objc
    func setResultConfirmationMinDurationMs(
        _ node: NSNumber,
        resultConfirmationMinDurationMs arg: NSNumber
    ) {
        getBarkoderView(node: node) { barkoderView in
            barkoderView.config?.resultConfirmationMinDurationMs = Int(truncating: arg)
        }
    }
    
    @objc
    func getResultConfirmationMinDurationMs(
        _ node: NSNumber,
        resolve resolver: @escaping RCTPromiseResolveBlock,
        reject rejecter: @escaping RCTPromiseRejectBlock
    ) {
        getBarkoderView(node: node, rejecter: rejecter) { barkoderView in
            resolver(barkoderView.config?.resultConfirmationMinDurationMs)
        }
    }
    
    @objc
    func getMulticodeCachingEnabled(
        _ node: NSNumber,
        resolve resolver: @escaping RCTPromiseResolveBlock,
        reject rejecter: @escaping RCTPromiseRejectBlock
    ) {
        getBarkoderView(node: node, rejecter: rejecter) { barkoderView in
            resolver(barkoderView.config?.getMulticodeCachingEnabled())
        }
    }

    @objc
    func getMulticodeCachingDuration(
        _ node: NSNumber,
        resolve resolver: @escaping RCTPromiseResolveBlock,
        reject rejecter: @escaping RCTPromiseRejectBlock
    ) {
        getBarkoderView(node: node, rejecter: rejecter) { barkoderView in
            resolver(barkoderView.config?.getMulticodeCachingDuration())
        }
    }
    
    @objc
    func isVINRestrictionsEnabled(
        _ node: NSNumber,
        resolve resolver: @escaping RCTPromiseResolveBlock,
        reject rejecter: @escaping RCTPromiseRejectBlock
    ) {
        getBarkoderView(node: node, rejecter: rejecter) { barkoderView in
            resolver(barkoderView.config?.decoderConfig?.enableVINRestrictions)
        }
    }
    
    @objc
    func setEnableVINRestrictions(
        _ node: NSNumber,
        enabled arg: Bool
    ) {
        getBarkoderView(node: node) { barkoderView in
            barkoderView.config?.decoderConfig?.enableVINRestrictions = arg
        }
    }
  
  
  

    @objc
    func isBarcodeTypeEnabled(
        _ node: NSNumber,
        barcodeType arg: NSNumber,
        resolve resolver: @escaping RCTPromiseResolveBlock,
        reject rejecter: @escaping RCTPromiseRejectBlock
    ) {
        guard let index = arg as? UInt32 else {
          self.handleBarkoderError(BarkoderReactNativeErrors.BARCODE_TYPE_NOT_SUPPORTED, rejecter: rejecter)
          return
        }

        getBarkoderView(node: node, rejecter: rejecter) { barkoderView in
            guard let decoderConfig = barkoderView.config?.decoderConfig else {
              self.handleBarkoderError(BarkoderReactNativeErrors.CALL_FAILED, rejecter: rejecter)
              return
            }
            
            guard let specificConfig = SpecificConfig(decoderType: .init(rawValue: index)) else {
                self.handleBarkoderError(BarkoderReactNativeErrors.BARKODER_CONFIG_IS_NOT_VALID, rejecter: rejecter)

                return
            }
            
            switch specificConfig.decoderType() {
            case Aztec:
                resolver(decoderConfig.aztec.enabled)
            case AztecCompact:
                resolver(decoderConfig.aztecCompact.enabled)
            case QR:
                resolver(decoderConfig.qr.enabled)
            case QRMicro:
                resolver(decoderConfig.qrMicro.enabled)
            case Code128:
                resolver(decoderConfig.code128.enabled)
            case Code93:
                resolver(decoderConfig.code93.enabled)
            case Code39:
                resolver(decoderConfig.code39.enabled)
            case Codabar:
                resolver(decoderConfig.codabar.enabled)
            case Code11:
                resolver(decoderConfig.code11.enabled)
            case Msi:
                resolver(decoderConfig.msi.enabled)
            case UpcA:
                resolver(decoderConfig.upcA.enabled)
            case UpcE:
                resolver(decoderConfig.upcE.enabled)
            case UpcE1:
                resolver(decoderConfig.upcE1.enabled)
            case Ean13:
                resolver(decoderConfig.ean13.enabled)
            case Ean8:
                resolver(decoderConfig.ean8.enabled)
            case PDF417:
                resolver(decoderConfig.pdf417.enabled)
            case PDF417Micro:
                resolver(decoderConfig.pdf417Micro.enabled)
            case Datamatrix:
                resolver(decoderConfig.datamatrix.enabled)
            case Code25:
                resolver(decoderConfig.code25.enabled)
            case Interleaved25:
                resolver(decoderConfig.interleaved25.enabled)
            case ITF14:
                resolver(decoderConfig.itf14.enabled)
            case IATA25:
                resolver(decoderConfig.iata25.enabled)
            case Matrix25:
                resolver(decoderConfig.matrix25.enabled)
            case Datalogic25:
                resolver(decoderConfig.datalogic25.enabled)
            case COOP25:
                resolver(decoderConfig.coop25.enabled)
            case Code32:
                resolver(decoderConfig.code32.enabled)
            case Telepen:
                resolver(decoderConfig.telepen.enabled)
            case Dotcode:
                resolver(decoderConfig.dotcode.enabled)
            case IDDocument:
                resolver(decoderConfig.idDocument.enabled)
            case Databar14:
                resolver(decoderConfig.databar14.enabled)
            case DatabarLimited:
                resolver(decoderConfig.databarLimited.enabled)
            case DatabarExpanded:
                resolver(decoderConfig.databarExpanded.enabled)
            case PostalIMB:
                resolver(decoderConfig.postalIMB.enabled)
            case Postnet:
                resolver(decoderConfig.postnet.enabled)
            case Planet:
                resolver(decoderConfig.planet.enabled)
            case AustralianPost:
                resolver(decoderConfig.australianPost.enabled)
            case RoyalMail:
                resolver(decoderConfig.royalMail.enabled)
            case KIX:
                resolver(decoderConfig.kix.enabled)
            case JapanesePost:
                resolver(decoderConfig.japanesePost.enabled)
            case MaxiCode:
                resolver(decoderConfig.maxiCode.enabled)
            case OCRText:
                resolver(decoderConfig.ocrText.enabled)
            case RMQR:
                resolver(decoderConfig.rmqr.enabled)
            case Pharmacode:
                resolver(decoderConfig.pharmacode.enabled)
            case PharmacodeTwoTrack:
                resolver(decoderConfig.pharmacodeTwoTrack.enabled)
            case UPU4State:
                resolver(decoderConfig.upu4State.enabled)
            case CanadaPost:
                resolver(decoderConfig.canadaPost.enabled)
            case HanXin:
                resolver(decoderConfig.hanXin.enabled)
            case Mailmark:
                resolver(decoderConfig.mailmark.enabled)
            case CEPNet:
                resolver(decoderConfig.cepnet.enabled)
            default:
                self.handleBarkoderError(BarkoderReactNativeErrors.BARKODER_CONFIG_IS_NOT_VALID, rejecter: rejecter)
            }

        }
    }
    
    @objc
    func setBarcodeTypeEnabled(
        _ node: NSNumber,
        barcodeType arg: NSNumber,
        enabled: Bool
    ) {
        guard let index = arg as? UInt32 else { return }

        getBarkoderView(node: node) { barkoderView in
            guard let decoderConfig = barkoderView.config?.decoderConfig else { return }
            
            guard let specificConfig = SpecificConfig(decoderType: .init(rawValue: index)) else {
                return
            }
            
            switch specificConfig.decoderType() {
            case Aztec:
                decoderConfig.aztec.enabled = enabled
            case AztecCompact:
                decoderConfig.aztecCompact.enabled = enabled
            case QR:
                decoderConfig.qr.enabled = enabled
            case QRMicro:
                decoderConfig.qrMicro.enabled = enabled
            case Code128:
                decoderConfig.code128.enabled = enabled
            case Code93:
                decoderConfig.code93.enabled = enabled
            case Code39:
                decoderConfig.code39.enabled = enabled
            case Codabar:
                decoderConfig.codabar.enabled = enabled
            case Code11:
                decoderConfig.code11.enabled = enabled
            case Msi:
                decoderConfig.msi.enabled = enabled
            case UpcA:
                decoderConfig.upcA.enabled = enabled
            case UpcE:
                decoderConfig.upcE.enabled = enabled
            case UpcE1:
                decoderConfig.upcE1.enabled = enabled
            case Ean13:
                decoderConfig.ean13.enabled = enabled
            case Ean8:
                decoderConfig.ean8.enabled = enabled
            case PDF417:
                decoderConfig.pdf417.enabled = enabled
            case PDF417Micro:
                decoderConfig.pdf417Micro.enabled = enabled
            case Datamatrix:
                decoderConfig.datamatrix.enabled = enabled
            case Code25:
                decoderConfig.code25.enabled = enabled
            case Interleaved25:
                decoderConfig.interleaved25.enabled = enabled
            case ITF14:
                decoderConfig.itf14.enabled = enabled
            case IATA25:
                decoderConfig.iata25.enabled = enabled
            case Matrix25:
                decoderConfig.matrix25.enabled = enabled
            case Datalogic25:
                decoderConfig.datalogic25.enabled = enabled
            case COOP25:
                decoderConfig.coop25.enabled = enabled
            case Code32:
                decoderConfig.code32.enabled = enabled
            case Telepen:
                decoderConfig.telepen.enabled = enabled
            case Dotcode:
                decoderConfig.dotcode.enabled = enabled
            case IDDocument:
                decoderConfig.idDocument.enabled = enabled
            case Databar14:
                decoderConfig.databar14.enabled = enabled
            case DatabarLimited:
                decoderConfig.databarLimited.enabled = enabled
            case DatabarExpanded:
                decoderConfig.databarExpanded.enabled = enabled
            case PostalIMB:
                decoderConfig.postalIMB.enabled = enabled
            case Postnet:
                decoderConfig.postnet.enabled = enabled
            case Planet:
                decoderConfig.planet.enabled = enabled
            case AustralianPost:
                decoderConfig.australianPost.enabled = enabled
            case RoyalMail:
                decoderConfig.royalMail.enabled = enabled
            case KIX:
                decoderConfig.kix.enabled = enabled
            case JapanesePost:
                decoderConfig.japanesePost.enabled = enabled
            case MaxiCode:
                decoderConfig.maxiCode.enabled = enabled
            case OCRText:
                decoderConfig.ocrText.enabled = enabled
            case RMQR:
                decoderConfig.rmqr.enabled = enabled
            case Pharmacode:
                decoderConfig.pharmacode.enabled = enabled
            case PharmacodeTwoTrack:
                decoderConfig.pharmacodeTwoTrack.enabled = enabled
            case UPU4State:
                decoderConfig.upu4State.enabled = enabled
            case CanadaPost:
                decoderConfig.canadaPost.enabled = enabled
            case HanXin:
                decoderConfig.hanXin.enabled = enabled
            case Mailmark:
                decoderConfig.mailmark.enabled = enabled
            case CEPNet:
                decoderConfig.cepnet.enabled = enabled
            default:
                return
            }
        }
    }
    
    @objc
    func getBarcodeTypeLengthRange(
        _ node: NSNumber,
        barcodeType arg: NSNumber,
        resolve resolver: @escaping RCTPromiseResolveBlock,
        reject rejecter: @escaping RCTPromiseRejectBlock
    ) {
        guard let index = arg as? UInt32 else {
          self.handleBarkoderError(BarkoderReactNativeErrors.BARCODE_TYPE_NOT_SUPPORTED, rejecter: rejecter)
          return
        }

        getBarkoderView(node: node, rejecter: rejecter) { barkoderView in
            guard let decoderConfig = barkoderView.config?.decoderConfig else {
              self.handleBarkoderError(BarkoderReactNativeErrors.CALL_FAILED, rejecter: rejecter)
              return
            }
            
            guard let specificConfig = SpecificConfig(decoderType: .init(rawValue: index)) else {
              self.handleBarkoderError(BarkoderReactNativeErrors.BARCODE_TYPE_NOT_SUPPORTED, rejecter: rejecter)
              return
            }
            
            switch specificConfig.decoderType() {
            case Code128:
                resolver([decoderConfig.code128.minimumLength, decoderConfig.code128.maximumLength])
            case Code93:
                resolver([decoderConfig.code93.minimumLength, decoderConfig.code93.maximumLength])
            case Code11:
                resolver([decoderConfig.code11.minimumLength, decoderConfig.code11.maximumLength])
            case Msi:
                resolver([decoderConfig.msi.minimumLength, decoderConfig.msi.maximumLength])
            case Codabar:
                resolver([decoderConfig.codabar.minimumLength, decoderConfig.codabar.maximumLength])
            case Code39:
                resolver([decoderConfig.code39.minimumLength, decoderConfig.code39.maximumLength])
            case Pharmacode:
                resolver([decoderConfig.pharmacode.minimumLength, decoderConfig.pharmacode.maximumLength])
            case PharmacodeTwoTrack:
                resolver([decoderConfig.pharmacodeTwoTrack.minimumLength, decoderConfig.pharmacodeTwoTrack.maximumLength])
            default:
                self.handleBarkoderError(BarkoderReactNativeErrors.BARCODE_TYPE_NOT_SUPPORTED, rejecter: rejecter)
            }
        }
    }
    
    @objc
    func setBarcodeTypeLengthRange(
        _ node: NSNumber,
        barcodeType arg: NSNumber,
        min: NSNumber,
        max: NSNumber,
        resolve resolver: @escaping RCTPromiseResolveBlock,
        reject rejecter: @escaping RCTPromiseRejectBlock
    ) {
        guard let index = arg as? UInt32 else {
            self.handleBarkoderError(BarkoderReactNativeErrors.LENGTH_RANGE_NOT_VALID, rejecter: rejecter)

            return
        }
        guard let minValue = min as? Int32,
              let maxValue = max as? Int32 else {
            self.handleBarkoderError(BarkoderReactNativeErrors.LENGTH_RANGE_NOT_VALID, rejecter: rejecter)

            return
        }
        
        getBarkoderView(node: node, rejecter: rejecter) { barkoderView in
            guard let decoderConfig = barkoderView.config?.decoderConfig else {
              self.handleBarkoderError(BarkoderReactNativeErrors.CALL_FAILED, rejecter: rejecter)
              return
            }

            guard let specificConfig = SpecificConfig(decoderType: .init(rawValue: index)) else {
              self.handleBarkoderError(BarkoderReactNativeErrors.BARCODE_TYPE_NOT_SUPPORTED, rejecter: rejecter)
              return
            }
            switch specificConfig.decoderType() {
            case Code128:
                if decoderConfig.code128.setLengthRangeWithMinimum(minValue, maximum: maxValue) == 0 {
                    resolver(true)
                } else {
                    self.handleBarkoderError(BarkoderReactNativeErrors.LENGTH_RANGE_NOT_VALID, rejecter: rejecter)
                }
            case Code93:
                if decoderConfig.code93.setLengthRangeWithMinimum(minValue, maximum: maxValue) == 0 {
                    resolver(true)
                } else {
                    self.handleBarkoderError(BarkoderReactNativeErrors.LENGTH_RANGE_NOT_VALID, rejecter: rejecter)
                }
            case Code39:
                if decoderConfig.code39.setLengthRangeWithMinimum(minValue, maximum: maxValue) == 0 {
                    resolver(true)
                } else {
                    self.handleBarkoderError(BarkoderReactNativeErrors.LENGTH_RANGE_NOT_VALID, rejecter: rejecter)
                }
            case Code11:
                if decoderConfig.code11.setLengthRangeWithMinimum(minValue, maximum: maxValue) == 0 {
                    resolver(true)
                } else {
                    self.handleBarkoderError(BarkoderReactNativeErrors.LENGTH_RANGE_NOT_VALID, rejecter: rejecter)
                }
            case Msi:
                if decoderConfig.msi.setLengthRangeWithMinimum(minValue, maximum: maxValue) == 0 {
                    resolver(true)
                } else {
                    self.handleBarkoderError(BarkoderReactNativeErrors.LENGTH_RANGE_NOT_VALID, rejecter: rejecter)
                }
            case Codabar:
                if decoderConfig.codabar.setLengthRangeWithMinimum(minValue, maximum: maxValue) == 0 {
                    resolver(true)
                } else {
                    self.handleBarkoderError(BarkoderReactNativeErrors.LENGTH_RANGE_NOT_VALID, rejecter: rejecter)
                }
            case Pharmacode:
                if decoderConfig.pharmacode.setLengthRangeWithMinimum(minValue, maximum: maxValue) == 0 {
                    resolver(true)
                } else {
                    self.handleBarkoderError(BarkoderReactNativeErrors.LENGTH_RANGE_NOT_VALID, rejecter: rejecter)
                }
            case PharmacodeTwoTrack:
                if decoderConfig.pharmacodeTwoTrack.setLengthRangeWithMinimum(minValue, maximum: maxValue) == 0 {
                    resolver(true)
                } else {
                    self.handleBarkoderError(BarkoderReactNativeErrors.LENGTH_RANGE_NOT_VALID, rejecter: rejecter)
                }
            default:
                self.handleBarkoderError(BarkoderReactNativeErrors.BARCODE_TYPE_NOT_SUPPORTED, rejecter: rejecter)
            }
        }
    }
    
    @objc
    func configureBarkoder(
        _ node: NSNumber,
        configJson arg: NSString,
        resolve resolver: @escaping RCTPromiseResolveBlock,
        reject rejecter: @escaping RCTPromiseRejectBlock
    ) {
        let barkoderConfigAsJsonString = arg as String
        
        let barkoderJsonData: Data
        
        // Converting from String -> Data
        // Converting from Data -> Dictionary
        // Changing values for colors from hexes to decimal values
        // Converting from Dictionary -> Data with utf8 encoding
        do {
            let barkoderConfigAsData = Data(barkoderConfigAsJsonString.utf8)
            
            var barkoderConfigAsDictionary = try JSONSerialization.jsonObject(with: barkoderConfigAsData, options: []) as? [String: Any]
            
            if let colorHexCode = barkoderConfigAsDictionary?["roiLineColor"] as? String {
                barkoderConfigAsDictionary?["roiLineColor"] = Util.parseColor(hexColor: colorHexCode)
            }
            
            if let colorHexCode = barkoderConfigAsDictionary?["locationLineColor"] as? String {
                barkoderConfigAsDictionary?["locationLineColor"] = Util.parseColor(hexColor: colorHexCode)
            }

            if let colorHexCode = barkoderConfigAsDictionary?["roiOverlayBackgroundColor"] as? String {
                barkoderConfigAsDictionary?["roiOverlayBackgroundColor"] = Util.parseColor(hexColor: colorHexCode)
            }
          
            if let colorHexCode = barkoderConfigAsDictionary?["scanningIndicatorColor"] as? String {
                barkoderConfigAsDictionary?["scanningIndicatorColor"] = Util.parseColor(hexColor: colorHexCode)
            }
            
            let jsonData = try JSONSerialization.data(withJSONObject: barkoderConfigAsDictionary as Any, options: .prettyPrinted)
            
            let convertedBarkoderConfigAsString = String(data: jsonData, encoding: .utf8) ?? ""
            
            barkoderJsonData = Data(convertedBarkoderConfigAsString.utf8)
        } catch {
            self.handleBarkoderError(BarkoderReactNativeErrors.BARKODER_CONFIG_IS_NOT_VALID, rejecter: rejecter)

            return
        }
        
        getBarkoderView(node: node, rejecter: rejecter) { barkoderView in
            guard let barkoderConfig = barkoderView.config else {
              self.handleBarkoderError(BarkoderReactNativeErrors.CALL_FAILED, rejecter: rejecter)
              return
            }
            
            BarkoderHelper.applyConfigSettingsFromJson(
                barkoderConfig,
                jsonData: barkoderJsonData
            ) { config, error in
                if error != nil {
                    self.handleBarkoderError(BarkoderReactNativeErrors.BARKODER_CONFIG_IS_NOT_VALID, rejecter: rejecter)
                } else {
                    barkoderView.config = config
                    resolver(true)
                }
            }
        }
        
    }
  
  @objc
  func getScanningIndicatorColorHex(
      _ node: NSNumber,
      resolve resolver: @escaping RCTPromiseResolveBlock,
      reject rejecter: @escaping RCTPromiseRejectBlock
  ) {
      getBarkoderView(node: node, rejecter: rejecter) { barkoderView in
        resolver(barkoderView.config?.scanningIndicatorColor.toHex())
      }
  }
  
  @objc
  func setScanningIndicatorColor(
      _ node: NSNumber,
      hexColor arg: NSString,
      resolve resolver: @escaping RCTPromiseResolveBlock,
      reject rejecter: @escaping RCTPromiseRejectBlock
  ) {
      guard let uiColor = Util.initColorWith(hexString: arg as String) else  {
          self.handleBarkoderError(BarkoderReactNativeErrors.COLOR_NOT_SET, rejecter: rejecter)
          
          return
      }
      
      getBarkoderView(node: node, rejecter: rejecter) { barkoderView in
        barkoderView.config?.scanningIndicatorColor = uiColor
          resolver(true)
      }
  }
  
  @objc
  func getScanningIndicatorWidth(
      _ node: NSNumber,
      resolve resolver: @escaping RCTPromiseResolveBlock,
      reject rejecter: @escaping RCTPromiseRejectBlock
  ) {
      getBarkoderView(node: node, rejecter: rejecter) { barkoderView in
        resolver(barkoderView.config?.scanningIndicatorWidth)
      }
  }
  
  @objc
  func setScanningIndicatorWidth(
      _ node: NSNumber,
      lineWidth arg: NSNumber
  ) {
      getBarkoderView(node: node) { barkoderView in
        barkoderView.config?.scanningIndicatorWidth = Float(truncating: arg)
      }
  }
  
  @objc
  func getScanningIndicatorAnimation(
      _ node: NSNumber,
      resolve resolver: @escaping RCTPromiseResolveBlock,
      reject rejecter: @escaping RCTPromiseRejectBlock
  ) {
      getBarkoderView(node: node, rejecter: rejecter) { barkoderView in
        resolver(barkoderView.config?.scanningIndicatorAnimation)
      }
  }
  
  @objc
  func setScanningIndicatorAnimation(
      _ node: NSNumber,
      animation arg: NSNumber
  ) {
      getBarkoderView(node: node) { barkoderView in
        barkoderView.config?.scanningIndicatorAnimation = Int(truncating: arg)
      }
  }
  
  @objc
  func isScanningIndicatorAlwaysVisible(
    _ node: NSNumber,
    resolve resolver: @escaping RCTPromiseResolveBlock,
    reject rejecter: @escaping RCTPromiseRejectBlock
  ) {
    getBarkoderView(node: node, rejecter: rejecter) { barkoderView in
      resolver(barkoderView.config?.scanningIndicatorAlwaysVisible)
    }
  }
  
  @objc
  func setScanningIndicatorAlwaysVisible(
    _ node: NSNumber,
    value arg: Bool
  ) {
    getBarkoderView(node: node) { barkoderView in
      barkoderView.config?.scanningIndicatorAlwaysVisible = arg
    }
  }
  
  @objc
  func setCustomOption(
    _ node: NSNumber,
    option arg: NSString,
    value intvalue: NSNumber
  ) {
    
    getBarkoderView(node: node) { barkoderView in
      barkoderView.config?.decoderConfig?.setcustomOption(arg as String, value: intvalue.int32Value)
    }
  }
  
  @objc
  func setDynamicExposure(
      _ node: NSNumber,
      intensity arg: NSNumber
  ) {
      getBarkoderView(node: node) { barkoderView in
        barkoderView.setDynamicExposure(Int(truncating: arg))
      }
  }
  
  @objc
  func setExposureCompensationSequence(
      _ node: NSNumber,
      values arg: NSArray
  ) {
      let values = arg.compactMap { ($0 as? NSNumber)?.floatValue }
      
      getBarkoderView(node: node) { barkoderView in
        barkoderView.setExposureCompensationSequence(values)
      }
  }
  
  @objc
  func setCentricFocusAndExposure(
    _ node: NSNumber,
    value arg: Bool
  ) {
    getBarkoderView(node: node) { barkoderView in
      barkoderView.setCentricFocusAndExposure(arg)
    }
  }
  
  @objc
  func setEnableComposite(
      _ node: NSNumber,
      value arg: NSNumber
  ) {
      getBarkoderView(node: node) { barkoderView in
        barkoderView.config?.decoderConfig?.enableComposite = Int32(truncating: arg)
      }
  }
  
  @objc
  func setVideoStabilization(
    _ node: NSNumber,
    value arg: Bool
  ) {
    getBarkoderView(node: node) { barkoderView in
      barkoderView.setVideoStabilization(arg)
    }
  }
  
  @objc
  func setCamera(
    _ node: NSNumber,
    value arg: NSNumber,
    resolve resolver: @escaping RCTPromiseResolveBlock,
    reject rejecter: @escaping RCTPromiseRejectBlock
  ) {
    
    guard let cameraPosition = BarkoderView.BarkoderCameraPosition(rawValue: Int(truncating: arg as NSNumber)) else {
      self.handleBarkoderError(BarkoderReactNativeErrors.INVALID_CAMERA_POSITION, rejecter: rejecter)
      
      return
    }
    
    getBarkoderView(node: node, rejecter: rejecter) { barkoderView in
      barkoderView.setCamera(cameraPosition)
      
      resolver(true)
    }
  }
  
  @objc
  func setShowDuplicatesLocations(
    _ node: NSNumber,
    value arg: Bool
  ) {
      getBarkoderView(node: node) { barkoderView in
          barkoderView.config?.showDuplicatesLocations = arg
      }
  }
  
  @objc
  func setARMode(
    _ node: NSNumber,
    value arg: NSNumber
  ) {
    guard let mode = BarkoderARMode(rawValue: Int(truncating: arg)) else { return }
    getBarkoderView(node: node) { barkoderView in
      barkoderView.config?.arConfig.arMode = mode
    }
  }

  @objc
  func setARResultDisappearanceDelayMs(
    _ node: NSNumber,
    value arg: NSNumber
  ) {
    getBarkoderView(node: node) { barkoderView in
      barkoderView.config?.arConfig.resultDisappearanceDelayMs = arg.intValue
    }
  }

  @objc
  func setARLocationTransitionSpeed(
    _ node: NSNumber,
    value arg: NSNumber
  ) {
    getBarkoderView(node: node) { barkoderView in
      barkoderView.config?.arConfig.locationTransitionSpeed = arg.floatValue
    }
  }

  @objc
  func setAROverlayRefresh(
    _ node: NSNumber,
    value arg: NSNumber
  ) {
    guard let mode = BarkoderAROverlayRefresh(rawValue: Int(truncating: arg)) else { return }
    getBarkoderView(node: node) { barkoderView in
      barkoderView.config?.arConfig.overlayRefresh = mode
    }
  }

  @objc
  func setARSelectedLocationColor(
    _ node: NSNumber,
    hexColor arg: NSString,
    resolve resolver: @escaping RCTPromiseResolveBlock,
    reject rejecter: @escaping RCTPromiseRejectBlock
  ) {
    guard let uiColor = Util.initColorWith(hexString: arg as String) else  {
      self.handleBarkoderError(BarkoderReactNativeErrors.COLOR_NOT_SET, rejecter: rejecter)
      return
    }

    getBarkoderView(node: node, rejecter: rejecter) { barkoderView in
      barkoderView.config?.arConfig.selectedLocationColor = uiColor
      resolver(true)
    }
  }

  @objc
  func setARNonSelectedLocationColor(
    _ node: NSNumber,
    hexColor arg: NSString,
    resolve resolver: @escaping RCTPromiseResolveBlock,
    reject rejecter: @escaping RCTPromiseRejectBlock
  ) {
    guard let uiColor = Util.initColorWith(hexString: arg as String) else  {
      self.handleBarkoderError(BarkoderReactNativeErrors.COLOR_NOT_SET, rejecter: rejecter)
      return
    }

    getBarkoderView(node: node, rejecter: rejecter) { barkoderView in
      barkoderView.config?.arConfig.nonSelectedLocationColor = uiColor
      resolver(true)
    }
  }

  @objc
  func setARSelectedLocationLineWidth(
    _ node: NSNumber,
    value arg: NSNumber
  ) {
    getBarkoderView(node: node) { barkoderView in
      barkoderView.config?.arConfig.selectedLocationLineWidth = arg.floatValue
    }
  }

  @objc
  func setARNonSelectedLocationLineWidth(
    _ node: NSNumber,
    value arg: NSNumber
  ) {
    getBarkoderView(node: node) { barkoderView in
      barkoderView.config?.arConfig.nonSelectedLocationLineWidth = arg.floatValue
    }
  }

  @objc
  func setARLocationType(
    _ node: NSNumber,
    value arg: NSNumber
  ) {
    guard let type = BarkoderARLocationType(rawValue: Int(truncating: arg)) else { return }
    getBarkoderView(node: node) { barkoderView in
      barkoderView.config?.arConfig.locationType = type
    }
  }

  @objc
  func setARDoubleTapToFreezeEnabled(
    _ node: NSNumber,
    enabled arg: Bool
  ) {
    getBarkoderView(node: node) { barkoderView in
      barkoderView.config?.arConfig.doubleTapToFreezeEnabled = arg
    }
  }
  
  @objc
  func setARImageResultEnabled(
    _ node: NSNumber,
    enabled arg: Bool
  ) {
    getBarkoderView(node: node) { barkoderView in
      barkoderView.config?.arConfig.imageResultEnabled = arg
    }
  }
  
  @objc
  func setARBarcodeThumbnailOnResultEnabled(
    _ node: NSNumber,
    enabled arg: Bool
  ) {
    getBarkoderView(node: node) { barkoderView in
      barkoderView.config?.arConfig.barcodeThumbnailOnResult = arg
    }
  }
  
  @objc
  func setARResultLimit(
    _ node: NSNumber,
    value arg: NSNumber
  ) {
    getBarkoderView(node: node) { barkoderView in
      barkoderView.config?.arConfig.resultLimit = arg.intValue
    }
  }

  @objc
  func setARContinueScanningOnLimit(
    _ node: NSNumber,
    value arg: Bool
  ) {
    getBarkoderView(node: node) { barkoderView in
      barkoderView.config?.arConfig.continueScanningOnLimit = arg
    }
  }

  @objc
  func setAREmitResultsAtSessionEndOnly(
    _ node: NSNumber,
    value arg: Bool
  ) {
    getBarkoderView(node: node) { barkoderView in
      barkoderView.config?.arConfig.emitResultsAtSessionEndOnly = arg
    }
  }

  @objc
  func setARReturnOnlyMatchedResults(
    _ node: NSNumber,
    value arg: Bool
  ) {
    getBarkoderView(node: node) { barkoderView in
      barkoderView.config?.arConfig.returnOnlyMatchedResults = arg
    }
  }

  @objc
  func setARDisplayOnlyMatchedResults(
    _ node: NSNumber,
    value arg: Bool
  ) {
    getBarkoderView(node: node) { barkoderView in
      barkoderView.config?.arConfig.displayOnlyMatchedResults = arg
    }
  }

  @objc
  func setARHeaderHeight(
    _ node: NSNumber,
    value arg: NSNumber
  ) {
    getBarkoderView(node: node) { barkoderView in
      barkoderView.config?.arConfig.headerHeight = arg.floatValue
    }
  }

  @objc
  func setARHeaderShowMode(
    _ node: NSNumber,
    value arg: NSNumber
  ) {
    guard let mode = BarkoderARHeaderShowMode(rawValue: Int(truncating: arg)) else { return }
    getBarkoderView(node: node) { barkoderView in
      barkoderView.config?.arConfig.headerShowMode = mode
    }
  }

  @objc
  func setARHeaderMaxTextHeight(
    _ node: NSNumber,
    value arg: NSNumber
  ) {
    getBarkoderView(node: node) { barkoderView in
      barkoderView.config?.arConfig.headerMaxTextHeight = arg.floatValue
    }
  }

  @objc
  func setARHeaderMinTextHeight(
    _ node: NSNumber,
    value arg: NSNumber
  ) {
    getBarkoderView(node: node) { barkoderView in
      barkoderView.config?.arConfig.headerMinTextHeight = arg.floatValue
    }
  }

  @objc
  func setARHeaderTextColorSelected(
    _ node: NSNumber,
    hexColor arg: NSString,
    resolve resolver: @escaping RCTPromiseResolveBlock,
    reject rejecter: @escaping RCTPromiseRejectBlock
  ) {
    guard let uiColor = Util.initColorWith(hexString: arg as String) else  {
      self.handleBarkoderError(BarkoderReactNativeErrors.COLOR_NOT_SET, rejecter: rejecter)
      return
    }

    getBarkoderView(node: node, rejecter: rejecter) { barkoderView in
      barkoderView.config?.arConfig.headerTextColorSelected = uiColor
      resolver(true)
    }
  }

  @objc
  func setARHeaderTextColorNonSelected(
    _ node: NSNumber,
    hexColor arg: NSString,
    resolve resolver: @escaping RCTPromiseResolveBlock,
    reject rejecter: @escaping RCTPromiseRejectBlock
  ) {
    guard let uiColor = Util.initColorWith(hexString: arg as String) else  {
      self.handleBarkoderError(BarkoderReactNativeErrors.COLOR_NOT_SET, rejecter: rejecter)
      return
    }

    getBarkoderView(node: node, rejecter: rejecter) { barkoderView in
      barkoderView.config?.arConfig.headerTextColorNonSelected = uiColor
      resolver(true)
    }
  }

  @objc
  func setARHeaderHorizontalTextMargin(
    _ node: NSNumber,
    value arg: NSNumber
  ) {
    getBarkoderView(node: node) { barkoderView in
      barkoderView.config?.arConfig.headerHorizontalTextMargin = arg.floatValue
    }
  }

  @objc
  func setARHeaderVerticalTextMargin(
    _ node: NSNumber,
    value arg: NSNumber
  ) {
    getBarkoderView(node: node) { barkoderView in
      barkoderView.config?.arConfig.headerVerticalTextMargin = arg.floatValue
    }
  }

  @objc
  func setARHeaderTextFormat(
    _ node: NSNumber,
    value arg: NSString
  ) {
    getBarkoderView(node: node) { barkoderView in
      barkoderView.config?.arConfig.headerTextFormat = arg as String
    }
  }
  
  @objc
  func configureCloseButton(
    _ node: NSNumber,
    visible: NSNumber,
    positionX: NSNumber,
    positionY: NSNumber,
    iconSize: NSNumber,
    tintColorHex: NSString,
    backgroundColorHex: NSString,
    cornerRadius: NSNumber,
    padding: NSNumber,
    useCustomIcon: NSNumber,
    customIcon: NSString
  ) {
    getReactNativeView(node: node) { rnView in
      let barkoderView = rnView.barkoderView
      
      let position = NSValue(cgPoint: CGPoint(
        x: CGFloat(truncating: positionX),
        y: CGFloat(truncating: positionY)
      ))
      
      let iconSizeNum = NSNumber(value: iconSize.doubleValue)
      let cornerRadiusNum = NSNumber(value: cornerRadius.doubleValue)
      let paddingNum = NSNumber(value: padding.doubleValue)
      let useCustomIconNum = NSNumber(value: useCustomIcon.boolValue)
      
      let tintColor        = Util.fromHexOrNil(tintColorHex as String)
      let backgroundColor  = Util.fromHexOrNil(backgroundColorHex as String)
      
      let customImage = Util.image(fromBase64: customIcon as String)
      
      let onClose: (() -> Void) = { [weak rnView] in
          rnView?.sendCloseButtonTapped()
      }
      
      barkoderView.configureCloseButton(
        visible: visible.boolValue,
        position: position,
        iconSize: iconSizeNum,
        tintColor: tintColor,
        backgroundColor: backgroundColor,
        cornerRadius: cornerRadiusNum,
        padding: paddingNum,
        useCustomIcon: useCustomIconNum,
        customIcon: customImage,
        onClose: onClose
      )
    }
  }


  @objc
  func configureFlashButton(
    _ node: NSNumber,
    visible: NSNumber,
    positionX: NSNumber,
    positionY: NSNumber,
    iconSize: NSNumber,
    tintColorHex: NSString,
    backgroundColorHex: NSString,
    cornerRadius: NSNumber,
    padding: NSNumber,
    useCustomIcon: NSNumber,
    customIconFlashOn: NSString,
    customIconFlashOff: NSString
  ) {
    getBarkoderView(node: node) { barkoderView in
      
      let position = NSValue(cgPoint: CGPoint(
        x: CGFloat(truncating: positionX),
        y: CGFloat(truncating: positionY)
      ))
      
      let iconSizeNum = NSNumber(value: iconSize.doubleValue)
      let cornerRadiusNum = NSNumber(value: cornerRadius.doubleValue)
      let paddingNum = NSNumber(value: padding.doubleValue)
      let useCustomIconNum = NSNumber(value: useCustomIcon.boolValue)
      
      let tintColor        = Util.fromHexOrNil(tintColorHex as String)
      let backgroundColor  = Util.fromHexOrNil(backgroundColorHex as String)
      
      let customImageFlashOn = Util.image(fromBase64: customIconFlashOn as String)
      let customImageFlashOff = Util.image(fromBase64: customIconFlashOff as String)
      
      barkoderView.configureFlashButton(
        visible: visible.boolValue,
        position: position,
        iconSize: iconSizeNum,
        tintColor: tintColor,
        backgroundColor: backgroundColor,
        cornerRadius: cornerRadiusNum,
        padding: paddingNum,
        useCustomIcon: useCustomIconNum,
        customIconFlashOn: customImageFlashOn,
        customIconFlashOff: customImageFlashOff
      )
    }
  }

  @objc
  func configureZoomButton(
    _ node: NSNumber,
    visible: NSNumber,
    positionX: NSNumber,
    positionY: NSNumber,
    iconSize: NSNumber,
    tintColorHex: NSString,
    backgroundColorHex: NSString,
    cornerRadius: NSNumber,
    padding: NSNumber,
    useCustomIcon: NSNumber,
    customIconZoomedIn: NSString,
    customIconZoomedOut: NSString,
    zoomedInFactor: NSNumber,
    zoomedOutFactor: NSNumber
  ) {
    getBarkoderView(node: node) { barkoderView in
      
      let position = NSValue(cgPoint: CGPoint(
        x: CGFloat(truncating: positionX),
        y: CGFloat(truncating: positionY)
      ))
      
      let iconSizeNum = NSNumber(value: iconSize.doubleValue)
      let cornerRadiusNum = NSNumber(value: cornerRadius.doubleValue)
      let paddingNum = NSNumber(value: padding.doubleValue)
      let zoomInNum = NSNumber(value: zoomedInFactor.doubleValue)
      let zoomOutNum = NSNumber(value: zoomedOutFactor.doubleValue)
      let useCustomIconNum = NSNumber(value: useCustomIcon.boolValue)
      
      let tintColor        = Util.fromHexOrNil(tintColorHex as String)
      let backgroundColor  = Util.fromHexOrNil(backgroundColorHex as String)
      
      let customImageZoomedIn = Util.image(fromBase64: customIconZoomedIn as String)
      let customImageZoomedout = Util.image(fromBase64: customIconZoomedOut as String)
      
      barkoderView.configureZoomButton(
        visible: visible.boolValue,
        position: position,
        iconSize: iconSizeNum,
        tintColor: tintColor,
        backgroundColor: backgroundColor,
        cornerRadius: cornerRadiusNum,
        padding: paddingNum,
        useCustomIcon: useCustomIconNum,
        customIconZoomedIn: customImageZoomedIn,
        customIconZoomedOut: customImageZoomedout,
        zoomedInFactor: zoomInNum,
        zoomedOutFactor: zoomOutNum
      )
    }
  }
  
  @objc
  func selectVisibleBarcodes(
      _ node: NSNumber
  ) {
      getBarkoderView(node: node) { barkoderView in
          barkoderView.selectVisibleBarcodes()
      }
  }
  
  @objc
  func resetARCache(
      _ node: NSNumber
  ) {
      getBarkoderView(node: node) { barkoderView in
          barkoderView.resetARCache()
      }
  }

  @objc
  func getShowDuplicatesLocations(
    _ node: NSNumber,
    resolve resolver: @escaping RCTPromiseResolveBlock,
    reject rejecter: @escaping RCTPromiseRejectBlock
  ) {
    getBarkoderView(node: node, rejecter: rejecter) { barkoderView in
      resolver(barkoderView.config?.showDuplicatesLocations)
    }
  }
  
  @objc func getARMode(
    _ node: NSNumber,
    resolve resolver: @escaping RCTPromiseResolveBlock,
    reject rejecter: @escaping RCTPromiseRejectBlock
  ) {
    getBarkoderView(node: node, rejecter: rejecter) { barkoderView in
      resolver(barkoderView.config?.arConfig.arMode.rawValue)
    }
  }

  @objc
  func getARResultDisappearanceDelayMs(
    _ node: NSNumber,
    resolve resolver: @escaping RCTPromiseResolveBlock,
    reject rejecter: @escaping RCTPromiseRejectBlock
  ) {
    getBarkoderView(node: node, rejecter: rejecter) { barkoderView in
      resolver(barkoderView.config?.arConfig.resultDisappearanceDelayMs)
    }
  }

  @objc
  func getARLocationTransitionSpeed(
    _ node: NSNumber,
    resolve resolver: @escaping RCTPromiseResolveBlock,
    reject rejecter: @escaping RCTPromiseRejectBlock
  ) {
    getBarkoderView(node: node, rejecter: rejecter) { barkoderView in
      resolver(barkoderView.config?.arConfig.locationTransitionSpeed)
    }
  }

  @objc
  func getAROverlayRefresh(
    _ node: NSNumber,
    resolve resolver: @escaping RCTPromiseResolveBlock,
    reject rejecter: @escaping RCTPromiseRejectBlock
  ) {
    getBarkoderView(node: node, rejecter: rejecter) { barkoderView in
      resolver(barkoderView.config?.arConfig.overlayRefresh.rawValue)
    }
  }

  @objc
  func getARSelectedLocationColor(
    _ node: NSNumber,
    resolve resolver: @escaping RCTPromiseResolveBlock,
    reject rejecter: @escaping RCTPromiseRejectBlock
  ) {
    getBarkoderView(node: node, rejecter: rejecter) { barkoderView in
      resolver(barkoderView.config?.arConfig.selectedLocationColor.toHex())
    }
  }

  @objc
  func getARNonSelectedLocationColor(
    _ node: NSNumber,
    resolve resolver: @escaping RCTPromiseResolveBlock,
    reject rejecter: @escaping RCTPromiseRejectBlock
  ) {
    getBarkoderView(node: node, rejecter: rejecter) { barkoderView in
      resolver(barkoderView.config?.arConfig.nonSelectedLocationColor.toHex())
    }
  }

  @objc
  func getARSelectedLocationLineWidth(
    _ node: NSNumber,
    resolve resolver: @escaping RCTPromiseResolveBlock,
    reject rejecter: @escaping RCTPromiseRejectBlock
  ) {
    getBarkoderView(node: node, rejecter: rejecter) { barkoderView in
      resolver(barkoderView.config?.arConfig.selectedLocationLineWidth)
    }
  }

  @objc
  func getARNonSelectedLocationLineWidth(
    _ node: NSNumber,
    resolve resolver: @escaping RCTPromiseResolveBlock,
    reject rejecter: @escaping RCTPromiseRejectBlock
  ) {
    getBarkoderView(node: node, rejecter: rejecter) { barkoderView in
      resolver(barkoderView.config?.arConfig.nonSelectedLocationLineWidth)
    }
  }

  @objc
  func getARLocationType(
    _ node: NSNumber,
    resolve resolver: @escaping RCTPromiseResolveBlock,
    reject rejecter: @escaping RCTPromiseRejectBlock
  ) {
    getBarkoderView(node: node, rejecter: rejecter) { barkoderView in
      resolver(barkoderView.config?.arConfig.locationType.rawValue)
    }
  }

  @objc
  func isARDoubleTapToFreezeEnabled(
    _ node: NSNumber,
    resolve resolver: @escaping RCTPromiseResolveBlock,
    reject rejecter: @escaping RCTPromiseRejectBlock
  ) {
    getBarkoderView(node: node, rejecter: rejecter) { barkoderView in
      resolver(barkoderView.config?.arConfig.doubleTapToFreezeEnabled)
    }
  }
  
  @objc
  func isARImageResultEnabled(
    _ node: NSNumber,
    resolve resolver: @escaping RCTPromiseResolveBlock,
    reject rejecter: @escaping RCTPromiseRejectBlock
  ) {
    getBarkoderView(node: node, rejecter: rejecter) { barkoderView in
      resolver(barkoderView.config?.arConfig.imageResultEnabled)
    }
  }
  
  @objc
  func isARBarcodeThumbnailOnResultEnabled(
    _ node: NSNumber,
    resolve resolver: @escaping RCTPromiseResolveBlock,
    reject rejecter: @escaping RCTPromiseRejectBlock
  ) {
    getBarkoderView(node: node, rejecter: rejecter) { barkoderView in
      resolver(barkoderView.config?.arConfig.barcodeThumbnailOnResult)
    }
  }
  
  @objc
  func getARResultLimit(
    _ node: NSNumber,
    resolve resolver: @escaping RCTPromiseResolveBlock,
    reject rejecter: @escaping RCTPromiseRejectBlock
  ) {
    getBarkoderView(node: node, rejecter: rejecter) { barkoderView in
      resolver(barkoderView.config?.arConfig.resultLimit)
    }
  }

  @objc
  func getARContinueScanningOnLimit(
    _ node: NSNumber,
    resolve resolver: @escaping RCTPromiseResolveBlock,
    reject rejecter: @escaping RCTPromiseRejectBlock
  ) {
    getBarkoderView(node: node, rejecter: rejecter) { barkoderView in
      resolver(barkoderView.config?.arConfig.continueScanningOnLimit)
    }
  }

  @objc
  func getAREmitResultsAtSessionEndOnly(
    _ node: NSNumber,
    resolve resolver: @escaping RCTPromiseResolveBlock,
    reject rejecter: @escaping RCTPromiseRejectBlock
  ) {
    getBarkoderView(node: node, rejecter: rejecter) { barkoderView in
      resolver(barkoderView.config?.arConfig.emitResultsAtSessionEndOnly)
    }
  }

  @objc
  func getARReturnOnlyMatchedResults(
    _ node: NSNumber,
    resolve resolver: @escaping RCTPromiseResolveBlock,
    reject rejecter: @escaping RCTPromiseRejectBlock
  ) {
    getBarkoderView(node: node, rejecter: rejecter) { barkoderView in
      resolver(barkoderView.config?.arConfig.returnOnlyMatchedResults)
    }
  }

  @objc
  func getARDisplayOnlyMatchedResults(
    _ node: NSNumber,
    resolve resolver: @escaping RCTPromiseResolveBlock,
    reject rejecter: @escaping RCTPromiseRejectBlock
  ) {
    getBarkoderView(node: node, rejecter: rejecter) { barkoderView in
      resolver(barkoderView.config?.arConfig.displayOnlyMatchedResults)
    }
  }

  @objc
  func getARHeaderHeight(
    _ node: NSNumber,
    resolve resolver: @escaping RCTPromiseResolveBlock,
    reject rejecter: @escaping RCTPromiseRejectBlock
  ) {
    getBarkoderView(node: node, rejecter: rejecter) { barkoderView in
      resolver(barkoderView.config?.arConfig.headerHeight)
    }
  }

  @objc
  func getARHeaderShowMode(
    _ node: NSNumber,
    resolve resolver: @escaping RCTPromiseResolveBlock,
    reject rejecter: @escaping RCTPromiseRejectBlock
  ) {
    getBarkoderView(node: node, rejecter: rejecter) { barkoderView in
      resolver(barkoderView.config?.arConfig.headerShowMode.rawValue)
    }
  }

  @objc
  func getARHeaderMaxTextHeight(
    _ node: NSNumber,
    resolve resolver: @escaping RCTPromiseResolveBlock,
    reject rejecter: @escaping RCTPromiseRejectBlock
  ) {
    getBarkoderView(node: node, rejecter: rejecter) { barkoderView in
      resolver(barkoderView.config?.arConfig.headerMaxTextHeight)
    }
  }

  @objc
  func getARHeaderMinTextHeight(
    _ node: NSNumber,
    resolve resolver: @escaping RCTPromiseResolveBlock,
    reject rejecter: @escaping RCTPromiseRejectBlock
  ) {
    getBarkoderView(node: node, rejecter: rejecter) { barkoderView in
      resolver(barkoderView.config?.arConfig.headerMinTextHeight)
    }
  }

  @objc
  func getARHeaderTextColorSelected(
    _ node: NSNumber,
    resolve resolver: @escaping RCTPromiseResolveBlock,
    reject rejecter: @escaping RCTPromiseRejectBlock
  ) {
    getBarkoderView(node: node, rejecter: rejecter) { barkoderView in
      resolver(barkoderView.config?.arConfig.headerTextColorSelected.toHex())
    }
  }

  @objc
  func getARHeaderTextColorNonSelected(
    _ node: NSNumber,
    resolve resolver: @escaping RCTPromiseResolveBlock,
    reject rejecter: @escaping RCTPromiseRejectBlock
  ) {
    getBarkoderView(node: node, rejecter: rejecter) { barkoderView in
      resolver(barkoderView.config?.arConfig.headerTextColorNonSelected.toHex())
    }
  }

  @objc
  func getARHeaderHorizontalTextMargin(
    _ node: NSNumber,
    resolve resolver: @escaping RCTPromiseResolveBlock,
    reject rejecter: @escaping RCTPromiseRejectBlock
  ) {
    getBarkoderView(node: node, rejecter: rejecter) { barkoderView in
      resolver(barkoderView.config?.arConfig.headerHorizontalTextMargin)
    }
  }

  @objc
  func getARHeaderVerticalTextMargin(
    _ node: NSNumber,
    resolve resolver: @escaping RCTPromiseResolveBlock,
    reject rejecter: @escaping RCTPromiseRejectBlock
  ) {
    getBarkoderView(node: node, rejecter: rejecter) { barkoderView in
      resolver(barkoderView.config?.arConfig.headerVerticalTextMargin)
    }
  }

  @objc
  func getARHeaderTextFormat(
    _ node: NSNumber,
    resolve resolver: @escaping RCTPromiseResolveBlock,
    reject rejecter: @escaping RCTPromiseRejectBlock
  ) {
    getBarkoderView(node: node, rejecter: rejecter) { barkoderView in
      resolver(barkoderView.config?.arConfig.headerTextFormat)
    }
  }
  
  @objc
  func getPowerSavingMode(
      _ node: NSNumber,
      resolve resolver: @escaping RCTPromiseResolveBlock,
      reject rejecter: @escaping RCTPromiseRejectBlock
  ) {
      getBarkoderView(node: node, rejecter: rejecter) { barkoderView in
        resolver(barkoderView.config?.powerSavingMode)
      }
  }
  
  @objc
  func setPowerSavingMode(
      _ node: NSNumber,
      powerSavingMode arg: NSNumber
  ) {
      getBarkoderView(node: node) { barkoderView in
        barkoderView.config?.powerSavingMode = Int(truncating: arg)
      }
  }
  
  @objc
  func getDeviceId(
    _ node: NSNumber,
    resolve resolver: @escaping RCTPromiseResolveBlock,
    reject rejecter: @escaping RCTPromiseRejectBlock
  ) {
    getBarkoderView(node: node, rejecter: rejecter) { barkoderView in
      resolver(barkoderView.config?.decoderConfig?.getDeviceId())
    }
  }

    // There's no iOS counterpart of Android's log switch
    @objc
    func showLogMessages(
        _ node: NSNumber,
        show: Bool
    ) {
    }

  @objc
  func setLocationCornerRadius(
    _ node: NSNumber,
    cornerRadius arg: NSNumber
  ) {
    getBarkoderView(node: node) { barkoderView in
      barkoderView.config?.locationCornerRadius = arg.floatValue
    }
  }

  @objc
  func getLocationCornerRadius(
    _ node: NSNumber,
    resolve resolver: @escaping RCTPromiseResolveBlock,
    reject rejecter: @escaping RCTPromiseRejectBlock
  ) {
    getBarkoderView(node: node, rejecter: rejecter) { barkoderView in
      resolver(barkoderView.config?.locationCornerRadius)
    }
  }

  @objc
  func setShowFrameCandidates(
    _ node: NSNumber,
    showFrameCandidates arg: Bool
  ) {
    getBarkoderView(node: node) { barkoderView in
      barkoderView.config?.showFrameCandidates = arg
    }
  }

  @objc
  func getShowFrameCandidates(
    _ node: NSNumber,
    resolve resolver: @escaping RCTPromiseResolveBlock,
    reject rejecter: @escaping RCTPromiseRejectBlock
  ) {
    getBarkoderView(node: node, rejecter: rejecter) { barkoderView in
      resolver(barkoderView.config?.showFrameCandidates)
    }
  }

  @objc
  func setAutoBoostEnabled(
    _ node: NSNumber,
    autoBoostEnabled arg: Bool
  ) {
    getBarkoderView(node: node) { barkoderView in
      barkoderView.config?.autoBoostEnabled = arg
    }
  }

  @objc
  func isAutoBoostEnabled(
    _ node: NSNumber,
    resolve resolver: @escaping RCTPromiseResolveBlock,
    reject rejecter: @escaping RCTPromiseRejectBlock
  ) {
    getBarkoderView(node: node, rejecter: rejecter) { barkoderView in
      resolver(barkoderView.config?.autoBoostEnabled)
    }
  }

  @objc
  func setResultConfirmationResetOnNewBarcodeMs(
    _ node: NSNumber,
    resetMs arg: NSNumber
  ) {
    getBarkoderView(node: node) { barkoderView in
      barkoderView.config?.resultConfirmationResetOnNewBarcodeMs = arg.intValue
    }
  }

  @objc
  func getResultConfirmationResetOnNewBarcodeMs(
    _ node: NSNumber,
    resolve resolver: @escaping RCTPromiseResolveBlock,
    reject rejecter: @escaping RCTPromiseRejectBlock
  ) {
    getBarkoderView(node: node, rejecter: rejecter) { barkoderView in
      resolver(barkoderView.config?.resultConfirmationResetOnNewBarcodeMs)
    }
  }

  @objc
  func setScanLayout(
    _ node: NSNumber,
    scanLayout arg: NSString
  ) {
    getBarkoderView(node: node) { barkoderView in
      barkoderView.config?.decoderConfig?.scanLayout = arg as String
    }
  }

  @objc
  func getScanLayout(
    _ node: NSNumber,
    resolve resolver: @escaping RCTPromiseResolveBlock,
    reject rejecter: @escaping RCTPromiseRejectBlock
  ) {
    getBarkoderView(node: node, rejecter: rejecter) { barkoderView in
      resolver(barkoderView.config?.decoderConfig?.scanLayout ?? "")
    }
  }

  @objc
  func setARUseGyroscope(
    _ node: NSNumber,
    useGyroscope arg: Bool
  ) {
    getBarkoderView(node: node) { barkoderView in
      barkoderView.config?.arConfig.useGyroscope = arg
    }
  }

  @objc
  func getARUseGyroscope(
    _ node: NSNumber,
    resolve resolver: @escaping RCTPromiseResolveBlock,
    reject rejecter: @escaping RCTPromiseRejectBlock
  ) {
    getBarkoderView(node: node, rejecter: rejecter) { barkoderView in
      resolver(barkoderView.config?.arConfig.useGyroscope)
    }
  }

  @objc
  func setARHideOutsideScanArea(
    _ node: NSNumber,
    hideOutsideScanArea arg: Bool
  ) {
    getBarkoderView(node: node) { barkoderView in
      barkoderView.config?.arConfig.hideOutsideScanArea = arg
    }
  }

  @objc
  func getARHideOutsideScanArea(
    _ node: NSNumber,
    resolve resolver: @escaping RCTPromiseResolveBlock,
    reject rejecter: @escaping RCTPromiseRejectBlock
  ) {
    getBarkoderView(node: node, rejecter: rejecter) { barkoderView in
      resolver(barkoderView.config?.arConfig.hideOutsideScanArea)
    }
  }

  @objc
  func setARCornerRadius(
    _ node: NSNumber,
    cornerRadius arg: NSNumber
  ) {
    getBarkoderView(node: node) { barkoderView in
      barkoderView.config?.arConfig.cornerRadius = arg.floatValue
    }
  }

  @objc
  func getARCornerRadius(
    _ node: NSNumber,
    resolve resolver: @escaping RCTPromiseResolveBlock,
    reject rejecter: @escaping RCTPromiseRejectBlock
  ) {
    getBarkoderView(node: node, rejecter: rejecter) { barkoderView in
      resolver(barkoderView.config?.arConfig.cornerRadius)
    }
  }

  @objc
  func setARScanLayoutAutoAccept(
    _ node: NSNumber,
    autoAccept arg: Bool
  ) {
    getBarkoderView(node: node) { barkoderView in
      barkoderView.config?.arConfig.scanLayoutAutoAccept = arg
    }
  }

  @objc
  func getARScanLayoutAutoAccept(
    _ node: NSNumber,
    resolve resolver: @escaping RCTPromiseResolveBlock,
    reject rejecter: @escaping RCTPromiseRejectBlock
  ) {
    getBarkoderView(node: node, rejecter: rejecter) { barkoderView in
      resolver(barkoderView.config?.arConfig.scanLayoutAutoAccept)
    }
  }

  @objc
  func setARScanLayoutTextInside(
    _ node: NSNumber,
    textInside arg: Bool
  ) {
    getBarkoderView(node: node) { barkoderView in
      barkoderView.config?.arConfig.scanLayoutTextInside = arg
    }
  }

  @objc
  func getARScanLayoutTextInside(
    _ node: NSNumber,
    resolve resolver: @escaping RCTPromiseResolveBlock,
    reject rejecter: @escaping RCTPromiseRejectBlock
  ) {
    getBarkoderView(node: node, rejecter: rejecter) { barkoderView in
      resolver(barkoderView.config?.arConfig.scanLayoutTextInside)
    }
  }

  @objc
  func setARLocationTransitionAcceleration(
    _ node: NSNumber,
    acceleration arg: NSNumber
  ) {
    getBarkoderView(node: node) { barkoderView in
      barkoderView.config?.arConfig.locationTransitionAcceleration = arg.floatValue
    }
  }

  @objc
  func getARLocationTransitionAcceleration(
    _ node: NSNumber,
    resolve resolver: @escaping RCTPromiseResolveBlock,
    reject rejecter: @escaping RCTPromiseRejectBlock
  ) {
    getBarkoderView(node: node, rejecter: rejecter) { barkoderView in
      resolver(barkoderView.config?.arConfig.locationTransitionAcceleration)
    }
  }

  @objc
  func setARLocationTransitionDeceleration(
    _ node: NSNumber,
    deceleration arg: NSNumber
  ) {
    getBarkoderView(node: node) { barkoderView in
      barkoderView.config?.arConfig.locationTransitionDeceleration = arg.floatValue
    }
  }

  @objc
  func getARLocationTransitionDeceleration(
    _ node: NSNumber,
    resolve resolver: @escaping RCTPromiseResolveBlock,
    reject rejecter: @escaping RCTPromiseRejectBlock
  ) {
    getBarkoderView(node: node, rejecter: rejecter) { barkoderView in
      resolver(barkoderView.config?.arConfig.locationTransitionDeceleration)
    }
  }

  @objc
  func setARAppearDurationMs(
    _ node: NSNumber,
    appearDurationMs arg: NSNumber
  ) {
    getBarkoderView(node: node) { barkoderView in
      barkoderView.config?.arConfig.appearDurationMs = arg.intValue
    }
  }

  @objc
  func getARAppearDurationMs(
    _ node: NSNumber,
    resolve resolver: @escaping RCTPromiseResolveBlock,
    reject rejecter: @escaping RCTPromiseRejectBlock
  ) {
    getBarkoderView(node: node, rejecter: rejecter) { barkoderView in
      resolver(barkoderView.config?.arConfig.appearDurationMs)
    }
  }

  @objc
  func setARAppearStartPercent(
    _ node: NSNumber,
    appearStartPercent arg: NSNumber
  ) {
    getBarkoderView(node: node) { barkoderView in
      barkoderView.config?.arConfig.appearStartPercent = arg.intValue
    }
  }

  @objc
  func getARAppearStartPercent(
    _ node: NSNumber,
    resolve resolver: @escaping RCTPromiseResolveBlock,
    reject rejecter: @escaping RCTPromiseRejectBlock
  ) {
    getBarkoderView(node: node, rejecter: rejecter) { barkoderView in
      resolver(barkoderView.config?.arConfig.appearStartPercent)
    }
  }

  @objc
  func setARAppearCurve(
    _ node: NSNumber,
    appearCurve arg: NSNumber
  ) {
    getBarkoderView(node: node) { barkoderView in
      barkoderView.config?.arConfig.appearCurve = arg.intValue
    }
  }

  @objc
  func getARAppearCurve(
    _ node: NSNumber,
    resolve resolver: @escaping RCTPromiseResolveBlock,
    reject rejecter: @escaping RCTPromiseRejectBlock
  ) {
    getBarkoderView(node: node, rejecter: rejecter) { barkoderView in
      resolver(barkoderView.config?.arConfig.appearCurve)
    }
  }

  @objc
  func setARRevealMaxSpeedPercent(
    _ node: NSNumber,
    revealMaxSpeed arg: NSNumber
  ) {
    getBarkoderView(node: node) { barkoderView in
      barkoderView.config?.arConfig.revealMaxSpeedPercent = arg.floatValue
    }
  }

  @objc
  func getARRevealMaxSpeedPercent(
    _ node: NSNumber,
    resolve resolver: @escaping RCTPromiseResolveBlock,
    reject rejecter: @escaping RCTPromiseRejectBlock
  ) {
    getBarkoderView(node: node, rejecter: rejecter) { barkoderView in
      resolver(barkoderView.config?.arConfig.revealMaxSpeedPercent)
    }
  }

  @objc
  func setARGlideMaxJump(
    _ node: NSNumber,
    glideMaxJump arg: NSNumber
  ) {
    getBarkoderView(node: node) { barkoderView in
      barkoderView.config?.arConfig.glideMaxJump = arg.floatValue
    }
  }

  @objc
  func getARGlideMaxJump(
    _ node: NSNumber,
    resolve resolver: @escaping RCTPromiseResolveBlock,
    reject rejecter: @escaping RCTPromiseRejectBlock
  ) {
    getBarkoderView(node: node, rejecter: rejecter) { barkoderView in
      resolver(barkoderView.config?.arConfig.glideMaxJump)
    }
  }

  @objc
  func setARSkipTrackedRegions(
    _ node: NSNumber,
    skipTrackedRegions arg: Bool
  ) {
    getBarkoderView(node: node) { barkoderView in
      barkoderView.config?.arConfig.skipTrackedRegions = arg
    }
  }

  @objc
  func getARSkipTrackedRegions(
    _ node: NSNumber,
    resolve resolver: @escaping RCTPromiseResolveBlock,
    reject rejecter: @escaping RCTPromiseRejectBlock
  ) {
    getBarkoderView(node: node, rejecter: rejecter) { barkoderView in
      resolver(barkoderView.config?.arConfig.skipTrackedRegions)
    }
  }

  @objc
  func setARSkipRefreshMs(
    _ node: NSNumber,
    skipRefreshMs arg: NSNumber
  ) {
    getBarkoderView(node: node) { barkoderView in
      barkoderView.config?.arConfig.skipRefreshMs = arg.intValue
    }
  }

  @objc
  func getARSkipRefreshMs(
    _ node: NSNumber,
    resolve resolver: @escaping RCTPromiseResolveBlock,
    reject rejecter: @escaping RCTPromiseRejectBlock
  ) {
    getBarkoderView(node: node, rejecter: rejecter) { barkoderView in
      resolver(barkoderView.config?.arConfig.skipRefreshMs)
    }
  }

  @objc
  func setARSkipMaxResults(
    _ node: NSNumber,
    skipMaxResults arg: NSNumber
  ) {
    getBarkoderView(node: node) { barkoderView in
      barkoderView.config?.arConfig.skipMaxResults = arg.intValue
    }
  }

  @objc
  func getARSkipMaxResults(
    _ node: NSNumber,
    resolve resolver: @escaping RCTPromiseResolveBlock,
    reject rejecter: @escaping RCTPromiseRejectBlock
  ) {
    getBarkoderView(node: node, rejecter: rejecter) { barkoderView in
      resolver(barkoderView.config?.arConfig.skipMaxResults)
    }
  }

  @objc
  func setARSkipMaxSpeedPercent(
    _ node: NSNumber,
    skipMaxSpeed arg: NSNumber
  ) {
    getBarkoderView(node: node) { barkoderView in
      barkoderView.config?.arConfig.skipMaxSpeedPercent = arg.floatValue
    }
  }

  @objc
  func getARSkipMaxSpeedPercent(
    _ node: NSNumber,
    resolve resolver: @escaping RCTPromiseResolveBlock,
    reject rejecter: @escaping RCTPromiseRejectBlock
  ) {
    getBarkoderView(node: node, rejecter: rejecter) { barkoderView in
      resolver(barkoderView.config?.arConfig.skipMaxSpeedPercent)
    }
  }

  @objc
  func setARSkipLookWhileMoving(
    _ node: NSNumber,
    lookWhileMoving arg: Bool
  ) {
    getBarkoderView(node: node) { barkoderView in
      barkoderView.config?.arConfig.skipLookWhileMoving = arg
    }
  }

  @objc
  func getARSkipLookWhileMoving(
    _ node: NSNumber,
    resolve resolver: @escaping RCTPromiseResolveBlock,
    reject rejecter: @escaping RCTPromiseRejectBlock
  ) {
    getBarkoderView(node: node, rejecter: rejecter) { barkoderView in
      resolver(barkoderView.config?.arConfig.skipLookWhileMoving)
    }
  }

  @objc
  func setARShowSkippedShade(
    _ node: NSNumber,
    showSkippedShade arg: Bool
  ) {
    getBarkoderView(node: node) { barkoderView in
      barkoderView.config?.arConfig.showSkippedShade = arg
    }
  }

  @objc
  func getARShowSkippedShade(
    _ node: NSNumber,
    resolve resolver: @escaping RCTPromiseResolveBlock,
    reject rejecter: @escaping RCTPromiseRejectBlock
  ) {
    getBarkoderView(node: node, rejecter: rejecter) { barkoderView in
      resolver(barkoderView.config?.arConfig.showSkippedShade)
    }
  }

  @objc
  func setARPredictionMaxMs(
    _ node: NSNumber,
    predictionMaxMs arg: NSNumber
  ) {
    getBarkoderView(node: node) { barkoderView in
      barkoderView.config?.arConfig.predictionMaxMs = arg.intValue
    }
  }

  @objc
  func setARDecodingTimeoutMs(
    _ node: NSNumber,
    decodingTimeoutMs arg: NSNumber
  ) {
    getBarkoderView(node: node) { barkoderView in
      barkoderView.config?.arConfig.decodingTimeoutMs = arg.intValue
    }
  }

  @objc
  func getARPredictionMaxMs(
    _ node: NSNumber,
    resolve resolver: @escaping RCTPromiseResolveBlock,
    reject rejecter: @escaping RCTPromiseRejectBlock
  ) {
    getBarkoderView(node: node, rejecter: rejecter) { barkoderView in
      resolver(barkoderView.config?.arConfig.predictionMaxMs)
    }
  }

  @objc
  func getARDecodingTimeoutMs(
    _ node: NSNumber,
    resolve resolver: @escaping RCTPromiseResolveBlock,
    reject rejecter: @escaping RCTPromiseRejectBlock
  ) {
    getBarkoderView(node: node, rejecter: rejecter) { barkoderView in
      resolver(barkoderView.config?.arConfig.decodingTimeoutMs)
    }
  }

  @objc
  func setQrEffort(
    _ node: NSNumber,
    qrEffort arg: NSNumber
  ) {
    getBarkoderView(node: node) { barkoderView in
      barkoderView.config?.decoderConfig?.qr.effort = arg.int32Value
    }
  }

  @objc
  func getQrEffort(
    _ node: NSNumber,
    resolve resolver: @escaping RCTPromiseResolveBlock,
    reject rejecter: @escaping RCTPromiseRejectBlock
  ) {
    getBarkoderView(node: node, rejecter: rejecter) { barkoderView in
      resolver(barkoderView.config?.decoderConfig?.qr.effort)
    }
  }

  @objc
  func setQrSmartGrid(
    _ node: NSNumber,
    qrSmartGrid arg: NSNumber
  ) {
    getBarkoderView(node: node) { barkoderView in
      barkoderView.config?.decoderConfig?.qr.smartGrid = arg.int32Value
    }
  }

  @objc
  func getQrSmartGrid(
    _ node: NSNumber,
    resolve resolver: @escaping RCTPromiseResolveBlock,
    reject rejecter: @escaping RCTPromiseRejectBlock
  ) {
    getBarkoderView(node: node, rejecter: rejecter) { barkoderView in
      resolver(barkoderView.config?.decoderConfig?.qr.smartGrid)
    }
  }

  @objc
  func setQrDeblur(
    _ node: NSNumber,
    qrDeblur arg: NSNumber
  ) {
    getBarkoderView(node: node) { barkoderView in
      barkoderView.config?.decoderConfig?.qr.deblur = arg.int32Value
    }
  }

  @objc
  func getQrDeblur(
    _ node: NSNumber,
    resolve resolver: @escaping RCTPromiseResolveBlock,
    reject rejecter: @escaping RCTPromiseRejectBlock
  ) {
    getBarkoderView(node: node, rejecter: rejecter) { barkoderView in
      resolver(barkoderView.config?.decoderConfig?.qr.deblur)
    }
  }

  @objc
  func setDatamatrixEffort(
    _ node: NSNumber,
    datamatrixEffort arg: NSNumber
  ) {
    getBarkoderView(node: node) { barkoderView in
      barkoderView.config?.decoderConfig?.datamatrix.effort = arg.int32Value
    }
  }

  @objc
  func getDatamatrixEffort(
    _ node: NSNumber,
    resolve resolver: @escaping RCTPromiseResolveBlock,
    reject rejecter: @escaping RCTPromiseRejectBlock
  ) {
    getBarkoderView(node: node, rejecter: rejecter) { barkoderView in
      resolver(barkoderView.config?.decoderConfig?.datamatrix.effort)
    }
  }

  @objc
  func setDatamatrixSmartGrid(
    _ node: NSNumber,
    datamatrixSmartGrid arg: NSNumber
  ) {
    getBarkoderView(node: node) { barkoderView in
      barkoderView.config?.decoderConfig?.datamatrix.smartGrid = arg.int32Value
    }
  }

  @objc
  func getDatamatrixSmartGrid(
    _ node: NSNumber,
    resolve resolver: @escaping RCTPromiseResolveBlock,
    reject rejecter: @escaping RCTPromiseRejectBlock
  ) {
    getBarkoderView(node: node, rejecter: rejecter) { barkoderView in
      resolver(barkoderView.config?.decoderConfig?.datamatrix.smartGrid)
    }
  }

  @objc
  func setDatamatrixDeblur(
    _ node: NSNumber,
    datamatrixDeblur arg: NSNumber
  ) {
    getBarkoderView(node: node) { barkoderView in
      barkoderView.config?.decoderConfig?.datamatrix.deblur = arg.int32Value
    }
  }

  @objc
  func getDatamatrixDeblur(
    _ node: NSNumber,
    resolve resolver: @escaping RCTPromiseResolveBlock,
    reject rejecter: @escaping RCTPromiseRejectBlock
  ) {
    getBarkoderView(node: node, rejecter: rejecter) { barkoderView in
      resolver(barkoderView.config?.decoderConfig?.datamatrix.deblur)
    }
  }

  @objc
  func setPdf417Effort(
    _ node: NSNumber,
    pdf417Effort arg: NSNumber
  ) {
    getBarkoderView(node: node) { barkoderView in
      barkoderView.config?.decoderConfig?.pdf417.effort = arg.int32Value
    }
  }

  @objc
  func getPdf417Effort(
    _ node: NSNumber,
    resolve resolver: @escaping RCTPromiseResolveBlock,
    reject rejecter: @escaping RCTPromiseRejectBlock
  ) {
    getBarkoderView(node: node, rejecter: rejecter) { barkoderView in
      resolver(barkoderView.config?.decoderConfig?.pdf417.effort)
    }
  }

  @objc
  func setPdf417Deblur(
    _ node: NSNumber,
    pdf417Deblur arg: NSNumber
  ) {
    getBarkoderView(node: node) { barkoderView in
      barkoderView.config?.decoderConfig?.pdf417.deblur = arg.int32Value
    }
  }

  @objc
  func getPdf417Deblur(
    _ node: NSNumber,
    resolve resolver: @escaping RCTPromiseResolveBlock,
    reject rejecter: @escaping RCTPromiseRejectBlock
  ) {
    getBarkoderView(node: node, rejecter: rejecter) { barkoderView in
      resolver(barkoderView.config?.decoderConfig?.pdf417.deblur)
    }
  }

  @objc
  func setAztecSmartGrid(
    _ node: NSNumber,
    aztecSmartGrid arg: NSNumber
  ) {
    getBarkoderView(node: node) { barkoderView in
      barkoderView.config?.decoderConfig?.aztec.smartGrid = arg.int32Value
    }
  }

  @objc
  func getAztecSmartGrid(
    _ node: NSNumber,
    resolve resolver: @escaping RCTPromiseResolveBlock,
    reject rejecter: @escaping RCTPromiseRejectBlock
  ) {
    getBarkoderView(node: node, rejecter: rejecter) { barkoderView in
      resolver(barkoderView.config?.decoderConfig?.aztec.smartGrid)
    }
  }

  @objc
  func setAztecDeblur(
    _ node: NSNumber,
    aztecDeblur arg: NSNumber
  ) {
    getBarkoderView(node: node) { barkoderView in
      barkoderView.config?.decoderConfig?.aztec.deblur = arg.int32Value
    }
  }

  @objc
  func getAztecDeblur(
    _ node: NSNumber,
    resolve resolver: @escaping RCTPromiseResolveBlock,
    reject rejecter: @escaping RCTPromiseRejectBlock
  ) {
    getBarkoderView(node: node, rejecter: rejecter) { barkoderView in
      resolver(barkoderView.config?.decoderConfig?.aztec.deblur)
    }
  }

  @objc
  func setCode128Deblur(
    _ node: NSNumber,
    code128Deblur arg: NSNumber
  ) {
    getBarkoderView(node: node) { barkoderView in
      barkoderView.config?.decoderConfig?.code128Deblur = arg.int32Value
    }
  }

  @objc
  func setDecodingTimeoutMs(
    _ node: NSNumber,
    decodingTimeoutMs arg: NSNumber
  ) {
    getBarkoderView(node: node) { barkoderView in
      barkoderView.config?.decoderConfig?.decodingTimeoutMs = arg.int32Value
    }
  }

  @objc
  func getCode128Deblur(
    _ node: NSNumber,
    resolve resolver: @escaping RCTPromiseResolveBlock,
    reject rejecter: @escaping RCTPromiseRejectBlock
  ) {
    getBarkoderView(node: node, rejecter: rejecter) { barkoderView in
      resolver(barkoderView.config?.decoderConfig?.code128Deblur)
    }
  }

  @objc
  func getDecodingTimeoutMs(
    _ node: NSNumber,
    resolve resolver: @escaping RCTPromiseResolveBlock,
    reject rejecter: @escaping RCTPromiseRejectBlock
  ) {
    getBarkoderView(node: node, rejecter: rejecter) { barkoderView in
      resolver(barkoderView.config?.decoderConfig?.decodingTimeoutMs)
    }
  }

  @objc
  func checkScanLayout(
    _ node: NSNumber,
    layout arg: NSString,
    resolve resolver: @escaping RCTPromiseResolveBlock,
    reject rejecter: @escaping RCTPromiseRejectBlock
  ) {
    getBarkoderView(node: node, rejecter: rejecter) { _ in
      resolver(Config.checkScanLayout(arg as String))
    }
  }

  @objc
  func resetScanLayout(
    _ node: NSNumber
  ) {
    getBarkoderView(node: node) { barkoderView in
      barkoderView.resetScanLayout()
    }
  }

  @objc
  func acceptScanLayout(
    _ node: NSNumber
  ) {
    getBarkoderView(node: node) { barkoderView in
      barkoderView.acceptScanLayout()
    }
  }

  @objc
  func configureScanLayoutButtons(
    _ node: NSNumber,
    optionsJson arg: NSString
  ) {
    // Every option can be left out; one left out keeps the SDK's default
    let options = (try? JSONSerialization.jsonObject(with: Data((arg as String).utf8))) as? [String: Any] ?? [:]

    getReactNativeView(node: node) { rnView in
      var frame: NSValue?
      if let frameMap = options["frame"] as? [String: Any],
         let x = frameMap["x"] as? Double,
         let y = frameMap["y"] as? Double,
         let width = frameMap["width"] as? Double,
         let height = frameMap["height"] as? Double {
        frame = NSValue(cgRect: CGRect(x: x, y: y, width: width, height: height))
      }

      rnView.barkoderView.configureScanLayoutButtons(
        visible: options["visible"] as? Bool ?? true,
        frame: frame,
        resetTitle: options["resetTitle"] as? String,
        acceptTitle: options["acceptTitle"] as? String,
        resetIcon: Util.image(fromBase64: options["resetIcon"] as? String),
        acceptIcon: Util.image(fromBase64: options["acceptIcon"] as? String),
        titleColor: Util.fromHexOrNil(options["titleColor"] as? String),
        resetColor: Util.fromHexOrNil(options["resetColor"] as? String),
        acceptColorWaiting: Util.fromHexOrNil(options["acceptColorWaiting"] as? String),
        acceptColorRequired: Util.fromHexOrNil(options["acceptColorRequired"] as? String),
        acceptColorComplete: Util.fromHexOrNil(options["acceptColorComplete"] as? String),
        cornerRadius: (options["cornerRadius"] as? Double).map { NSNumber(value: $0) }
      ) { [weak rnView] state in
        // The state goes to the view, so the JS of that view gets it
        rnView?.sendScanLayoutStateChanged(Util.scanLayoutStateToJsonString(state))
      }
    }
  }

  @objc
  func setRoiExposureMetering(
    _ node: NSNumber,
    sizePercent arg: NSNumber
  ) {
    getBarkoderView(node: node) { barkoderView in
      barkoderView.setROIExposureMetering(sizePercent: arg.intValue)
    }
  }

  @objc
  func setOcrTextLanguages(
    _ node: NSNumber,
    languages arg: NSArray
  ) {
    let languages = arg.compactMap { $0 as? String }

    getBarkoderView(node: node) { barkoderView in
      barkoderView.config?.decoderConfig?.ocrText.languages = languages
    }
  }

  @objc
  func getOcrTextLanguages(
    _ node: NSNumber,
    resolve resolver: @escaping RCTPromiseResolveBlock,
    reject rejecter: @escaping RCTPromiseRejectBlock
  ) {
    getBarkoderView(node: node, rejecter: rejecter) { barkoderView in
      resolver(barkoderView.config?.decoderConfig?.ocrText.languages ?? [])
    }
  }

  @objc
  func getAvailableTextLanguages(
    _ node: NSNumber,
    resolve resolver: @escaping RCTPromiseResolveBlock,
    reject rejecter: @escaping RCTPromiseRejectBlock
  ) {
    getBarkoderView(node: node, rejecter: rejecter) { _ in
      resolver(Config.getAvailableTextLanguages())
    }
  }

  @objc
  func addMLModelFile(
    _ node: NSNumber,
    type: NSNumber,
    path: NSString,
    name: NSString?,
    resolve resolver: @escaping RCTPromiseResolveBlock,
    reject rejecter: @escaping RCTPromiseRejectBlock
  ) {
    guard let modelType = mlModelType(type) else {
      handleInvalidArgument("type", rejecter: rejecter)
      return
    }

    getBarkoderView(node: node, rejecter: rejecter) { _ in
      var error: NSString?
      let added = Config.addMLModelFile(modelType, path: path as String, name: self.nameOrNil(name), error: &error)
      resolver(self.mlModelResult(added, error))
    }
  }

  @objc
  func addMLModelData(
    _ node: NSNumber,
    type: NSNumber,
    base64: NSString,
    name: NSString?,
    resolve resolver: @escaping RCTPromiseResolveBlock,
    reject rejecter: @escaping RCTPromiseRejectBlock
  ) {
    guard let modelType = mlModelType(type) else {
      handleInvalidArgument("type", rejecter: rejecter)
      return
    }
    guard let data = Data(base64Encoded: base64 as String, options: .ignoreUnknownCharacters) else {
      handleInvalidArgument("base64", rejecter: rejecter)
      return
    }

    getBarkoderView(node: node, rejecter: rejecter) { _ in
      var error: NSString?
      let added = Config.addMLModelData(modelType, data: data, name: self.nameOrNil(name), error: &error)
      resolver(self.mlModelResult(added, error))
    }
  }

  @objc
  func addMLModelFolder(
    _ node: NSNumber,
    type: NSNumber,
    path: NSString,
    resolve resolver: @escaping RCTPromiseResolveBlock,
    reject rejecter: @escaping RCTPromiseRejectBlock
  ) {
    guard let modelType = mlModelType(type) else {
      handleInvalidArgument("type", rejecter: rejecter)
      return
    }

    getBarkoderView(node: node, rejecter: rejecter) { _ in
      var error: NSString?
      let added = Config.addMLModelFolder(modelType, path: path as String, error: &error)
      resolver(self.mlModelResult(added, error))
    }
  }

  @objc
  func setMLModel(
    _ node: NSNumber,
    type: NSNumber,
    index: NSNumber,
    resolve resolver: @escaping RCTPromiseResolveBlock,
    reject rejecter: @escaping RCTPromiseRejectBlock
  ) {
    guard let modelType = mlModelType(type) else {
      handleInvalidArgument("type", rejecter: rejecter)
      return
    }

    getBarkoderView(node: node, rejecter: rejecter) { _ in
      var error: NSString?
      let selected = Config.setMLModel(modelType, index: index.int32Value, error: &error)
      resolver(self.mlModelResult(selected, error))
    }
  }

  @objc
  func setMLModelByName(
    _ node: NSNumber,
    type: NSNumber,
    name: NSString,
    resolve resolver: @escaping RCTPromiseResolveBlock,
    reject rejecter: @escaping RCTPromiseRejectBlock
  ) {
    guard let modelType = mlModelType(type) else {
      handleInvalidArgument("type", rejecter: rejecter)
      return
    }

    getBarkoderView(node: node, rejecter: rejecter) { _ in
      var error: NSString?
      let selected = Config.setMLModelByName(modelType, name: name as String, error: &error)
      resolver(self.mlModelResult(selected, error))
    }
  }

  @objc
  func getMLModelCount(
    _ node: NSNumber,
    type: NSNumber,
    resolve resolver: @escaping RCTPromiseResolveBlock,
    reject rejecter: @escaping RCTPromiseRejectBlock
  ) {
    guard let modelType = mlModelType(type) else {
      handleInvalidArgument("type", rejecter: rejecter)
      return
    }

    getBarkoderView(node: node, rejecter: rejecter) { _ in
      resolver(Int(Config.getMLModelCount(modelType)))
    }
  }

  @objc
  func getMLModelInfo(
    _ node: NSNumber,
    type: NSNumber,
    index: NSNumber,
    resolve resolver: @escaping RCTPromiseResolveBlock,
    reject rejecter: @escaping RCTPromiseRejectBlock
  ) {
    guard let modelType = mlModelType(type) else {
      handleInvalidArgument("type", rejecter: rejecter)
      return
    }

    getBarkoderView(node: node, rejecter: rejecter) { _ in
      // As JSON, which the JS parses (the same as on Android); nil for a wrong index
      guard let info = Config.getMLModelInfo(modelType, index: index.int32Value),
            let infoData = try? JSONSerialization.data(withJSONObject: info) else {
        resolver(nil)
        return
      }
      resolver(String(data: infoData, encoding: .utf8))
    }
  }

  @objc
  func getMLModel(
    _ node: NSNumber,
    type: NSNumber,
    resolve resolver: @escaping RCTPromiseResolveBlock,
    reject rejecter: @escaping RCTPromiseRejectBlock
  ) {
    guard let modelType = mlModelType(type) else {
      handleInvalidArgument("type", rejecter: rejecter)
      return
    }

    getBarkoderView(node: node, rejecter: rejecter) { _ in
      resolver(Int(Config.getMLModel(modelType)))
    }
  }

  @objc
  func setBarcodeTypeDecodingMethod(
    _ node: NSNumber,
    barcodeType: NSNumber,
    method: NSNumber
  ) {
    guard let decodingMethod = decodingMethodOf(method.intValue) else { return }

    getBarkoderView(node: node) { barkoderView in
      guard let decoderConfig = barkoderView.config?.decoderConfig,
            let specificConfig = self.specificConfigRef(decoderConfig, barcodeType.intValue) else { return }

      specificConfig.decodingMethod = decodingMethod
    }
  }

  @objc
  func getBarcodeTypeDecodingMethod(
    _ node: NSNumber,
    barcodeType: NSNumber,
    resolve resolver: @escaping RCTPromiseResolveBlock,
    reject rejecter: @escaping RCTPromiseRejectBlock
  ) {
    getBarkoderView(node: node, rejecter: rejecter) { barkoderView in
      guard let decoderConfig = barkoderView.config?.decoderConfig,
            let specificConfig = self.specificConfigRef(decoderConfig, barcodeType.intValue) else {
        self.handleBarkoderError(BarkoderReactNativeErrors.BARCODE_TYPE_NOT_FOUNDED, rejecter: rejecter)
        return
      }

      resolver(Int(specificConfig.decodingMethod.rawValue))
    }
  }

  @objc
  func setCustomOptionString(
    _ node: NSNumber,
    option: NSString,
    value: NSString,
    resolve resolver: @escaping RCTPromiseResolveBlock,
    reject rejecter: @escaping RCTPromiseRejectBlock
  ) {
    getBarkoderView(node: node, rejecter: rejecter) { barkoderView in
      resolver(Int(barkoderView.config?.decoderConfig?.setcustomOptionString(option as String, value: value as String) ?? -1))
    }
  }

  @objc
  func getCustomOptionString(
    _ node: NSNumber,
    option: NSString,
    resolve resolver: @escaping RCTPromiseResolveBlock,
    reject rejecter: @escaping RCTPromiseRejectBlock
  ) {
    getBarkoderView(node: node, rejecter: rejecter) { barkoderView in
      resolver(barkoderView.config?.decoderConfig?.getcustomOptionString(option as String) ?? "")
    }
  }

  @objc
  func setGlobalOption(
    _ node: NSNumber,
    option: NSNumber,
    value: NSNumber,
    resolve resolver: @escaping RCTPromiseResolveBlock,
    reject rejecter: @escaping RCTPromiseRejectBlock
  ) {
    guard let globalOption = globalOptionOf(option.intValue) else {
      handleInvalidArgument("option", rejecter: rejecter)
      return
    }

    getBarkoderView(node: node, rejecter: rejecter) { _ in
      resolver(Int(Config.setGlobalOption(globalOption, value: value.int32Value)))
    }
  }

  @objc
  func getGlobalOption(
    _ node: NSNumber,
    option: NSNumber,
    resolve resolver: @escaping RCTPromiseResolveBlock,
    reject rejecter: @escaping RCTPromiseRejectBlock
  ) {
    guard let globalOption = globalOptionOf(option.intValue) else {
      handleInvalidArgument("option", rejecter: rejecter)
      return
    }

    getBarkoderView(node: node, rejecter: rejecter) { _ in
      resolver(Int(Config.getGlobalOption(globalOption)))
    }
  }

  @objc
  func addMLModelAsset(
    _ node: NSNumber,
    type: NSNumber,
    path: NSString,
    name: NSString?,
    resolve resolver: @escaping RCTPromiseResolveBlock,
    reject rejecter: @escaping RCTPromiseRejectBlock
  ) {
    guard let modelType = mlModelType(type) else {
      handleInvalidArgument("type", rejecter: rejecter)
      return
    }

    getBarkoderView(node: node, rejecter: rejecter) { _ in
      var error: NSString?
      let added = Config.addMLModelFile(modelType, path: self.bundlePath(path as String), name: self.nameOrNil(name), error: &error)
      resolver(self.mlModelResult(added, error))
    }
  }

  @objc
  func addMLModelAssets(
    _ node: NSNumber,
    type: NSNumber,
    path: NSString,
    resolve resolver: @escaping RCTPromiseResolveBlock,
    reject rejecter: @escaping RCTPromiseRejectBlock
  ) {
    guard let modelType = mlModelType(type) else {
      handleInvalidArgument("type", rejecter: rejecter)
      return
    }

    getBarkoderView(node: node, rejecter: rejecter) { _ in
      var error: NSString?
      let added = Config.addMLModelFolder(modelType, path: self.bundlePath(path as String), error: &error)
      resolver(self.mlModelResult(added, error))
    }
  }

}

private extension BarkoderReactNativeModule {

    // The BarkoderReactNativeView of this tag, on the main thread. A promise method passes its rejecter, so a view
    // that is already gone rejects with BARKODER_VIEW_DESTROYED (code 1, as on Android) instead of never answering
    func getReactNativeView(node: NSNumber, rejecter: RCTPromiseRejectBlock? = nil, completion: @escaping (BarkoderReactNativeView) -> Void) {
        DispatchQueue.main.async {
            let view = self.viewRegistry_DEPRECATED?.view(forReactTag: node) ?? self.bridge?.uiManager.view(forReactTag: node)

            guard let rnView = self.findReactNativeView(in: view) else {
                if let rejecter = rejecter {
                    self.handleBarkoderError(BarkoderReactNativeErrors.BARKODER_VIEW_DESTROYED, rejecter: rejecter)
                }
                return
            }

            completion(rnView)
        }
    }

    func getBarkoderView(node: NSNumber, rejecter: RCTPromiseRejectBlock? = nil, completion: @escaping (BarkoderView) -> Void) {
        getReactNativeView(node: node, rejecter: rejecter) { rnView in
            completion(rnView.barkoderView)
        }
    }

    // The tag's view is the BarkoderReactNativeView itself in the Old Architecture. In the New Architecture it's
    // the Fabric component view (or the interop view) whose contentView is ours; React Native may move that content
    // view into a container (e.g. RN 0.77+ with overflow hidden and a shadow), so read contentView, then search
    func findReactNativeView(in view: UIView?) -> BarkoderReactNativeView? {
        guard let view = view else {
            return nil
        }

        if let rnView = view as? BarkoderReactNativeView {
            return rnView
        }

        if view.responds(to: NSSelectorFromString("contentView")),
           let rnView = view.value(forKey: "contentView") as? BarkoderReactNativeView {
            return rnView
        }

        for subview in view.subviews {
            if let rnView = findReactNativeView(in: subview) {
                return rnView
            }
        }

        return nil
    }

    // A missing or invalid argument: code 16 with the argument's name, as on Android
    func handleInvalidArgument(_ name: String, rejecter: @escaping RCTPromiseRejectBlock) {
        let error = BarkoderReactNativeErrors.CALL_FAILED
        rejecter(error.errorCode, "\(error.errorMessage) Missing or invalid argument: \(name)", nil)
    }

    // The ML model type by its number (Barkoder.BarkoderMLModelType); nil for an unknown number
    func mlModelType(_ value: NSNumber) -> BKModelType? {
        switch value.intValue {
        case BKModelType.locator.rawValue:
            return .locator
        case BKModelType.mrzOcr.rawValue:
            return .mrzOcr
        default:
            return nil
        }
    }

    // The result of an ML model call: the SDK's number and its error text
    func mlModelResult(_ result: Int32, _ error: NSString?) -> [String: Any] {
        return ["result": Int(result), "error": (error as String?) ?? ""]
    }

    // An empty model name means none
    func nameOrNil(_ name: NSString?) -> String? {
        guard let name = name as String?, !name.isEmpty else {
            return nil
        }
        return name
    }

    // How a 1D barcode type is read, by its number (BarkoderDecodingMethod); nil for an unknown number
    func decodingMethodOf(_ value: Any?) -> DecodingMethod? {
        guard let value = value as? Int, value >= 0, value <= Int(DecodingMethod_LineAndSegmented.rawValue) else {
            return nil
        }
        return DecodingMethod(rawValue: UInt32(value))
    }

    // A global option of the lib by its number (BarkoderGlobalOption); nil for an unknown number
    func globalOptionOf(_ value: Any?) -> GlobalOption? {
        guard let value = value as? Int, value >= 0, value <= Int(GlobalOption_SetMaximumTotalThreads.rawValue) else {
            return nil
        }
        return GlobalOption(rawValue: UInt32(value))
    }

    // The decoder config of a barcode type (BarcodeType number) inside the scanner's config; nil for an unknown number
    func specificConfigRef(_ decoderConfig: Config, _ typeRawValue: Int) -> SpecificConfig? {
        guard typeRawValue >= 0 else {
            return nil
        }
        switch DecoderType(rawValue: UInt32(typeRawValue)) {
        case Aztec: return decoderConfig.aztec
        case AztecCompact: return decoderConfig.aztecCompact
        case QR: return decoderConfig.qr
        case QRMicro: return decoderConfig.qrMicro
        case Code128: return decoderConfig.code128
        case Code93: return decoderConfig.code93
        case Code39: return decoderConfig.code39
        case Codabar: return decoderConfig.codabar
        case Code11: return decoderConfig.code11
        case Msi: return decoderConfig.msi
        case UpcA: return decoderConfig.upcA
        case UpcE: return decoderConfig.upcE
        case UpcE1: return decoderConfig.upcE1
        case Ean13: return decoderConfig.ean13
        case Ean8: return decoderConfig.ean8
        case PDF417: return decoderConfig.pdf417
        case PDF417Micro: return decoderConfig.pdf417Micro
        case Datamatrix: return decoderConfig.datamatrix
        case Code25: return decoderConfig.code25
        case Interleaved25: return decoderConfig.interleaved25
        case ITF14: return decoderConfig.itf14
        case IATA25: return decoderConfig.iata25
        case Matrix25: return decoderConfig.matrix25
        case Datalogic25: return decoderConfig.datalogic25
        case COOP25: return decoderConfig.coop25
        case Code32: return decoderConfig.code32
        case Telepen: return decoderConfig.telepen
        case Dotcode: return decoderConfig.dotcode
        case IDDocument: return decoderConfig.idDocument
        case Databar14: return decoderConfig.databar14
        case DatabarLimited: return decoderConfig.databarLimited
        case DatabarExpanded: return decoderConfig.databarExpanded
        case PostalIMB: return decoderConfig.postalIMB
        case Postnet: return decoderConfig.postnet
        case Planet: return decoderConfig.planet
        case AustralianPost: return decoderConfig.australianPost
        case RoyalMail: return decoderConfig.royalMail
        case KIX: return decoderConfig.kix
        case JapanesePost: return decoderConfig.japanesePost
        case MaxiCode: return decoderConfig.maxiCode
        case OCRText: return decoderConfig.ocrText
        case RMQR: return decoderConfig.rmqr
        case Pharmacode: return decoderConfig.pharmacode
        case PharmacodeTwoTrack: return decoderConfig.pharmacodeTwoTrack
        case UPU4State: return decoderConfig.upu4State
        case CanadaPost: return decoderConfig.canadaPost
        case HanXin: return decoderConfig.hanXin
        case Mailmark: return decoderConfig.mailmark
        case CEPNet: return decoderConfig.cepnet
        default: return nil
        }
    }

    // A path in the app bundle (a file or folder added to it in Xcode)
    func bundlePath(_ path: String) -> String {
        return Bundle.main.bundleURL.appendingPathComponent(String(path.drop(while: { $0 == "/" }))).path
    }

    func handleBarkoderError(_ barkoderError: BarkoderReactNativeErrors, rejecter: @escaping RCTPromiseRejectBlock, error: Error? = nil) {
        rejecter(barkoderError.errorCode, barkoderError.errorMessage, error)
    }

}

// Answers one scanImage call through its own promise, so the image result never
// reaches the camera scan's result listener (BarkoderHelper keeps it alive until it answers)
private class ImageScanResultDelegate: NSObject, BarkoderResultDelegate {

    private let resolver: RCTPromiseResolveBlock

    init(resolver: @escaping RCTPromiseResolveBlock) {
        self.resolver = resolver
    }

    func scanningFinished(_ decoderResults: [DecoderResult], thumbnails: [UIImage]?, image: UIImage?) {
        guard let barkoderResultsToJsonString = Util.barkoderResultsToJsonString(decoderResults, thumbnails: thumbnails, image: image) else {
            return
        }

        resolver(barkoderResultsToJsonString)
    }

}

extension UIColor {
    
    func toHex() -> String? {
        // getRed also converts grayscale colors (like the default black and white), whose cgColor has
        // only a white and an alpha component
        var red: CGFloat = 0
        var green: CGFloat = 0
        var blue: CGFloat = 0
        var alpha: CGFloat = 0
        guard getRed(&red, green: &green, blue: &blue, alpha: &alpha) else {
            return nil
        }
        
        let hexString = String(
            format: "#%02lX%02lX%02lX%02lX",
            lroundf(Float(alpha) * 255),
            lroundf(Float(red) * 255),
            lroundf(Float(green) * 255),
            lroundf(Float(blue) * 255)
        )
        
        return hexString
    }
    
}

class Util {
    
    static func initColorWith(hexString: String) -> UIColor? {
        let hex = hexString.trimmingCharacters(in: CharacterSet.alphanumerics.inverted)
        var int = UInt64()
        Scanner(string: hex).scanHexInt64(&int)
        let a, r, g, b: UInt64
        switch hex.count {
        case 3: // RGB (12-bit)
            (a, r, g, b) = (255, (int >> 8) * 17, (int >> 4 & 0xF) * 17, (int & 0xF) * 17)
        case 6: // RGB (24-bit)
            (a, r, g, b) = (255, int >> 16, int >> 8 & 0xFF, int & 0xFF)
        case 8: // ARGB (32-bit)
            (a, r, g, b) = (int >> 24, int >> 16 & 0xFF, int >> 8 & 0xFF, int & 0xFF)
        default:
            return nil
        }
        
        return UIColor(red: CGFloat(r) / 255, green: CGFloat(g) / 255, blue: CGFloat(b) / 255, alpha: CGFloat(a) / 255)
    }
    
    static func parseColor(hexColor: String) -> Int? {
      let hex = hexColor.replacingOccurrences(of: "#", with: "")
      return Int("FF" + hex, radix: 16)
    }
  
  /// Parses "#RGB", "#ARGB", "#RRGGBB", or "#AARRGGBB" (alpha first when present).
  /// Returns nil for empty or invalid input.
  static func fromHexOrNil(_ raw: String?) -> UIColor? {
      guard var s = raw?.trimmingCharacters(in: .whitespacesAndNewlines),
            !s.isEmpty else { return nil }

      if s.hasPrefix("#") { s.removeFirst() }
      if s.lowercased().hasPrefix("0x") { s.removeFirst(2) }

      let len = s.count
      guard len == 3 || len == 4 || len == 6 || len == 8 else { return nil }

      var value: UInt64 = 0
      let scanner = Scanner(string: s)
      guard scanner.scanHexInt64(&value),
            scanner.isAtEnd || scanner.currentIndex == s.endIndex else { return nil }

      let a, r, g, b: UInt64
      switch len {
      case 3: // #RGB
          (a, r, g, b) = (255, (value >> 8) * 17,
                                (value >> 4 & 0xF) * 17,
                                (value & 0xF) * 17)
      case 4: // #ARGB
          (a, r, g, b) = ((value >> 12) * 17,
                          (value >> 8  & 0xF) * 17,
                          (value >> 4  & 0xF) * 17,
                          (value        & 0xF) * 17)
      case 6: // #RRGGBB
          (a, r, g, b) = (255,
                          value >> 16,
                          value >> 8 & 0xFF,
                          value & 0xFF)
      case 8: // #AARRGGBB
          (a, r, g, b) = (value >> 24,
                          value >> 16 & 0xFF,
                          value >> 8  & 0xFF,
                          value & 0xFF)
      default:
          return nil
      }

      return UIColor(red: CGFloat(r) / 255,
                     green: CGFloat(g) / 255,
                     blue: CGFloat(b) / 255,
                     alpha: CGFloat(a) / 255)
  }
  
  // Decode base64 image
  static func image(fromBase64 input: String?) -> UIImage? {
      guard var s = input?.trimmingCharacters(in: .whitespacesAndNewlines),
            !s.isEmpty
      else { return nil }
      
      // Strip data URL prefix if present
      if s.hasPrefix("data:") {
          guard let i = s.firstIndex(of: ",") else { return nil }
          s = String(s[s.index(after: i)...])
      }
      
      // Normalize URL-safe Base64 and fix padding
      s = s.replacingOccurrences(of: "-", with: "+")
          .replacingOccurrences(of: "_", with: "/")
      let pad = 4 - (s.count % 4)
      if pad < 4 { s.append(String(repeating: "=", count: pad)) }
      
      guard let data = Data(base64Encoded: s, options: .ignoreUnknownCharacters) else { return nil }
      return UIImage(data: data)
  }
    
  static func barkoderResultsToJsonString(_ decoderResults: [DecoderResult], thumbnails: [UIImage]?, image: UIImage?) -> String? {
    var resultsJsonArray = [[String: Any]]()
    
    // Process each decoder result separately
    for decoderResult in decoderResults {
      var resultJson = [String: Any]()
      
      resultJson["barcodeType"] = decoderResult.barcodeType.rawValue
      resultJson["barcodeTypeName"] = decoderResult.barcodeTypeName
      resultJson["binaryDataAsBase64"] = Data(decoderResult.binaryData).base64EncodedString()
      resultJson["textualData"] = decoderResult.textualData
      resultJson["characterSet"] = decoderResult.characterSet
      resultJson["isMatched"] = decoderResult.isMatched
      
      if let extraAsDictionary = decoderResult.extra as? [String: Any],
         !extraAsDictionary.isEmpty,
         let jsonData = try? JSONSerialization.data(withJSONObject: extraAsDictionary, options: []),
         let jsonString = String(data: jsonData, encoding: .utf8) {
        resultJson["extra"] = jsonString
      }
      
      if let pointsPtr = decoderResult.getLocationPoints() {
          let points = Array(UnsafeBufferPointer(start: pointsPtr, count: 4))
          let pointsJson: [[String: CGFloat]] = points.map { point in
              ["x": point.x, "y": point.y]
          }
          resultJson["locationPoints"] = pointsJson
      }
      
      if let extra = decoderResult.extra,
         let sadlImage = BarkoderHelper.sadlImage(fromExtra: extra),
         let sadlImageData = sadlImage.jpegData(compressionQuality: 0.6) {
          resultJson["sadlImageAsBase64"] = sadlImageData.base64EncodedString()
      }
      
      // Add mrzImages
      if decoderResult.barcodeTypeName == "MRZ" {
        if let images = decoderResult.images {
          var mrzImagesArray = [[String: Any]]()
          
          for image in images {
            if let imageName = image.name, let imageData = image.image.jpegData(compressionQuality: 0.6) {
              switch imageName {
              case "main", "document", "signature", "picture":
                let imageInfo: [String: Any] = [
                  "name": imageName,
                  "base64": imageData.base64EncodedString()
                ]
                mrzImagesArray.append(imageInfo)
              default:
                break
              }
            }
          }
          resultJson["mrzImagesAsBase64"] = mrzImagesArray
        }
      }
      
      resultsJsonArray.append(resultJson)
    }
    
    // Process thumbnails and main image outside the loop
    var barkoderResultJson: [String: Any] = ["decoderResults": resultsJsonArray]
    
    if let thumbnails = thumbnails {
      let thumbnailsBase64Array = thumbnails.compactMap { thumbnail in
        thumbnail.jpegData(compressionQuality: 0.6)?.base64EncodedString()
      }
      barkoderResultJson["resultThumbnailsAsBase64"] = thumbnailsBase64Array
    }
    
    if let image = image,
       let imageData = image.jpegData(compressionQuality: 0.6) {
      barkoderResultJson["resultImageAsBase64"] = imageData.base64EncodedString()
    }
    
    do {
      let jsonData = try JSONSerialization.data(
        withJSONObject: barkoderResultJson,
        options: JSONSerialization.WritingOptions()
      ) as NSData
      
      let jsonString = NSString(data: jsonData as Data, encoding: String.Encoding.utf8.rawValue) as? String
      
      return jsonString
    } catch _ {
      return nil
    }
    
  }

  // The state of the scan layout buttons as JSON, for the view's onScanLayoutStateChanged event. The label is a
  // decoder result like the ones in the scanning results
  static func scanLayoutStateToJsonString(_ state: BarkoderScanLayoutState) -> String? {
    var label: Any = NSNull()
    if let decoderResult = state.label,
       let resultsString = barkoderResultsToJsonString([decoderResult], thumbnails: nil, image: nil),
       let resultsData = resultsString.data(using: .utf8),
       let results = try? JSONSerialization.jsonObject(with: resultsData) as? [String: Any],
       let decoderResults = results["decoderResults"] as? [Any],
       let first = decoderResults.first {
      label = first
    }

    let stateJson: [String: Any] = [
      "acceptState": state.acceptState.rawValue,
      "canReset": state.canReset,
      "fieldsRead": state.fieldsRead,
      "fieldCount": state.fieldCount,
      "missing": state.missing,
      "label": label
    ]
    guard let stateData = try? JSONSerialization.data(withJSONObject: stateJson) else { return nil }
    return String(data: stateData, encoding: .utf8)
  }
    
}
