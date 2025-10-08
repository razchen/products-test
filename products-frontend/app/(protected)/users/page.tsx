"use client";

import { useUsers } from "@/hooks/useUsers";
import UsersTable, { UserSortCol } from "../products/[id]/UsersTable";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import CreateUserDialog from "./_components/CreateUserDialog";

const UsersPage = () => {
  const LIMIT = 5;
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState<UserSortCol>("createdAt");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");
  const [openCreateDialog, setOpenCreateDialog] = useState(false);

  const { data, isLoading, isError } = useUsers({
    page,
    search,
    sortBy,
    sortDir,
  });

  const items = data?.items ?? [];
  const total = data?.total ?? 0;

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-2xl font-bold">Users</h1>

      <div className="flex items-center gap-2 justify-between">
        <Input
          placeholder="Search..."
          className="max-w-64"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <Button variant="outline" onClick={() => setOpenCreateDialog(true)}>
          Create User
        </Button>
      </div>

      <UsersTable
        page={page}
        rows={items}
        isLoading={isLoading}
        isError={!!isError}
        limit={LIMIT}
        total={total}
        sortBy={sortBy}
        sortDir={sortDir}
        onSortChange={(col) => {
          setSortBy((prev) => {
            if (prev === col) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
            else setSortDir("asc");
            return col;
          });
        }}
        onPrevPage={() => setPage((p) => Math.max(1, p - 1))}
        onNextPage={() => setPage((p) => (p * LIMIT < total ? p + 1 : p))}
      />

      <CreateUserDialog
        open={openCreateDialog}
        onOpenChange={setOpenCreateDialog}
      />
    </div>
  );
};

export default UsersPage;
