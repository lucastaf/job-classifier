import CreateJobForm from "@/components/forms/create-job-form";
import { useState } from "react";
import "./App.css";

function App() {
  const [count, setCount] = useState(0);

  return (
    <>
      <div className="min-w-80">
        <CreateJobForm />
      </div>
    </>
  );
}

export default App;
