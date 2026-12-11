import { z } from 'zod'

export const JobClassificationSchema = z.object({
    technologies: z.array(z.object({
        id: z.number(),
        name: z.string(),
        confidence: z.number().min(0).max(100)
    })),
    extra_technologies: z.array(z.object({
        name: z.string(),
        confidence: z.number().min(0).max(100)
    })).max(5)
})

export type JobClassification = z.infer<
    typeof JobClassificationSchema
>

