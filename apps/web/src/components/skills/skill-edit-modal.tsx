import type {
  JobItemByIdDTO,
  SkillItemByIDOutputDTO,
  SkillUpdateInputDTO,
} from "@/api/generated/models";
import type z from "zod";
import { skillEditSchema } from "./skill-edit-schema";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useSkillsGroupControllerListGroups } from "@/api/generated";
import { useMemo } from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Rating } from "@/components/reui/rating";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/ui/button";
import toast from "react-hot-toast";

export default function SkillEditModal(props: {
  open: boolean;
  setOpen: (state: boolean) => void;
  initialData: SkillItemByIDOutputDTO;
  onSubmit: (data: z.infer<typeof skillEditSchema>) => void;
}) {
  const { initialData: data, open, setOpen, onSubmit } = props;

  const { register, setValue, watch, reset, handleSubmit } = useForm<
    z.infer<typeof skillEditSchema>
  >({
    resolver: zodResolver(skillEditSchema),
    defaultValues: {
      groupId: data.skillsGroup?.id,
      name: data.name,
      rating: data.rating,
    },
  });

  const avaibleSkillsGroupsRequest = useSkillsGroupControllerListGroups();
  const avaibleSkillsGroups = useMemo(() => {
    const data = avaibleSkillsGroupsRequest.data?.data;
    if (!data) return [];

    return (
      data.map((group) => ({
        label: group.name,
        value: String(group.id),
      })) ?? []
    );
  }, [avaibleSkillsGroupsRequest]);

  return (
    <Dialog
      open={open}
      onOpenChange={(state) => {
        setOpen(state);
        if (!state) reset();
      }}
    >
      <DialogContent className={"min-w-150"}>
        <div>
          <Label>Skill Name</Label>
          <Input {...register("name")} />
        </div>

        <div>
          <Label>Skill Group</Label>
          <Select
            items={avaibleSkillsGroups}
            value={String(watch("groupId"))}
            onValueChange={(value) => {
              setValue("groupId", Number(value));
            }}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {avaibleSkillsGroups.map((kanbanStatus) => (
                <SelectItem key={kanbanStatus.value} value={kanbanStatus.value}>
                  {kanbanStatus.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label>Rating</Label>
          <Rating
            editable={true}
            rating={watch("rating")}
            onRatingChange={(rate) => setValue("rating", rate)}
          />
        </div>
        <div className="flex justify-end">
          <Button
            variant={"secondary"}
            onClick={() => {
              reset();
              setOpen(false);
            }}
          >
            Cancel
          </Button>
          <Button
            onClick={handleSubmit(
              (formData) => {
                onSubmit(formData);
              },
              (errors) => {
                const firstError = Object.values(errors)[0];

                toast.error(firstError?.message?.toString() ?? "Invalid Form");
              },
            )}
          >
            Save
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
