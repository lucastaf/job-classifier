import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/ui/button";
import { Link } from "@tanstack/react-router";
import { format } from "date-fns";

export type SkillOverviewProps = {
  skillsGroup: { name: string } | null;
  createdAt: string;
  jobSkills: Array<{
    job: {
      id: number;
      title: string;
    } | null;
    relevance: number;
    jobId: number;
  }>;
};

export default function SkillsOverview(props: { data: SkillOverviewProps }) {
  const { data } = props;
  return (
    <Card className="h-full">
      <CardContent>
        <div>
          Type: <Button size="sm">{data.skillsGroup?.name ?? ""}</Button>
        </div>
        <div className="mt-2 text-xs">
          Created At: {format(data.createdAt, "dd/MM/yyyy hh:mm")}
        </div>
        <div className="mt-4">
          <div className="mb-2">Jobs:</div>
          {data.jobSkills.map((job) => (
            <JobSkill
              key={job.jobId}
              relevance={job.relevance}
              title={job?.job?.title ?? ""}
              jobId={job.jobId}
            />
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

function JobSkill(props: { title: string; relevance: number; jobId: number }) {
  const { relevance, title, jobId } = props;
  return (
    <Link to={`/jobs/${jobId}`}>
      <div className="gap-2 grid grid-cols-3 mb-2">
        {title}
        <Progress className="w-full col-span-2" value={relevance} />
      </div>
    </Link>
  );
}
