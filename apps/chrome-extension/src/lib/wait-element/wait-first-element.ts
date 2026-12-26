import { WaitElement } from "./wait-element";

export async function WaitFirstElement(elements: string[], root?: Element | Document, signal?: AbortSignal): Promise<JQuery<HTMLElement>>{
    const abortSignal = new AbortController();
    const onAbort = () => abortSignal.abort();
    if (signal?.aborted) onAbort();
    else signal?.addEventListener("abort", onAbort, { once: true });

    try {
        const promiseArray = elements.map(element => WaitElement(element, abortSignal.signal, root));
        return await Promise.race(promiseArray);
    } finally {
        abortSignal.abort();
        signal?.removeEventListener("abort", onAbort);
    }
}
