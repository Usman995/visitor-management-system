"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { useState } from "react";
import { AuthScaffold } from "@/ui/patterns/auth-scaffold";
import { Button } from "@/ui/primitives/button";
import { Input } from "@/ui/primitives/input";
import { FormField } from "@/ui/patterns/form-field";
import { cn } from "@/ui/lib/utils";
import { personas } from "@/features/demo-store/data";
import { useStore } from "@/features/demo-store/store";
import { Fuel } from "lucide-react";

export default function LoginPage() {
    const router = useRouter();
    const { setPersona, persona } = useStore();
    const [selected, setSelected] = useState(persona.id);

    const signIn = () => {
        setPersona(selected);
        router.push("/");
    };

    return (
        <AuthScaffold
            className="min-h-screen"
            logo={
                <div className="flex size-14 items-center justify-center rounded-xl bg-brand-600 text-white shadow-md">
                    <Fuel className="size-7" />
                </div>
            }
            title="NNPC Visitor Management"
            subtitle="Sign in to the visitor management portal"
        >
            <div className="space-y-4">
                <FormField label="Email">
                    <Input type="email" defaultValue={personas.find((p) => p.id === selected)?.email} readOnly />
                </FormField>
                <FormField label="Password">
                    <Input type="password" defaultValue="demo" />
                </FormField>

                <div>
                    <p className="mb-1.5 text-xs font-medium text-foreground-muted">Sign in as (demo role)</p>
                    <div className="grid grid-cols-2 gap-2">
                        {personas.map((p) => (
                            <button
                                key={p.id}
                                type="button"
                                onClick={() => setSelected(p.id)}
                                className={cn(
                                    "rounded-lg border px-3 py-2 text-left text-xs transition-colors",
                                    selected === p.id
                                        ? "border-brand-600 bg-brand-50 text-brand-700"
                                        : "border-border hover:bg-surface-muted",
                                )}
                            >
                                <span className="block font-medium text-foreground">{p.roleLabel}</span>
                                <span className="block text-foreground-muted">{p.name}</span>
                            </button>
                        ))}
                    </div>
                </div>

                <Button className="w-full" onClick={signIn}>
                    Sign in
                </Button>
                <p className="text-center text-xs text-foreground-muted">
                    Are you a visitor?{" "}
                    <Link href="/preregister" className="text-brand-600 hover:underline">
                        Self-register here
                    </Link>
                </p>
            </div>
        </AuthScaffold>
    );
}
