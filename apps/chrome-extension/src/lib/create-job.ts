import { jobsControllerCreateJob } from "@/api/generated";
import type { JobCreateInputDTO } from "@/api/generated/models";
import { format } from "date-fns";

export function CreateJob(data: Omit<JobCreateInputDTO, "applicationDate">) {

    return jobsControllerCreateJob({
        ...data,
        applicationDate: format(new Date(), "yyyy-MM-dd'T'HH:mm"),
    })
}