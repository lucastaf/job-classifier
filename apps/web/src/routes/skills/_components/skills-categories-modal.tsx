import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/ui/button";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import z from "zod";

export function SkillCategoriesModal(props: {
  open: boolean;
  setOpen: (open: boolean) => void;
  onSubmit: (data: z.infer<typeof SkillGroupSchema>) => void;
  initialData?: z.infer<typeof SkillGroupSchema>;
}) {
  const { open, setOpen, onSubmit, initialData } = props;
  const { register, handleSubmit } = useForm<z.infer<typeof SkillGroupSchema>>({
    defaultValues: initialData,
  });

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent>
        <div>
          Name
          <Input {...register("name")} />
        </div>
        <div className="flex justify-end">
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

const SkillGroupSchema = z.object({
  name: z.string(),
});
