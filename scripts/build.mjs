// Packages extension/ into store-ready zips for Chromium browsers and Firefox.
// Safari builds straight from extension/ through the Xcode project in safari/.
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const root = path.resolve(import.meta.dirname, "..");
const src = path.join(root, "extension");
const dist = path.join(root, "dist");
const manifest = JSON.parse(fs.readFileSync(path.join(src, "manifest.json"), "utf8"));

const targets = {
  firefox: manifest,
  // Chrome flags browser_specific_settings as an unrecognized key.
  chrome: (({ browser_specific_settings, ...rest }) => rest)(manifest),
};

fs.rmSync(dist, { recursive: true, force: true });
for (const [name, targetManifest] of Object.entries(targets)) {
  const dir = path.join(dist, name);
  fs.cpSync(src, dir, { recursive: true, filter: (f) => !f.endsWith(".DS_Store") });
  fs.writeFileSync(path.join(dir, "manifest.json"), JSON.stringify(targetManifest, null, 2) + "\n");
  const zip = path.join(dist, `takebackfocus-${name}-${manifest.version}.zip`);
  execFileSync("zip", ["-qrX", zip, "."], { cwd: dir });
  console.log(path.relative(root, zip));
}
