import $ from "jquery";

export function xpathFirst(path: string, root: Document | Element = document): JQuery<HTMLElement> {
    const node = document.evaluate(
        path,
        root,
        null,
        XPathResult.FIRST_ORDERED_NODE_TYPE,
        null,
    ).singleNodeValue;

    if (!(node instanceof HTMLElement)) {
        return $<HTMLElement>([]);
    }

    return $(node);

}

/*
function xpathFirst(path) {
    const node = document.evaluate(
        path,
        document,
        null,
        XPathResult.FIRST_ORDERED_NODE_TYPE,
        null,
    ).singleNodeValue;

    return node;

}


*/