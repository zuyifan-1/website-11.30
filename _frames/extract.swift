import AVFoundation
import AppKit

// usage: swift extract.swift <video> <outdir> <fps>
let args = CommandLine.arguments
let url = URL(fileURLWithPath: args[1])
let outDir = args[2]
let fps = Double(args[3]) ?? 4
let asset = AVURLAsset(url: url)
let dur = CMTimeGetSeconds(asset.duration)
let track = asset.tracks(withMediaType: .video).first!
print("duration", dur, "size", track.naturalSize, "fps", track.nominalFrameRate)
let gen = AVAssetImageGenerator(asset: asset)
gen.appliesPreferredTrackTransform = true
gen.requestedTimeToleranceBefore = .zero
gen.requestedTimeToleranceAfter = .zero
var t = 0.0
var i = 0
while t < dur {
  let time = CMTime(seconds: t, preferredTimescale: 600)
  if let cg = try? gen.copyCGImage(at: time, actualTime: nil) {
    let rep = NSBitmapImageRep(cgImage: cg)
    let data = rep.representation(using: .png, properties: [:])!
    try! data.write(to: URL(fileURLWithPath: String(format: "%@/f%04d.png", outDir, i)))
  }
  i += 1
  t += 1.0 / fps
}
print("frames", i)
