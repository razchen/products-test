// ProductsTable.test.tsx
import React from "react";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import ProductsTable from "../ProductsTable";

// If your Jest setup doesn't already alias next/link for DOM tests:
jest.mock("next/link", () => {
  return ({ href, children }: any) => <a href={href}>{children}</a>;
});

function renderTable(
  overrides: Partial<React.ComponentProps<typeof ProductsTable>> = {}
) {
  const props: React.ComponentProps<typeof ProductsTable> = {
    page: 1,
    rows: [],
    isLoading: false,
    isError: false,
    limit: 5,
    total: 0,
    sortBy: "createdAt",
    sortDir: "desc",
    onSortChange: jest.fn(),
    onPrevPage: jest.fn(),
    onNextPage: jest.fn(),
    ...overrides,
  };
  const utils = render(<ProductsTable {...props} />);
  return { ...utils, props };
}

describe("ProductsTable", () => {
  test("loading: renders `limit` skeleton rows", () => {
    const { container } = renderTable({ isLoading: true, limit: 7 });
    const pulses = container.querySelectorAll(".animate-pulse");
    expect(pulses.length).toBe(7);
  });

  test("error: shows error message", () => {
    renderTable({ isError: true });
    expect(screen.getByText(/Failed to load products/i)).toBeInTheDocument();
  });

  test("empty: shows empty message", () => {
    renderTable({ rows: [], total: 0 });
    expect(screen.getByText(/No products found/i)).toBeInTheDocument();
  });

  test("data: renders rows and cells correctly, including price formatting and link href", () => {
    const rows = [
      {
        id: 10,
        name: "A",
        description: "desc A",
        price: 12,
        stock: 3,
        createdAt: "2025-10-01",
      },
      {
        id: 11,
        name: "B",
        description: "desc B",
        price: 99.9,
        stock: 0,
        createdAt: "2025-10-02",
      },
    ];
    renderTable({ rows, isLoading: false, isError: false, total: 2 });

    // Two data rows
    const tableRows = screen.getAllByRole("row");
    // First row is header; there should be 1 header + 2 data rows
    expect(tableRows.length).toBe(1 + 2);

    // Check first product row:
    const firstDataRow = tableRows[1];
    const cells = within(firstDataRow).getAllByRole("cell");
    // Name link
    const nameLink = within(cells[0]).getByRole("link", { name: "A" });
    expect(nameLink).toHaveAttribute("href", "/products/10");
    // Description
    expect(cells[1]).toHaveTextContent("desc A");
    // Price formatted
    expect(cells[2]).toHaveTextContent("$12.00");
    // Stock
    expect(cells[3]).toHaveTextContent("3");
    // CreatedAt
    expect(cells[4]).toHaveTextContent("2025-10-01");

    // Second product price formatting
    expect(screen.getByText("$99.90")).toBeInTheDocument();
  });

  test("sort: clicking header calls onSortChange with the correct column", async () => {
    const user = userEvent.setup();
    const { props } = renderTable();
    const nameHeader = screen.getByRole("columnheader", { name: /Name/i });
    await user.click(nameHeader);
    expect(props.onSortChange).toHaveBeenCalledWith("name");

    const priceHeader = screen.getByRole("columnheader", { name: /Price/i });
    await user.click(priceHeader);
    expect(props.onSortChange).toHaveBeenCalledWith("price");
  });

  test("sort indicator matches sortBy/sortDir", () => {
    const { rerender } = render(
      <ProductsTable
        page={1}
        rows={[]}
        isLoading={false}
        isError={false}
        limit={10}
        total={0}
        sortBy="name"
        sortDir="asc"
        onSortChange={jest.fn()}
        onPrevPage={jest.fn()}
        onNextPage={jest.fn()}
      />
    );
    // Name should show ↑
    expect(
      screen.getByRole("columnheader", { name: /Name ↑/i })
    ).toBeInTheDocument();

    // Change to desc and description column
    rerender(
      <ProductsTable
        page={1}
        rows={[]}
        isLoading={false}
        isError={false}
        limit={10}
        total={0}
        sortBy="description"
        sortDir="desc"
        onSortChange={jest.fn()}
        onPrevPage={jest.fn()}
        onNextPage={jest.fn()}
      />
    );
    expect(
      screen.getByRole("columnheader", { name: /Description ↓/i })
    ).toBeInTheDocument();
  });

  test("pagination: clicking previous/next triggers handlers", async () => {
    const user = userEvent.setup();
    const { props } = renderTable({ total: 100, page: 3, limit: 10 });

    // shadcn's PaginationPrevious/PaginationNext render links with accessible names
    const prev = screen.getByRole("link", { name: /previous/i });
    const next = screen.getByRole("link", { name: /next/i });

    await user.click(prev);
    expect(props.onPrevPage).toHaveBeenCalled();

    await user.click(next);
    expect(props.onNextPage).toHaveBeenCalled();
  });

  test("footer: shows page range and total using ceil(total/limit)", () => {
    renderTable({ page: 2, total: 37, limit: 10 });
    // ceil(37/10) = 4
    expect(screen.getByText(/2 - 4 of 37 row\(s\)/i)).toBeInTheDocument();
  });

  test("edge: total 0 results in '1 - 0 of 0 row(s)' (decide on desired behavior)", () => {
    renderTable({ page: 1, total: 0, limit: 10 });
    // This exposes the UX edge; consider clamping maxPage to at least 1.
    expect(screen.getByText(/1 - 0 of 0 row\(s\)/i)).toBeInTheDocument();
  });
});
