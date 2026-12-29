import type { browserMessageType, BrowserResponse } from "./browser-communication";

export async function sendBrowserMessage<T extends browserMessageType>(
    message: T
): Promise<BrowserResponse<T>> {
    return await browser.runtime.sendMessage(message);
}