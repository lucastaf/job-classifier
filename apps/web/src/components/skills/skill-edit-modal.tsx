import { useSkillsGroupControllerListGroups } from "@/api/generated";
import type { SkillItemByIDOutputDTO } from "@/api/generated/models";
import { Rating } from "@/components/reui/rating";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/ui/button";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMemo } from "react";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import type z from "zod";
import { skillEditSchema } from "./skill-edit-schema";

export default function SkillEditModal(props: {
  open: boolean;
  setOpen: (state: boolean) => void;
  initialData?: Partial<SkillItemByIDOutputDTO>;
  onSubmit: (data: z.infer<typeof skillEditSchema>) => void;
}) {
  const { initialData: data, open, setOpen, onSubmit } = props;

  const { register, setValue, watch, reset, handleSubmit, getValues } = useForm<
    z.infer<typeof skillEditSchema>
  >({
    resolver: zodResolver(skillEditSchema),
    defaultValues: {
      groupId: data?.skillsGroup?.id,
      name: data?.name,
      rating: data?.rating,
    },
  });

  const availableSkillsGroupsRequest = useSkillsGroupControllerListGroups();
  const availableSkillsGroups = useMemo(() => {
    const data = availableSkillsGroupsRequest.data?.data;
    if (!data) return [];
    if (!getValues("groupId") && data[0]) setValue("groupId", data[0].id);

    return (
      data.map((group) => ({
        label: group.name,
        value: String(group.id),
      })) ?? []
    );
  }, [availableSkillsGroupsRequest]);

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
            items={availableSkillsGroups}
            value={String(watch("groupId"))}
            onValueChange={(value) => {
              setValue("groupId", Number(value));
            }}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {availableSkillsGroups.map((kanbanStatus) => (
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
