import { useFlow, type ActivityComponentType } from "@stackflow/react";
import { Button } from "@/components/ui/button";
import { AppScreen } from "@stackflow/plugin-basic-ui";
import { useStorage } from "@/utils/use-storage";
import { detectedJobStorage } from "@/utils/storage";
import { JobDetectionInfo } from "@/components/job-detected";

function Home() {
  const { push } = useFlow();
  const { data: detectedJob } = useStorage(detectedJobStorage);

  return (
    <AppScreen>
      <div className="text-start text-lg align-middle">💼 JOB Classifier</div>
      <div className="grid grid-cols-3 my-2">
        <Button size="sm" onClick={() => push("NEW JOB", {})}>
          New Job
        </Button>
      </div>

      <JobDetectionInfo data={detectedJob} />
    </AppScreen>
  );
}

export default Home;
