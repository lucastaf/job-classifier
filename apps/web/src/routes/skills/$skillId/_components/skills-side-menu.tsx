import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import SkillsOverview from "./skills-overview";
import SkillsHistory from "./skills-history";
import { Button } from "@/components/ui/button";
import { Pencil } from "lucide-react";

export default function SkillsSideMenu(props: { onEditClick: () => void }) {
  const { onEditClick } = props;

  return (
    <Tabs className="h-full">
      <div className="flex">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="history">History</TabsTrigger>
        </TabsList>
        <div className="flex flex-1 justify-end">
          <Button onClick={onEditClick} size="icon" className={"ml-auto"}>
            <Pencil />
          </Button>
        </div>
      </div>
      <TabsContent value="overview">
        <SkillsOverview />
      </TabsContent>
      <TabsContent value="history">
        <SkillsHistory />
      </TabsContent>
    </Tabs>
  );
}
