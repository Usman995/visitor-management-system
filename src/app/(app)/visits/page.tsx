import { Suspense } from "react";
import { VisitsView } from "@/features/visits/visits-view";

export default function VisitsPage() {
    return (
        <Suspense fallback={null}>
            <VisitsView />
        </Suspense>
    );
}
