"use client";

import { useProduct } from "@/hooks/useProducts";
import { useParams } from "next/navigation";

const ProductPage = () => {
  const params = useParams();
  const { data, isLoading, isError } = useProduct(params.id as string);
  const id = params.id;

  if (isLoading) return <div>Loading...</div>;

  if (isError) return <div>Error loading product</div>;

  return (
    <div>
      <h1 className="text-2xl font-bold">Product</h1>
      <p>Product ID: {id}</p>
      <p>Product Name: {data?.name}</p>
      <p>Product Description: {data?.description}</p>
      <p>Product Price: {data?.price}</p>
      <p>Product Stock: {data?.stock}</p>
    </div>
  );
};

export default ProductPage;
