import type { PluginContext } from "./plugin-env";
import { ExtensionContext } from "./context";
import { SettingPage } from "./settings";

export function onExtensionInitialize(extensionContext: PluginContext) {
    extensionContext.registerComponent("settings", SettingPage);
    extensionContext.registerComponent("context", ExtensionContext);
}

export function onExtensionLoad() {
    console.log("Extension is loaded");
}

export function onExtensionUnload() {
    console.log("Extension is unloaded");
}
