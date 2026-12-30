import type { JobItemOutputDTO } from "@/api/generated/models";
import { type createJobSchemaType } from "@/components/forms/create-job-schema";
import type { extractedJobPayload } from "@/lib/job-extractor/job-extractor";
import { format } from "date-fns";

export const newJobFormStorage = storage.defineItem<createJobSchemaType>('session:newJobForm', {
    fallback: {
        title: "",
        description: "",
        rating: 4,
        jobLink: "",
        applicationDate: format(new Date(), "yyyy-MM-dd'T'HH:mm"),
    }
})

export const detectedJobStorage = storage.defineItem<extractedJobPayload>('session:detectedJob')

export const createdJobsHistoryStorage = storage.defineItem<JobItemOutputDTO[]>('session:createdJobHistory', {
    fallback: []
})

export const externalJobLinksStorage = storage.defineItem<Record<string, extractedJobPayload>>('local:externalJobLinks', {
    fallback: {}
})