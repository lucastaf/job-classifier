import { xpathFirst } from "@/utils/xpath-finder";
import type { extractedJobPayload, JobExtractor } from "./job-extractor";
import { WaitFirstElement } from "../wait-element/wait-first-element";

export class LinkedinExtractor implements JobExtractor {
    private onJobFindCallBack: ((data: extractedJobPayload) => void) | undefined = undefined;
    private currentAbortController?: AbortController;

    private xpathSelectors = {
        title: '//*[@id="workspace"]/div/div[2]/div/div[2]/div/div[2]/div/div/div/div[1]/div/div[2]/div/div[1]/div[2]/p/a',
        title2: '//*[@id="workspace"]/div/div[2]/div/div[2]/div/div[2]/div/div/div/div[1]/div/div[2]/div/div[1]/div[2]/div/p/a[1]',
        companyName: '//*[@id="workspace"]/div/div[2]/div/div[2]/div/div[2]/div/div/div/div[1]/div/div[2]/div/div[1]/div[1]/div/a/div/p/span',
        description: '//*[@id="workspace"]/div/div[2]/div/div[2]/div/div[2]/div/div/div/div[3]/div[3]/div/div/div[3]/span',
        description2: '//*[@id="workspace"]/div/div[2]/div/div[2]/div/div[2]/div/div/div/div[3]/div[3]/div/div/p/span',
    }

    matchURL = "*://*.linkedin.com/*";
    init() {
        console.log("Linkedin extract initialized")
        const jobsList = xpathFirst('//*[@id="workspace"]/div/div[2]/div/div[1]/div/div')
        jobsList.on("click", (event) => {
            const target = event.target;
            if (!(target instanceof Element)) return;

            void this.sideMenuJobSelected();
        })
    };

    private async sideMenuJobSelected() {
        this.currentAbortController?.abort();
        if (!this.onJobFindCallBack) return;

        const selection = new AbortController();
        this.currentAbortController = selection;
        const { signal } = selection;

        try {
            const description = await WaitFirstElement([
                this.xpathSelectors.description,
                this.xpathSelectors.description2
            ], undefined, signal);
            if (signal.aborted) return;

            const button = description.find("button").first().get(0);
            button?.click();

            const cleanDescription = description.clone();
            cleanDescription.find("button").remove();

            const title = await WaitFirstElement([
                this.xpathSelectors.title,
                this.xpathSelectors.title2
            ], undefined, signal);
            if (signal.aborted) return;

            const companyName = xpathFirst(this.xpathSelectors.companyName);
            const jobLink = title.attr("href")!;
            const jobTitle = title.text().trim();

            const jobData = {
                description: cleanDescription.html(),
                companyName: companyName.text(),
                jobLink,
                title: jobTitle
            };

            if (signal.aborted) return;
            this.onJobFindCallBack(jobData);
        } catch (error) {
            if (!signal.aborted) console.error("Failed to extract LinkedIn job", error);
        } finally {
            if (this.currentAbortController === selection) this.currentAbortController = undefined;
        }
    }

    onJobFind(callback: (data: extractedJobPayload) => void) {
        this.onJobFindCallBack = callback;
    }
}
