import { useSkillsControllerListSkills } from "@/api/generated";
import type { SkillCreateInputDTO } from "@/api/generated/models";
import { useSkillsControllerCreateSkillMutated } from "@/api/mutations/skills-mutations";
import { Rating } from "@/components/reui/rating";
import SkillEditModal from "@/components/skills/skill-edit-modal";
import { Card, CardContent } from "@/components/ui/card";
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
import { Pencil, PlusCircle } from "lucide-react";
import { useCallback, useState } from "react";
import toast from "react-hot-toast";

export default function SkillsList() {
  const skills = useSkillsControllerListSkills();
  const navigate = useNavigate();
  const [openCreateSkillModal, setOpenCreateSkillModal] = useState(false);
  const { mutateAsync: createSkillHook } =
    useSkillsControllerCreateSkillMutated();

  const createNewSkill = useCallback((data: SkillCreateInputDTO) => {
    const creationPromise = createSkillHook({ data });
    toast.promise(creationPromise, {
      loading: "Creating new skill",
      error: "Error creating new skill",
      success: "New skill created successfully",
    });

    creationPromise.then(() => setOpenCreateSkillModal(false));
  }, []);

  return (
    <Card>
      <CardContent>
        <SkillEditModal
          open={openCreateSkillModal}
          setOpen={setOpenCreateSkillModal}
          onSubmit={(data) => {
            createNewSkill(data);
          }}
        />
        <div className="flex justify-end">
          <Button
            onClick={() => {
              setOpenCreateSkillModal(true);
            }}
          >
            Create Skill <PlusCircle />{" "}
          </Button>
        </div>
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
      </CardContent>
    </Card>
  );
}
