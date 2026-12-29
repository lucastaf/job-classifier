import type { JobExtractor } from "@/lib/job-extractor/job-extractor";
import { LinkedinExtractor } from "@/lib/job-extractor/linkeding-extractor";

const extractors: JobExtractor[] = [new LinkedinExtractor] as const;

export default defineContentScript({
  matches: extractors.map(extractor => extractor.matchURL),
  main() {
    const extractor = extractors.find((item) =>
      new MatchPattern(item.matchURL).includes(location.href)
    );

    if (!extractor) return;
    extractor.init();
    console.log("Extractor selecionado:", extractor.constructor.name);

    extractor.onJobFind(data => {
      browser.runtime.sendMessage({ type: 'JOB_DETECTED', job: data });
      console.log("Job founded:", data);
    })

    extractor.onJobDeselect(() => {
      browser.runtime.sendMessage({ type: "JOB_DESELECT" })
      console.log("Job deselected")
    })

  },
});
