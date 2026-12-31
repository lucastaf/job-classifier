import { xpathFirst } from "@/utils/xpath-finder";
import { WaitElement } from "../wait-element/wait-element";
import { WaitFirstElement } from "../wait-element/wait-first-element";
import { SubmitButton } from "./components/submit-button";
import type { extractedJobPayload, JobExtractor } from "./job-extractor";
import { $ } from "jquery";

type LinkedinXpaths = {
    title: string[],
    companyName: string,
    description: string[],
    container: string,
    scrollableContent: string,
    applyButtonContainer: string,
    externalApplyLink: string,
    externalApplyButton: string,
    dialogExternalApplyLink: string
}
export class LinkedinExtractor implements JobExtractor {
    private onJobFindCallBack: ((data: extractedJobPayload) => void) | undefined = undefined;
    private onJobDeselectCallBack: (() => void) | undefined = undefined;
    private onExternalLinkFindCallBack: ((url: string, jobData: extractedJobPayload) => void) | undefined = undefined
    private currentAbortController?: AbortController;
    private lastJobLink?: string;

    private sideMenuXpathSelectors: LinkedinXpaths = {
        title: ['//*[@id="workspace"]/div/div[2]/div/div[2]/div/div[2]/div/div/div/div[1]/div/div[2]/div/div[1]/div[2]/p/a',
            '//*[@id="workspace"]/div/div[2]/div/div[2]/div/div[2]/div/div/div/div[1]/div/div[2]/div/div[1]/div[2]/div/p/a[1]'],
        companyName: '//*[@id="workspace"]/div/div[2]/div/div[2]/div/div[2]/div/div/div/div[1]/div/div[2]/div/div[1]/div[1]/div/a/div/p/span',
        description: ['//*[@id="workspace"]/div/div[2]/div/div[2]/div/div[2]/div/div/div/div[3]/div[3]/div/div/div[3]/span',
            '//*[@id="workspace"]/div/div[2]/div/div[2]/div/div[2]/div/div/div/div[3]/div[3]/div/div/p/span',
            '//*[@id="workspace"]/div/div[2]/div/div[2]/div/div[2]/div/div/div/div[2]/div[3]/div/div/div[3]/span',
            '//*[@id="workspace"]/div/div[2]/div/div[2]/div/div[2]/div/div/div/div[2]/div[3]/div/div/p/span'],
        container: '//*[@id="workspace"]/div/div[2]/div/div[2]',
        scrollableContent: '//*[@id="workspace"]/div/div[2]/div/div[2]/div/div[2]/div/div/div',
        applyButtonContainer: '//*[@id="workspace"]/div/div[2]/div/div[2]/div/div[2]/div/div/div/div[1]/div/div[2]/div/div[3]/div/div/div',
        externalApplyLink: '//*[@id="workspace"]/div/div[2]/div/div[2]/div/div[2]/div/div/div/div[1]/div/div[2]/div/div[3]/div/div/div/div[1]/a',
        externalApplyButton: '//*[@id="workspace"]/div/div[2]/div/div[2]/div/div[2]/div/div/div/div[1]/div/div[2]/div/div[3]/div/div/div/div[1]/button',
        dialogExternalApplyLink: '//*[@id="root"]/dialog/div/div/div/div/div/div[2]/a'
    }

    private pageXpathSelectors: LinkedinXpaths = {
        title: [
            '//*[@id="workspace"]/div/div/section/div/div/div/div[2]/div/div/div[2]/div/div[1]/div[2]/div/p',
            '//*[@id="workspace"]/div/div/section/div/div/div/div[2]/div/div/div[2]/div/div[1]/div[2]/p'
        ],
        description: [
            '//*[@id="workspace"]/div/div/section/div/div/div/div[3]/div[3]/div/div/div/div[3]/span',
            '//*[@id="workspace"]/div/div/section/div/div/div/div[3]/div[3]/div/div/div/p/span'
        ],
        companyName: '//*[@id="workspace"]/div/div/section/div/div/div/div[2]/div/div/div[2]/div/div[1]/div[1]/div/a/div/p/span',
        container: '',
        applyButtonContainer: '//*[@id="workspace"]/div/div/section/div/div/div/div[2]/div/div/div[2]/div/div[3]/div/div/div',
        dialogExternalApplyLink: '//*[@id="root"]/dialog/div/div/div/div/div/div[2]/a',
        externalApplyButton: '//*[@id="workspace"]/div/div/section/div/div/div/div[2]/div/div/div[2]/div/div[3]/div/div/div/div[1]/button',
        externalApplyLink: '//*[@id="workspace"]/div/div/section/div/div/div/div[2]/div/div/div[2]/div/div[3]/div/div/div/div[1]/a',
        scrollableContent: '//*[@id="workspace"]',

    }

    matchURL = "*://*.linkedin.com/*";
    init() {
        console.log("Linkedin extract initialized");

        navigation.addEventListener("currententrychange", (e) => {
            this.onJobDeselectCallBack?.();
            this._sideMenuExtractorInit();
            this._pageJobExtractorInit(e);
        });

    };

