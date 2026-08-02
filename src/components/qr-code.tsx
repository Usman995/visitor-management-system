import { cn } from "@/ui/lib/utils";

/**
 * Dependency-free faux-QR. Renders a deterministic module grid derived from a
 * hash of `value` plus fixed finder patterns in three corners — visually
 * reads as a QR code for the demo without pulling in a QR library. Not
 * scannable; it stands in for the real code in badges and invitations.
 */
function hashString(s: string): number {
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) {
        h ^= s.charCodeAt(i);
        h = Math.imul(h, 16777619);
    }
    return h >>> 0;
}

export function QrCode({ value, size = 132, className }: { value: string; size?: number; className?: string }) {
    const modules = 21;
    const cell = size / modules;
    const seed = hashString(value);

    const isFinder = (r: number, c: number) => {
        const inBox = (br: number, bc: number) =>
            r >= br && r < br + 7 && c >= bc && c < bc + 7;
        return inBox(0, 0) || inBox(0, modules - 7) || inBox(modules - 7, 0);
    };
    const finderFilled = (r: number, c: number) => {
        const local = (br: number, bc: number) => {
            const lr = r - br;
            const lc = c - bc;
            const ring = lr === 0 || lr === 6 || lc === 0 || lc === 6;
            const core = lr >= 2 && lr <= 4 && lc >= 2 && lc <= 4;
            return ring || core;
        };
        if (r < 7 && c < 7) return local(0, 0);
        if (r < 7 && c >= modules - 7) return local(0, modules - 7);
        if (r >= modules - 7 && c < 7) return local(modules - 7, 0);
        return false;
    };

    const rects: string[] = [];
    for (let r = 0; r < modules; r++) {
        for (let c = 0; c < modules; c++) {
            let filled: boolean;
            if (isFinder(r, c)) {
                filled = finderFilled(r, c);
            } else {
                filled = ((seed >> ((r * modules + c) % 31)) ^ (r * 7 + c * 13)) % 3 === 0;
            }
            if (filled) {
                rects.push(
                    `<rect x="${(c * cell).toFixed(2)}" y="${(r * cell).toFixed(2)}" width="${cell.toFixed(2)}" height="${cell.toFixed(2)}" />`,
                );
            }
        }
    }

    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}"><rect width="${size}" height="${size}" fill="#ffffff"/><g fill="#0a2f21">${rects.join("")}</g></svg>`;

    return (
        <img
            src={`data:image/svg+xml;utf8,${encodeURIComponent(svg)}`}
            width={size}
            height={size}
            alt={`QR code for ${value}`}
            className={cn("rounded-md", className)}
        />
    );
}
