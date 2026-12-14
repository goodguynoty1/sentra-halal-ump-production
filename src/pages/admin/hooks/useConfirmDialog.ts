import { useState, useCallback } from "react";
import toast from "react-hot-toast";

interface ConfirmState {
  isOpen: boolean;
  title: string;
  message: string;
  onConfirm: () => void;
}

const CLOSED: ConfirmState = {
  isOpen: false,
  title: "",
  message: "",
  onConfirm: () => {},
};

export const useConfirmDialog = () => {
  const [dialog, setDialog] = useState<ConfirmState>(CLOSED);

  const close = useCallback(
    () => setDialog((p) => ({ ...p, isOpen: false })),
    [],
  );

  const requestConfirm = useCallback(
    (title: string, message: string, action: () => void | Promise<void>) => {
      setDialog({
        isOpen: true,
        title,
        message,
        onConfirm: async () => {
          try {
            await action();
          } catch (e: any) {
            toast.error(e.message || "Tindakan gagal");
          } finally {
            close();
          }
        },
      });
    },
    [close],
  );

  return { dialog, requestConfirm, close };
};
