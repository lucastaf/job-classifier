import { xpathFirst } from "@/utils/xpath-finder";
import type { extractedJobPayload, JobExtractor } from "./job-extractor";
import { WaitElement } from "../wait-element/wait-element";
import { WaitFirstElement } from "../wait-element/wait-first-element";

export class LinkedinExtractor implements JobExtractor {
    private onJobFindCallBack: ((data: extractedJobPayload) => void) | undefined = undefined;

    private xpathSelectors = {
        title: '//*[@id="workspace"]/div/div[2]/div/div[2]/div/div[2]/div/div/div/div[1]/div/div[2]/div/div[1]/div[2]/p/a',
        title2: '//*[@id="workspace"]/div/div[2]/div/div[2]/div/div[2]/div/div/div/div[1]/div/div[2]/div/div[1]/div[2]/div/p/a[1]',
        companyName: '//*[@id="workspace"]/div/div[2]/div/div[2]/div/div[2]/div/div/div/div[1]/div/div[2]/div/div[1]/div[1]/div/a/div/p/span',
        description: '//*[@id="workspace"]/div/div[2]/div/div[2]/div/div[2]/div/div/div/div[3]/div[3]/div/div/div[3]/span',
        description2: '//*[@id="workspace"]/div/div[2]/div/div[2]/div/div[2]/div/div/div/div[3]/div[3]/div/div/p/span'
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
        if (!this.onJobFindCallBack) return;

        console.log("Waiting element")
        const title = await WaitFirstElement([
            this.xpathSelectors.title,
            this.xpathSelectors.title2
        ]);


        const companyName = xpathFirst(this.xpathSelectors.companyName)
        const description = await WaitFirstElement([
            this.xpathSelectors.description,
            this.xpathSelectors.description2
        ])

        const jobLink = title.attr("href")!;
        const jobTitle = title.text().trim();

        const jobData = {
            description: description.text(),
            companyName: companyName.text(),
            jobLink,
            title: jobTitle
        }

        console.log("Job Data created", jobData)
        this.onJobFindCallBack(jobData);
    }

    onJobFind(callback: (data: extractedJobPayload) => void) {
        this.onJobFindCallBack = callback;
    }
}