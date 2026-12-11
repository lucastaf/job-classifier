import type { historyItem } from "@/components/history-component";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/ui/button";
import { Pencil } from "lucide-react";
import JobDescription from "./job-description";
import JobHistory from "./job-history";
import JobSkills, { type JobSkillsAdditionalSkillsProps, type JobSkillsSkillsProps } from "./job-skills";

export default function JobSideMenu(props: {
  jobId: number;
  descriptionData: {
    email?: string;
    phone?: string;
    description?: string;
    applicationDate: string;
  };
  skillsData: {
    skills: JobSkillsSkillsProps;
    additionalSkills: JobSkillsAdditionalSkillsProps;
  };
  historyData: historyItem[];
  onEditClick: () => void;
}) {
  const { descriptionData, historyData, skillsData, onEditClick, jobId } =
    props;

  return (
    <Tabs className="h-full">
      <div className="flex">
        <TabsList>
          <TabsTrigger value="description">Job Description</TabsTrigger>
          <TabsTrigger value="skills">Skills</TabsTrigger>
          <TabsTrigger value="history">History</TabsTrigger>
        </TabsList>
        <div className="flex flex-1 justify-end">
          <Button onClick={onEditClick} size="icon" className={"ml-auto"}>
            <Pencil />
          </Button>
        </div>
      </div>
      <TabsContent value="description">
        <JobDescription
          description={descriptionData.description}
          email={descriptionData.email}
          phone={descriptionData.phone}
          applicationDate={descriptionData.applicationDate}
        />
      </TabsContent>
      <TabsContent value="skills">
        <JobSkills
          jobId={jobId}
          skills={skillsData.skills}
          additionalSkills={skillsData.additionalSkills}
        />
      </TabsContent>
      <TabsContent value="history">
        <JobHistory data={historyData} />
      </TabsContent>
    </Tabs>
  );
}
