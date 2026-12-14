import { useSkillsControllerGetSkillById } from "@/api/generated";
import type { SkillUpdateInputDTO } from "@/api/generated/models";
import { Rating } from "@/components/reui/rating";
import RichTextEditor from "@/components/rich-text-editor";
import SkillEditModal from "@/components/skills/skill-edit-modal";
import { Card, CardContent, CardTitle } from "@/components/ui/card";
import { getChangedJson } from "@/lib/get-changed-json";
import { Button } from "@/ui/button";
import { createFileRoute, useParams } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import SkillsSideMenu from "./_components/skills-side-menu";
import { useSkillsControllerUpdateSkillMutated } from "@/api/mutations/skills-mutations";

export const Route = createFileRoute("/skills/$skillId/")({
  component: RouteComponent,
});

function RouteComponent() {
  const skillId = useParams({
    from: "/skills/$skillId/",
    select: (params) => params.skillId,
  });

  const skillRequest = useSkillsControllerGetSkillById(skillId);
  const skillData = useMemo(() => skillRequest.data?.data, [skillRequest]);

  const [openEditModal, setOpenEditModal] = useState(false);
  const [editorContent, setEditorContent] = useState(
    skillRequest.data?.data.annotations ?? "",
  );

  const { mutateAsync: updateSkillHook } =
    useSkillsControllerUpdateSkillMutated();

  useEffect(() => {
    setEditorContent(skillData?.annotations ?? "");
  }, [skillData]);

  const saveContent = useCallback(
    (data: SkillUpdateInputDTO) => {
      const editsJson = getChangedJson<SkillUpdateInputDTO>(skillData!, data);

      if (editsJson) {
        toast.promise(updateSkillHook({ skillId, data: editsJson }), {
          loading: "Saving updates",
          error: "Skill can't be updated",
          success: "Skill Updated successfully",
        });
      }
    },
    [skillData],
  );

  return (
    <div>
      {skillData && (
        <SkillEditModal
          open={openEditModal}
          setOpen={setOpenEditModal}
          onSubmit={(data) => saveContent(data)}
          initialData={skillData}
        />
      )}
      <Card>
        <CardContent>
          <CardTitle>
            <div className="flex justify-between">
              <div>{skillData?.name}</div>
              <div>
                <Rating rating={skillData?.rating ?? 5} />
              </div>
            </div>
          </CardTitle>
        </CardContent>
      </Card>
      <div className="flex mt-4 gap-4 items-stretch">
        <div className="flex-2">
          <RichTextEditor
            value={editorContent}
            onChange={setEditorContent}
            additionalActions={
              <Button
                className={"ml-auto"}
                onClick={() => {
                  saveContent({
                    annotations: editorContent,
                  });
                }}
              >
                Save
              </Button>
            }
          />
        </div>
        <div className="flex-1">
          <SkillsSideMenu
            skillId={skillId}
            onEditClick={() => {
              setOpenEditModal(true);
            }}
            overviewData={skillData}
            historyData={skillData?.skillsHistories}
          />
        </div>
      </div>
    </div>
  );
}
