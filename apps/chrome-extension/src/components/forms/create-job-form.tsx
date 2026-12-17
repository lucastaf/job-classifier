import { useForm } from "react-hook-form";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { jobsControllerCreateJob } from "@/api/generated";
import type z from "zod";
import type { createJobSchema, createJobSchemaType } from "./create-job-schema";
import { Textarea } from "../ui/textarea";
import { Rating } from "../ui/rating";
import { format } from "date-fns";
import { Button } from "../ui/button";

export default function CreateJobForm() {
  const { handleSubmit, register, watch, setValue } =
    useForm<createJobSchemaType>({
      defaultValues: {
        title: "",
        description: "",
        jobLink: window.location.href,
        applicationDate: format(new Date(), "yyyy-MM-dd'T'HH:mm"),
      },
    });

  const onSubmit = useCallback((data: createJobSchemaType) => {
    jobsControllerCreateJob(data);
  }, []);

  return (
    <div className="grid gap-2">
      <div>
        <Label>Name</Label>
        <Input {...register("title")} />
      </div>
      <div>
        <Label>Description</Label>
        <Textarea className="h-50" {...register("description")} />
      </div>
      <div>
        <Label>Job Link</Label>
        <Input {...register("jobLink")} />
      </div>
      <div className="flex items-center gap-3">
        <div>
          <Label>Application Date </Label>
          <Input type="datetime-local" {...register("applicationDate")} />
        </div>
        <div>
          <Label>Rating</Label>
          <Rating
            editable={true}
            rating={watch("rating")}
            onRatingChange={(rate) => setValue("rating", rate)}
          />
        </div>
      </div>
      <div className="flex justify-end">
        <Button onClick={handleSubmit(onSubmit)}>Submit</Button>
      </div>
    </div>
  );
}
