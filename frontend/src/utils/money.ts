const fmt = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 2 });
const fmtWhole = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });

/** Formats rupees. Whole amounts drop the decimals (₹1,299), fractional ones keep them (₹1,299.50). */
export const money = (n: number) => (Number.isInteger(n) ? fmtWhole.format(n) : fmt.format(n));
export const paiseToRupees = (paise: number) => paise / 100;

