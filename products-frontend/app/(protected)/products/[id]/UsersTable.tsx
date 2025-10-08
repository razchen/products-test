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
import Link from "next/link";

export type UserSortCol = "name" | "email" | "createdAt";

type Row = {
  id: number;
  name: string;
  email: string;
  createdAt: string;
};

type Props = {
  page: number;
  rows: Row[];
  isLoading: boolean;
  isError: boolean;
  limit: number;
  total: number;
  sortBy: UserSortCol;
  sortDir: "asc" | "desc";
  onSortChange: (col: UserSortCol) => void;
  onPrevPage: () => void;
  onNextPage: () => void;
};

export default function UsersTable({
  page,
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
  const maxPage = Math.ceil(total / limit);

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
              /* onClick to toggle sort */ onClick={() => onSortChange("email")}
              className="cursor-pointer"
            >
              Email {sortBy === "email" ? (sortDir === "asc" ? "↑" : "↓") : ""}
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
                Failed to load users.
              </TableCell>
            </TableRow>
          ) : rows.length === 0 ? (
            <TableRow>
              <TableCell colSpan={3} className="text-muted-foreground">
                No users found.
              </TableCell>
            </TableRow>
          ) : (
            rows.map((u) => (
              <TableRow key={u.id}>
                <TableCell>
                  <Link href={`/users/${u.id}`}>{u.name}</Link>
                </TableCell>
                <TableCell>{u.email}</TableCell>
                <TableCell>{u.createdAt}</TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>

      {/* footer */}
      <div className="flex items-center justify-between border-t px-3 py-2 text-sm">
        <div className="text-muted-foreground">
          <span>
            {page} - {maxPage} of {total} row(s)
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
