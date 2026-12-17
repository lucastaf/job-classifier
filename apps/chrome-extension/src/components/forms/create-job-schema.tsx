import z from "zod";

export const createJobSchema = z.object({
  title: z.string().min(1, "Title is required"),
  jobLink: z.string().min(1, "Job link is required"),
  description: z.string().min(1, "Job description is required"),
  rating: z.number("Rating is required").min(0).max(5),
  applicationDate: z.string(),
});

export type createJobSchemaType = z.infer<typeof createJobSchema>;
