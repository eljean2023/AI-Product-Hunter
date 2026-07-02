import { Flame } from "lucide-react";
import { Badge } from "./badge";

export function HotLeadBadge({ label }: { label: string }) {
  return (
    <Badge variant="warning" className="gap-1">
      <Flame className="h-3 w-3" />
      {label}
    </Badge>
  );
}
