// swift-tools-version: 5.9
import PackageDescription

let package = Package(
    name: "StellaFolders",
    platforms: [.iOS(.v16)],
    products: [
        .library(
            name: "StellaFolders",
            targets: ["FoldersPlugin"])
    ],
    dependencies: [
        .package(name: "capacitor-ios", path: "../../ios/App/CapApp-SPM/symlinks/capacitor-ios")
    ],
    targets: [
        .target(
            name: "FoldersPlugin",
            dependencies: [
                .product(name: "Capacitor", package: "capacitor-ios")
            ],
            path: "ios/Sources/FoldersPlugin")
    ]
)
