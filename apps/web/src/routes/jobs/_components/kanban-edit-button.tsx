import {
  kanbanControllerCreateColumn,
  kanbanControllerDeleteColumn,
  kanbanControllerUpdateColumn,
  useKanbanControllerListColumns,
} from "@/api/generated";
import type { KanbanItemOutputDTO } from "@/api/generated/models";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Sortable,
  SortableContent,
  SortableItem,
  SortableItemHandle,
} from "@/components/ui/sortable";
import { Button } from "@/ui/button";
import { arrayMove } from "@dnd-kit/sortable";
import {
  Ban,
  BlocksIcon,
  Check,
  GripVertical,
  Pencil,
  PencilIcon,
  Plus,
  Trash,
} from "lucide-react";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";

export default function KanbanEditButton() {
  const [open, setOpen] = useState(false);
  const kanbanColumns = useKanbanControllerListColumns();
  const [kanbanColumnsData, setKanbanColumnsData] = useState<
    KanbanItemOutputDTO[] | undefined
  >();

  useEffect(() => {
    const kanbanData = kanbanColumns.data?.data;
    if (kanbanData && !kanbanColumnsData) setKanbanColumnsData(kanbanData);
  }, [kanbanColumns]);

  const updateColumn = (
    columnID: number,
    data: { position?: number; name?: string },
    oldData: KanbanItemOutputDTO[],
  ) => {
    kanbanControllerUpdateColumn(columnID, {
      position: data.position ?? undefined,
      columnName: data.name ?? undefined,
    }).catch(() => {
      toast.error("Error updating column");
      setKanbanColumnsData(oldData);
    });
  };

  const addColumn = (columnName: string) => {
    if (!kanbanColumnsData) return;
    const newColumnPromise = kanbanControllerCreateColumn({
      columnName: columnName,
      position: kanbanColumnsData?.length + 1,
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
    kanbanControllerDeleteColumn(columnID).then((e) => {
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

function ColumnListItem(props: {
  data: {
    id: number;
    columnName: string;
  };
  onNameChange: (newName: string) => void;
  onDelete: () => void;
}) {
  const { data, onNameChange, onDelete } = props;
  const [editMode, setEditMode] = useState(false);
  const [editName, setEditName] = useState(data.columnName);

  return (
    <SortableItem key={data.id} value={data.id} render={<div />}>
      <SortableItemHandle render={<Card className="justify-start mt-4" />}>
        <CardContent className="flex items-center justify-between">
          <div className="flex items-center">
            <GripVertical className="h-4 w-4" />
            {editMode ? (
              <Input
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
              />
            ) : (
              data.columnName
            )}
          </div>
          {editMode ? (
            <div>
              <Button
                onClick={() => {
                  setEditName(data.columnName);
                  setEditMode(false);
                }}
                variant="ghost"
                size="icon"
              >
                <Ban />
              </Button>
              <Button
                onClick={() => {
                  onNameChange(editName);
                  setEditMode(false);
                }}
                variant="ghost"
                size="icon"
              >
                <Check />
              </Button>
            </div>
          ) : (
            <div className="flex items-center">
              <Button
                onClick={() => {
                  setEditMode(true);
                }}
                variant={"ghost"}
                size={"icon"}
              >
                <PencilIcon />
              </Button>
              <Button onClick={onDelete} size={"icon"} variant={"destructive"}>
                <Trash />
              </Button>
            </div>
          )}
        </CardContent>
      </SortableItemHandle>
    </SortableItem>
  );
}

function NewColumnComponent(props: { onCreate: (columnName: string) => void }) {
  const { onCreate } = props;
  const [createNewMode, setCreateNewMode] = useState(false);
  const [newItemName, setNewItemName] = useState("");
  return (
    <div>
      {createNewMode ? (
        <div className="flex items-center">
          <Input
            onChange={(e) => setNewItemName(e.target.value)}
            value={newItemName}
          />
          <Button
            onClick={() => {
              setNewItemName("");
              setCreateNewMode(false);
            }}
            variant="ghost"
          >
            <Ban />
          </Button>
          <Button
            onClick={() => {
              setNewItemName("");
              setCreateNewMode(false);
              onCreate(newItemName);
            }}
            variant="ghost"
          >
            <Check />
          </Button>
        </div>
      ) : (
        <div className="flex justify-end">
          <Button onClick={() => setCreateNewMode(true)}>
            New Column <Plus />
          </Button>
        </div>
      )}
    </div>
  );
}
