import { useKanbanControllerListColumns } from "@/api/generated";
import type { KanbanItemOutputDTO } from "@/api/generated/models";
import {
  useKanbanControllerCreateColumnMutated,
  useKanbanControllerDeleteColumnMutated,
  useKanbanControllerUpdateColumnMutated,
} from "@/api/mutations/kanban-mutations";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Sortable, SortableContent } from "@/components/ui/sortable";
import { Button } from "@/ui/button";
import { arrayMove } from "@dnd-kit/sortable";
import { Pencil } from "lucide-react";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { ColumnListItem } from "./column-list-item";
import { NewColumnComponent } from "./new-column-component";

export default function KanbanEditButton() {
  const [open, setOpen] = useState(false);
  const kanbanColumns = useKanbanControllerListColumns();
  const [kanbanColumnsData, setKanbanColumnsData] = useState<
    KanbanItemOutputDTO[] | undefined
  >();

  const { mutateAsync: createColumnHook } =
    useKanbanControllerCreateColumnMutated();
  const { mutateAsync: updateColumnHook } =
    useKanbanControllerUpdateColumnMutated();
  const { mutateAsync: deleteColumnHook } =
    useKanbanControllerDeleteColumnMutated();

  useEffect(() => {
    const kanbanData = kanbanColumns.data?.data;
    if (kanbanData && !kanbanColumnsData) setKanbanColumnsData(kanbanData);
  }, [kanbanColumns]);

  const updateColumn = (
    columnID: number,
    data: { position?: number; name?: string },
    oldData: KanbanItemOutputDTO[],
  ) => {
    updateColumnHook({
      columnId: columnID,
      data: {
        position: data.position ?? undefined,
        columnName: data.name ?? undefined,
      },
    }).catch(() => {
      toast.error("Error updating column");
      setKanbanColumnsData(oldData);
    });
  };

  const addColumn = (columnName: string) => {
    if (!kanbanColumnsData) return;
    console.log("Creating column");
    const newColumnPromise = createColumnHook({
      data: {
        columnName: columnName,
        position: kanbanColumnsData?.length + 1,
      },
    });
    newColumnPromise.then((data) => {
      console.log(data.data);
      setKanbanColumnsData([...kanbanColumnsData, data.data]);
    });
    toast.promise(newColumnPromise, {
      loading: "Creating column",
      error: "Error on create column",
      success: "Column created",
    });
  };

  const deleteColumn = (columnID: number, oldData: KanbanItemOutputDTO[]) => {
    if (!kanbanColumnsData) return;
    const newArray = kanbanColumnsData.filter((item) => item.id != columnID);
    setKanbanColumnsData(newArray);
    deleteColumnHook({ columnId: columnID }).then((e) => {
      if (e.status != 200) {
        //@ts-ignore
        toast.error(e?.data?.message ?? "Error deleting column");
        setKanbanColumnsData(oldData);
      }
    });
  };

  return (
    <>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          {kanbanColumnsData && (
            <Sortable
              value={kanbanColumnsData}
              onMove={(e) => {
                const newValue = arrayMove(
                  kanbanColumnsData,
                  e.activeIndex,
                  e.overIndex,
                );
                setKanbanColumnsData(newValue);
                updateColumn(
                  e.active.id as number,
                  { position: e.overIndex + 1 },
                  kanbanColumnsData,
                );
              }}
              getItemValue={(kanban: KanbanItemOutputDTO) => kanban.id}
            >
              <SortableContent render={<div />}>
                {kanbanColumnsData.map((column) => (
                  <ColumnListItem
                    data={column}
                    onNameChange={(newName) => {
                      const newArray = kanbanColumnsData.map((item) => {
                        if (item.id == column.id) {
                          return { ...item, columnName: newName };
                        }
                        return item;
                      });
                      setKanbanColumnsData(newArray);
                      updateColumn(
                        column.id,
                        { name: newName },
                        kanbanColumnsData,
                      );
                    }}
                    onDelete={() => {
                      deleteColumn(column.id, kanbanColumnsData);
                    }}
                  />
                ))}
              </SortableContent>
            </Sortable>
          )}
          <NewColumnComponent onCreate={addColumn} />
        </DialogContent>
      </Dialog>
      <Button
        onClick={() => {
          setOpen(true);
        }}
      >
        Edit Columns <Pencil />
      </Button>
    </>
  );
}
