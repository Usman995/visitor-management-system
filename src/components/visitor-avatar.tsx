import { cn } from "@/ui/lib/utils";

interface VisitorAvatarProps {
    name: string;
    hasPhoto?: boolean;
    className?: string;
    size?: "sm" | "md" | "lg";
}

const SIZES = {
    sm: "size-8 text-xs",
    md: "size-10 text-sm",
    lg: "size-16 text-lg",
};

/**
 * Initials avatar for a visitor. `hasPhoto` swaps to a camera-style tint to
 * signal a captured photograph is on file (the demo has no real image assets).
 */
export function VisitorAvatar({ name, hasPhoto, className, size = "md" }: VisitorAvatarProps) {
    const initials = name
        .replace(/\(.*?\)/g, "")
        .trim()
        .split(/\s+/)
        .map((p) => p[0])
        .filter(Boolean)
        .slice(0, 2)
        .join("")
        .toUpperCase();

    return (
        <span
            className={cn(
                "flex shrink-0 items-center justify-center rounded-full font-semibold",
                hasPhoto ? "bg-brand-600 text-white" : "bg-brand-100 text-brand-700",
                SIZES[size],
                className,
            )}
            aria-hidden="true"
        >
            {initials || "?"}
        </span>
    );
}
