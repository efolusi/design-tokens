// Generated from tokens.json by scripts/build.mjs. Do not edit.
// Values only: no SwiftUI or UIKit import. Glamor wraps these in Color, Font, and Animation.
// Web-only tokens (font stacks, box-shadows) are not here.

public enum GlamorTokens {
    public struct RGBA: Equatable, Sendable {
        public let red, green, blue, alpha: Double
        public init(_ red: Double, _ green: Double, _ blue: Double, _ alpha: Double) {
            self.red = red; self.green = green; self.blue = blue; self.alpha = alpha
        }
    }

    /// Increased-contrast values default to the normal ones.
    public struct ColorPair: Equatable, Sendable {
        public let light, dark, increasedLight, increasedDark: RGBA
        public init(light: RGBA, dark: RGBA, increasedLight: RGBA? = nil, increasedDark: RGBA? = nil) {
            self.light = light; self.dark = dark
            self.increasedLight = increasedLight ?? light; self.increasedDark = increasedDark ?? dark
        }
    }

    public struct Bezier: Equatable, Sendable {
        public let x1, y1, x2, y2: Double
        public init(_ x1: Double, _ y1: Double, _ x2: Double, _ y2: Double) {
            self.x1 = x1; self.y1 = y1; self.x2 = x2; self.y2 = y2
        }
    }

