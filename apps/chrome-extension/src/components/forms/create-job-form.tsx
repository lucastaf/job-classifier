import { jobsControllerCreateJob } from "@/api/generated";
import { newJobFormStorage } from "@/utils/storage";
import { useForm } from "react-hook-form";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Rating } from "../ui/rating";
import { Textarea } from "../ui/textarea";
import type { createJobSchemaType } from "./create-job-schema";
import { CreateJob } from "@/lib/create-job";

export default function CreateJobForm() {
  const {
    handleSubmit,
    register,
    watch,
    getValues,
    setValue,
    subscribe,
    reset,
    formState: { isLoading },
  } = useForm<createJobSchemaType>({
    defaultValues: async () => {
      return await newJobFormStorage.getValue();
    },
  });

  useEffect(() => {
    if (isLoading) return;

    if (getValues("jobLink") == "") {
      browser.tabs
        .query({
          active: true,
          currentWindow: true,
        })
        .then(([res]) => {
          setValue("jobLink", res?.url ?? "");
        });
    }

    return subscribe({
      formState: {
        values: true,
      },
      callback: ({ values }) => {
        void newJobFormStorage.setValue(values);
      },
    });
  }, [subscribe, isLoading]);

  const onSubmit = useCallback((data: createJobSchemaType) => {
    CreateJob(data).then(() => {
      reset(newJobFormStorage.fallback);
      newJobFormStorage.setValue(newJobFormStorage.fallback)
    });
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
