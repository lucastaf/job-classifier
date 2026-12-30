import { jobsControllerListJobs } from "@/api/generated";
import type { browserMessageType } from "@/lib/browser-communication/browser-communication";
import { CreateJob } from "@/lib/create-job";

export default defineBackground(() => {
  console.log('Hello background!', { id: browser.runtime.id });
  browser.runtime.onMessage.addListener((message: browserMessageType) => {
    console.log("MESSAGE RECEIVED", message)
    switch (message.type) {
      case "JOB_DETECTED":
        console.log("BACKGROUND - JOB DETECTED")
        storage.setItem('session:detectedJob', message.job);
        return { success: true }
      case "JOB_DESELECT":
        console.log("BACKGROUND - JOB DESELECTED")
        storage.removeItem('session:detectedJob')
        return { success: true }
      case "JOB_SUBMIT":
        console.log("BACKGROUND - JOB SUBMITED")
        return CreateJob(message.job).then(res => res.data)
      case "JOB_GET_CREATED":
        console.log("BACKGROUND - JOB GET CREATED")
        return jobsControllerListJobs({ jobLink: message.jobLink }).then(res => {
          console.log(res)
          return res.data[0];
        })
      case "EXTERNAL_APPLY_LINK":
        console.log("BACKGROUND - EXTERNAL LINK SUBMITED")
        return externalJobLinksStorage.getValue().then(async value => {
          await externalJobLinksStorage.setValue({ ...value, [message.url]: message.job })
          return { success: true }
        })
      case "CHECK_EXTERNAL_LINK":
        return externalJobLinksStorage.getValue().then(value => value[message.url]);
    }
  })



  console.log('[BG] Background iniciado!');

});
