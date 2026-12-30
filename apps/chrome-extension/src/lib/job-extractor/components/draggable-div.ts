import { $ } from "jquery";
import { ShadowDomComponent } from "./shadow-dom-component";

type DraggableDivOptions = {
    title?: string;
    content?: JQuery<HTMLElement> | HTMLElement | string;
};

function BriefcaseIcon() {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "2");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
    svg.setAttribute("aria-hidden", "true");
    svg.innerHTML = '<path d="M12 12h.01"/><path d="M16 6V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/><path d="M22 13a18.15 18.15 0 0 1-20 0"/><rect width="20" height="14" x="2" y="6" rx="2"/>';
    return $(svg);
}

export function DraggableDiv({ title = "Arraste para mover", content }: DraggableDivOptions = {}) {
    const root = $("<div>").addClass("job-draggable").css({
        position: "fixed",
        top: "50%",
        right: "20px",
        left: "auto",
        bottom: "auto",
        transform: "translateY(-50%)",
        zIndex: 2147483647,
    });
    const header = $("<button>", { type: "button", "aria-label": title, title })
        .addClass("job-draggable__handle")
        .append(BriefcaseIcon());
    root.append(header);
    if (content) {
        const body = $("<div>").addClass("job-draggable__body");
        if (typeof content === "string") body.text(content);
        else body.append(content);
        root.append(body);
    }

    const doc = $(document);
    const win = $(window);

    header.on("mousedown", (event) => {
        if (event.button !== 0) return;
        event.preventDefault();

        // Capture viewport coordinates before removing the initial transform and right anchor.
        const rect = root[0]!.getBoundingClientRect();
        const offsetX = event.clientX - rect.left;
        const offsetY = event.clientY - rect.top;
        root.css({
            left: `${rect.left}px`,
            top: `${rect.top}px`,
            right: "auto",
            bottom: "auto",
            transform: "none",
        });

        function move(moveEvent: JQuery.MouseMoveEvent) {
            const maxLeft = Math.max(0, window.innerWidth - rect.width);
            const maxTop = Math.max(0, window.innerHeight - rect.height);
            const left = Math.min(maxLeft, Math.max(0, moveEvent.clientX - offsetX));
            const top = Math.min(maxTop, Math.max(0, moveEvent.clientY - offsetY));
            root.css({ left: `${left}px`, top: `${top}px` });
        }

        function stop() {
            doc.off("mousemove", move).off("mouseup", stop);
            win.off("blur", stop);
        }

        doc.on("mousemove", move).on("mouseup", stop);
        win.on("blur", stop);
    });

    return ShadowDomComponent(root);
}
