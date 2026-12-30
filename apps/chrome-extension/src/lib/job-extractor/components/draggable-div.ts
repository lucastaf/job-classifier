import { $ } from "jquery";
import type { extractedJobPayload } from "../job-extractor";
import { ShadowDomComponent } from "./core/shadow-dom-component";
import { Rating } from "./core/rating";
import { SubmitButton } from "./core/submit-button";

type DraggableDivOptions = {
    job: extractedJobPayload;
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

export function DraggableDiv({ job }: DraggableDivOptions) {
    const root = $("<div>").addClass("job-draggable").css({
        position: "fixed",
        top: "50%",
        right: "20px",
        left: "auto",
        bottom: "auto",
        transform: "translateY(-50%)",
        zIndex: 2147483647,
    });
    const header = $("<button>", {
        type: "button", "aria-label": "Menu da vaga", title: "Clique para abrir ou arraste para mover",
        "aria-expanded": "false",
    })
        .addClass("job-draggable__handle")
        .append(BriefcaseIcon());
    let rating = 3;
    let ratingComponent = Rating({ rating, editable: true, onRatingChange: (value) => { rating = value; } });
    const submitButton = SubmitButton(job, () => rating, (createdJob) => {
        rating = createdJob.rating;
        const updatedRating = Rating({ rating, editable: false });
        ratingComponent.replaceWith(updatedRating);
        ratingComponent = updatedRating;
    });
    const menu = $("<div>").addClass("job-draggable__body").prop("hidden", true);
    $("<h2>").text(job.title).appendTo(menu);
    $("<p>").addClass("job-draggable__company").text(job.companyName).appendTo(menu);
    menu.append(
        ratingComponent,
        submitButton,
    );
    root.append(header, menu);

    const doc = $(document);
    const win = $(window);
    let dragged = false;

    function positionMenu() {
        if (menu.prop("hidden")) return;
        const rect = root[0]!.getBoundingClientRect();
        const { width, height } = menu[0]!.getBoundingClientRect();
        const top = Math.max(8, Math.min(window.innerHeight - height - 8, rect.top + rect.height / 2 - height / 2));
        const left = rect.left >= width + 16
            ? -width - 8
            : Math.min(window.innerWidth - width - 8, rect.right + 8) - rect.left;
        menu.css({ top: `${top - rect.top}px`, left: `${left}px`, right: "auto", transform: "none" });
    }

    function closeMenu() {
        menu.prop("hidden", true);
        header.attr("aria-expanded", "false");
        doc.off("click", outsideClick).off("keydown", onKeyDown);
        win.off("resize", positionMenu);
    }

    function outsideClick(event: JQuery.ClickEvent) {
        if (!event.originalEvent?.composedPath().includes(root[0]!)) closeMenu();
    }

    function onKeyDown(event: JQuery.KeyDownEvent) {
        if (event.key === "Escape") closeMenu();
    }

    header.on("click", () => {
        if (dragged) {
            dragged = false;
            return;
        }
        if (!menu.prop("hidden")) {
            closeMenu();
            return;
        }
        menu.prop("hidden", false);
        header.attr("aria-expanded", "true");
        positionMenu();
        doc.on("click", outsideClick).on("keydown", onKeyDown);
        win.on("resize", positionMenu);
    });

    header.on("mousedown", (event) => {
        if (event.button !== 0) return;
        event.preventDefault();
        dragged = false;

        // Capture viewport coordinates before removing the initial transform and right anchor.
        const rect = root[0]!.getBoundingClientRect();
        const offsetX = event.clientX - rect.left;
        const offsetY = event.clientY - rect.top;
        function move(moveEvent: JQuery.MouseMoveEvent) {
            if (!dragged && Math.hypot(moveEvent.clientX - event.clientX, moveEvent.clientY - event.clientY) < 4) return;
            dragged = true;
            const maxLeft = Math.max(0, window.innerWidth - rect.width);
            const maxTop = Math.max(0, window.innerHeight - rect.height);
            const left = Math.min(maxLeft, Math.max(0, moveEvent.clientX - offsetX));
            const top = Math.min(maxTop, Math.max(0, moveEvent.clientY - offsetY));
            root.css({ left: `${left}px`, top: `${top}px`, right: "auto", bottom: "auto", transform: "none" });
            positionMenu();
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
