export const SCALE_OPTIONS = Object.freeze([100, 95, 90, 85, 80, 75, 70, 60, 50]);
export const DEFAULT_SETTINGS = Object.freeze({ avoidImageCut: true, expandToggles: false, printScale: 100 });
export function normalizeSettings(value = {}) {
  return {
    avoidImageCut: typeof value?.avoidImageCut === 'boolean' ? value.avoidImageCut : true,
    expandToggles: typeof value?.expandToggles === 'boolean' ? value.expandToggles : false,
    printScale: SCALE_OPTIONS.includes(value?.printScale) ? value.printScale : 100
  };
}
export async function readSettings() {
  return normalizeSettings((await chrome.storage.local.get('printSettings')).printSettings);
}
