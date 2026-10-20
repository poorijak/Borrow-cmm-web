import {
  ColumnDef,
  ExpandedState,
  flexRender,
  getCoreRowModel,
  getExpandedRowModel,
  getSortedRowModel,
  Row,
  SortingState,
  useReactTable,
  VisibilityState,
} from "@tanstack/react-table";
import React, { useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../ui/table";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";
import { Button } from "../ui/button";
import { Columns2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { Skeleton } from "../ui/skeleton";

export const DataTable = ({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) => {
  return <div className={cn("flex flex-col gap-4", className)}>{children}</div>;
};

interface DataTableProps<TData, TValue> {
  onRowClick?: (row: TData) => void;
  columns: ColumnDef<TData, TValue>[];
  isLoading?: boolean;
  data: TData[];
  searchbar?: boolean;
  loadingRows?: number;
  configBtn?: boolean;
  className?: string;
  renderSubComponent?: (props: { row: Row<TData> }) => React.ReactNode;
  getSubRows?: (row: TData) => TData[] | undefined;
  getRowCanExpand?: (row: Row<TData>) => boolean;
}

export default function DataTableContent<TData, TValue>({
  columns,
  onRowClick,
  data,
  isLoading = false,
  loadingRows = 5,
  className,
  configBtn = false,
  renderSubComponent,
  getSubRows,
  getRowCanExpand,
}: DataTableProps<TData, TValue>) {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({});
  const [expanded, setExpanded] = useState<ExpandedState>({});

  const table = useReactTable({
    data,
    columns,
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSubRows: getSubRows ?? ((row: any) => row.children),
    getSortedRowModel: getSortedRowModel(),
    onColumnVisibilityChange: setColumnVisibility,
    getExpandedRowModel: getExpandedRowModel(),
    onExpandedChange: setExpanded,
    getRowCanExpand:
      getRowCanExpand ?? (renderSubComponent ? () => true : undefined),
    state: {
      sorting,
      columnVisibility,
      expanded,
    },
  });
  return (
    <div className="flex flex-col">
      <div className="flex justify-start md:justify-between">
        {configBtn && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline">
                <Columns2 className="text-muted-foreground" />
                ปรับแต่ง
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {table
                .getAllColumns()
                .filter((column) => column.getCanHide())
                .map((column) => (
                  <DropdownMenuCheckboxItem
                    key={column.id}
                    className="capitalize"
                    checked={column.getIsVisible()}
                    onCheckedChange={(value) =>
                      column.toggleVisibility(!!value)
                    }
                  >
                    {column.id}
                  </DropdownMenuCheckboxItem>
                ))}
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>
      <div className={cn("rounded-lg border", className)}>
        <Table>
          <TableHeader className="bg-muted sticky top-0 z-10">
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <TableHead
                    key={header.id}
                    colSpan={header.colSpan}
                    style={{ width: header.getSize() }}
                    className="text-muted-foreground"
                  >
                    {header.isPlaceholder
                      ? null
                      : flexRender(
                          header.column.columnDef.header,
                          header.getContext(),
                        )}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>

          <TableBody>
            {isLoading ? (
              Array.from({ length: loadingRows ?? 5 }).map((_, index) => (
                <TableRow key={index}>
                  {table.getVisibleLeafColumns().map((colunm) => {
                    const meta = colunm.columnDef.meta as
                      { align?: "left" | "center" | "right" } | undefined;
                    const isCenter = meta?.align === "center";
                    const isRight = meta?.align === "right";

                    return (
                      <TableCell key={colunm.id} className="py-4">
                        <Skeleton
                          style={{ width: colunm.getSize() }}
                          className={cn(
                            "h-5 w-full",
                            isCenter && "mx-auto",
                            isRight && "ml-auto",
                          )}
                        />
                      </TableCell>
                    );
                  })}
                </TableRow>
              ))
            ) : table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <React.Fragment key={row.id}>
                  <TableRow
                    tabIndex={onRowClick ? 0 : undefined}
                    aria-haspopup={onRowClick ? "dialog" : undefined}
                    onKeyDown={(event) => {
                      if (event.target !== event.currentTarget || !onRowClick)
                        return;
                      if (event.key === "Enter" || event.key === " ") {
                        event.preventDefault();
                        onRowClick(row.original);
                      }
                    }}
                    data-state={row.getIsSelected() && "selected"}
                    className={cn(
                      (onRowClick || row.getCanExpand()) && "cursor-pointer",
                      row.getIsExpanded()
                        ? "bg-muted hover:bg-muted"
                        : "bg-white",
                    )}
                    onClick={(e) => {
                      if (
                        (e.target as HTMLElement).closest(
                          "button, a, input, select, textarea, [role='menuitem']",
                        )
                      ) {
                        return;
                      }
                      onRowClick?.(row.original);
                      if (row.getCanExpand()) {
                        row.toggleExpanded();
                      }
                    }}
                  >
                    {row.getVisibleCells().map((cell) => (
                      <TableCell key={cell.id}>
                        {flexRender(
                          cell.column.columnDef.cell,
                          cell.getContext(),
                        )}
                      </TableCell>
                    ))}
                  </TableRow>
                  {row.getIsExpanded() && (
                    <TableRow className="hover:bg-transparent">
                      <TableCell colSpan={row.getVisibleCells().length}>
                        {renderSubComponent ? (
                          renderSubComponent({ row })
                        ) : (
                          <div className="text-muted-foreground p-4 text-sm">
                            Expanded content for row {row.id}
                          </div>
                        )}
                      </TableCell>
                    </TableRow>
                  )}
                </React.Fragment>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="h-60 text-center"
                >
                  ไม่พบข้อมูล
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
