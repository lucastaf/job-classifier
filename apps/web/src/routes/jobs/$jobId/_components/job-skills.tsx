import { jobsControllerReRunAiClassification } from "@/api/generated";
import { useJobsControllerAttachSkillMutated } from "@/api/mutations/jobs-mutations";
import { useSkillsControllerCreateSkillMutated } from "@/api/mutations/skills-mutations";
import SkillEditModal from "@/components/skills/skill-edit-modal";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/ui/button";
import { Plus, RefreshCcw } from "lucide-react";
import { useState } from "react";
import toast from "react-hot-toast";

export type JobSkillsSkillsProps = Array<{
  name: string;
  relevance: number;
  id: number;
}>;
export type JobSkillsAdditionalSkillsProps = Array<{
  name: string;
  relevante: number;
  created: boolean;
}>;

export default function JobSkills(props: {
  jobId: number;
  skills: JobSkillsSkillsProps;
  additionalSkills: JobSkillsAdditionalSkillsProps;
}) {
  const { additionalSkills, skills, jobId } = props;

  console.log(skills, additionalSkills);

  const refreshSkills = () => {
    jobsControllerReRunAiClassification(jobId).then(() => {
      toast.success("Job sended to queue");
    });
  };
  return (
    <Card className="h-full">
      <CardContent>
        <Button size={"sm"} className={"mb-2"} onClick={refreshSkills}>
          Regenerate Skills <RefreshCcw />{" "}
        </Button>
        {skills
          .sort((a, b) => b.relevance - a.relevance)
          .map((skill) => (
            <SkillStatus
              key={skill.id}
              skillName={skill.name}
              skillPercentagem={skill.relevance}
            />
          ))}
        <div className="mt-8 mb-2">Additional Skills:</div>
        {additionalSkills
          .sort((a, b) => b.relevante - a.relevante)
          .map((skill) => (
            <AdditionalSkills
              skillName={skill.name}
              jobId={jobId}
              relevance={skill.relevante}
            />
          ))}
      </CardContent>
    </Card>
  );
}

function SkillStatus(props: { skillName: string; skillPercentagem: number }) {
  const { skillName, skillPercentagem } = props;

  return (
    <div className="gap-2 grid grid-cols-3 mb-2">
      {skillName}
      <Progress className="w-full col-span-2" value={skillPercentagem} />
    </div>
  );
}

function AdditionalSkills(props: {
  skillName: string;
  relevance: number;
  jobId: number;
}) {
  const { skillName, jobId, relevance } = props;
  const [openModal, setOpenModal] = useState(false);
  const { mutateAsync: createSkillHook } =
    useSkillsControllerCreateSkillMutated();
  const { mutateAsync: attachSkillHook } =
    useJobsControllerAttachSkillMutated();

  return (
    <>
      <SkillEditModal
        onSubmit={(data) => {
          createSkillHook({ data }).then((res) => {
            attachSkillHook({
              jobId: jobId,
              data: {
                relevance: relevance,
                skillId: res.data.id,
              },
            }).then(() => {
              setOpenModal(false);
              toast.success("Skill Added");
            });
          });
        }}
        open={openModal}
        setOpen={setOpenModal}
        initialData={{
          name: skillName,
        }}
      />
      <div className="gap-2 mb-1 grid grid-cols-5">
        <div className="col-span-2">{skillName}</div>
        <div className="col-span-3 flex items-center">
          <Progress className="w-full " value={relevance} />
          <Button
            onClick={() => {
              setOpenModal(true);
            }}
            size="sm"
          >
            <Plus />
          </Button>
        </div>
      </div>
    </>
  );
}
