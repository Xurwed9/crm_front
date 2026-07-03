import { useState, useMemo, type ReactNode } from "react"
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  flexRender,
  type ColumnDef,
  type SortingState,
} from "@tanstack/react-table"
import { ChevronUp, ChevronDown, ChevronsUpDown, ChevronLeft, ChevronRight, ArrowLeft, ArrowRight } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/utils/cn"
import { useTranslation } from "react-i18next"

interface SettingsTableProps<T> {
  columns: ColumnDef<T>[]
  data: T[]
  loading?: boolean
  searchable?: boolean
  searchPlaceholder?: string
  onSearch?: (value: string) => void
  searchValue?: string
  pageCount?: number
  pageIndex?: number
  onPageChange?: (page: number) => void
  emptyMessage?: string
  toolbar?: ReactNode
}

export function SettingsTable<T>({
  columns,
  data,
  loading,
  searchable,
  searchPlaceholder,
  onSearch,
  searchValue,
  pageCount,
  pageIndex = 0,
  onPageChange,
  emptyMessage,
  toolbar,
}: SettingsTableProps<T>) {
  const { t } = useTranslation()
  const searchPlaceholderText = searchPlaceholder ?? t("common.search")
  const emptyMessageText = emptyMessage ?? t("common.noItems")
  const [sorting, setSorting] = useState<SortingState>([])
  const [globalFilter, setGlobalFilter] = useState("")

  const tableData = useMemo(() => (loading ? Array(5).fill({}) as T[] : data), [loading, data])

  const tableColumns = useMemo<ColumnDef<T>[]>(
    () =>
      loading
        ? columns.map((col) => ({
            ...col,
            cell: () => <Skeleton className="h-5 w-full" />,
          }))
        : columns,
    [loading, columns]
  )

  const table = useReactTable({
    data: tableData,
    columns: tableColumns,
    state: {
      sorting,
      globalFilter: searchValue ?? globalFilter,
    },
    onSortingChange: setSorting,
    onGlobalFilterChange: onSearch ? undefined : setGlobalFilter,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: pageCount ? undefined : getPaginationRowModel(),
    manualPagination: !!pageCount,
    pageCount: pageCount ?? -1,
  })

  const handleSearch = (value: string) => {
    if (onSearch) {
      onSearch(value)
    } else {
      setGlobalFilter(value)
    }
  }

  return (
    <div className="space-y-4">
      {(searchable || toolbar) && (
        <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
          {searchable && (
            <Input
              placeholder={searchPlaceholderText}
              value={searchValue ?? globalFilter}
              onChange={(e) => handleSearch(e.target.value)}
              className="max-w-xs"
            />
          )}
          {toolbar && <div className="flex items-center gap-2 ml-auto">{toolbar}</div>}
        </div>
      )}

      <div className="rounded-xl border border-white/[0.08] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              {table.getHeaderGroups().map((headerGroup) => (
                <tr key={headerGroup.id} className="border-b border-white/[0.08]">
                  {headerGroup.headers.map((header) => (
                    <th
                      key={header.id}
                      className={cn(
                        "px-4 py-3 text-left text-xs font-medium text-[#94a3b8] uppercase tracking-wider",
                        header.column.getCanSort() && "cursor-pointer select-none hover:text-white transition-colors"
                      )}
                      onClick={header.column.getToggleSortingHandler()}
                    >
                      <div className="flex items-center gap-1">
                        {flexRender(header.column.columnDef.header, header.getContext())}
                        {header.column.getCanSort() && (
                          <>
                            {header.column.getIsSorted() === "asc" ? (
                              <ChevronUp className="h-3.5 w-3.5" />
                            ) : header.column.getIsSorted() === "desc" ? (
                              <ChevronDown className="h-3.5 w-3.5" />
                            ) : (
                              <ChevronsUpDown className="h-3.5 w-3.5 opacity-30" />
                            )}
                          </>
                        )}
                      </div>
                    </th>
                  ))}
                </tr>
              ))}
            </thead>
            <tbody className="divide-y divide-white/[0.04]">
              {table.getRowModel().rows.length === 0 && !loading ? (
                <tr>
                  <td colSpan={columns.length} className="px-4 py-12 text-center text-sm text-[#94a3b8]">
                    {emptyMessageText}
                  </td>
                </tr>
              ) : (
                table.getRowModel().rows.map((row) => (
                  <tr
                    key={row.id}
                    className="hover:bg-white/[0.02] transition-colors"
                  >
                    {row.getVisibleCells().map((cell) => (
                      <td key={cell.id} className="px-4 py-3 text-sm text-white">
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </td>
                    ))}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {(pageCount || !loading) && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-[#94a3b8]">
            {loading ? t("common.loading") : t("common.resultsOf", { count: table.getRowModel().rows.length, total: data.length })}
          </p>
          <div className="flex items-center gap-1">
            <Button
              variant="outline"
              size="icon"
              onClick={() => {
                if (onPageChange && pageIndex > 0) {
                  onPageChange(pageIndex - 1)
                } else {
                  table.previousPage()
                }
              }}
              disabled={pageCount ? pageIndex === 0 : !table.getCanPreviousPage()}
              className="h-8 w-8"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            {pageCount ? (
              <>
                <span className="px-2 text-sm text-[#94a3b8]">
                  {t("common.pageOf", { page: pageIndex + 1, total: pageCount })}
                </span>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => onPageChange?.(pageIndex + 1)}
                  disabled={pageIndex + 1 >= pageCount}
                  className="h-8 w-8"
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </>
            ) : (
              <>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => table.nextPage()}
                  disabled={!table.getCanNextPage()}
                  className="h-8 w-8"
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
