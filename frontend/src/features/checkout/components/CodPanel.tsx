import { Banknote } from "lucide-react";
import { Alert } from "@/components/feedback/Alert";
import { money } from "@/utils/money";

export const CodPanel = ({ total }: { total: number }) => (
  <div className="space-y-3 text-sm">
    <p className="flex items-center gap-2 font-medium"><Banknote className="h-4 w-4 text-brand-600" />Pay {money(total)} in cash or UPI when your order arrives.</p>
    <Alert tone="info">Your order is confirmed right away. Payment status stays pending until delivery.</Alert>
  </div>
);

