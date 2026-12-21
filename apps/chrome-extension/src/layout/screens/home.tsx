import { useFlow, type ActivityComponentType } from "@stackflow/react";
import { Button } from "@/components/ui/button";
import { AppScreen } from "@stackflow/plugin-basic-ui";

function Home() {
  const { push } = useFlow();

  return (
    <AppScreen>
      HOME
      <Button onClick={() => push("NEW JOB", {})}>Novo emprego</Button>
    </AppScreen>
  );
}

export default Home;
