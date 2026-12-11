import { useState } from "react";
import { cn } from "@/utils/cn";

const tints = [
  "from-brand-100 to-brand-50 text-brand-700",
  "from-emerald-100 to-emerald-50 text-emerald-700",
  "from-amber-100 to-amber-50 text-amber-700",
  "from-rose-100 to-rose-50 text-rose-700",
  "from-sky-100 to-sky-50 text-sky-700",
];
const tint = (name: string) => tints[[...name].reduce((n, c) => n + c.charCodeAt(0), 0) % tints.length];

/** Product photo with a tinted monogram fallback when there's no image (or it fails to load). */
export const ProductImage = ({ src, name, className }: { src?: string | null; name: string; className?: string }) => {
  const [failed, setFailed] = useState(false);
  if (src && !failed) {
    return <img src={src} alt={name} loading="lazy" onError={() => setFailed(true)} className={cn("shrink-0 rounded-xl bg-paper object-cover", className)} />;
  }
  return (
    <div role="img" aria-label={name} className={cn("grid shrink-0 place-items-center rounded-xl bg-gradient-to-br font-display text-3xl font-semibold", tint(name), className)}>
      {name.trim().charAt(0).toUpperCase()}
    </div>
  );
};

