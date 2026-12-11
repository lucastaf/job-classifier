import { JobCreatedWorker } from "./job-created-worker/job-created.worker.js";
import { ApiMessage } from "./message-type.js";

export function processMessage(data: ApiMessage) {
    console.log(data);
    console.log("Process rodado")

    switch (data.pattern) {
        case "job.created":
            JobCreatedWorker(data.data.id).catch(e => {
                console.log("Error on job.created", e)
            })
            break;
    }
}