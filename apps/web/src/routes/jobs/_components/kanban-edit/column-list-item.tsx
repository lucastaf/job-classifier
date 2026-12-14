import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { SortableItem, SortableItemHandle } from "@/components/ui/sortable";
import { Button } from "@/ui/button";
import { Ban, Check, GripVertical, PencilIcon, Trash } from "lucide-react";
import { useState } from "react";

export function ColumnListItem(props: {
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
