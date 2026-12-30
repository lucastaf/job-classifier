import type { createJobSchemaType } from "@/components/forms/create-job-schema"

export type extractedJobPayload = {
    title: string,
    description: string,
    jobLink: string
    companyName: string
}

export interface JobExtractor {
    matchURL: string
    init: () => void
    onJobFind: (callback: (data: extractedJobPayload) => void) => void
    onJobDeselect: (callback: () => void) => void
    onExternalLinkFind: (callback: (url: string, jobData: extractedJobPayload) => void) => void
}