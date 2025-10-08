import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationPrevious,
  PaginationNext,
} from "@/components/ui/pagination";

export type ProductSortCol =
  | "name"
  | "description"
  | "price"
  | "stock"
  | "createdAt";

type Row = {
  id: number;
  name: string;
  description: string;
  price: number;
  stock: number;
  createdAt: string;
};

type Props = {
  rows: Row[];
  isLoading: boolean;
  isError: boolean;
  limit: number;
  total: number;
  sortBy: ProductSortCol;
  sortDir: "asc" | "desc";
  onSortChange: (col: ProductSortCol) => void;
  onLimitChange: (n: number) => void;
  onPrevPage: () => void;
  onNextPage: () => void;
};

export default function ProductsTable({
  rows,
  isLoading,
  isError,
  limit,
  total,
  sortBy,
  sortDir,
  onSortChange,
  onPrevPage,
  onNextPage,
}: Props) {
  const itemsOnPage = rows.length;
  const canPrev = total > 0 && total > 0; // real check is external page state; buttons call the handlers
  const canNext = itemsOnPage > 0 && itemsOnPage < limit ? false : true; // UI-wise you’ll still use total in the parent

  return (
    <div className="overflow-hidden rounded-lg border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead
              /* onClick to toggle sort */ onClick={() => onSortChange("name")}
              className="cursor-pointer"
            >
              Name {sortBy === "name" ? (sortDir === "asc" ? "↑" : "↓") : ""}
            </TableHead>
            <TableHead
              /* onClick to toggle sort */ onClick={() =>
                onSortChange("description")
              }
              className="cursor-pointer"
            >
              Description{" "}
              {sortBy === "description" ? (sortDir === "asc" ? "↑" : "↓") : ""}
            </TableHead>
            <TableHead
              onClick={() => onSortChange("price")}
              className="cursor-pointer"
            >
              Price {sortBy === "price" ? (sortDir === "asc" ? "↑" : "↓") : ""}
            </TableHead>
            <TableHead
              onClick={() => onSortChange("stock")}
              className="cursor-pointer"
            >
              Stock {sortBy === "stock" ? (sortDir === "asc" ? "↑" : "↓") : ""}
            </TableHead>
            <TableHead
              onClick={() => onSortChange("createdAt")}
              className="cursor-pointer"
            >
              Created{" "}
              {sortBy === "createdAt" ? (sortDir === "asc" ? "↑" : "↓") : ""}
            </TableHead>
          </TableRow>
        </TableHeader>

        <TableBody>
          {isLoading ? (
            Array.from({ length: limit }).map((_, i) => (
              <TableRow key={`sk-${i}`}>
                <TableCell colSpan={3}>
                  <div className="h-6 w-full animate-pulse bg-muted" />
                </TableCell>
              </TableRow>
            ))
          ) : isError ? (
            <TableRow>
              <TableCell colSpan={3} className="text-destructive">
                Failed to load products.
              </TableCell>
            </TableRow>
          ) : rows.length === 0 ? (
            <TableRow>
              <TableCell colSpan={3} className="text-muted-foreground">
                No products found.
              </TableCell>
            </TableRow>
          ) : (
            rows.map((p) => (
              <TableRow key={p.id}>
                <TableCell>{p.name}</TableCell>
                <TableCell>{p.description}</TableCell>
                <TableCell className="tabular-nums">
                  ${p.price.toFixed(2)}
                </TableCell>
                <TableCell>{p.stock}</TableCell>
                <TableCell>{p.createdAt}</TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>

      {/* footer */}
      <div className="flex items-center justify-between border-t px-3 py-2 text-sm">
        <div className="text-muted-foreground">
          <span>
            {itemsOnPage} of {total} row(s)
          </span>
        </div>
        <div className="flex items-center gap-2">
          <Pagination>
            <PaginationContent>
              <PaginationItem>
                <PaginationPrevious
                  href="#"
                  onClick={(e) => {
                    e.preventDefault();
                    onPrevPage();
                  }}
                />
              </PaginationItem>
              <PaginationItem>
                <PaginationNext
                  href="#"
                  onClick={(e) => {
                    e.preventDefault();
                    onNextPage();
                  }}
                />
              </PaginationItem>
            </PaginationContent>
          </Pagination>
        </div>
      </div>
    </div>
  );
}