    /// sRGB components 0...1: light, dark, and increased-contrast light and dark.
    public enum Color {
        public static let sand25 = ColorPair(light: RGBA(0.9882, 0.9843, 0.9765, 1.0), dark: RGBA(0.9882, 0.9843, 0.9765, 1.0))
        public static let sand50 = ColorPair(light: RGBA(0.9804, 0.9765, 0.9647, 1.0), dark: RGBA(0.9804, 0.9765, 0.9647, 1.0))
        public static let sand75 = ColorPair(light: RGBA(0.9647, 0.9569, 0.9373, 1.0), dark: RGBA(0.9647, 0.9569, 0.9373, 1.0))
        public static let sand100 = ColorPair(light: RGBA(0.9529, 0.9451, 0.9216, 1.0), dark: RGBA(0.9529, 0.9451, 0.9216, 1.0))
        public static let sand150 = ColorPair(light: RGBA(0.9294, 0.902, 0.8549, 1.0), dark: RGBA(0.9294, 0.902, 0.8549, 1.0))
        public static let sand200 = ColorPair(light: RGBA(0.9059, 0.8902, 0.851, 1.0), dark: RGBA(0.9059, 0.8902, 0.851, 1.0))
        public static let sand300 = ColorPair(light: RGBA(0.8353, 0.8118, 0.7529, 1.0), dark: RGBA(0.8353, 0.8118, 0.7529, 1.0))
        public static let sand400 = ColorPair(light: RGBA(0.7059, 0.6706, 0.5922, 1.0), dark: RGBA(0.7059, 0.6706, 0.5922, 1.0))
        public static let sand500 = ColorPair(light: RGBA(0.5804, 0.5412, 0.4549, 1.0), dark: RGBA(0.5804, 0.5412, 0.4549, 1.0))
        public static let sand600 = ColorPair(light: RGBA(0.4706, 0.4314, 0.349, 1.0), dark: RGBA(0.4706, 0.4314, 0.349, 1.0))
        public static let sand700 = ColorPair(light: RGBA(0.3686, 0.3333, 0.2706, 1.0), dark: RGBA(0.3686, 0.3333, 0.2706, 1.0))
        public static let sand750 = ColorPair(light: RGBA(0.349, 0.3137, 0.2549, 1.0), dark: RGBA(0.349, 0.3137, 0.2549, 1.0))
        public static let sand800 = ColorPair(light: RGBA(0.2667, 0.2392, 0.1961, 1.0), dark: RGBA(0.2667, 0.2392, 0.1961, 1.0))
        public static let sand900 = ColorPair(light: RGBA(0.1804, 0.1608, 0.1333, 1.0), dark: RGBA(0.1804, 0.1608, 0.1333, 1.0))
        public static let sand950 = ColorPair(light: RGBA(0.1176, 0.102, 0.0784, 1.0), dark: RGBA(0.1176, 0.102, 0.0784, 1.0))
        public static let brand50 = ColorPair(light: RGBA(0.9725, 0.9569, 0.902, 1.0), dark: RGBA(0.9725, 0.9569, 0.902, 1.0))
        public static let brand100 = ColorPair(light: RGBA(0.9569, 0.9137, 0.8235, 1.0), dark: RGBA(0.9569, 0.9137, 0.8235, 1.0))
        public static let brand200 = ColorPair(light: RGBA(0.9373, 0.8118, 0.6745, 1.0), dark: RGBA(0.9373, 0.8118, 0.6745, 1.0))
        public static let brand300 = ColorPair(light: RGBA(0.8745, 0.7098, 0.5216, 1.0), dark: RGBA(0.8745, 0.7098, 0.5216, 1.0))
        public static let brand400 = ColorPair(light: RGBA(0.8078, 0.6118, 0.4, 1.0), dark: RGBA(0.8078, 0.6118, 0.4, 1.0))
        public static let brand500 = ColorPair(light: RGBA(0.7529, 0.5412, 0.3529, 1.0), dark: RGBA(0.7529, 0.5412, 0.3529, 1.0))
        public static let brand600 = ColorPair(light: RGBA(0.6275, 0.4118, 0.2353, 1.0), dark: RGBA(0.6275, 0.4118, 0.2353, 1.0))
        public static let brand700 = ColorPair(light: RGBA(0.4784, 0.3059, 0.1686, 1.0), dark: RGBA(0.4784, 0.3059, 0.1686, 1.0))
        public static let brand800 = ColorPair(light: RGBA(0.3608, 0.2275, 0.1216, 1.0), dark: RGBA(0.3608, 0.2275, 0.1216, 1.0))
        public static let brand900 = ColorPair(light: RGBA(0.2824, 0.1569, 0.0941, 1.0), dark: RGBA(0.2824, 0.1569, 0.0941, 1.0))
        public static let brand950 = ColorPair(light: RGBA(0.1725, 0.0902, 0.0353, 1.0), dark: RGBA(0.1725, 0.0902, 0.0353, 1.0))
        public static let copper300 = ColorPair(light: RGBA(0.9059, 0.7059, 0.5882, 1.0), dark: RGBA(0.9059, 0.7059, 0.5882, 1.0))
        public static let copper400 = ColorPair(light: RGBA(0.8588, 0.6471, 0.5098, 1.0), dark: RGBA(0.8588, 0.6471, 0.5098, 1.0))
        public static let copper500 = ColorPair(light: RGBA(0.8039, 0.5608, 0.4118, 1.0), dark: RGBA(0.8039, 0.5608, 0.4118, 1.0))
        public static let copper600 = ColorPair(light: RGBA(0.7412, 0.502, 0.3529, 1.0), dark: RGBA(0.7412, 0.502, 0.3529, 1.0))
        public static let cocoa700 = ColorPair(light: RGBA(0.2824, 0.1569, 0.0941, 1.0), dark: RGBA(0.2824, 0.1569, 0.0941, 1.0))
        public static let cocoa800 = ColorPair(light: RGBA(0.2275, 0.1412, 0.0941, 1.0), dark: RGBA(0.2275, 0.1412, 0.0941, 1.0))
        public static let cocoa900 = ColorPair(light: RGBA(0.2275, 0.1255, 0.0706, 1.0), dark: RGBA(0.2275, 0.1255, 0.0706, 1.0))
        public static let cocoa925 = ColorPair(light: RGBA(0.1647, 0.102, 0.0706, 1.0), dark: RGBA(0.1647, 0.102, 0.0706, 1.0))
        public static let cocoa950 = ColorPair(light: RGBA(0.1725, 0.0902, 0.0353, 1.0), dark: RGBA(0.1725, 0.0902, 0.0353, 1.0))
        public static let olive700 = ColorPair(light: RGBA(0.3294, 0.3529, 0.1647, 1.0), dark: RGBA(0.3294, 0.3529, 0.1647, 1.0))
        public static let olive800 = ColorPair(light: RGBA(0.2353, 0.2549, 0.0627, 1.0), dark: RGBA(0.2353, 0.2549, 0.0627, 1.0))
        public static let caramel500 = ColorPair(light: RGBA(0.7529, 0.5412, 0.3529, 1.0), dark: RGBA(0.7529, 0.5412, 0.3529, 1.0))
        public static let peach200 = ColorPair(light: RGBA(0.9373, 0.8118, 0.6745, 1.0), dark: RGBA(0.9373, 0.8118, 0.6745, 1.0))
        public static let cream50 = ColorPair(light: RGBA(0.9725, 0.9569, 0.902, 1.0), dark: RGBA(0.9725, 0.9569, 0.902, 1.0))
        public static let success100 = ColorPair(light: RGBA(0.9216, 0.9608, 0.9255, 1.0), dark: RGBA(0.1098, 0.1686, 0.1216, 1.0))
        public static let success300 = ColorPair(light: RGBA(0.749, 0.8784, 0.7765, 1.0), dark: RGBA(0.1804, 0.2902, 0.2039, 1.0))
        public static let success600 = ColorPair(light: RGBA(0.1176, 0.4314, 0.1961, 1.0), dark: RGBA(0.3725, 0.7216, 0.4314, 1.0), increasedLight: RGBA(0.102, 0.4196, 0.1843, 1.0), increasedDark: RGBA(0.3725, 0.7216, 0.4314, 1.0))
        public static let successOnDark = ColorPair(light: RGBA(0.498, 0.8157, 0.5529, 1.0), dark: RGBA(0.498, 0.8157, 0.5529, 1.0))
        public static let successContrast = ColorPair(light: RGBA(1.0, 1.0, 1.0, 1.0), dark: RGBA(0.1176, 0.102, 0.0784, 1.0))
        public static let warning100 = ColorPair(light: RGBA(0.9922, 0.9529, 0.8784, 1.0), dark: RGBA(0.1804, 0.1412, 0.0745, 1.0))
        public static let warning300 = ColorPair(light: RGBA(0.9529, 0.851, 0.6588, 1.0), dark: RGBA(0.2902, 0.2275, 0.1137, 1.0))
        public static let warning600 = ColorPair(light: RGBA(0.6588, 0.2902, 0.0, 1.0), dark: RGBA(0.851, 0.5098, 0.1686, 1.0), increasedLight: RGBA(0.6353, 0.2902, 0.0275, 1.0), increasedDark: RGBA(0.8627, 0.5451, 0.2275, 1.0))
        public static let warningOnDark = ColorPair(light: RGBA(0.949, 0.7529, 0.4706, 1.0), dark: RGBA(0.949, 0.7529, 0.4706, 1.0))
        public static let warningContrast = ColorPair(light: RGBA(1.0, 1.0, 1.0, 1.0), dark: RGBA(0.1176, 0.102, 0.0784, 1.0))
        public static let danger100 = ColorPair(light: RGBA(0.9922, 0.9333, 0.9255, 1.0), dark: RGBA(0.1961, 0.1059, 0.0941, 1.0))
        public static let danger300 = ColorPair(light: RGBA(0.9608, 0.7765, 0.7529, 1.0), dark: RGBA(0.3294, 0.1608, 0.1216, 1.0))
        public static let danger600 = ColorPair(light: RGBA(0.7843, 0.1176, 0.1176, 1.0), dark: RGBA(0.9216, 0.4314, 0.3608, 1.0), increasedLight: RGBA(0.7686, 0.1137, 0.1137, 1.0), increasedDark: RGBA(0.9255, 0.4863, 0.4275, 1.0))
        public static let danger700 = ColorPair(light: RGBA(0.7255, 0.1098, 0.1098, 1.0), dark: RGBA(0.9569, 0.4667, 0.3961, 1.0))
        public static let dangerOnDark = ColorPair(light: RGBA(0.9569, 0.6078, 0.5765, 1.0), dark: RGBA(0.9569, 0.6078, 0.5765, 1.0))
        public static let dangerContrast = ColorPair(light: RGBA(1.0, 1.0, 1.0, 1.0), dark: RGBA(0.1176, 0.102, 0.0784, 1.0))
        public static let info100 = ColorPair(light: RGBA(0.9176, 0.949, 0.9843, 1.0), dark: RGBA(0.0863, 0.1333, 0.1843, 1.0))
        public static let info300 = ColorPair(light: RGBA(0.7333, 0.8353, 0.949, 1.0), dark: RGBA(0.1412, 0.251, 0.3686, 1.0))
        public static let info600 = ColorPair(light: RGBA(0.1216, 0.3725, 0.6588, 1.0), dark: RGBA(0.4353, 0.6588, 0.902, 1.0), increasedLight: RGBA(0.1098, 0.3529, 0.6235, 1.0), increasedDark: RGBA(0.4353, 0.6588, 0.902, 1.0))
        public static let infoOnDark = ColorPair(light: RGBA(0.6118, 0.7686, 0.9412, 1.0), dark: RGBA(0.6118, 0.7686, 0.9412, 1.0))
        public static let infoContrast = ColorPair(light: RGBA(1.0, 1.0, 1.0, 1.0), dark: RGBA(0.1176, 0.102, 0.0784, 1.0))
        public static let statusSuccessBg = ColorPair(light: RGBA(0.9216, 0.9608, 0.9255, 1.0), dark: RGBA(0.1098, 0.1686, 0.1216, 1.0))
        public static let statusSuccessBorder = ColorPair(light: RGBA(0.749, 0.8784, 0.7765, 1.0), dark: RGBA(0.1804, 0.2902, 0.2039, 1.0))
        public static let statusSuccessText = ColorPair(light: RGBA(0.1176, 0.4314, 0.1961, 1.0), dark: RGBA(0.3725, 0.7216, 0.4314, 1.0), increasedLight: RGBA(0.102, 0.4196, 0.1843, 1.0), increasedDark: RGBA(0.3725, 0.7216, 0.4314, 1.0))
        public static let statusSuccessSolid = ColorPair(light: RGBA(0.1176, 0.4314, 0.1961, 1.0), dark: RGBA(0.3725, 0.7216, 0.4314, 1.0), increasedLight: RGBA(0.102, 0.4196, 0.1843, 1.0), increasedDark: RGBA(0.3725, 0.7216, 0.4314, 1.0))
        public static let statusSuccessOnSolid = ColorPair(light: RGBA(1.0, 1.0, 1.0, 1.0), dark: RGBA(0.1176, 0.102, 0.0784, 1.0))
        public static let statusSuccessEdge = ColorPair(light: RGBA(0.1176, 0.4314, 0.1961, 1.0), dark: RGBA(0.3725, 0.7216, 0.4314, 1.0), increasedLight: RGBA(0.0, 0.2824, 0.0863, 1.0), increasedDark: RGBA(0.5922, 0.9255, 0.6392, 1.0))
        public static let statusWarningBg = ColorPair(light: RGBA(0.9922, 0.9529, 0.8784, 1.0), dark: RGBA(0.1804, 0.1412, 0.0745, 1.0))
        public static let statusWarningBorder = ColorPair(light: RGBA(0.9529, 0.851, 0.6588, 1.0), dark: RGBA(0.2902, 0.2275, 0.1137, 1.0))
        public static let statusWarningText = ColorPair(light: RGBA(0.6588, 0.2902, 0.0, 1.0), dark: RGBA(0.851, 0.5098, 0.1686, 1.0), increasedLight: RGBA(0.6353, 0.2902, 0.0275, 1.0), increasedDark: RGBA(0.8627, 0.5451, 0.2275, 1.0))
        public static let statusWarningSolid = ColorPair(light: RGBA(0.6588, 0.2902, 0.0, 1.0), dark: RGBA(0.851, 0.5098, 0.1686, 1.0), increasedLight: RGBA(0.6353, 0.2902, 0.0275, 1.0), increasedDark: RGBA(0.8627, 0.5451, 0.2275, 1.0))
        public static let statusWarningOnSolid = ColorPair(light: RGBA(1.0, 1.0, 1.0, 1.0), dark: RGBA(0.1176, 0.102, 0.0784, 1.0))
        public static let statusWarningEdge = ColorPair(light: RGBA(0.6588, 0.2902, 0.0, 1.0), dark: RGBA(0.851, 0.5098, 0.1686, 1.0), increasedLight: RGBA(0.3843, 0.149, 0.0, 1.0), increasedDark: RGBA(1.0, 0.8, 0.5961, 1.0))
        public static let statusDangerBg = ColorPair(light: RGBA(0.9922, 0.9333, 0.9255, 1.0), dark: RGBA(0.1961, 0.1059, 0.0941, 1.0))
        public static let statusDangerBorder = ColorPair(light: RGBA(0.9608, 0.7765, 0.7529, 1.0), dark: RGBA(0.3294, 0.1608, 0.1216, 1.0))
        public static let statusDangerText = ColorPair(light: RGBA(0.7255, 0.1098, 0.1098, 1.0), dark: RGBA(0.9569, 0.4667, 0.3961, 1.0))
        public static let statusDangerSolid = ColorPair(light: RGBA(0.7843, 0.1176, 0.1176, 1.0), dark: RGBA(0.9216, 0.4314, 0.3608, 1.0), increasedLight: RGBA(0.7686, 0.1137, 0.1137, 1.0), increasedDark: RGBA(0.9255, 0.4863, 0.4275, 1.0))
        public static let statusDangerOnSolid = ColorPair(light: RGBA(1.0, 1.0, 1.0, 1.0), dark: RGBA(0.1176, 0.102, 0.0784, 1.0))
        public static let statusDangerEdge = ColorPair(light: RGBA(0.7843, 0.1176, 0.1176, 1.0), dark: RGBA(0.9216, 0.4314, 0.3608, 1.0), increasedLight: RGBA(0.4471, 0.0118, 0.0275, 1.0), increasedDark: RGBA(1.0, 0.7804, 0.7608, 1.0))
        public static let statusInfoBg = ColorPair(light: RGBA(0.9176, 0.949, 0.9843, 1.0), dark: RGBA(0.0863, 0.1333, 0.1843, 1.0))
        public static let statusInfoBorder = ColorPair(light: RGBA(0.7333, 0.8353, 0.949, 1.0), dark: RGBA(0.1412, 0.251, 0.3686, 1.0))
        public static let statusInfoText = ColorPair(light: RGBA(0.1216, 0.3725, 0.6588, 1.0), dark: RGBA(0.4353, 0.6588, 0.902, 1.0), increasedLight: RGBA(0.1098, 0.3529, 0.6235, 1.0), increasedDark: RGBA(0.4353, 0.6588, 0.902, 1.0))
        public static let statusInfoSolid = ColorPair(light: RGBA(0.1216, 0.3725, 0.6588, 1.0), dark: RGBA(0.4353, 0.6588, 0.902, 1.0), increasedLight: RGBA(0.1098, 0.3529, 0.6235, 1.0), increasedDark: RGBA(0.4353, 0.6588, 0.902, 1.0))
        public static let statusInfoOnSolid = ColorPair(light: RGBA(1.0, 1.0, 1.0, 1.0), dark: RGBA(0.1176, 0.102, 0.0784, 1.0))
        public static let statusInfoEdge = ColorPair(light: RGBA(0.1216, 0.3725, 0.6588, 1.0), dark: RGBA(0.4353, 0.6588, 0.902, 1.0), increasedLight: RGBA(0.0, 0.2235, 0.4745, 1.0), increasedDark: RGBA(0.7255, 0.8588, 1.0, 1.0))
        public static let severityCriticalSolid = ColorPair(light: RGBA(0.698, 0.1176, 0.0784, 1.0), dark: RGBA(1.0, 0.5725, 0.5333, 1.0), increasedLight: RGBA(0.698, 0.0353, 0.0118, 1.0), increasedDark: RGBA(1.0, 0.5961, 0.5569, 1.0))
        public static let severityCriticalBg = ColorPair(light: RGBA(0.9373, 0.8431, 0.8353, 1.0), dark: RGBA(0.2157, 0.0784, 0.0706, 1.0))
        public static let severityCriticalText = ColorPair(light: RGBA(0.698, 0.1176, 0.0784, 1.0), dark: RGBA(1.0, 0.5725, 0.5333, 1.0), increasedLight: RGBA(0.5608, 0.0, 0.0, 1.0), increasedDark: RGBA(1.0, 0.5961, 0.5569, 1.0))
        public static let severityHighSolid = ColorPair(light: RGBA(0.6627, 0.3255, 0.1608, 1.0), dark: RGBA(1.0, 0.6745, 0.4039, 1.0), increasedLight: RGBA(0.6706, 0.2941, 0.0902, 1.0), increasedDark: RGBA(1.0, 0.6863, 0.4, 1.0))
        public static let severityHighBg = ColorPair(light: RGBA(0.9216, 0.8392, 0.7765, 1.0), dark: RGBA(0.1922, 0.0863, 0.0, 1.0))
        public static let severityHighText = ColorPair(light: RGBA(0.6, 0.2667, 0.0941, 1.0), dark: RGBA(1.0, 0.6745, 0.4039, 1.0), increasedLight: RGBA(0.4902, 0.1216, 0.0, 1.0), increasedDark: RGBA(1.0, 0.6863, 0.4, 1.0))
        public static let severityMediumSolid = ColorPair(light: RGBA(0.451, 0.3176, 0.0, 1.0), dark: RGBA(0.9451, 0.7569, 0.149, 1.0), increasedLight: RGBA(0.4392, 0.302, 0.0, 1.0), increasedDark: RGBA(0.9686, 0.8196, 0.4078, 1.0))
        public static let severityMediumBg = ColorPair(light: RGBA(0.8863, 0.8549, 0.7647, 1.0), dark: RGBA(0.2235, 0.2118, 0.1176, 1.0))
        public static let severityMediumText = ColorPair(light: RGBA(0.451, 0.3176, 0.0, 1.0), dark: RGBA(0.9451, 0.7569, 0.149, 1.0), increasedLight: RGBA(0.3725, 0.2353, 0.0, 1.0), increasedDark: RGBA(0.9686, 0.8196, 0.4078, 1.0))
        public static let severityLowSolid = ColorPair(light: RGBA(0.1216, 0.3294, 0.7608, 1.0), dark: RGBA(0.5765, 0.7059, 1.0, 1.0))
        public static let severityLowBg = ColorPair(light: RGBA(0.8118, 0.8431, 0.9059, 1.0), dark: RGBA(0.0902, 0.1255, 0.2235, 1.0))
        public static let severityLowText = ColorPair(light: RGBA(0.1216, 0.3294, 0.7608, 1.0), dark: RGBA(0.5765, 0.7059, 1.0, 1.0), increasedLight: RGBA(0.0039, 0.2039, 0.6314, 1.0), increasedDark: RGBA(0.5765, 0.7059, 1.0, 1.0))
        public static let severityInfoSolid = ColorPair(light: RGBA(0.0196, 0.4196, 0.3882, 1.0), dark: RGBA(0.3725, 0.8235, 0.7569, 1.0))
        public static let severityInfoBg = ColorPair(light: RGBA(0.8078, 0.8863, 0.8745, 1.0), dark: RGBA(0.0235, 0.149, 0.1333, 1.0))
        public static let severityInfoText = ColorPair(light: RGBA(0.0196, 0.4196, 0.3882, 1.0), dark: RGBA(0.3725, 0.8235, 0.7569, 1.0), increasedLight: RGBA(0.0, 0.3059, 0.2784, 1.0), increasedDark: RGBA(0.3725, 0.8235, 0.7569, 1.0))
        public static let severityUnratedSolid = ColorPair(light: RGBA(0.3333, 0.3137, 0.2824, 1.0), dark: RGBA(0.6235, 0.5922, 0.5333, 1.0), increasedLight: RGBA(0.3137, 0.2941, 0.2627, 1.0), increasedDark: RGBA(0.6392, 0.6078, 0.549, 1.0))
        public static let severityUnratedBg = ColorPair(light: RGBA(0.8745, 0.8627, 0.8353, 1.0), dark: RGBA(0.2, 0.1922, 0.1804, 1.0))
        public static let severityUnratedText = ColorPair(light: RGBA(0.3333, 0.3137, 0.2824, 1.0), dark: RGBA(0.6353, 0.6039, 0.5451, 1.0), increasedLight: RGBA(0.2824, 0.2627, 0.2314, 1.0), increasedDark: RGBA(0.7882, 0.7569, 0.6941, 1.0))
        public static let category1 = ColorPair(light: RGBA(0.0, 0.349, 0.6863, 1.0), dark: RGBA(0.5255, 0.7294, 0.9882, 1.0))
        public static let category2 = ColorPair(light: RGBA(0.851, 0.2157, 0.4275, 1.0), dark: RGBA(0.9961, 0.698, 0.7608, 1.0))
        public static let category3 = ColorPair(light: RGBA(0.5725, 0.5176, 0.0353, 1.0), dark: RGBA(0.8314, 0.7804, 0.4, 1.0))
        public static let category4 = ColorPair(light: RGBA(0.6588, 0.2784, 0.9333, 1.0), dark: RGBA(0.6314, 0.4549, 0.7961, 1.0))
        public static let category5 = ColorPair(light: RGBA(0.0431, 0.5137, 0.6549, 1.0), dark: RGBA(0.0902, 0.698, 0.8824, 1.0))
        public static let category6 = ColorPair(light: RGBA(0.5255, 0.2039, 0.4314, 1.0), dark: RGBA(0.9961, 0.4627, 0.8314, 1.0))
        public static let category7 = ColorPair(light: RGBA(0.4471, 0.3686, 0.7608, 1.0), dark: RGBA(0.7882, 0.7608, 0.9961, 1.0))
        public static let category8 = ColorPair(light: RGBA(0.4667, 0.1843, 0.8667, 1.0), dark: RGBA(0.5804, 0.3686, 0.9765, 1.0))
        public static let category9 = ColorPair(light: RGBA(0.502, 0.502, 0.5255, 1.0), dark: RGBA(0.5412, 0.5647, 0.651, 1.0))
        public static let chart1 = ColorPair(light: RGBA(0.1647, 0.4706, 0.8392, 1.0), dark: RGBA(0.2235, 0.5294, 0.898, 1.0))
        public static let chart2 = ColorPair(light: RGBA(0.9216, 0.4078, 0.2039, 1.0), dark: RGBA(0.851, 0.349, 0.149, 1.0))
        public static let chart3 = ColorPair(light: RGBA(0.1059, 0.6863, 0.4784, 1.0), dark: RGBA(0.098, 0.6196, 0.4392, 1.0))
        public static let chart4 = ColorPair(light: RGBA(0.3843, 0.3137, 0.8392, 1.0), dark: RGBA(0.5647, 0.5216, 0.9137, 1.0))
        public static let chart5 = ColorPair(light: RGBA(0.9098, 0.4824, 0.6431, 1.0), dark: RGBA(0.8353, 0.3176, 0.5059, 1.0))
        public static let surfacePage = ColorPair(light: RGBA(0.9882, 0.9843, 0.9765, 1.0), dark: RGBA(0.1098, 0.0941, 0.0784, 1.0))
        public static let surfaceCard = ColorPair(light: RGBA(1.0, 1.0, 1.0, 1.0), dark: RGBA(0.149, 0.1255, 0.1059, 1.0))
        public static let surfaceElevated = ColorPair(light: RGBA(1.0, 1.0, 1.0, 1.0), dark: RGBA(0.1804, 0.1529, 0.1294, 1.0))
        public static let surfacePanel = ColorPair(light: RGBA(1.0, 1.0, 1.0, 1.0), dark: RGBA(0.149, 0.1255, 0.1059, 1.0))
        public static let surfaceCardHover = ColorPair(light: RGBA(0.9647, 0.9569, 0.9373, 1.0), dark: RGBA(0.1843, 0.1569, 0.1333, 1.0))
        public static let surfaceSunken = ColorPair(light: RGBA(0.9647, 0.9569, 0.9373, 1.0), dark: RGBA(0.1843, 0.1569, 0.1333, 1.0))
        public static let surfaceSubtle = ColorPair(light: RGBA(0.9804, 0.9765, 0.9647, 1.0), dark: RGBA(0.1294, 0.1098, 0.0902, 1.0))
        public static let surfaceInverse = ColorPair(light: RGBA(0.1176, 0.102, 0.0784, 1.0), dark: RGBA(0.9804, 0.9765, 0.9647, 1.0))
        public static let surfaceInverseHover = ColorPair(light: RGBA(0.1804, 0.1608, 0.1333, 1.0), dark: RGBA(0.9529, 0.9451, 0.9216, 1.0))
        public static let surfaceInverseActive = ColorPair(light: RGBA(0.2667, 0.2392, 0.1961, 1.0), dark: RGBA(0.9059, 0.8902, 0.851, 1.0))
        public static let surfaceBrand = ColorPair(light: RGBA(0.9569, 0.9137, 0.8235, 1.0), dark: RGBA(0.2275, 0.1412, 0.0941, 1.0))
        public static let surfaceCode = ColorPair(light: RGBA(0.0784, 0.0667, 0.0431, 1.0), dark: RGBA(0.0784, 0.0667, 0.0431, 1.0))
        public static let surfaceTrack = ColorPair(light: RGBA(0.9059, 0.8902, 0.851, 1.0), dark: RGBA(0.2275, 0.1961, 0.1608, 1.0))
        public static let surfaceBrandHover = ColorPair(light: RGBA(0.9373, 0.8118, 0.6745, 1.0), dark: RGBA(0.2667, 0.1608, 0.1059, 1.0))
        public static let surfaceStage = ColorPair(light: RGBA(0.9569, 0.9137, 0.8235, 1.0), dark: RGBA(0.1647, 0.1137, 0.0824, 1.0))
        public static let field0 = ColorPair(light: RGBA(0.9882, 0.9843, 0.9765, 1.0), dark: RGBA(0.1098, 0.0941, 0.0784, 1.0))
        public static let field1 = ColorPair(light: RGBA(0.9569, 0.9137, 0.8235, 1.0), dark: RGBA(0.2275, 0.1412, 0.0941, 1.0))
        public static let field2 = ColorPair(light: RGBA(0.9373, 0.8118, 0.6745, 1.0), dark: RGBA(0.2667, 0.1608, 0.1059, 1.0))
        public static let field3 = ColorPair(light: RGBA(0.9294, 0.902, 0.8549, 1.0), dark: RGBA(0.1843, 0.1569, 0.1333, 1.0))
        public static let terminalBg = ColorPair(light: RGBA(0.9804, 0.9765, 0.9647, 1.0), dark: RGBA(0.1098, 0.0941, 0.0784, 1.0))
        public static let terminalFg = ColorPair(light: RGBA(0.1176, 0.102, 0.0784, 1.0), dark: RGBA(0.9529, 0.9373, 0.9059, 1.0))
        public static let terminalDim = ColorPair(light: RGBA(0.4196, 0.3843, 0.3059, 1.0), dark: RGBA(0.6588, 0.6196, 0.5529, 1.0), increasedLight: RGBA(0.3529, 0.3137, 0.2588, 1.0), increasedDark: RGBA(0.8118, 0.7765, 0.7176, 1.0))
        public static let terminalCursor = ColorPair(light: RGBA(0.6275, 0.4118, 0.2353, 1.0), dark: RGBA(0.8039, 0.5608, 0.4118, 1.0), increasedLight: RGBA(0.2667, 0.2314, 0.1961, 1.0), increasedDark: RGBA(0.9333, 0.8314, 0.7255, 1.0))
        public static let terminalSelection = ColorPair(light: RGBA(0.9765, 0.9059, 0.8235, 1.0), dark: RGBA(0.2275, 0.1412, 0.0941, 1.0))
        public static let terminalBlack = ColorPair(light: RGBA(0.1098, 0.1098, 0.1176, 1.0), dark: RGBA(0.4941, 0.5098, 0.549, 1.0))
        public static let terminalRed = ColorPair(light: RGBA(0.7686, 0.149, 0.1725, 1.0), dark: RGBA(1.0, 0.4784, 0.4784, 1.0))
        public static let terminalGreen = ColorPair(light: RGBA(0.1373, 0.4784, 0.2588, 1.0), dark: RGBA(0.3725, 0.8235, 0.498, 1.0))
        public static let terminalYellow = ColorPair(light: RGBA(0.5412, 0.3804, 0.0, 1.0), dark: RGBA(0.949, 0.7569, 0.3059, 1.0))
        public static let terminalBlue = ColorPair(light: RGBA(0.0863, 0.349, 1.0, 1.0), dark: RGBA(0.4784, 0.6471, 1.0, 1.0))
        public static let terminalMagenta = ColorPair(light: RGBA(0.5451, 0.2471, 0.8196, 1.0), dark: RGBA(0.7804, 0.5725, 1.0, 1.0))
        public static let terminalCyan = ColorPair(light: RGBA(0.0392, 0.4627, 0.5255, 1.0), dark: RGBA(0.3098, 0.8196, 0.8784, 1.0))
        public static let terminalWhite = ColorPair(light: RGBA(0.4314, 0.4314, 0.4588, 1.0), dark: RGBA(0.702, 0.7176, 0.7686, 1.0))
        public static let terminalBrightBlack = ColorPair(light: RGBA(0.4314, 0.4314, 0.4588, 1.0), dark: RGBA(0.5412, 0.5569, 0.6118, 1.0))
        public static let terminalBrightRed = ColorPair(light: RGBA(0.7686, 0.149, 0.1725, 1.0), dark: RGBA(1.0, 0.4784, 0.4784, 1.0))
        public static let terminalBrightGreen = ColorPair(light: RGBA(0.1373, 0.4784, 0.2588, 1.0), dark: RGBA(0.3725, 0.8235, 0.498, 1.0))
        public static let terminalBrightYellow = ColorPair(light: RGBA(0.5412, 0.3804, 0.0, 1.0), dark: RGBA(0.949, 0.7569, 0.3059, 1.0))
        public static let terminalBrightBlue = ColorPair(light: RGBA(0.0863, 0.349, 1.0, 1.0), dark: RGBA(0.4784, 0.6471, 1.0, 1.0))
        public static let terminalBrightMagenta = ColorPair(light: RGBA(0.5451, 0.2471, 0.8196, 1.0), dark: RGBA(0.7804, 0.5725, 1.0, 1.0))
        public static let terminalBrightCyan = ColorPair(light: RGBA(0.0392, 0.4627, 0.5255, 1.0), dark: RGBA(0.3098, 0.8196, 0.8784, 1.0))
        public static let terminalBrightWhite = ColorPair(light: RGBA(0.3137, 0.3137, 0.3373, 1.0), dark: RGBA(0.9255, 0.9294, 0.9451, 1.0))
        public static let textCode = ColorPair(light: RGBA(0.9098, 0.8902, 0.851, 1.0), dark: RGBA(0.9098, 0.8902, 0.851, 1.0))
        public static let textOnBrandMuted = ColorPair(light: RGBA(0.1176, 0.102, 0.0784, 0.75), dark: RGBA(0.9686, 0.902, 0.8392, 0.75))
        public static let textOnBrand = ColorPair(light: RGBA(0.1176, 0.102, 0.0784, 1.0), dark: RGBA(0.9569, 0.9137, 0.8235, 1.0))
        public static let textOnMedia = ColorPair(light: RGBA(0.9804, 0.9765, 0.9647, 1.0), dark: RGBA(0.9804, 0.9765, 0.9647, 1.0))
        public static let textOnMediaMuted = ColorPair(light: RGBA(0.9804, 0.9765, 0.9647, 0.75), dark: RGBA(0.9804, 0.9765, 0.9647, 0.75))
        public static let textPrimary = ColorPair(light: RGBA(0.1176, 0.102, 0.0784, 1.0), dark: RGBA(0.9529, 0.9373, 0.9059, 1.0))
        public static let textSecondary = ColorPair(light: RGBA(0.3529, 0.3137, 0.2588, 1.0), dark: RGBA(0.8118, 0.7765, 0.7176, 1.0))
        public static let textMuted = ColorPair(light: RGBA(0.4196, 0.3843, 0.3059, 1.0), dark: RGBA(0.6588, 0.6196, 0.5529, 1.0), increasedLight: RGBA(0.3529, 0.3137, 0.2588, 1.0), increasedDark: RGBA(0.8118, 0.7765, 0.7176, 1.0))
        public static let textInverse = ColorPair(light: RGBA(0.9804, 0.9765, 0.9647, 1.0), dark: RGBA(0.1176, 0.102, 0.0784, 1.0))
        public static let textInverseMuted = ColorPair(light: RGBA(0.9804, 0.9765, 0.9647, 0.6), dark: RGBA(0.1176, 0.102, 0.0784, 0.55))
        public static let textLink = ColorPair(light: RGBA(0.4784, 0.3059, 0.1686, 1.0), dark: RGBA(0.8588, 0.6471, 0.5098, 1.0))
        public static let textLinkHover = ColorPair(light: RGBA(0.3608, 0.2275, 0.1216, 1.0), dark: RGBA(0.9059, 0.7059, 0.5882, 1.0))
        public static let textDisabled = ColorPair(light: RGBA(0.7059, 0.6706, 0.5922, 1.0), dark: RGBA(0.4706, 0.4314, 0.349, 1.0))
        public static let borderCode = ColorPair(light: RGBA(0.9412, 0.9216, 0.8824, 0.09), dark: RGBA(0.9412, 0.9216, 0.8824, 0.09))
        public static let borderDefault = ColorPair(light: RGBA(0.9294, 0.9137, 0.8824, 1.0), dark: RGBA(0.2275, 0.1961, 0.1647, 1.0), increasedLight: RGBA(0.5804, 0.5412, 0.4549, 1.0), increasedDark: RGBA(0.4863, 0.4471, 0.3686, 1.0))
        public static let borderStrong = ColorPair(light: RGBA(0.8353, 0.8118, 0.7529, 1.0), dark: RGBA(0.2706, 0.2353, 0.1922, 1.0))
        public static let borderInverse = ColorPair(light: RGBA(0.9804, 0.9765, 0.9647, 0.18), dark: RGBA(0.1176, 0.102, 0.0784, 0.2))
        public static let borderControl = ColorPair(light: RGBA(0.5804, 0.5412, 0.4549, 1.0), dark: RGBA(0.4863, 0.4471, 0.3686, 1.0))
        public static let borderControlHover = ColorPair(light: RGBA(0.3686, 0.3333, 0.2706, 1.0), dark: RGBA(0.7059, 0.6706, 0.5922, 1.0))
        public static let borderHover = ColorPair(light: RGBA(0.7059, 0.6706, 0.5922, 1.0), dark: RGBA(0.4706, 0.4314, 0.349, 1.0), increasedLight: RGBA(0.3686, 0.3333, 0.2706, 1.0), increasedDark: RGBA(0.7059, 0.6706, 0.5922, 1.0))
        public static let codeInk = ColorPair(light: RGBA(0.9804, 0.9765, 0.9647, 0.82), dark: RGBA(0.9804, 0.9765, 0.9647, 0.82))
        public static let codeInkStrong = ColorPair(light: RGBA(0.9804, 0.9765, 0.9647, 0.85), dark: RGBA(0.9804, 0.9765, 0.9647, 0.85))
        public static let codeInkBright = ColorPair(light: RGBA(1.0, 1.0, 1.0, 1.0), dark: RGBA(1.0, 1.0, 1.0, 1.0))
        public static let codeInkMuted = ColorPair(light: RGBA(0.9804, 0.9765, 0.9647, 0.6), dark: RGBA(0.9804, 0.9765, 0.9647, 0.6))
        public static let codeInkSubtle = ColorPair(light: RGBA(0.9804, 0.9765, 0.9647, 0.55), dark: RGBA(0.9804, 0.9765, 0.9647, 0.55))
        public static let codeInkFaint = ColorPair(light: RGBA(0.9804, 0.9765, 0.9647, 0.35), dark: RGBA(0.9804, 0.9765, 0.9647, 0.35))
        public static let codeDivider = ColorPair(light: RGBA(0.9804, 0.9765, 0.9647, 0.1), dark: RGBA(0.9804, 0.9765, 0.9647, 0.1))
        public static let codeEdge = ColorPair(light: RGBA(0.9804, 0.9765, 0.9647, 0.25), dark: RGBA(0.9804, 0.9765, 0.9647, 0.25))
        public static let codeEdgeHover = ColorPair(light: RGBA(0.9804, 0.9765, 0.9647, 0.5), dark: RGBA(0.9804, 0.9765, 0.9647, 0.5))
        public static let codeRaised = ColorPair(light: RGBA(0.1176, 0.102, 0.0784, 0.85), dark: RGBA(0.1176, 0.102, 0.0784, 0.85))
        public static let overlayScrim = ColorPair(light: RGBA(0.1216, 0.102, 0.0784, 0.45), dark: RGBA(0.1216, 0.102, 0.0784, 0.45))
        public static let mediaBackdrop = ColorPair(light: RGBA(0.0784, 0.0706, 0.0627, 1.0), dark: RGBA(0.0784, 0.0706, 0.0627, 1.0))
        public static let mediaBackdropDot = ColorPair(light: RGBA(0.9529, 0.9373, 0.9059, 0.22), dark: RGBA(0.9529, 0.9373, 0.9059, 0.22))
        public static let mediaScrim = ColorPair(light: RGBA(0.0784, 0.0627, 0.0471, 0.55), dark: RGBA(0.0784, 0.0627, 0.0471, 0.55))
        public static let mediaScrimSoft = ColorPair(light: RGBA(0.0784, 0.0627, 0.0471, 0.45), dark: RGBA(0.0784, 0.0627, 0.0471, 0.45))
        public static let mediaScrimStrong = ColorPair(light: RGBA(0.0784, 0.0627, 0.0471, 0.7), dark: RGBA(0.0784, 0.0627, 0.0471, 0.7))
        public static let accent = ColorPair(light: RGBA(0.8039, 0.5608, 0.4118, 1.0), dark: RGBA(0.8039, 0.5608, 0.4118, 1.0))
        public static let accentHover = ColorPair(light: RGBA(0.8588, 0.6471, 0.5098, 1.0), dark: RGBA(0.8588, 0.6471, 0.5098, 1.0))
        public static let accentActive = ColorPair(light: RGBA(0.7412, 0.502, 0.3529, 1.0), dark: RGBA(0.7412, 0.502, 0.3529, 1.0))
        public static let accentSubtle = ColorPair(light: RGBA(0.9765, 0.9059, 0.8235, 1.0), dark: RGBA(0.2275, 0.1412, 0.0941, 1.0))
        public static let accentSubtleBorder = ColorPair(light: RGBA(0.9373, 0.8118, 0.6745, 1.0), dark: RGBA(0.3647, 0.2235, 0.1451, 1.0))
        public static let accentContrast = ColorPair(light: RGBA(0.1176, 0.102, 0.0784, 1.0), dark: RGBA(0.1176, 0.102, 0.0784, 1.0))
        public static let accentSubtleFg = ColorPair(light: RGBA(0.3608, 0.2275, 0.1216, 1.0), dark: RGBA(0.9373, 0.8118, 0.6745, 1.0))
        public static let accentText = ColorPair(light: RGBA(0.5725, 0.349, 0.2039, 1.0), dark: RGBA(0.9059, 0.6549, 0.502, 1.0))
        public static let accentEdge = ColorPair(light: RGBA(0.6275, 0.4118, 0.2353, 1.0), dark: RGBA(0.8039, 0.5608, 0.4118, 1.0), increasedLight: RGBA(0.2667, 0.2314, 0.1961, 1.0), increasedDark: RGBA(0.9333, 0.8314, 0.7255, 1.0))
        public static let accentWarm = ColorPair(light: RGBA(0.7529, 0.5412, 0.3529, 1.0), dark: RGBA(0.7529, 0.5412, 0.3529, 1.0))
        public static let accentSoft = ColorPair(light: RGBA(0.8745, 0.7098, 0.5216, 1.0), dark: RGBA(0.8745, 0.7098, 0.5216, 1.0))
        public static let focusRingColor = ColorPair(light: RGBA(0.4784, 0.3059, 0.1686, 1.0), dark: RGBA(0.8588, 0.6471, 0.5098, 1.0))
        public static let focusRingOffset = ColorPair(light: RGBA(1.0, 1.0, 1.0, 1.0), dark: RGBA(0.149, 0.1255, 0.1059, 1.0))
        public static let avatarBg = ColorPair(light: RGBA(0.9647, 0.9569, 0.9373, 1.0), dark: RGBA(0.1843, 0.1569, 0.1333, 1.0))
        public static let avatarFg = ColorPair(light: RGBA(0.3529, 0.3137, 0.2588, 1.0), dark: RGBA(0.8118, 0.7765, 0.7176, 1.0))
        public static let stateHoverOnCard = ColorPair(light: RGBA(0.9647, 0.9569, 0.9373, 1.0), dark: RGBA(0.1843, 0.1569, 0.1333, 1.0))
        public static let stateHoverOnPanel = ColorPair(light: RGBA(0.9647, 0.9569, 0.9373, 1.0), dark: RGBA(0.1843, 0.1569, 0.1333, 1.0))
        public static let stateHoverOnTab = ColorPair(light: RGBA(0.9804, 0.9765, 0.9647, 1.0), dark: RGBA(0.1725, 0.1451, 0.1255, 1.0), increasedLight: RGBA(0.9255, 0.9137, 0.8824, 1.0), increasedDark: RGBA(0.2275, 0.1961, 0.1647, 1.0))
        public static let stateHoverOnWindow = ColorPair(light: RGBA(0.9647, 0.9569, 0.9373, 1.0), dark: RGBA(0.1843, 0.1569, 0.1333, 1.0))
        public static let statePressed = ColorPair(light: RGBA(0.9294, 0.9137, 0.8824, 1.0), dark: RGBA(0.2275, 0.1961, 0.1647, 1.0), increasedLight: RGBA(0.8275, 0.8078, 0.7686, 1.0), increasedDark: RGBA(0.3216, 0.2902, 0.2353, 1.0))
        public static let tonePeachFill = ColorPair(light: RGBA(0.9569, 0.9137, 0.8235, 1.0), dark: RGBA(0.9569, 0.9137, 0.8235, 1.0))
        public static let tonePeachOnFill = ColorPair(light: RGBA(0.1176, 0.102, 0.0784, 1.0), dark: RGBA(0.1176, 0.102, 0.0784, 1.0))
        public static let toneBandFill = ColorPair(light: RGBA(0.9569, 0.9137, 0.8235, 1.0), dark: RGBA(0.2275, 0.1412, 0.0941, 1.0))
        public static let toneBandOnFill = ColorPair(light: RGBA(0.1176, 0.102, 0.0784, 1.0), dark: RGBA(0.9569, 0.9137, 0.8235, 1.0))
        public static let toneAmberFill = ColorPair(light: RGBA(0.9922, 0.9529, 0.8784, 1.0), dark: RGBA(0.1804, 0.1412, 0.0745, 1.0))
        public static let toneAmberOnFill = ColorPair(light: RGBA(0.1176, 0.102, 0.0784, 1.0), dark: RGBA(0.9529, 0.9373, 0.9059, 1.0))
        public static let toneCocoaFill = ColorPair(light: RGBA(0.2275, 0.1412, 0.0941, 1.0), dark: RGBA(0.2275, 0.1412, 0.0941, 1.0))
        public static let toneCocoaOnFill = ColorPair(light: RGBA(0.9569, 0.9137, 0.8235, 1.0), dark: RGBA(0.9569, 0.9137, 0.8235, 1.0))
        public static let toneCocoaMuted = ColorPair(light: RGBA(0.8353, 0.8118, 0.7529, 1.0), dark: RGBA(0.8353, 0.8118, 0.7529, 1.0))
        public static let toneCocoaEdge = ColorPair(light: RGBA(0.8588, 0.6471, 0.5098, 1.0), dark: RGBA(0.8588, 0.6471, 0.5098, 1.0))
        public static let toneCocoaDisc = ColorPair(light: RGBA(0.3608, 0.2275, 0.1216, 1.0), dark: RGBA(0.3608, 0.2275, 0.1216, 1.0))
        public static let toneCocoaOnDisc = ColorPair(light: RGBA(0.9059, 0.7059, 0.5882, 1.0), dark: RGBA(0.9059, 0.7059, 0.5882, 1.0))
        public static let toneCocoaOutline = ColorPair(light: RGBA(0.2275, 0.1412, 0.0941, 1.0), dark: RGBA(0.3686, 0.3333, 0.2706, 1.0), increasedLight: RGBA(0.5804, 0.5412, 0.4549, 1.0), increasedDark: RGBA(0.4863, 0.4471, 0.3686, 1.0))
        public static let toneCopperFill = ColorPair(light: RGBA(0.9059, 0.7059, 0.5882, 1.0), dark: RGBA(0.9059, 0.7059, 0.5882, 1.0))
        public static let toneCopperOnFill = ColorPair(light: RGBA(0.1176, 0.102, 0.0784, 1.0), dark: RGBA(0.1176, 0.102, 0.0784, 1.0))
        public static let toneCopperMuted = ColorPair(light: RGBA(0.2667, 0.2392, 0.1961, 1.0), dark: RGBA(0.2667, 0.2392, 0.1961, 1.0))
        public static let toneCopperEdge = ColorPair(light: RGBA(0.2667, 0.2392, 0.1961, 1.0), dark: RGBA(0.2667, 0.2392, 0.1961, 1.0))
        public static let toneCopperDisc = ColorPair(light: RGBA(0.8039, 0.5608, 0.4118, 1.0), dark: RGBA(0.8039, 0.5608, 0.4118, 1.0))
        public static let toneCopperOnDisc = ColorPair(light: RGBA(0.1176, 0.102, 0.0784, 1.0), dark: RGBA(0.1176, 0.102, 0.0784, 1.0))
        public static let toneCopperOutline = ColorPair(light: RGBA(0.9059, 0.7059, 0.5882, 1.0), dark: RGBA(0.9059, 0.7059, 0.5882, 1.0), increasedLight: RGBA(0.5804, 0.5412, 0.4549, 1.0), increasedDark: RGBA(0.4863, 0.4471, 0.3686, 1.0))
        public static let toneSandFill = ColorPair(light: RGBA(0.9569, 0.9137, 0.8235, 1.0), dark: RGBA(0.9569, 0.9137, 0.8235, 1.0))
        public static let toneSandOnFill = ColorPair(light: RGBA(0.1176, 0.102, 0.0784, 1.0), dark: RGBA(0.1176, 0.102, 0.0784, 1.0))
        public static let toneSandMuted = ColorPair(light: RGBA(0.2667, 0.2392, 0.1961, 1.0), dark: RGBA(0.2667, 0.2392, 0.1961, 1.0))
        public static let toneSandEdge = ColorPair(light: RGBA(0.4784, 0.3059, 0.1686, 1.0), dark: RGBA(0.4784, 0.3059, 0.1686, 1.0))
        public static let toneSandDisc = ColorPair(light: RGBA(0.8353, 0.8118, 0.7529, 1.0), dark: RGBA(0.8353, 0.8118, 0.7529, 1.0))
        public static let toneSandOnDisc = ColorPair(light: RGBA(0.4784, 0.3059, 0.1686, 1.0), dark: RGBA(0.4784, 0.3059, 0.1686, 1.0))
        public static let toneSandOutline = ColorPair(light: RGBA(0.9059, 0.8902, 0.851, 1.0), dark: RGBA(0.9569, 0.9137, 0.8235, 1.0), increasedLight: RGBA(0.5804, 0.5412, 0.4549, 1.0), increasedDark: RGBA(0.4863, 0.4471, 0.3686, 1.0))
        public static let toneOliveFill = ColorPair(light: RGBA(0.2353, 0.2549, 0.0627, 1.0), dark: RGBA(0.2353, 0.2549, 0.0627, 1.0))
        public static let toneOliveOnFill = ColorPair(light: RGBA(0.9569, 0.9137, 0.8235, 1.0), dark: RGBA(0.9569, 0.9137, 0.8235, 1.0))
        public static let toneOliveMuted = ColorPair(light: RGBA(0.8353, 0.8118, 0.7529, 1.0), dark: RGBA(0.8353, 0.8118, 0.7529, 1.0))
        public static let toneOliveEdge = ColorPair(light: RGBA(0.8588, 0.6471, 0.5098, 1.0), dark: RGBA(0.8588, 0.6471, 0.5098, 1.0))
        public static let toneOliveDisc = ColorPair(light: RGBA(0.3294, 0.3529, 0.1647, 1.0), dark: RGBA(0.3294, 0.3529, 0.1647, 1.0))
        public static let toneOliveOnDisc = ColorPair(light: RGBA(0.9059, 0.7059, 0.5882, 1.0), dark: RGBA(0.9059, 0.7059, 0.5882, 1.0))
        public static let toneOliveOutline = ColorPair(light: RGBA(0.2353, 0.2549, 0.0627, 1.0), dark: RGBA(0.3686, 0.3333, 0.2706, 1.0), increasedLight: RGBA(0.5804, 0.5412, 0.4549, 1.0), increasedDark: RGBA(0.4863, 0.4471, 0.3686, 1.0))
        public static let toneBandStrongFill = ColorPair(light: RGBA(0.9059, 0.7059, 0.5882, 1.0), dark: RGBA(0.2275, 0.1412, 0.0941, 1.0))
        public static let toneBandStrongOnFill = ColorPair(light: RGBA(0.1176, 0.102, 0.0784, 1.0), dark: RGBA(0.9569, 0.9137, 0.8235, 1.0))
        public static let toneBandStrongMuted = ColorPair(light: RGBA(0.2667, 0.2392, 0.1961, 1.0), dark: RGBA(0.8353, 0.8118, 0.7529, 1.0))
        public static let toneBandStrongEdge = ColorPair(light: RGBA(0.2667, 0.2392, 0.1961, 1.0), dark: RGBA(0.5804, 0.5412, 0.4549, 1.0))
        public static let toneBandStrongAction = ColorPair(light: RGBA(0.1176, 0.102, 0.0784, 1.0), dark: RGBA(0.8039, 0.5608, 0.4118, 1.0))
        public static let toneBandStrongOnAction = ColorPair(light: RGBA(0.9569, 0.9137, 0.8235, 1.0), dark: RGBA(0.1176, 0.102, 0.0784, 1.0))
        public static let toneBandDarkFill = ColorPair(light: RGBA(0.2275, 0.1412, 0.0941, 1.0), dark: RGBA(0.1647, 0.102, 0.0706, 1.0))
        public static let toneBandDarkOnFill = ColorPair(light: RGBA(0.9569, 0.9137, 0.8235, 1.0), dark: RGBA(0.9569, 0.9137, 0.8235, 1.0))
        public static let toneBandDarkMuted = ColorPair(light: RGBA(0.8588, 0.6471, 0.5098, 1.0), dark: RGBA(0.8588, 0.6471, 0.5098, 1.0))
        public static let toneBandDarkEdge = ColorPair(light: RGBA(0.8588, 0.6471, 0.5098, 1.0), dark: RGBA(0.8588, 0.6471, 0.5098, 1.0))
        public static let toneBandDarkAction = ColorPair(light: RGBA(0.9569, 0.9137, 0.8235, 1.0), dark: RGBA(0.9569, 0.9137, 0.8235, 1.0))
        public static let toneBandDarkOnAction = ColorPair(light: RGBA(0.2275, 0.1412, 0.0941, 1.0), dark: RGBA(0.2275, 0.1412, 0.0941, 1.0))
        public static let illustrationInk = ColorPair(light: RGBA(0.1176, 0.102, 0.0784, 1.0), dark: RGBA(0.9529, 0.9373, 0.9059, 1.0))
        public static let illustrationFaceTop = ColorPair(light: RGBA(1.0, 1.0, 1.0, 1.0), dark: RGBA(0.149, 0.1255, 0.1059, 1.0))
        public static let illustrationFaceLeft = ColorPair(light: RGBA(0.9294, 0.9137, 0.8824, 1.0), dark: RGBA(0.2275, 0.1961, 0.1647, 1.0))
        public static let illustrationFaceRight = ColorPair(light: RGBA(0.8353, 0.8118, 0.7529, 1.0), dark: RGBA(0.2706, 0.2353, 0.1922, 1.0))
        public static let illustrationAccentTop = ColorPair(light: RGBA(0.9059, 0.7059, 0.5882, 1.0), dark: RGBA(0.9059, 0.7059, 0.5882, 1.0))
        public static let illustrationAccentLeft = ColorPair(light: RGBA(0.8039, 0.5608, 0.4118, 1.0), dark: RGBA(0.8039, 0.5608, 0.4118, 1.0))
        public static let illustrationAccentRight = ColorPair(light: RGBA(0.4784, 0.3059, 0.1686, 1.0), dark: RGBA(0.4784, 0.3059, 0.1686, 1.0))
        public static let materialTint = ColorPair(light: RGBA(1.0, 0.9922, 0.9765, 1.0), dark: RGBA(0.149, 0.1255, 0.1059, 1.0))
    }

