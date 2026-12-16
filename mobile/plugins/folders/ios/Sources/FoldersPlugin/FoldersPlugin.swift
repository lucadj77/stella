import Foundation
import Capacitor
import UIKit
import UniformTypeIdentifiers
import AuthenticationServices

/// Cartelle per la versione mobile di Stella (src/web/fs/native.ts). Tre tipi di radice:
/// "app" (Documenti dell'app, visibile nell'app File), "data" (dati privati dell'app) e le
/// cartelle scelte con il selettore di documenti, ricordate con un segnalibro.
/// I percorsi sono relativi alla radice, con / come separatore; "" è la radice stessa.
/// Gli errori hanno come codice il nome dell'errore del browser: NotFoundError,
/// TypeMismatchError, NotAllowedError, InvalidModificationError, AbortError.
@objc(FoldersPlugin)
public class FoldersPlugin: CAPPlugin, CAPBridgedPlugin, UIDocumentPickerDelegate,
    ASWebAuthenticationPresentationContextProviding {
    public let identifier = "FoldersPlugin"
    public let jsName = "StellaFolders"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "roots", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "pick", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "forget", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "stat", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "list", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "read", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "write", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "mkdir", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "remove", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "authenticate", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "secretGet", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "secretSet", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "share", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "print", returnType: CAPPluginReturnPromise)
    ]

    private struct FolderError: Error {
        let code: String
        let message: String
    }

    private let storeKey = "stella.folders"
    private let queue = DispatchQueue(label: "stella.folders", qos: .userInitiated)
    /// Cartelle scelte con l'accesso già aperto (startAccessingSecurityScopedResource)
    private var active: [String: URL] = [:]
    private var pickCall: CAPPluginCall?
    private var authSession: ASWebAuthenticationSession?

    // ——— Radici ———

    private func saved() -> [String: [String: Any]] {
        UserDefaults.standard.dictionary(forKey: storeKey) as? [String: [String: Any]] ?? [:]
    }

    private func save(_ id: String, bookmark: Data, name: String) {
        var all = saved()
        all[id] = ["bookmark": bookmark, "name": name]
        UserDefaults.standard.set(all, forKey: storeKey)
    }

    private func base(_ root: String) throws -> URL {
        let fm = FileManager.default
        if root == "app" {
            return fm.urls(for: .documentDirectory, in: .userDomainMask)[0]
        }
        if root == "data" {
            let url = fm.urls(for: .applicationSupportDirectory, in: .userDomainMask)[0]
                .appendingPathComponent("Stella", isDirectory: true)
            try fm.createDirectory(at: url, withIntermediateDirectories: true)
            return url
        }
        if let url = active[root] { return url }
        guard let entry = saved()[root], let data = entry["bookmark"] as? Data else {
            throw FolderError(code: "NotFoundError", message: "unknown folder \(root)")
        }
        var stale = false
        let url: URL
        do {
            url = try URL(resolvingBookmarkData: data, options: [], relativeTo: nil, bookmarkDataIsStale: &stale)
        } catch {
            // il segnalibro non vale più (cartella spostata, servizio scollegato): va scelta di nuovo
            throw FolderError(code: "NotAllowedError", message: "bookmark: \(error.localizedDescription)")
        }
        guard url.startAccessingSecurityScopedResource() else {
            throw FolderError(code: "NotAllowedError", message: "no access to \(url.lastPathComponent)")
        }
        if stale, let fresh = try? url.bookmarkData() {
            save(root, bookmark: fresh, name: entry["name"] as? String ?? url.lastPathComponent)
        }
        active[root] = url
        return url
    }

    private func parts(_ path: String) -> [String] {
        path.split(separator: "/").map(String.init).filter { !$0.isEmpty && $0 != "." }
    }

    private func url(_ root: String, _ path: String) throws -> URL {
        var url = try base(root)
        for p in parts(path) { url.appendPathComponent(p) }
        return url
    }

    // ——— File in iCloud non ancora scaricati ———

    /// Il segnaposto di un file di iCloud non scaricato: .nome.icloud accanto al nome vero
    private func placeholder(_ url: URL) -> URL {
        url.deletingLastPathComponent().appendingPathComponent(".\(url.lastPathComponent).icloud")
    }

    private func exists(_ url: URL) -> (exists: Bool, dir: Bool) {
        var isDir: ObjCBool = false
        if FileManager.default.fileExists(atPath: url.path, isDirectory: &isDir) {
            return (true, isDir.boolValue)
        }
        if FileManager.default.fileExists(atPath: placeholder(url).path) { return (true, false) }
        return (false, false)
    }

    private func info(_ url: URL) throws -> [String: Any] {
        let (found, dir) = exists(url)
        if !found { throw FolderError(code: "NotFoundError", message: url.lastPathComponent) }
        let real = FileManager.default.fileExists(atPath: url.path) ? url : placeholder(url)
        let values = try? real.resourceValues(forKeys: [
            .fileSizeKey, .contentModificationDateKey, .ubiquitousItemDownloadingStatusKey,
        ])
        let mtime = (values?.contentModificationDate?.timeIntervalSince1970 ?? 0) * 1000
        // da iOS 17 iCloud Drive non usa più i segnaposto .icloud: un file non scaricato ha il
        // suo nome e lo stato di download dice se il contenuto c'è
        let status = values?.ubiquitousItemDownloadingStatus
        let remote = status != nil && status != .current && !dir
        return [
            "name": url.lastPathComponent,
            "dir": dir,
            "size": dir ? 0 : (values?.fileSize ?? 0),
            "mtime": mtime,
            "cloud": real != url || remote
        ]
    }

    // ——— Lettura e scrittura coordinate (i servizi come iCloud e Google Drive scaricano qui) ———

    private func coordinatedRead(_ url: URL) throws -> Data {
        if !FileManager.default.fileExists(atPath: url.path) {
            try? FileManager.default.startDownloadingUbiquitousItem(at: url)
        }
        var coordError: NSError?
        var result: Result<Data, Error> = .failure(FolderError(code: "NotFoundError", message: url.lastPathComponent))
        NSFileCoordinator().coordinate(readingItemAt: url, options: [], error: &coordError) { u in
            result = Result { try Data(contentsOf: u) }
        }
        if let e = coordError { throw e }
        return try result.get()
    }

    private func coordinatedWrite(_ url: URL, _ data: Data) throws {
        var coordError: NSError?
        var result: Result<Void, Error> = .success(())
        NSFileCoordinator().coordinate(writingItemAt: url, options: .forReplacing, error: &coordError) { u in
            result = Result { try data.write(to: u, options: .atomic) }
        }
        if let e = coordError { throw e }
        try result.get()
    }

    private func coordinatedDelete(_ url: URL) throws {
        var coordError: NSError?
        var result: Result<Void, Error> = .success(())
        NSFileCoordinator().coordinate(writingItemAt: url, options: .forDeleting, error: &coordError) { u in
            result = Result { try FileManager.default.removeItem(at: u) }
        }
        if let e = coordError { throw e }
        try result.get()
    }

    // ——— Esecuzione ———

    private func run(_ call: CAPPluginCall, _ job: @escaping () throws -> [String: Any]?) {
        queue.async {
            do {
                if let res = try job() { call.resolve(res) } else { call.resolve() }
            } catch let e as FolderError {
                call.reject(e.message, e.code)
            } catch let e as NSError {
                let code: String
                switch (e.domain, e.code) {
                case (NSCocoaErrorDomain, NSFileReadNoSuchFileError), (NSCocoaErrorDomain, NSFileNoSuchFileError):
                    code = "NotFoundError"
                case (NSCocoaErrorDomain, NSFileReadNoPermissionError), (NSCocoaErrorDomain, NSFileWriteNoPermissionError):
                    code = "NotAllowedError"
                default:
                    code = "UnknownError"
                }
                call.reject(e.localizedDescription, code, e)
            }
        }
    }

    // ——— Metodi ———

    @objc func roots(_ call: CAPPluginCall) {
        run(call) {
            let list = self.saved().map { (id, v) in ["id": id, "name": v["name"] as? String ?? ""] }
            return ["app": try self.base("app").path, "saved": list]
        }
    }

    @objc func pick(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            let picker = UIDocumentPickerViewController(forOpeningContentTypes: [.folder], asCopy: false)
            picker.delegate = self
            picker.allowsMultipleSelection = false
            self.pickCall = call
            self.bridge?.viewController?.present(picker, animated: true)
        }
    }

    public func documentPicker(_ controller: UIDocumentPickerViewController, didPickDocumentsAt urls: [URL]) {
        guard let call = pickCall, let url = urls.first else { return }
        pickCall = nil
        guard url.startAccessingSecurityScopedResource() else {
            call.reject("no access to \(url.lastPathComponent)", "NotAllowedError")
            return
        }
        do {
            let bookmark = try url.bookmarkData()
            // la stessa cartella scelta di nuovo tiene il suo id
            let id = active.first(where: { $0.value.standardizedFileURL == url.standardizedFileURL })?.key
                ?? UUID().uuidString
            save(id, bookmark: bookmark, name: url.lastPathComponent)
            active[id] = url
            call.resolve(["id": id, "name": url.lastPathComponent])
        } catch {
            call.reject(error.localizedDescription, "NotAllowedError", error)
        }
    }

    public func documentPickerWasCancelled(_ controller: UIDocumentPickerViewController) {
        pickCall?.reject("cancelled", "AbortError")
        pickCall = nil
    }

    @objc func forget(_ call: CAPPluginCall) {
        let root = call.getString("root") ?? ""
        run(call) {
            self.active.removeValue(forKey: root)?.stopAccessingSecurityScopedResource()
            var all = self.saved()
            all.removeValue(forKey: root)
            UserDefaults.standard.set(all, forKey: self.storeKey)
            return nil
        }
    }

    @objc func stat(_ call: CAPPluginCall) {
        let root = call.getString("root") ?? ""
        let path = call.getString("path") ?? ""
        run(call) { try self.info(try self.url(root, path)) }
    }

    @objc func list(_ call: CAPPluginCall) {
        let root = call.getString("root") ?? ""
        let path = call.getString("path") ?? ""
        run(call) {
            let dir = try self.url(root, path)
            let (found, isDir) = self.exists(dir)
            if !found { throw FolderError(code: "NotFoundError", message: path) }
            if !isDir { throw FolderError(code: "TypeMismatchError", message: path) }
            var names: [String] = []
            var coordError: NSError?
            var listError: Error?
            // solo i metadati già presenti: senza questa opzione iCloud e Google Drive scaricano
            // tutta la cartella prima di rispondere
            NSFileCoordinator().coordinate(
                readingItemAt: dir, options: [.immediatelyAvailableMetadataOnly], error: &coordError
            ) { u in
                do {
                    names = try FileManager.default.contentsOfDirectory(atPath: u.path)
                } catch {
                    listError = error
                }
            }
            if let e = coordError { throw e }
            if let e = listError { throw e }
            var seen = Set<String>()
            var entries: [[String: Any]] = []
            for raw in names where raw != ".DS_Store" {
                // un segnaposto di iCloud vale come il file che rappresenta
                var name = raw
                if raw.hasPrefix("."), raw.hasSuffix(".icloud") {
                    name = String(raw.dropFirst().dropLast(".icloud".count))
                }
                if seen.contains(name) { continue }
                seen.insert(name)
                if let i = try? self.info(dir.appendingPathComponent(name)) { entries.append(i) }
            }
            return ["entries": entries]
        }
    }

    @objc func read(_ call: CAPPluginCall) {
        let root = call.getString("root") ?? ""
        let path = call.getString("path") ?? ""
        run(call) {
            let file = try self.url(root, path)
            let (found, isDir) = self.exists(file)
            if !found { throw FolderError(code: "NotFoundError", message: path) }
            if isDir { throw FolderError(code: "TypeMismatchError", message: path) }
            return ["data": try self.coordinatedRead(file).base64EncodedString()]
        }
    }

    @objc func write(_ call: CAPPluginCall) {
        let root = call.getString("root") ?? ""
        let path = call.getString("path") ?? ""
        let data = Data(base64Encoded: call.getString("data") ?? "") ?? Data()
        run(call) {
            let file = try self.url(root, path)
            if self.exists(file).dir { throw FolderError(code: "TypeMismatchError", message: path) }
            if !self.exists(file.deletingLastPathComponent()).dir {
                throw FolderError(code: "NotFoundError", message: path)
            }
            try self.coordinatedWrite(file, data)
            return nil
        }
    }

    @objc func mkdir(_ call: CAPPluginCall) {
        let root = call.getString("root") ?? ""
        let path = call.getString("path") ?? ""
        run(call) {
            let dir = try self.url(root, path)
            let (found, isDir) = self.exists(dir)
            if found && isDir { return nil }
            if found { throw FolderError(code: "TypeMismatchError", message: path) }
            try FileManager.default.createDirectory(at: dir, withIntermediateDirectories: false)
            return nil
        }
    }

    @objc func remove(_ call: CAPPluginCall) {
        let root = call.getString("root") ?? ""
        let path = call.getString("path") ?? ""
        let recursive = call.getBool("recursive") ?? false
        run(call) {
            let target = try self.url(root, path)
            let (found, isDir) = self.exists(target)
            if !found { throw FolderError(code: "NotFoundError", message: path) }
            if isDir && !recursive,
               let kids = try? FileManager.default.contentsOfDirectory(atPath: target.path), !kids.isEmpty {
                throw FolderError(code: "InvalidModificationError", message: path)
            }
            let real = FileManager.default.fileExists(atPath: target.path) ? target : self.placeholder(target)
            try self.coordinatedDelete(real)
            return nil
        }
    }

    // ——— Accesso a un servizio (Google Drive) nel browser di sistema ———

    /// Apre `url` in una finestra del browser di sistema e risponde con l'indirizzo di ritorno
    /// che comincia con `scheme` (OAuth con PKCE: il codice viaggia in quell'indirizzo)
    @objc func authenticate(_ call: CAPPluginCall) {
        guard let s = call.getString("url"), let url = URL(string: s),
              let scheme = call.getString("scheme") else {
            call.reject("url and scheme required", "TypeError")
            return
        }
        DispatchQueue.main.async {
            let session = ASWebAuthenticationSession(url: url, callbackURLScheme: scheme) { back, error in
                self.authSession = nil
                if let back = back {
                    call.resolve(["url": back.absoluteString])
                } else if let e = error as? ASWebAuthenticationSessionError, e.code == .canceledLogin {
                    call.reject("cancelled", "AbortError")
                } else {
                    call.reject(error?.localizedDescription ?? "authentication failed", "NotAllowedError")
                }
            }
            session.presentationContextProvider = self
            self.authSession = session
            if !session.start() {
                self.authSession = nil
                call.reject("cannot start authentication", "NotAllowedError")
            }
        }
    }

    // ——— Condividi (file esportati) ———

    @objc func share(_ call: CAPPluginCall) {
        let root = call.getString("root") ?? ""
        let path = call.getString("path") ?? ""
        let file: URL
        do {
            file = try url(root, path)
        } catch {
            call.reject("\(error)", "NotFoundError")
            return
        }
        if !exists(file).exists {
            call.reject(path, "NotFoundError")
            return
        }
        DispatchQueue.main.async {
            guard let vc = self.bridge?.viewController else {
                call.reject("no view", "UnknownError")
                return
            }
            let sheet = UIActivityViewController(activityItems: [file], applicationActivities: nil)
            // su iPad il foglio è un riquadro che deve partire da un punto dello schermo
            if let pop = sheet.popoverPresentationController {
                pop.sourceView = vc.view
                pop.sourceRect = CGRect(x: vc.view.bounds.midX, y: vc.view.bounds.midY, width: 1, height: 1)
                pop.permittedArrowDirections = []
            }
            sheet.completionWithItemsHandler = { _, done, _, _ in call.resolve(["done": done]) }
            vc.present(sheet, animated: true)
        }
    }

    /// Stampa di iOS con la pagina dell'app (le pagine da stampare le prepara la pagina con il CSS
    /// di stampa): da lì si sceglie una stampante o si salva il PDF in File con Condividi
    @objc func print(_ call: CAPPluginCall) {
        let title = call.getString("title") ?? "Stella"
        DispatchQueue.main.async {
            guard let vc = self.bridge?.viewController, let web = self.bridge?.webView else {
                call.reject("no view", "UnknownError")
                return
            }
            let info = UIPrintInfo(dictionary: nil)
            info.outputType = .general
            info.jobName = title
            let controller = UIPrintInteractionController.shared
            controller.printInfo = info
            let formatter = web.viewPrintFormatter()
            // le pagine hanno già i loro margini: niente bordo in più
            formatter.perPageContentInsets = .zero
            controller.printFormatter = formatter
            let done: UIPrintInteractionController.CompletionHandler = { _, completed, error in
                if let error = error {
                    call.reject(error.localizedDescription, "UnknownError")
                } else {
                    call.resolve(["done": completed])
                }
            }
            if UIDevice.current.userInterfaceIdiom == .pad {
                let r = CGRect(x: vc.view.bounds.midX, y: vc.view.bounds.midY, width: 1, height: 1)
                controller.present(from: r, in: vc.view, animated: true, completionHandler: done)
            } else {
                controller.present(animated: true, completionHandler: done)
            }
        }
    }

    // ——— Segreti nel Portachiavi (token di Google per StellaSync) ———

    private func secretQuery(_ key: String) -> [String: Any] {
        [kSecClass as String: kSecClassGenericPassword,
         kSecAttrService as String: "io.github.lucadj77.stella",
         kSecAttrAccount as String: key]
    }

    @objc func secretGet(_ call: CAPPluginCall) {
        guard let key = call.getString("key") else { call.reject("key required", "TypeError"); return }
        var q = secretQuery(key)
        q[kSecReturnData as String] = true
        q[kSecMatchLimit as String] = kSecMatchLimitOne
        var out: CFTypeRef?
        if SecItemCopyMatching(q as CFDictionary, &out) == errSecSuccess,
           let data = out as? Data, let value = String(data: data, encoding: .utf8) {
            call.resolve(["value": value])
        } else {
            call.resolve(["value": NSNull()])
        }
    }

    @objc func secretSet(_ call: CAPPluginCall) {
        guard let key = call.getString("key") else { call.reject("key required", "TypeError"); return }
        let q = secretQuery(key)
        SecItemDelete(q as CFDictionary)
        if let value = call.getString("value") {
            var add = q
            add[kSecValueData as String] = Data(value.utf8)
            add[kSecAttrAccessible as String] = kSecAttrAccessibleAfterFirstUnlock
            let status = SecItemAdd(add as CFDictionary, nil)
            if status != errSecSuccess {
                call.reject("keychain \(status)", "UnknownError")
                return
            }
        }
        call.resolve()
    }

    public func presentationAnchor(for session: ASWebAuthenticationSession) -> ASPresentationAnchor {
        bridge?.viewController?.view.window ?? ASPresentationAnchor()
    }
}
