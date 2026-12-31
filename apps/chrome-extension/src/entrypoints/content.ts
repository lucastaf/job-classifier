import { sendBrowserMessage } from "@/lib/browser-communication/send-browser-message";
import { IndeedExtractor } from "@/lib/job-extractor/indeed-extractor";
import type { JobExtractor } from "@/lib/job-extractor/job-extractor";
import { LinkedinExtractor } from "@/lib/job-extractor/linkeding-extractor";

const extractors: JobExtractor[] = [new LinkedinExtractor, new IndeedExtractor] as const;

export default defineContentScript({
  matches: extractors.map(extractor => extractor.matchURL),
  main() {
    const extractor = extractors.find((item) =>
      new MatchPattern(item.matchURL).includes(location.href)
    );

    if (!extractor) return;
    extractor.init();
    console.log("Extractor selected:", extractor.constructor.name);

    extractor.onJobFind(data => {
      sendBrowserMessage({ type: "JOB_DETECTED", job: data })
      console.log("Job founded:", data);
    })

    extractor.onJobDeselect(() => {
      sendBrowserMessage({ type: "JOB_DESELECT" })
    })

    extractor.onExternalLinkFind((url, data) => {
      sendBrowserMessage({ type: "EXTERNAL_APPLY_LINK", url, job: data })
    })

  },
});
