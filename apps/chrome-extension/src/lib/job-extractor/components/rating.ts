import { $ } from "jquery";

type RatingOptions = {
    rating: number;
    maxRating?: number;
    size?: "sm" | "default" | "lg";
    className?: string;
    starClassName?: string;
    showValue?: boolean;
    editable?: boolean;
    onRatingChange?: (rating: number) => void;
};

const starPath = "M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a.53.53 0 0 0 .4.29l5.164.75a.53.53 0 0 1 .294.904l-3.736 3.642a.53.53 0 0 0-.153.469l.882 5.143a.53.53 0 0 1-.77.56l-4.62-2.428a.53.53 0 0 0-.492 0l-4.62 2.429a.53.53 0 0 1-.77-.56l.882-5.144a.53.53 0 0 0-.153-.469L3.377 8.918a.53.53 0 0 1 .294-.904l5.164-.75a.53.53 0 0 0 .4-.29z";

function starIcon() {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("aria-hidden", "true");
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("d", starPath);
    svg.append(path);
    return svg;
}

export function Rating({ rating, maxRating = 5, size = "default", className,
    starClassName, showValue = false, editable = false, onRatingChange }: RatingOptions) {
    const count = Number.isFinite(maxRating) ? Math.max(1, Math.floor(maxRating)) : 5;
    const clamp = (value: number) => Number.isFinite(value) ? Math.min(count, Math.max(0, value)) : 0;
    let selected = clamp(rating);
    const root = $("<div>").addClass(`job-rating job-rating--${size}`);
    if (className) root.addClass(className);
    const stars = $("<div>").addClass("job-rating__stars").appendTo(root);
    const value = showValue ? $("<span>").addClass("job-rating__value").appendTo(root) : undefined;
    const fills: JQuery<HTMLElement>[] = [];
    const buttons: JQuery<HTMLElement>[] = [];

    function render(display: number) {
        fills.forEach((fill, index) => fill.css("width", `${Math.min(1, Math.max(0, display - index)) * 100}%`));
        value?.text(display.toFixed(1));
        buttons.forEach((button, index) => button.attr("aria-pressed", String(selected === index + 1)));
    }

    for (let i = 1; i <= count; i++) {
        const star = editable ? $("<button>", { type: "button", "aria-label": `${i} de ${count} estrelas` }) : $("<span>");
        star.addClass("job-rating__star");
        if (starClassName) star.addClass(starClassName);
        star.append($(starIcon()).addClass("job-rating__empty"));
        const fill = $("<span>").addClass("job-rating__fill").append($(starIcon()).addClass("job-rating__filled"));
        fills.push(fill);
        star.append(fill).appendTo(stars);
        if (editable) {
            buttons.push(star);
            star.on("mouseenter focus", () => render(i));
            star.on("click", () => {
                selected = i;
                render(selected);
                onRatingChange?.(selected);
            });
            star.on("blur", () => render(selected));
        }
    }
    if (editable) stars.on("mouseleave", () => render(selected));
    render(selected);
    return root;
}
