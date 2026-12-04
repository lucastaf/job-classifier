import {
  skillsGroupControllerCreateGroup,
  skillsGroupControllerDeleteGroup,
  skillsGroupControllerListGroups,
  skillsGroupControllerUpdateGroup,
  useSkillsControllerListSkills,
  useSkillsGroupControllerListGroups,
} from "@/api/generated";
import type {
  SkillGroupCreateDto,
  SkillGroupItemDTO,
  SkillGroupUpdateDto,
  SkillListItemDTO,
} from "@/api/generated/models";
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
import { format } from "date-fns";
import { Pencil, PlusCircle, Trash } from "lucide-react";
import { useCallback, useMemo, useState } from "react";
import { SkillCategoriesModal } from "./skills-categories-modal";
import toast from "react-hot-toast";
import { useConfirmDialog } from "@/components/dialogs/confirm-action-modal";

export default function SkillsCategories() {
  const skillsGroupsRequest = useSkillsGroupControllerListGroups();
  const skillsGroupsData = useMemo(() => {
    return skillsGroupsRequest.data?.data;
  }, [skillsGroupsRequest]);

  const [openCreateGroupModal, setOpenCreateGroupModal] = useState(false);

  const createSkillGroup = useCallback((data: SkillGroupCreateDto) => {
    const createPromise = skillsGroupControllerCreateGroup(data);
    toast.promise(createPromise, {
      loading: "Creating category",
      error: "Error creating category",
      success: "Category created successfully",
    });

    createPromise.then(() => {
      setOpenCreateGroupModal(false);
    });
  }, []);

  return (
    <Card>
      <CardContent>
        <SkillCategoriesModal
          open={openCreateGroupModal}
          setOpen={setOpenCreateGroupModal}
          onSubmit={createSkillGroup}
        />
        <div className="flex justify-end">
          <Button
            onClick={() => {
              setOpenCreateGroupModal(true);
            }}
          >
            Create Category <PlusCircle />
          </Button>
        </div>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead className="text-right">Created At</TableHead>
              <TableHead className="text-right w-20">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {skillsGroupsData?.map((skill) => (
              <SkillCategoryRow data={skill} />
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}

function SkillCategoryRow(props: { data: SkillGroupItemDTO }) {
  const { data } = props;
  const { confirm } = useConfirmDialog();
  const [openEditModal, setOpenEditModal] = useState(false);
  const saveEdit = useCallback((updatedDate: SkillGroupUpdateDto) => {
    skillsGroupControllerUpdateGroup(data.id, updatedDate);
    setOpenEditModal(false);
  }, []);

  return (
    <TableRow>
      <SkillCategoriesModal
        open={openEditModal}
        setOpen={setOpenEditModal}
        onSubmit={saveEdit}
        initialData={data}
      />
      <TableCell className="font-medium">{data.name}</TableCell>
      <TableCell className="text-right">
        {format(data.createdAt, "dd/MM/yyyy hh:mm")}
      </TableCell>
      <TableCell className="text-right">
        {" "}
        <Button
          onClick={() => {
            setOpenEditModal(true);
          }}
          className="cursor-pointer"
          size="icon-sm"
        >
          <Pencil />
        </Button>{" "}
        <Button
          onClick={async () => {
            const response = await confirm(`Delete ${data.name} group?`);
            if(response){
              skillsGroupControllerDeleteGroup(data.id)
            }
          }}
          size={"icon-sm"}
          variant="destructive"
        >
          <Trash />
        </Button>
      </TableCell>
    </TableRow>
  );
}
