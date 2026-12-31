import { xpathFirst } from "@/utils/xpath-finder";
import { JobExtractorBase, type JobExtractor } from "./job-extractor";

export class IndeedExtractor extends JobExtractorBase implements JobExtractor {
    matchURL: string = "*://*.indeed.com/*";

    private sideMenuXpathSelectors = {
        buttonsList: '//*[@id="mosaic-provider-jobcards-1"]/div/ul'
    };

    private lastJobSignature?: string;

    init() {
    }

    private _sideMenuExtractorInit() {
        const buttons = xpathFirst(this.sideMenuXpathSelectors.buttonsList);
        console.log(buttons.get(0));
    }
}
