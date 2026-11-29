import AppKit

func createPNG(name: String, width: Int, height: Int) {
    let image = NSImage(size: NSSize(width: width, height: height))
    image.lockFocus()

    NSColor.white.setFill()
    NSRect(x: 0, y: 0, width: width, height: height).fill()

    let text = NSString(string: "S")
    let font = NSFont.boldSystemFont(ofSize: CGFloat(min(width, height)) * 0.4)
    let attributes: [NSAttributedString.Key: Any] = [
        .font: font,
        .foregroundColor: NSColor(calibratedRed: 0.1, green: 0.4, blue: 0.3, alpha: 1)
    ]

    let textSize = text.size(withAttributes: attributes)
    text.draw(at: NSPoint(
        x: (CGFloat(width) - textSize.width) / 2,
        y: (CGFloat(height) - textSize.height) / 2
    ), withAttributes: attributes)

    image.unlockFocus()

    guard let tiff = image.tiffRepresentation,
          let bitmap = NSBitmapImageRep(data: tiff),
          let png = bitmap.representation(using: .png, properties: [:]) else {
        print("Failed: \(name)")
        return
    }

    do {
        try png.write(to: URL(fileURLWithPath: "assets/\(name)"))
        print("Created: \(name)")
    } catch {
        print("Error: \(error)")
    }
}

createPNG(name: "icon.png", width: 1024, height: 1024)
createPNG(name: "splash.png", width: 1284, height: 2778)
createPNG(name: "adaptive-icon.png", width: 1024, height: 1024)
createPNG(name: "favicon.png", width: 48, height: 48)
