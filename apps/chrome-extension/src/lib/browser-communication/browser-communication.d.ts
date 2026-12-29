import type { jobsControllerCreateJobResponseSuccess, jobsControllerListJobsResponse } from "@/api/generated"
import type { createJobInputData } from "../create-job"
import type { extractedJobPayload } from "../job-extractor/job-extractor"
import type { JobsListItemDTO } from "@/api/generated/models"

type jobCreatedMessage = {
    type: "JOB_DETECTED",
    job: extractedJobPayload
}

type jobDeselectedMessage = {
    type: "JOB_DESELECT"
}

type jobSubmitMessage = {
    type: "JOB_SUBMIT",
    job: createJobInputData
}

type jobGetIsCreated = {
    type: "JOB_GET_CREATED",
    jobLink: string
}

export type browserMessageType = jobCreatedMessage | jobDeselectedMessage | jobSubmitMessage | jobGetIsCreated;

type BrowserResponseMap = {
    JOB_DETECTED: { success: true },
    JOB_DESELECT: { success: true },
    JOB_SUBMIT: Awaited<jobsControllerCreateJobResponseSuccess>["data"]
    JOB_GET_CREATED: Awaited<JobsListItemDTO | undefined>
}

export type BrowserResponse<T extends browserMessageType> =
    BrowserResponseMap[T["type"]];
