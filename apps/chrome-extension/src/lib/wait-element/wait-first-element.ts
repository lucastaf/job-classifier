import { WaitElement } from "./wait-element";

export async function WaitFirstElement(elements: string[], root?: Element | Document): Promise<JQuery<HTMLElement>>{
    const abortSignal = new AbortController();

    const promiseArray = elements.map(element => WaitElement(element, abortSignal.signal, root))
    const firstElement = await Promise.race(promiseArray)
    abortSignal.abort()
    
    return firstElement;
}