import { Stack } from "@/layout/stackflow";
import "./App.css";
import { TooltipProvider } from "@/components/ui/tooltip";

function App() {
  return (
    <div className="min-w-80">
      <TooltipProvider>
        <Stack />
      </TooltipProvider>
    </div>
  );
}

export default App;
