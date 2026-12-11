import { Lock, RotateCcw, Truck } from "lucide-react";

const perks = [
  { Icon: Lock, text: "Payments secured by Razorpay" },
  { Icon: Truck, text: "Delivery across India" },
  { Icon: RotateCcw, text: "Easy returns" },
];

export const Footer = () => (
  <footer className="mt-16 border-t border-line bg-white">
    <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 text-sm text-ink-soft sm:flex-row sm:items-center sm:justify-between sm:px-6">
      <ul className="flex flex-wrap gap-x-6 gap-y-2">
        {perks.map(({ Icon, text }) => <li key={text} className="flex items-center gap-2"><Icon className="h-4 w-4 text-brand-600" />{text}</li>)}
      </ul>
      <p className="text-ink-faint">© {new Date().getFullYear()} Zecser Business LLP</p>
    </div>
  </footer>
);

