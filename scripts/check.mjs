// Validates the extension. Usage: node scripts/check.mjs [tag]
// When a release tag is given, it must match the manifest and the changelog.
import { spawnSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const root = join(import.meta.dirname, "..");
const extension = join(root, "extension");
const errors = [];

const manifest = JSON.parse(readFileSync(join(extension, "manifest.json"), "utf8"));
const { version, action, background, icons, content_scripts: contentScripts } = manifest;

if (manifest.manifest_version !== 3) errors.push("manifest_version must be 3");
if (!/^\d+\.\d+\.\d+$/.test(version)) errors.push(`Invalid version: ${version}`);

const popup = readFileSync(join(extension, action.default_popup), "utf8");
const toolbarIcons = ["on", "off"].flatMap((state) =>
  ["dark", "light"].flatMap((theme) => [16, 32].map((size) => `icons/${state}-${theme}-${size}.png`)),
);
const files = new Set([
  background.service_worker,
  ...toolbarIcons,
  ...Object.values(icons),
  ...Object.values(action.default_icon),
  ...contentScripts.flatMap(({ js, css }) => [...js, ...css]),
  ...[...popup.matchAll(/(?:src|href)="([^"]+)"/g)].map(([, file]) => file),
]);

for (const file of files) {
  if (!existsSync(join(extension, file))) errors.push(`Missing file: ${file}`);
}

for (const file of readdirSync(extension).filter((name) => name.endsWith(".js"))) {
  const { status, stderr } = spawnSync(process.execPath, ["--check", join(extension, file)]);
  if (status !== 0) errors.push(`Syntax error in ${file}:\n${stderr}`);
}

const tag = process.argv[2];
if (tag) {
  if (tag !== `v${version}`) errors.push(`Tag ${tag} doesn't match manifest version ${version}`);

  const changelog = readFileSync(join(root, "CHANGELOG.md"), "utf8");
  if (!changelog.includes(`## [${version}]`)) errors.push(`${version} is missing from CHANGELOG.md`);
}

if (errors.length > 0) {
  console.error(errors.join("\n"));
  process.exit(1);
}

console.log(`Blackout ${version} is valid`);
