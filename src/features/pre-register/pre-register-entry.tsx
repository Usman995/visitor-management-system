"use client";

import { useSearchParams } from "next/navigation";
import { PreRegisterForm } from "./pre-register-form";

export function PreRegisterEntry() {
    const params = useSearchParams();
    return <PreRegisterForm walkin={params.get("walkin") === "1"} />;
}
