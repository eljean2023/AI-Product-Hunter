import { useEffect } from "react";
import type { ManageSubscriptionActionState } from "../manage-actions-state";
import { useToast } from "../../../../components/toast/toast-provider";

export function useSimulationToast(state: ManageSubscriptionActionState, successMessage: string): void {
  const { toast } = useToast();
  useEffect(() => {
    if (state.status === "success") {
      toast({
        title: state.simulated ? "Simulated in sandbox" : "Done",
        description: state.simulated
          ? "Stripe wasn't reachable, so this was applied locally only — no real Stripe changes were made."
          : successMessage,
        variant: state.simulated ? "info" : "success",
      });
    } else if (state.status === "error") {
      toast({ title: "Something went wrong", description: state.errorMessage, variant: "error" });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);
}
