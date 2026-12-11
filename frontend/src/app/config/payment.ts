/** The only payment options this store offers. Real availability is decided by the Razorpay account configuration. */
export const UPI_APPS = [
  { id: "google_pay", label: "Google Pay", initials: "G", tint: "bg-blue-50 text-blue-700" },
  { id: "phonepe", label: "PhonePe", initials: "Pe", tint: "bg-violet-50 text-violet-700" },
  { id: "paytm", label: "Paytm", initials: "P", tint: "bg-sky-50 text-sky-700" },
] as const;
export type UpiAppId = (typeof UPI_APPS)[number]["id"];

