import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api";

export type Product = {
  id: string;
  name: string;
  description?: string;
  price: number;
  stock: number;
};

export function useProduct(id: string) {
  return useQuery({
    queryKey: ["product", id],
    queryFn: async () => (await api.get(`/products/${id}`)).data,
  });
}

export function useProducts(params: {
  page: number;
  search: string;
  sortBy: string;
  sortDir: "asc" | "desc";
}) {
  const { page, search, sortBy, sortDir } = params;
  return useQuery({
    queryKey: ["products", page, search, sortBy, sortDir],
    queryFn: async () =>
      (
        await api.get("/products", {
          params: { page, search, sortBy, sortDir },
        })
      ).data,
  });
}

export function useCreateProduct() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: Partial<Product>) =>
      api.post("/products", body).then((r) => r.data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["products"] }),
  });
}

export function useUpdateProduct() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...body }: Partial<Product> & { id: string }) =>
      api.patch(`/products/${id}`, body).then((r) => r.data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["products"] }),
  });
}

export function useDeleteProduct(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => api.delete(`/products/${id}`).then((r) => r.data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["products"] }),
  });
}
