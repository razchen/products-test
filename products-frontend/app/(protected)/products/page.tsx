"use client";
import * as React from "react";
import ProductsTable, { ProductSortCol } from "./_components/ProductsTable";
import { useProducts } from "@/hooks/useProducts";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import CreateProductDialog from "./_components/CreateProductDialog";

export default function ProductsPage() {
  const [page, setPage] = React.useState(1);
  const [limit, setLimit] = React.useState(10);
  const [search, setSearch] = React.useState("");
  const [sortBy, setSortBy] = React.useState<ProductSortCol>("name");
  const [sortDir, setSortDir] = React.useState<"asc" | "desc">("asc");
  const [openCreateDialog, setOpenCreateDialog] = React.useState(false);

  const { data, isLoading, isError, isFetching } = useProducts({
    page,
    search,
    sortBy,
    sortDir,
  });

  const items = data?.items ?? [];
  const total = data?.total ?? 0;

  return (
    <div className="space-y-4 w-full">
      <div className="flex items-center gap-2 justify-between">
        <Input
          placeholder="Search…"
          className="max-w-64"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
        />
        {isFetching && !isLoading && (
          <span className="text-sm text-muted-foreground">Updating…</span>
        )}

        <Button onClick={() => setOpenCreateDialog(true)}>Create</Button>
      </div>

      <ProductsTable
        rows={items}
        isLoading={isLoading}
        isError={!!isError}
        limit={limit}
        total={total}
        sortBy={sortBy}
        sortDir={sortDir}
        onSortChange={(col) =>
          setSortBy((prev) => {
            if (prev === col) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
            else setSortDir("asc");
            return col;
          })
        }
        onLimitChange={(n) => {
          setLimit(n);
          setPage(1);
        }}
        onPrevPage={() => setPage((p) => Math.max(1, p - 1))}
        onNextPage={() => setPage((p) => (p * limit < total ? p + 1 : p))}
      />

      <CreateProductDialog
        open={openCreateDialog}
        onOpenChange={setOpenCreateDialog}
      />
    </div>
  );
}
