import CreateJobForm from "@/components/forms/create-job-form";
import { AppScreen } from "@stackflow/plugin-basic-ui";
import AppBar from "../app-bar";

function NewJob() {
  return (
    <AppScreen>
      <AppBar title="New Job" />
      <CreateJobForm />
    </AppScreen>
  );
}

export default NewJob;
