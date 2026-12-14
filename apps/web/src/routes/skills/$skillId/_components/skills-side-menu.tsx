import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import SkillsOverview, { type SkillOverviewProps } from "./skills-overview";
import SkillsHistory from "./skills-history";
import { Button } from "@/components/ui/button";
import { Pencil, Trash } from "lucide-react";
import type { historyItem } from "@/components/history-component";
import { useConfirmDialog } from "@/components/dialogs/confirm-action-modal";
import toast from "react-hot-toast";
import { useNavigate } from "@tanstack/react-router";
import { useSkillsControllerDeleteSkillMutated } from "@/api/mutations/skills-mutations";

export default function SkillsSideMenu(props: {
  onEditClick: () => void;
  skillId: number;
  overviewData: SkillOverviewProps | undefined;
  historyData: historyItem[] | undefined;
}) {
  const { onEditClick, overviewData, historyData, skillId } = props;
  const { confirm } = useConfirmDialog();
  const navigate = useNavigate();
  const { mutateAsync: deleteSkillHook } =
    useSkillsControllerDeleteSkillMutated();

  return (
    <Tabs className="h-full">
      <div className="flex">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="history">History</TabsTrigger>
        </TabsList>
        <div className="flex flex-1 justify-end">
          <div>
            <Button onClick={onEditClick} size="icon" className={"mr-1"}>
              <Pencil />
            </Button>
            <Button
              onClick={async () => {
                const response = await confirm(`Delete skill?`);
                if (response) {
                  deleteSkillHook({ skillId }).then(() => {
                    toast.success("Skill deleted");
                    navigate({
                      to: "/skills",
                    });
                  });
                }
              }}
              size="icon"
              variant={"destructive"}
              className={"ml-auto"}
            >
              <Trash />
            </Button>
          </div>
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
