"use client";

import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from "lucide-react";
import { cn } from "../lib/utils";
import { Button } from "../primitives/button";

export interface PaginationProps {
    page: number;
    pageSize: number;
    total: number;
    onPageChange: (page: number) => void;
    className?: string;
}

/**
 * Paging control for list pages. Matches the backend's
 * { page, pageSize, total } shape.
 *
 * First/last + prev/next + a "Page N of M" readout. No page-number pills
 * (those break with very large datasets). When we need jump-to-page, add a
 * number input here, not a row of buttons.
 */
export function Pagination({ page, pageSize, total, onPageChange, className }: PaginationProps) {
    const totalPages = Math.max(1, Math.ceil(total / pageSize));
    const start = total === 0 ? 0 : (page - 1) * pageSize + 1;
    const end = Math.min(total, page * pageSize);
    const canPrev = page > 1;
    const canNext = page < totalPages;

    return (
        <div
            className={cn(
                "flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between",
                className,
            )}
        >
            <p className="text-xs text-foreground-muted">
                Showing{" "}
                <span className="font-medium text-foreground">
                    {start}–{end}
                </span>{" "}
                of <span className="font-medium text-foreground">{total}</span>
            </p>
            <div className="flex items-center gap-1.5">
                <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="size-8 px-0"
                    disabled={!canPrev}
                    onClick={() => onPageChange(1)}
                    aria-label="First page"
                >
                    <ChevronsLeft className="size-4" />
                </Button>
                <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={!canPrev}
                    onClick={() => onPageChange(page - 1)}
                >
                    <ChevronLeft className="size-4" />
                    Previous
                </Button>
                <span className="px-1 text-xs text-foreground-muted">
                    Page <span className="font-medium text-foreground">{page}</span> of{" "}
                    <span className="font-medium text-foreground">{totalPages}</span>
                </span>
                <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={!canNext}
                    onClick={() => onPageChange(page + 1)}
                >
                    Next
                    <ChevronRight className="size-4" />
                </Button>
                <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="size-8 px-0"
                    disabled={!canNext}
                    onClick={() => onPageChange(totalPages)}
                    aria-label="Last page"
                >
                    <ChevronsRight className="size-4" />
                </Button>
            </div>
        </div>
    );
}
