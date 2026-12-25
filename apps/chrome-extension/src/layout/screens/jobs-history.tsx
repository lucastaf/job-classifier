import { AppScreen } from "@stackflow/plugin-basic-ui";
import AppBar from "../app-bar";
import { JobsHistory } from "@/components/lists/jobs-history";

export function JobsHistoryScreen() {
  return (
    <AppScreen>
      <AppBar title="History" />
      <JobsHistory />
    </AppScreen>
  );
}
