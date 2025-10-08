import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api";

export type User = {
  name: string;
  email: string;
  password: string;
};

export function useUser(id: number) {
  return useQuery({
    queryKey: ["user", id],
    queryFn: async () => (await api.get(`/users/${id}`)).data,
  });
}

export function useUsers(params: {
  page: number;
  search: string;
  sortBy: string;
  sortDir: "asc" | "desc";
}) {
  const { page, search, sortBy, sortDir } = params;
  return useQuery({
    queryKey: ["users", page, search, sortBy, sortDir],
    queryFn: async () =>
      (
        await api.get("/users", {
          params: { page, search, sortBy, sortDir },
        })
      ).data,
  });
}

export function useCreateUser() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (body: Partial<User>) =>
      await api.post("/users", body).then((r) => r.data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["users"] }),
  });
}

export function useUpdateUser(id: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (body: Partial<User>) =>
      await api.patch(`/users/${id}`, body).then((r) => r.data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["users"] }),
  });
}

export function useDeleteUser(id: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async () =>
      await api.delete(`/users/${id}`).then((r) => r.data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["users"] }),
  });
}
