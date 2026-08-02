import { use } from "react";
import { VisitDetail } from "@/features/visits/visit-detail";

export default function VisitDetailPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = use(params);
    return <VisitDetail visitId={id} />;
}
