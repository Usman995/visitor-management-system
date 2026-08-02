import { Suspense } from "react";
import { PreRegisterEntry } from "@/features/pre-register/pre-register-entry";

export default function PreRegisterPage() {
    return (
        <Suspense fallback={null}>
            <PreRegisterEntry />
        </Suspense>
    );
}
