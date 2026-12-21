import { useFlow } from "@stackflow/react";
import { ChevronLeft } from "lucide-react";

export default function AppBar(props: { title: string }) {
  const { title } = props;

  const { pop } = useFlow();
  return (
    <div className="flex items-center mb-4">
      <ChevronLeft className="cursor-pointer" onClick={pop} /> {title}
    </div>
  );
}
