import type { JobCreateInputDTO } from "@/api/generated/models";
import { useJobsControllerCreateJobMutated } from "@/api/mutations/jobs-mutations";
import JobEditModal from "@/components/jobs/job-edit-modal";
import { Button } from "@/ui/button";
import { PlusCircle } from "lucide-react";
import { useState } from "react";

export default function JobCreateButton() {
  const [open, setOpen] = useState(false);
  const { mutateAsync: createJobHook } = useJobsControllerCreateJobMutated();

  const createJob = (data: JobCreateInputDTO) => {
    createJobHook({ data });
    setOpen(false);
  };

  return (
    <>
      <JobEditModal
        initialData={{
          applicationDate: new Date().toISOString(),
        }}
        onSubmit={createJob}
        open={open}
        setOpen={setOpen}
      />
      <Button
        onClick={() => {
          setOpen(true);
        }}
      >
        <PlusCircle /> Create Job
      </Button>
    </>
  );
}
