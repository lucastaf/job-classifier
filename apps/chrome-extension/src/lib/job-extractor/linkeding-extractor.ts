import { xpathFirst } from "@/utils/xpath-finder";
import { WaitFirstElement } from "../wait-element/wait-first-element";
import type { extractedJobPayload, JobExtractor } from "./job-extractor";
import { WaitElement } from "../wait-element/wait-element";
import { $ } from "jquery";
import { SubmitButton } from "./components/submit-button";

export class LinkedinExtractor implements JobExtractor {
    private onJobFindCallBack: ((data: extractedJobPayload) => void) | undefined = undefined;
    private onJobDeselectCallBack: (() => void) | undefined = undefined;
    private onExternalLinkFindCallBack: ((url: string, jobData: extractedJobPayload) => void) | undefined = undefined
    private currentAbortController?: AbortController;
    private lastJobLink?: string;

    private xpathSelectors = {
        title: '//*[@id="workspace"]/div/div[2]/div/div[2]/div/div[2]/div/div/div/div[1]/div/div[2]/div/div[1]/div[2]/p/a',
        title2: '//*[@id="workspace"]/div/div[2]/div/div[2]/div/div[2]/div/div/div/div[1]/div/div[2]/div/div[1]/div[2]/div/p/a[1]',
        companyName: '//*[@id="workspace"]/div/div[2]/div/div[2]/div/div[2]/div/div/div/div[1]/div/div[2]/div/div[1]/div[1]/div/a/div/p/span',
        description: '//*[@id="workspace"]/div/div[2]/div/div[2]/div/div[2]/div/div/div/div[3]/div[3]/div/div/div[3]/span',
        description2: '//*[@id="workspace"]/div/div[2]/div/div[2]/div/div[2]/div/div/div/div[3]/div[3]/div/div/p/span',
        description3: '//*[@id="workspace"]/div/div[2]/div/div[2]/div/div[2]/div/div/div/div[2]/div[3]/div/div/div[3]/span',
        description4: '//*[@id="workspace"]/div/div[2]/div/div[2]/div/div[2]/div/div/div/div[2]/div[3]/div/div/p/span',
        container: '//*[@id="workspace"]/div/div[2]/div/div[2]',
        scrollableContent: '//*[@id="workspace"]/div/div[2]/div/div[2]/div/div[2]/div/div/div',
        applyButton: '//*[@id="workspace"]/div/div[2]/div/div[2]/div/div[2]/div/div/div/div[1]/div/div[2]/div/div[3]/div/div/div',
        externalApplyLink: '//*[@id="workspace"]/div/div[2]/div/div[2]/div/div[2]/div/div/div/div[1]/div/div[2]/div/div[3]/div/div/div/div[1]/a',
        externalApplyButton: '//*[@id="workspace"]/div/div[2]/div/div[2]/div/div[2]/div/div/div/div[1]/div/div[2]/div/div[3]/div/div/div/div[1]/button',
        dialogExternalApplyLink: '//*[@id="root"]/dialog/div/div/div/div/div/div[2]/a'
    }

    matchURL = "*://*.linkedin.com/*";
    init() {
        console.log("Linkedin extract initialized");

        navigation.addEventListener("currententrychange", () => {
            this.onJobDeselectCallBack?.();
            this._initialLoad();
        });

    };

    private _initialLoad() {
        const jobsList = xpathFirst('//*[@id="workspace"]/div/div[2]/div/div[1]/div/div')
        if (!jobsList.get(0)) {
            console.warn("Job list not founded")
            return;
        }
        jobsList.on("click", (event) => {
            const target = event.target;
            if (!(target instanceof Element)) return;

            void this.sideMenuJobSelected();
        })

        void this.sideMenuJobSelected();
    }

