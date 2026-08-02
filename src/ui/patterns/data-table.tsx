import type { ReactNode } from "react";
import { cn } from "../lib/utils";
import { Skeleton } from "../primitives/skeleton";

export interface DataTableColumn<T> {
    /** Stable column id — also used as React key. */
    id: string;
    header: ReactNode;
    /** Cell renderer. Receives the full row so it can access multiple fields. */
    cell: (row: T) => ReactNode;
    align?: "left" | "right" | "center";
    /** Tailwind width class, e.g. "w-32". Optional. */
    width?: string;
    /** Header cell extra classes (e.g. "hidden md:table-cell" for responsive). */
    headerClassName?: string;
    /** Body cell extra classes. */
    cellClassName?: string;
}

export interface DataTableProps<T> {
    data: T[] | undefined;
    columns: DataTableColumn<T>[];
    rowKey: (row: T, index: number) => string | number;
    isLoading?: boolean;
    /** Number of skeleton rows to render while loading. Default 5. */
    skeletonRows?: number;
    /** Fallback rendered when data is empty (and not loading). Required because callers
     *  are expected to use <EmptyState> with feature-specific copy/actions. */
    empty: ReactNode;
    onRowClick?: (row: T) => void;
    /** Apply zebra striping. Default true. */
    striped?: boolean;
    className?: string;
}

const ALIGN: Record<NonNullable<DataTableColumn<unknown>["align"]>, string> = {
    left: "text-left",
    right: "text-right",
    center: "text-center",
};

/**
 * Lightweight semantic table. Server-side paging/sorting/filtering is the
 * norm — this component only renders rows. If a feature genuinely needs
 * client-side sorting, drop in @tanstack/react-table at the call site.
 *
 * `empty` is required so we never silently render a zero-row table.
 */
export function DataTable<T>({
    data,
    columns,
    rowKey,
    isLoading = false,
    skeletonRows = 5,
    empty,
    onRowClick,
    striped = true,
    className,
}: DataTableProps<T>) {
    if (isLoading) {
        return (
            <div className={cn("overflow-hidden rounded-lg border border-border", className)}>
                <table className="w-full text-sm">
                    <thead className="border-b border-border bg-surface-muted">
                        <tr>
                            {columns.map((col) => (
                                <th
                                    key={col.id}
                                    className={cn(
                                        "px-4 py-3 font-medium text-foreground-muted",
                                        ALIGN[col.align ?? "left"],
                                        col.width,
                                        col.headerClassName,
                                    )}
                                >
                                    {col.header}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {Array.from({ length: skeletonRows }).map((_, idx) => (
                            // biome-ignore lint/suspicious/noArrayIndexKey: skeleton placeholder rows have no stable id
                            <tr key={idx} className="border-b border-border last:border-b-0">
                                {columns.map((col) => (
                                    <td key={col.id} className="px-4 py-3">
                                        <Skeleton className="h-4 w-full max-w-[12rem]" />
                                    </td>
                                ))}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        );
    }

    if (!data || data.length === 0) {
        return <>{empty}</>;
    }

    const interactive = Boolean(onRowClick);

    return (
        <div
            className={cn("overflow-hidden rounded-lg border border-border bg-surface", className)}
        >
            <table className="w-full text-sm">
                <thead className="border-b border-border bg-surface-muted">
                    <tr>
                        {columns.map((col) => (
                            <th
                                key={col.id}
                                scope="col"
                                className={cn(
                                    "px-4 py-3 font-medium text-foreground-muted",
                                    ALIGN[col.align ?? "left"],
                                    col.width,
                                    col.headerClassName,
                                )}
                            >
                                {col.header}
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {data.map((row, idx) => (
                        <tr
                            key={rowKey(row, idx)}
                            onClick={interactive ? () => onRowClick?.(row) : undefined}
                            className={cn(
                                "border-b border-border last:border-b-0 transition-colors",
                                striped && idx % 2 === 1 && "bg-surface-muted/40",
                                interactive && "cursor-pointer hover:bg-brand-50/40",
                            )}
                        >
                            {columns.map((col) => (
                                <td
                                    key={col.id}
                                    className={cn(
                                        "px-4 py-3 text-foreground",
                                        ALIGN[col.align ?? "left"],
                                        col.cellClassName,
                                    )}
                                >
                                    {col.cell(row)}
                                </td>
                            ))}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}
