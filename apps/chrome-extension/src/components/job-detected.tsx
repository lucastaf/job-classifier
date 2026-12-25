import type { extractedJobPayload } from "@/lib/job-extractor/job-extractor";
import { Card, CardContent } from "./ui/card";
import { Ban, Check, TriangleAlert } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { Rating } from "./ui/rating";
import { Button } from "./ui/button";
import {
  jobsControllerCreateJob,
  jobsControllerListJobs,
  useJobsControllerListJobs,
} from "@/api/generated";
import { format } from "date-fns";
import { Spinner } from "./ui/spinner";
import { Tooltip, TooltipContent, TooltipTrigger } from "./ui/tooltip";
import { CreateJob } from "@/lib/create-job";

export function JobDetectionInfo(props: { data: extractedJobPayload | null }) {
  const { data } = props;

  if (!data) {
    return (
      <Card className="bg-destructive/10 text-destructive">
        <CardContent>
          <div className="flex items-center justify-center gap-2 text-destructive-foreground">
            <Ban /> NO JOB DETECTED
          </div>
        </CardContent>
      </Card>
    );
  }

  return <JobDetectedComponent data={data} />;
}

function JobDetectedComponent(props: { data: extractedJobPayload }) {
  const { data } = props;
  const [rating, setRating] = useState(3);
  const [isLoading, setIsLoading] = useState(false);
  const [isCreated, setIsCreated] = useState(false);
  const [jobId, setJobId] = useState<number | null>(null);

  useEffect(() => {
    jobsControllerListJobs({ jobLink: data.jobLink }).then((res) => {
      if ((res.data?.length ?? 0) > 0) {
        setIsCreated(true);
        setJobId(res.data[0]?.id!);
      }
    });
  }, []);

  const submit = useCallback(() => {
    setIsLoading(true);
    CreateJob({
      ...data,
      rating: rating,
    })
      .then((res) => {
        setJobId(res.data.id);
        setIsCreated(true);
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, [data, rating]);

  return (
    <Card className="bg-green-600/10 text-green-600">
      <CardContent>
        <div className="flex items-center justify-center gap-2 text-destructive-foreground">
          <Check /> JOB DETECTED
        </div>
        <div>
          {data.title} - {data.companyName}
        </div>
        <div className="flex justify-around">
          <Rating editable rating={rating} onRatingChange={setRating} />
          {isCreated ? (
            <Tooltip>
              <TooltipTrigger
                render={<span tabIndex={0} className="inline-flex" />}
              >
                <Button
                  onClick={() => {
                    window.open(
                      `${import.meta.env.VITE_FRONTEND_URL}/jobs/${jobId}`,
                      "_blank",
                    );
                  }}
                  variant="outline"
                  size="sm"
                  disabled={!jobId}
                >
                  Submit <TriangleAlert />
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>Job Already Created</p>
              </TooltipContent>
            </Tooltip>
          ) : (
            <Button
              variant="outline"
              size="sm"
              onClick={submit}
              disabled={isLoading}
            >
              Submit
              {isLoading && <Spinner />}
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
