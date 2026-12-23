import { useFlow, type ActivityComponentType } from "@stackflow/react";
import { Button } from "@/components/ui/button";
import { AppScreen } from "@stackflow/plugin-basic-ui";
import { useStorage } from "@/utils/use-storage";
import { detectedJobStorage } from "@/utils/storage";

function Home() {
  const { push } = useFlow();
  const { data: detectedJob } = useStorage(detectedJobStorage);

  return (
    <AppScreen>
      HOME
      {detectedJob ? <>JOB DETECTED: {detectedJob.title}</> : <>NO JOB DETECTED</>}
      <Button onClick={() => push("NEW JOB", {})}>Novo emprego</Button>
    </AppScreen>
  );
}

export default Home;
