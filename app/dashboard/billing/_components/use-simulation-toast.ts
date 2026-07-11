import { useEffect } from "react";
import type { ManageSubscriptionActionState } from "../manage-actions-state";
import { useToast } from "../../../../components/toast/toast-provider";
import type { LanguageDictionary } from "../../../../utils/languages";

type SimulationToastDict = LanguageDictionary["billing"]["simulationToast"];

export function useSimulationToast(
  state: ManageSubscriptionActionState,
  successMessage: string,
  dict: SimulationToastDict,
): void {
  const { toast } = useToast();
  useEffect(() => {
    if (state.status === "success") {
      toast({
        title: state.simulated ? dict.simulatedTitle : dict.doneTitle,
        description: state.simulated ? dict.simulatedDescription : successMessage,
        variant: state.simulated ? "info" : "success",
      });
    } else if (state.status === "error") {
      toast({ title: dict.errorTitle, description: state.errorMessage, variant: "error" });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);
}