    /// Lengths in points (CSS px = pt).
    public enum Length {
        public static let text4xs: Double = 9.0
        public static let text3xs: Double = 10.0
        public static let text2xs: Double = 11.0
        public static let textXs: Double = 12.0
        public static let textSm: Double = 13.0
        public static let textMd: Double = 14.0
        public static let textLg: Double = 16.0
        public static let textXl: Double = 18.0
        public static let text2xl: Double = 21.0
        public static let text3xl: Double = 26.0
        public static let text4xl: Double = 34.0
        public static let text5xl: Double = 44.0
        public static let text6xl: Double = 60.0
        public static let text7xl: Double = 76.0
        public static let avatarSm: Double = 24.0
        public static let avatarMd: Double = 32.0
        public static let avatarLg: Double = 40.0
        public static let space0: Double = 0.0
        public static let space1: Double = 4.0
        public static let space2: Double = 8.0
        public static let space3: Double = 12.0
        public static let space4: Double = 16.0
        public static let space5: Double = 20.0
        public static let space6: Double = 24.0
        public static let space8: Double = 32.0
        public static let space10: Double = 40.0
        public static let space12: Double = 48.0
        public static let space16: Double = 64.0
        public static let space20: Double = 80.0
        public static let space24: Double = 96.0
        public static let space32: Double = 128.0
        public static let space05: Double = 2.0
        public static let space15: Double = 6.0
        public static let space25: Double = 10.0
        public static let radiusXs: Double = 4.0
        public static let radiusXsPlus: Double = 6.0
        public static let radiusSmMinus: Double = 8.0
        public static let radiusSm: Double = 10.0
        public static let radiusMdMinus: Double = 12.0
        public static let radiusDisc: Double = 14.0
        public static let radiusMd: Double = 16.0
        public static let radiusLg: Double = 22.0
        public static let radiusXl: Double = 28.0
        public static let radiusFull: Double = 999.0
        public static let containerMax: Double = 1200.0
        public static let containerText: Double = 720.0
        public static let breakpointXs: Double = 480.0
        public static let breakpointSm: Double = 640.0
        public static let breakpointMd: Double = 768.0
        public static let breakpointLg: Double = 1024.0
        public static let controlHXs: Double = 24.0
        public static let controlHSm: Double = 28.0
        public static let controlHSmPlus: Double = 32.0
        public static let controlHMd: Double = 36.0
        public static let controlHMdPlus: Double = 40.0
        public static let controlHLg: Double = 44.0
        public static let controlHXl: Double = 52.0
        public static let iconXs: Double = 8.0
        public static let iconSm: Double = 12.0
        public static let iconMd: Double = 16.0
        public static let iconLg: Double = 20.0
        public static let iconDisc: Double = 22.0
        public static let iconXl: Double = 24.0
        public static let icon2xl: Double = 32.0
        public static let sidebarWidth: Double = 256.0
        public static let sidebarWidthIcon: Double = 48.0
        public static let sidebarWidthRail: Double = 72.0
        public static let tapMin: Double = 44.0
        public static let tablePadY: Double = 12.0
        public static let tablePadX: Double = 16.0
        public static let shiftSm: Double = 4.0
        public static let shiftMd: Double = 8.0
        public static let shiftLg: Double = 16.0
        public static let shiftXl: Double = 32.0
        public static let materialBlur: Double = 17.28
        public static let materialBlurThick: Double = 28.0
    }

