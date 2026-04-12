#!/usr/bin/env node
/**
 * Patches the Electron.app Info.plist in dev mode to show "XiFan TalkCode"
 * instead of "Electron" in macOS Finder, Accessibility settings, and Dock.
 *
 * Run automatically via postinstall or manually: node scripts/patch-electron-name.js
 */

const { execSync } = require("child_process");
const path = require("path");
const fs = require("fs");

const APP_NAME = "XiFan TalkCode";
const PLIST_PATH = path.join(
  __dirname,
  "..",
  "node_modules",
  "electron",
  "dist",
  "Electron.app",
  "Contents",
  "Info.plist"
);

if (process.platform !== "darwin") {
  // Only relevant on macOS
  process.exit(0);
}

if (!fs.existsSync(PLIST_PATH)) {
  console.log("[patch-electron-name] Electron.app not found, skipping.");
  process.exit(0);
}

try {
  const plistBuddy = "/usr/libexec/PlistBuddy";

  // Read current value
  const currentName = execSync(
    `${plistBuddy} -c "Print :CFBundleDisplayName" "${PLIST_PATH}"`,
    { encoding: "utf8" }
  ).trim();

  if (currentName === APP_NAME) {
    console.log(`[patch-electron-name] Already patched to "${APP_NAME}".`);
    process.exit(0);
  }

  // Patch display name and bundle name
  execSync(`${plistBuddy} -c "Set :CFBundleDisplayName ${APP_NAME}" "${PLIST_PATH}"`);
  execSync(`${plistBuddy} -c "Set :CFBundleName ${APP_NAME}" "${PLIST_PATH}"`);

  console.log(`[patch-electron-name] Patched Electron.app name to "${APP_NAME}".`);
} catch (error) {
  console.warn("[patch-electron-name] Failed to patch:", error.message);
  // Non-fatal — app still works, just shows "Electron" name
}
