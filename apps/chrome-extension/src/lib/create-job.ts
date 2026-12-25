import { jobsControllerCreateJob } from "@/api/generated";
import type { JobCreateInputDTO } from "@/api/generated/models";
import { createdJobsHistoryStorage } from "@/utils/storage";
import { format } from "date-fns";

export async function CreateJob(data: Omit<JobCreateInputDTO, "applicationDate">) {
    const currentData = await createdJobsHistoryStorage.getValue();
    const payload = {
        ...data,
        applicationDate: format(new Date(), "yyyy-MM-dd'T'HH:mm")
    }
    
    const createJobPromise = jobsControllerCreateJob(payload)
    createJobPromise.then(res => {
        createdJobsHistoryStorage.setValue([res.data, ...currentData])
    })

    return createJobPromise
}