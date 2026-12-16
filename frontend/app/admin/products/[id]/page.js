import Product from "../../../admin-product-client";
export const instant = false;
export default async function Page({params}) { const {id}=await params; return <Product id={id}/>; }
