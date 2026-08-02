import { Download, File, FileImage, FileSpreadsheet, FileText } from "lucide-react";
import type { ComponentType, HTMLAttributes, ReactNode } from "react";
import { cn } from "../lib/utils";

export interface AttachmentItem {
    id: string;
    fileName: string;
    mimeType?: string;
    sizeBytes?: number;
    /** When provided, the row becomes a download link. */
    href?: string;
    /** Right-side action slot (e.g. delete button) — replaces the default download icon. */
    action?: ReactNode;
}

export interface AttachmentListProps extends HTMLAttributes<HTMLUListElement> {
    items: AttachmentItem[];
    /** "list" stacks rows; "grid" renders cards. Default "list". */
    layout?: "list" | "grid";
}

const SI_THRESHOLDS = ["B", "KB", "MB", "GB", "TB"];

function formatBytes(bytes: number): string {
    if (bytes === 0) return "0 B";
    const idx = Math.min(SI_THRESHOLDS.length - 1, Math.floor(Math.log10(bytes) / 3));
    const value = bytes / 1000 ** idx;
    return `${value.toFixed(value >= 10 || idx === 0 ? 0 : 1)} ${SI_THRESHOLDS[idx]}`;
}

function pickIcon(mimeType: string | undefined): ComponentType<{ className?: string }> {
    if (!mimeType) return File;
    if (mimeType.startsWith("image/")) return FileImage;
    if (mimeType === "application/pdf") return FileText;
    if (mimeType.includes("spreadsheet") || mimeType === "text/csv") return FileSpreadsheet;
    if (mimeType.startsWith("text/") || mimeType.includes("word")) return FileText;
    return File;
}

/**
 * Renders uploaded files. Each row links to `href` if provided; otherwise it's
 * presentational (caller owns the download wiring). `action` slot replaces
 * the default download glyph for cases like "remove" buttons during edit.
 */
export function AttachmentList({
    items,
    layout = "list",
    className,
    ...props
}: AttachmentListProps) {
    const isGrid = layout === "grid";
    return (
        <ul
            className={cn(
                isGrid
                    ? "grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3"
                    : "flex flex-col gap-2",
                className,
            )}
            {...props}
        >
            {items.map((item) => {
                const Icon = pickIcon(item.mimeType);
                const inner = (
                    <div
                        className={cn(
                            "flex items-center gap-3 rounded-md border border-border bg-surface px-3 py-2 transition-colors",
                            item.href && "hover:border-brand-300 hover:bg-brand-50/40",
                        )}
                    >
                        <span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-surface-muted text-foreground-muted">
                            <Icon className="size-4" />
                        </span>
                        <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-medium text-foreground">
                                {item.fileName}
                            </p>
                            {item.sizeBytes != null && (
                                <p className="text-xs text-foreground-muted">
                                    {formatBytes(item.sizeBytes)}
                                </p>
                            )}
                        </div>
                        {item.action ??
                            (item.href && (
                                <Download className="size-4 shrink-0 text-foreground-muted" />
                            ))}
                    </div>
                );
                return (
                    <li key={item.id}>
                        {item.href ? (
                            <a href={item.href} className="block" download>
                                {inner}
                            </a>
                        ) : (
                            inner
                        )}
                    </li>
                );
            })}
        </ul>
    );
}
