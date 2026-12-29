import { CreateJob } from "@/lib/create-job";

export default defineBackground(() => {
  console.log('Hello background!', { id: browser.runtime.id });
  browser.runtime.onMessage.addListener((message) => {
    console.log("MESSAGE RECEIVED", message)
    if (message.type == 'JOB_DETECTED' && message.job) {
      storage.setItem('session:detectedJob', message.job);
      console.log("BACKGROUND - JOB DETECTED")
      return;
    }
    if (message.type == 'JOB_DESELECT') {
      storage.removeItem('session:detectedJob')
      console.log("BACKGROUND - JOB DESELECTED")
      return;
    }
    if (message.type == "JOB_SUBMIT" && message.job) {
      CreateJob(message.job)
      console.log("BACKGROUND - JOB SUBMITED")
    }
  })
});
