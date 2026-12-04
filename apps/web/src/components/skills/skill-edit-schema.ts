import z from "zod";

export const skillEditSchema = z.object({
    name: z.string(),
    rating: z.number("Rating is required").min(0).max(5),
    groupId: z.number().optional()
})