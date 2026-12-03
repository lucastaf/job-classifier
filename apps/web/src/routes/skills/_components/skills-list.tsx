import { useSkillsControllerListSkills } from "@/api/generated";
import { Rating } from "@/components/reui/rating";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/ui/button";
import { Link, useNavigate } from "@tanstack/react-router";
import { format } from "date-fns";
import { Pencil } from "lucide-react";

export default function SkillsList() {
  const skills = useSkillsControllerListSkills();
  const navigate = useNavigate();

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Name</TableHead>
          <TableHead>Category</TableHead>
          <TableHead>Rating</TableHead>
          <TableHead className="text-right">Created At</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {skills.data?.data.map((skill) => (
          <TableRow
            className="cursor-pointer"
            onClick={() => {
              navigate({ to: `/skills/${skill.id}` });
            }}
          >
            <Link to={`/skills/${skill.id}`}>
              <TableCell className="font-medium">{skill.name}</TableCell>
            </Link>
            <TableCell className="font-medium">
              {skill.skillsGroup?.name}
            </TableCell>
            <TableCell>
              <Rating rating={skill.rating} />
            </TableCell>
            <TableCell className="text-right">
              {format(skill.createdAt, "dd/MM/yyyy hh:mm")}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
