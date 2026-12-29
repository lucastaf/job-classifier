import { $ } from "jquery";
import type { extractedJobPayload } from "../job-extractor";
import { ShadowDomComponent } from "./shadow-dom-component";
import { Rating } from "./rating";

export function SubmitButton(jobData: extractedJobPayload, onRatingChange?: (rating: number) => void) {
    const button = $("<button>", { type: "button" }).text("Submit Job");
    const rating = Rating({ rating: 3, editable: true, onRatingChange });
    const controls = $("<div>").addClass("job-submit-controls").append(button, rating);
    return ShadowDomComponent(controls);
}