    /// Lengths in points for compact density. Only the tokens that change.
    public enum Compact {
        public static let controlHXs: Double = 20.0
        public static let controlHSm: Double = 24.0
        public static let controlHSmPlus: Double = 28.0
        public static let controlHMd: Double = 30.0
        public static let controlHMdPlus: Double = 34.0
        public static let controlHLg: Double = 38.0
        public static let controlHXl: Double = 46.0
        public static let tablePadY: Double = 7.0
        public static let tablePadX: Double = 12.0
    }

    /// Unitless: line-height multipliers, opacities, font weights, z-index, the glass strength and its materials.
    public enum Number {
        public static let fieldStrength: Double = 0.33
        public static let leadingTight: Double = 1.1
        public static let leadingSnug: Double = 1.25
        public static let leadingNormal: Double = 1.5
        public static let leadingRelaxed: Double = 1.65
        public static let weightRegular: Double = 400.0
        public static let weightMedium: Double = 500.0
        public static let weightSemibold: Double = 600.0
        public static let weightBold: Double = 700.0
        public static let weightDisplay: Double = 560.0
        public static let zDropdown: Double = 1000.0
        public static let zSticky: Double = 1100.0
        public static let zOverlay: Double = 1200.0
        public static let zModal: Double = 1300.0
        public static let zPopover: Double = 1400.0
        public static let zToast: Double = 1500.0
        public static let zTooltip: Double = 1600.0
        public static let glassStrength: Double = 0.33
        public static let materialClear: Double = 0.8086
        public static let materialRegular: Double = 0.8218
        public static let materialChrome: Double = 0.9406
        public static let materialThick: Double = 0.9406
        public static let materialThickDark: Double = 0.9472
        public static let materialSaturate: Double = 1.264
        public static let materialEdge: Double = 0.396
        public static let materialEdgeDark: Double = 0.0739
        public static let materialSpec: Double = 0.5016
        public static let materialSpecDark: Double = 0.1162
        public static let materialSpecLow: Double = 0.1155
        public static let materialSpecLowDark: Double = 0.0165
        public static let materialSheen: Double = 0.1815
        public static let materialSheenDark: Double = 0.033
        public static let motionEnterScaleSm: Double = 0.97
        public static let motionEnterScaleLg: Double = 0.98
        public static let opacityTint: Double = 0.12
        public static let opacityPill: Double = 0.1
        public static let opacityIncreased: Double = 0.16
        public static let opacityBanner: Double = 0.1
        public static let opacitySelected: Double = 0.1
        public static let opacityBannerEdge: Double = 0.25
        public static let opacityAttention: Double = 0.05
        public static let opacityAttentionEdge: Double = 0.25
        public static let opacityRing: Double = 0.7
        public static let opacityKbd: Double = 0.18
        public static let opacitySoftHairline: Double = 0.7
        public static let opacityChip: Double = 0.6
        public static let opacityDisabled: Double = 0.5
    }

