import { $ } from "jquery";
import type { extractedJobPayload } from "../job-extractor";
import { Rating } from "./core/rating";
import { SubmitButton as CoreSubmitButton } from "./core/submit-button";
import { ShadowDomComponent } from "./core/shadow-dom-component";

export function SubmitButton(job: extractedJobPayload) {
    let rating = 3;
    let ratingComponent = Rating({ rating, editable: true, onRatingChange: (value) => { rating = value; } });
    const button = CoreSubmitButton(job, () => rating, (createdJob) => {
        rating = createdJob.rating;
        const updatedRating = Rating({ rating, editable: false });
        ratingComponent.replaceWith(updatedRating);
        ratingComponent = updatedRating;
    });
    const controls = $("<div>").addClass("job-submit-controls").append(
        button,
        ratingComponent,
    );
    return ShadowDomComponent(controls);
}
