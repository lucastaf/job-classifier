import { jobsControllerReRunAiClassification } from "@/api/generated";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/ui/button";
import { Plus, RefreshCcw } from "lucide-react";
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
        {additionalSkills.map((skill) => (
          <AdditionalSkills skillName={skill.name} />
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

function AdditionalSkills(props: { skillName: string }) {
  const { skillName } = props;

  return (
    <div className="gap-2 mb-1 flex justify-between">
      {skillName}
      <Button size="sm">
        <Plus />
      </Button>
    </div>
  );
}