    private _waitTitleUpdate(signal: AbortSignal) {
        return new Promise<JQuery<HTMLElement>>(async (resolve, reject) => {
            const onAbort = () => {
                observer.disconnect();
                reject(new DOMException("Aborted", "AbortError"))
            };
            signal.addEventListener("abort", onAbort, { once: true })

            const observer = new MutationObserver(() => {
                const title = [
                    this.xpathSelectors.title,
                    this.xpathSelectors.title2
                ]
                    .map(path => xpathFirst(path))
                    .find(element => element.length > 0);

                const jobLink = title?.attr("href");

                if (!title || !jobLink || jobLink === this.lastJobLink) return;

                observer.disconnect();
                signal.removeEventListener("abort", onAbort);

                this.lastJobLink = jobLink;
                resolve(title);
            });

            const container = xpathFirst(this.xpathSelectors.container).get(0)!
            observer.observe(container, {
                childList: true,
                subtree: true
            })
        })
    }

    private _extractJobUrlFromLinkedinRedirect(url: string): string {
        const urlObj = new URL(url);
        return urlObj.searchParams.get("url")!
    }



    private async sideMenuJobSelected() {
        this.currentAbortController?.abort();
        const abortController = new AbortController();
        this.currentAbortController = abortController;
        if (!this.onJobFindCallBack) return;
        const { signal } = abortController;

        try {
            //Wait title to change
            const title = await this._waitTitleUpdate(signal);
            if (signal.aborted) return;
            //Get other fields
            const companyName = xpathFirst(this.xpathSelectors.companyName);

            const description = await WaitFirstElement([
                this.xpathSelectors.description,
                this.xpathSelectors.description2,
                this.xpathSelectors.description3,
                this.xpathSelectors.description4
            ], undefined, signal);
            if (signal.aborted) return;

            const button = description.find("button").first().get(0);
            button?.click();

            const cleanDescription = description.clone();
            cleanDescription.find("button").remove();

            //Scroll back to top
            const scrollableContent = xpathFirst(this.xpathSelectors.scrollableContent);
            scrollableContent.animate({
                scrollTop: 0
            }, 25)


            const jobLink = title.attr("href")!;
            const url = new URL(jobLink)
            const cleanURL = url.origin + url.pathname;
            const jobTitle = title.text().trim();

            const jobData = {
                description: cleanDescription.html(),
                companyName: companyName.text(),
                jobLink: cleanURL,
                title: jobTitle
            };

            if (signal.aborted) return;

            //Dispath external link callback
            const externalApplyLink = xpathFirst(this.xpathSelectors.externalApplyLink)
            if (externalApplyLink.get(0)) {
                this.onExternalLinkFindCallBack?.(this._extractJobUrlFromLinkedinRedirect(externalApplyLink.attr("href")!), jobData)
            } else {
                const externalApplyButton = xpathFirst(this.xpathSelectors.externalApplyButton)
                if (externalApplyButton.get(0)) {
                    externalApplyButton.on("click", async () => {
                        const externalApplyLink = await WaitElement(this.xpathSelectors.dialogExternalApplyLink, signal)
                        this.onExternalLinkFindCallBack?.(this._extractJobUrlFromLinkedinRedirect(externalApplyLink.attr("href")!), jobData)
                    })
                }
            }

            //Append submit button
            const applyButton = xpathFirst(this.xpathSelectors.applyButton)
            applyButton.append(SubmitButton(jobData))

            //Dispatch callback
            this.onJobFindCallBack(jobData);
        } catch (error) {
            if (!signal.aborted) console.error("Failed to extract LinkedIn job", error);
        } finally {
            if (this.currentAbortController === abortController) this.currentAbortController = undefined;
        }
    }

    onJobFind(callback: (data: extractedJobPayload) => void) {
        this.onJobFindCallBack = callback;
    }

    onJobDeselect(callback: () => void) {
        this.onJobDeselectCallBack = callback;
    };

    onExternalLinkFind(callback: (url: string, jobData: extractedJobPayload) => void) {
        this.onExternalLinkFindCallBack = callback;
    };
}
