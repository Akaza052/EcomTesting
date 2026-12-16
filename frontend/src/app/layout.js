import Link from "next/link";
import "./globals.css";
export const metadata = { title: "Store admin" };
export default function Layout({ children }) {
  return (
    <html lang="en"><body>
      <header>{[["/", "Sign in"], ["/products", "Products"], ["/categories", "Categories"], ["/brands", "Brands"], ["/attributes", "Attributes"]].map(([h, t]) => <Link key={h} href={h}>{t}</Link>)}</header>
      <main>{children}</main>
    </body></html>
  );
}