    /// Letter spacing as a fraction of the font size.
    public enum Em {
        public static let trackingDisplay: Double = -0.025
        public static let trackingTight: Double = -0.01
        public static let trackingWide: Double = 0.06
    }

    /// Durations in seconds.
    public enum Duration {
        public static let durFast: Double = 0.12
        public static let durBase: Double = 0.2
        public static let durSlow: Double = 0.25
        public static let durProgress: Double = 0.25
        public static let durModal: Double = 0.4
        public static let durSpin: Double = 0.8
        public static let durLoop: Double = 1.4
        public static let durLoopSlow: Double = 1.6
        public static let holdSpinnerDelay: Double = 0.3
        public static let holdSpinnerMin: Double = 0.5
        public static let holdConfirm: Double = 1.5
        public static let holdNotice: Double = 8.0
        public static let guardClick: Double = 0.3
    }

    /// Cubic Bezier control points (x1, y1, x2, y2).
    public enum Curve {
        public static let easeStandard = Bezier(0.65, 0.0, 0.35, 1.0)
        public static let easeEnter = Bezier(0.22, 1.0, 0.36, 1.0)
        public static let easeExit = Bezier(0.22, 1.0, 0.36, 1.0)
        public static let easeEmphasised = Bezier(0.3, 1.04, 0.35, 1.0)
    }
}
