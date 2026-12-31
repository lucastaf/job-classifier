export type extractedJobPayload = {
    title: string,
    description: string,
    jobLink: string
    companyName: string
}

export interface JobExtractor {
    matchURL: string
    init: () => void
    onJobFind: (callback: (data: extractedJobPayload) => void) => void
    onJobDeselect: (callback: () => void) => void
    onExternalLinkFind: (callback: (url: string, jobData: extractedJobPayload) => void) => void
}

export class JobExtractorBase {
    protected onJobFindCallBack: ((data: extractedJobPayload) => void) | undefined = undefined;
    protected onJobDeselectCallBack: (() => void) | undefined = undefined;
    protected onExternalLinkFindCallBack: ((url: string, jobData: extractedJobPayload) => void) | undefined = undefined


    onJobFind: (callback: (data: extractedJobPayload) => void) => void = (callback) => {
        this.onJobFindCallBack = callback
    };
    onJobDeselect: (callback: () => void) => void = (callback) => {
        this.onJobDeselectCallBack = callback
    };
    onExternalLinkFind: (callback: (url: string, jobData: extractedJobPayload) => void) => void = (callback) => {
        this.onExternalLinkFindCallBack = callback
    };
}