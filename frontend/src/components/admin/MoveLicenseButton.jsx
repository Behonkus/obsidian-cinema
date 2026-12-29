import { useState } from "react";
import axios from "axios";
import { toast } from "sonner";
import { ArrowRightLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export const MoveLicenseButton = ({ licenseKey, machineId, onDone, testId }) => {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const move = async () => {
    setBusy(true);
    try {
      const res = await axios.post(`${API}/admin/licenses/move`, { license_key: licenseKey, machine_id: machineId }, { withCredentials: true });
      toast.success(res.data.message);
      setOpen(false);
      onDone?.();
    } catch (err) {
      toast.error(err.response?.data?.detail || "Could not move the licence");
    } finally {
      setBusy(false);
    }
  };
  return (
    <>
      <Button variant="outline" size="sm" className="h-6 px-2 text-[10px]" onClick={() => setOpen(true)} data-testid={testId}>
        <ArrowRightLeft className="w-3 h-3 mr-1" /> Move licence here
      </Button>
      <AlertDialog open={open} onOpenChange={setOpen}>
        <AlertDialogContent data-testid="move-license-dialog">
          <AlertDialogHeader>
            <AlertDialogTitle>Move licence to this computer?</AlertDialogTitle>
            <AlertDialogDescription>
              Key {licenseKey} will be registered to computer {machineId.substring(0, 16)}… The old computer is marked
              "Retired" and stops being flagged. Nothing is deleted.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-testid="move-license-cancel">Cancel</AlertDialogCancel>
            <AlertDialogAction disabled={busy} onClick={(e) => { e.preventDefault(); move(); }} data-testid="move-license-confirm">
              {busy ? "Moving…" : "Move licence"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};
