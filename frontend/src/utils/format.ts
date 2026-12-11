export const formatDate = (iso: string) =>
  new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric" }).format(new Date(iso));

export const formatAddressLines = (a: { fullName: string; line1: string; line2?: string; city: string; state: string; postalCode: string; phone: string }) => [
  a.fullName,
  [a.line1, a.line2].filter(Boolean).join(", "),
  `${a.city}, ${a.state} ${a.postalCode}`,
  `Phone ${a.phone}`,
];

export const deliveryEstimate = (days?: number | null) => {
  if (!days) return null;
  const d = new Date();
  d.setDate(d.getDate() + days);
  return new Intl.DateTimeFormat("en-IN", { weekday: "short", day: "numeric", month: "short" }).format(d);
};

