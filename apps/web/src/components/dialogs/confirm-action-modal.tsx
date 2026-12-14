import { createContext, useContext, useState } from "react";
import { Dialog, DialogContent } from "../ui/dialog";
import { Button } from "../ui/button";

interface ConfirmDialogContextData {
  confirm: (message: string) => Promise<boolean>;
}

const ConfirmDialogContext = createContext<ConfirmDialogContextData>(
  {} as ConfirmDialogContextData,
);

export function ConfirmDialogProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [message, setMessage] = useState("");
  const [isOpen, setIsOpen] = useState(false);

  const [resolvePromise, setResolvePromise] = useState<
    ((value: boolean) => void) | null
  >(null);

  function confirm(message: string): Promise<boolean> {
    setMessage(message);
    setIsOpen(true);

    return new Promise<boolean>((resolve) => {
      setResolvePromise(() => resolve);
    });
  }

  function handleResponse(value: boolean) {
    setIsOpen(false);
    resolvePromise?.(value);
    setResolvePromise(null);
  }

  return (
    <ConfirmDialogContext.Provider value={{ confirm }}>
      {children}

      <Dialog open={isOpen} onOpenChange={() => handleResponse(false)}>
        <DialogContent>
          <p>{message}</p>

          <div className="flex justify-end">
            <Button variant={"secondary"} onClick={() => handleResponse(false)}>Cancel</Button>

            <Button onClick={() => handleResponse(true)}>Confirm</Button>
          </div>
        </DialogContent>
      </Dialog>
    </ConfirmDialogContext.Provider>
  );
}

export function useConfirmDialog() {
  return useContext(ConfirmDialogContext);
}
