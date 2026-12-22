import { $ } from "jquery";

export function WaitElement(path: string, signal?: AbortSignal): Promise<JQuery<HTMLElement>> {
    return new Promise((resolve, reject) => {
        if (signal?.aborted) {
            reject(new DOMException("Aborted", "AbortError"));
            return;
        }

        const observer = new MutationObserver(() => {
            const element = xpathFirst(path);
            if (element.get()[0]) {
                observer.disconnect()
                resolve(element);
            }
        })

        signal?.addEventListener("abort", () => {
            observer.disconnect();

            reject(new DOMException("Aborted", "AbortError"));
        }, { once: true })

        observer.observe(document.body, {
            childList: true,
            subtree: true,
        })
    })
}