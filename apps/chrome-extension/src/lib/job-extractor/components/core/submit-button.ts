import { $ } from "jquery";
import type { extractedJobPayload } from "../../job-extractor";
import { sendBrowserMessage } from "@/lib/browser-communication/send-browser-message";
import type { JobItemOutputDTO, JobsListItemDTO } from "@/api/generated/models";

export type SubmittedJob = JobItemOutputDTO | JobsListItemDTO;

export function SubmitButton(
    jobData: extractedJobPayload,
    getRating: () => number = () => 3,
    onJobCreated?: (job: SubmittedJob) => void,
) {
    const button = $("<button>", { type: "button" }).text("Submit Job").prop("disabled", true).attr("id", "extractor-job-submit");
    let jobId: number | undefined;

    function showCreated(job: SubmittedJob) {
        jobId = job.id;
        button.text("Already created").prop("disabled", false).removeAttr("title");
        onJobCreated?.(job);
    }

    button.on("click", async () => {
        if (jobId !== undefined) {
            window.open(`${import.meta.env.VITE_FRONTEND_URL}/jobs/${jobId}`, "_blank");
            return;
        }
        button.prop("disabled", true).text("Submitting...");
        try {
            const result = await sendBrowserMessage({ type: "JOB_SUBMIT", job: { ...jobData, rating: getRating() } });
            if (result.id) {
                showCreated(result);
            } else {
                button.text("Error")
            }
        } catch {
            button.text("Submit Job").prop("disabled", false).attr("title", "Could not submit. Try again.");
        }
    });

    void sendBrowserMessage({ type: "JOB_GET_CREATED", jobLink: jobData.jobLink })
        .then((result) => {
            if (result) showCreated(result);
            else button.prop("disabled", false);
        })
        .catch(() => button.prop("disabled", false).attr("title", "Could not check existing jobs."));

    return button;
}
