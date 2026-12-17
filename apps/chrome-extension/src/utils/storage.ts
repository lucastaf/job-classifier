import { type createJobSchemaType } from "@/components/forms/create-job-schema";
import { format } from "date-fns";

export const newJobFormStorage = storage.defineItem<createJobSchemaType>('session:newJobForm', {
    fallback: {
        title: "",
        description: "",
        rating: 4,
        jobLink: "",
        applicationDate: format(new Date(), "yyyy-MM-dd'T'HH:mm"),
    }
})