import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import SkillsOverview, { type SkillOverviewProps } from "./skills-overview";
import SkillsHistory from "./skills-history";
import { Button } from "@/components/ui/button";
import { Pencil } from "lucide-react";
import type { historyItem } from "@/components/history-component";

export default function SkillsSideMenu(props: {
  onEditClick: () => void;
  overviewData: SkillOverviewProps | undefined;
  historyData: historyItem[] | undefined;
}) {
  const { onEditClick, overviewData, historyData } = props;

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
      {overviewData && (
        <TabsContent value="overview">
          <SkillsOverview data={overviewData} />
        </TabsContent>
      )}
      {historyData && (
        <TabsContent value="history">
          <SkillsHistory data={historyData} />
        </TabsContent>
      )}
    </Tabs>
  );
}
