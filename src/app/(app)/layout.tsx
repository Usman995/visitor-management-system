import type { ReactNode } from "react";
import { VmsShell } from "@/features/shell/vms-shell";

export default function AppLayout({ children }: { children: ReactNode }) {
    return <VmsShell>{children}</VmsShell>;
}
