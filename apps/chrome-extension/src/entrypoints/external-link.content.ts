import { sendBrowserMessage } from "@/lib/browser-communication/send-browser-message"
import { DraggableDiv } from "@/lib/job-extractor/components/draggable-div";
import { $ } from "jquery";

export default defineContentScript({
    matches: ['<all_urls>'],
    async main() {
        console.log("External job link content initialized")
        const job = await sendBrowserMessage({ type: "CHECK_EXTERNAL_LINK", url: location.href })
        if (!job) return;
        if (job) console.log("External link entered", job)
        $("body").append(DraggableDiv())
    }
})