    private _sideMenuExtractorInit() {
        if (!window.location.href.startsWith("https://www.linkedin.com/jobs/search-results")) return;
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

    private _pageJobExtractorInit(e: NavigationCurrentEntryChangeEvent) {
        if (!window.location.href.startsWith("https://www.linkedin.com/jobs/view")) return;
        const button = $("#extractor-job-submit").get(0)
        if (!button) {
            this.pageJobSelected();
        }

    }

    private _waitTitleUpdate(signal: AbortSignal) {
        return new Promise<JQuery<HTMLElement>>(async (resolve, reject) => {
            const onAbort = () => {
                observer.disconnect();
                reject(new DOMException("Aborted", "AbortError"))
            };
            signal.addEventListener("abort", onAbort, { once: true })

            const observer = new MutationObserver(() => {
                const title = this.sideMenuXpathSelectors.title
                    .map(path => xpathFirst(path))
                    .find(element => element.length > 0);

                const jobLink = title?.attr("href");

                if (!title || !jobLink || jobLink === this.lastJobLink) return;

                observer.disconnect();
                signal.removeEventListener("abort", onAbort);

                this.lastJobLink = jobLink;
                resolve(title);
            });

            const container = xpathFirst(this.sideMenuXpathSelectors.container).get(0)!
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

    private async _getDescription(selector: LinkedinXpaths, signal?: AbortSignal) {
        const description = await WaitFirstElement(
            selector.description, undefined, signal);
        if (signal?.aborted) throw new DOMException("Aborted");

        const button = description.find("button").first().get(0);
        button?.click();

        const cleanDescription = description.clone();
        cleanDescription.find("button").remove();

        //Scroll back to top
        const scrollableContent = xpathFirst(selector.scrollableContent);
        scrollableContent.animate({
            scrollTop: 0
        }, 25)

        return cleanDescription.html()!;
    }

    private async _dispatchExternalLinkFounded(selector: LinkedinXpaths, jobData: extractedJobPayload, signal?: AbortSignal,) {
        //Dispath external link callback
        const externalApplyLink = xpathFirst(selector.externalApplyLink)
        if (externalApplyLink.get(0)) {
            this.onExternalLinkFindCallBack?.(this._extractJobUrlFromLinkedinRedirect(externalApplyLink.attr("href")!), jobData)
        } else {
            const externalApplyButton = xpathFirst(selector.externalApplyButton)
            if (externalApplyButton.get(0)) {
                externalApplyButton.on("click", async () => {
                    const externalApplyLink = await WaitElement(selector.dialogExternalApplyLink, signal)
                    this.onExternalLinkFindCallBack?.(this._extractJobUrlFromLinkedinRedirect(externalApplyLink.attr("href")!), jobData)
                })
            }
        }
    }


    private async sideMenuJobSelected() {
        this.currentAbortController?.abort();
        const abortController = new AbortController();
        this.currentAbortController = abortController;
        if (!this.onJobFindCallBack) return;
        const { signal } = abortController;

        try {
            const title = await this._waitTitleUpdate(signal);
            if (signal.aborted) return;
            const description = await this._getDescription(this.sideMenuXpathSelectors, signal);


            const companyName = xpathFirst(this.sideMenuXpathSelectors.companyName);
            const jobLink = title.attr("href")!;
            const url = new URL(jobLink)
            const cleanURL = url.origin + url.pathname;
            const jobTitle = title.text().trim();

            const jobData = {
                description: description,
                companyName: companyName.text(),
                jobLink: cleanURL,
                title: jobTitle
            };

            if (signal.aborted) return;

            this._dispatchExternalLinkFounded(this.sideMenuXpathSelectors, jobData, signal)

            //Append submit button
            const applyButton = xpathFirst(this.sideMenuXpathSelectors.applyButtonContainer)
            applyButton.append(SubmitButton(jobData));

            //Dispatch callback
            this.onJobFindCallBack(jobData);
        } catch (error) {
            if (!signal.aborted) console.error("Failed to extract LinkedIn job", error);
        } finally {
            if (this.currentAbortController === abortController) this.currentAbortController = undefined;
        }
    }

    private async pageJobSelected() {
        this.currentAbortController?.abort();
        const abortController = new AbortController();
        this.currentAbortController = abortController;
        if (!this.onJobFindCallBack) return;
        const { signal } = abortController;
        const title = await WaitFirstElement(this.pageXpathSelectors.title);
        const description = await this._getDescription(this.pageXpathSelectors);
        if (signal.aborted) return;


        const companyName = xpathFirst(this.pageXpathSelectors.companyName);
        const jobLink = window.location.href;
        const url = new URL(jobLink)
        const cleanURL = url.origin + url.pathname;
        const jobTitle = title.text().trim();
        if (signal.aborted) return;

        const jobData = {
            description: description,
            companyName: companyName.text(),
            jobLink: cleanURL,
            title: jobTitle
        };

        this._dispatchExternalLinkFounded(this.pageXpathSelectors, jobData)
        if (signal.aborted) return;

        //Append submit button
        const applyButton = xpathFirst(this.pageXpathSelectors.applyButtonContainer)
        applyButton.append(SubmitButton(jobData));

        //Dispatch callback
        this.onJobFindCallBack(jobData);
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
