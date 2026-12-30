import styles from "./style.css?inline";
import { $ } from "jquery";

export function ShadowDomComponent(component: JQuery<HTMLElement>) {
    const host = document.createElement("div");
    const shadow = host.attachShadow({ mode: "open" });

    const style = document.createElement("style");
    style.textContent = styles;

    shadow.append(style, ...component.toArray());

    return $(host);
}