import Detail from "../../product-detail-client";
export const instant = false;
export default async function Page({params}) { const {id}=await params; return <Detail id={id}/>; }
