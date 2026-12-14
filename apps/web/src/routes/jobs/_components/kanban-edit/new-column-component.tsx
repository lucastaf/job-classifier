import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Ban, Check, Plus } from "lucide-react";
import { useState } from "react";

export function NewColumnComponent(props: { onCreate: (columnName: string) => void }) {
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
