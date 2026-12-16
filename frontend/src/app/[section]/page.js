"use client";
import { use } from "react";
import Crud from "../../components/Crud";
import { useApi } from "../../lib/api";

const base = [["name", "Name"], ["slug", "Slug"], ["description", "Description", "area?"]];

export default function Page({ params }) {
  const { section } = use(params);
  const { data: categories } = useApi("/categories");
  const config = {
    categories: { fields: [...base, ["imageUrl", "Image URL", "text?"], ["parentId", "Parent category", "select?", categories], ["isActive", "Active", "checkbox"]] },
    brands: { fields: [...base, ["logo", "Logo URL", "text?"], ["isActive", "Active", "checkbox"]], fromServer: (b) => ({ ...b, logo: b.logoUrl }) },
    attributes: { fields: [["name", "Name"], ["type", "Type"]] },
  }[section];
  if (!config) return <p>Page not found.</p>;
  return <Crud key={section} title={section[0].toUpperCase() + section.slice(1)} list={`/${section}`} {...config} />;
}
