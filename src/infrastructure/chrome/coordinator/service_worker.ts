export function handleInstalled(): void {}

export function registerServiceWorker(runtime: typeof chrome.runtime): void {
  runtime.onInstalled.addListener(handleInstalled);
}

registerServiceWorker(chrome.runtime);
