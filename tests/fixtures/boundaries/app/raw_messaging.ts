export const onMessage = chrome.runtime.onMessage;
export const postToWindow = window.postMessage;
addEventListener('message', () => undefined);
