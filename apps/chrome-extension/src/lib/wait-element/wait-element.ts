import { $ } from "jquery";
import { xpathFirst } from "@/utils/xpath-finder";

export function WaitElement(path: string, signal?: AbortSignal, root?: Element | Document): Promise<JQuery<HTMLElement>> {
    return new Promise((resolve, reject) => {
        if (signal?.aborted) {
            reject(new DOMException("Aborted", "AbortError"));
            return;
        }

        const existing = xpathFirst(path, root);
        if (existing.length) {
            resolve(existing);
            return;
        }

        const observer = new MutationObserver(() => {
            const element = xpathFirst(path, root);
            if (element.get()[0]) {
                observer.disconnect();
                signal?.removeEventListener("abort", onAbort);
                resolve(element);
            }
        })

        const onAbort = () => {
            observer.disconnect();
            reject(new DOMException("Aborted", "AbortError"));
        };
        signal?.addEventListener("abort", onAbort, { once: true });

        observer.observe(root ?? document.body, {
            childList: true,
            subtree: true,
        })
    })
}
