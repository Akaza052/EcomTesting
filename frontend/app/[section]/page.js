import SectionClient from "../section-client";
export const instant = false;
export default async function Page({params}) { const {section}=await params; return <SectionClient section={section}/>; }
