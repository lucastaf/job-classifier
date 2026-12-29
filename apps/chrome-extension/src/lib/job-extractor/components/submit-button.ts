import { $ } from "jquery";
import type { extractedJobPayload } from "../job-extractor";
import { ShadowDomComponent } from "./shadow-dom-component";
import { Rating } from "./rating";
import { sendBrowserMessage } from "@/lib/browser-communication/send-browser-message";

export function SubmitButton(jobData: extractedJobPayload) {
    let ratingNumber = 3;
    const button = $("<button>", { type: "button" }).text("Submit Job");
    const rating = Rating({
        rating: 3, editable: true, onRatingChange: (rating) => {
            ratingNumber = rating;
        }
    });
    const controls = $("<div>").addClass("job-submit-controls").append(button, rating);

    const disableButton = (jobId: number) => {
        button.text("Already created")
        rating.remove()
        button.off("click").on("click", () => {
            window.open(
                `${import.meta.env.VITE_FRONTEND_URL}/jobs/${jobId}`,
                "_blank",
            );
        })
    }

    button.on("click", () => {
        sendBrowserMessage({ type: "JOB_SUBMIT", job: { ...jobData, rating: ratingNumber } }).then((res) => {
            disableButton(res.id)
        })
    })

    sendBrowserMessage({ type: "JOB_GET_CREATED", jobLink: jobData.jobLink }).then((res) => {
        if (res) {
            disableButton(res.id)
        }
    })

    return ShadowDomComponent(controls);
}
