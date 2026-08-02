"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { cn } from "../lib/utils";
import { Button } from "../primitives/button";
import { Input } from "../primitives/input";
import { FormField } from "./form-field";

export const loginSchema = z.object({
    email: z.string().email("Enter a valid email address"),
    password: z.string().min(1, "Password is required"),
});

export type LoginInput = z.infer<typeof loginSchema>;

export interface LoginActionResult {
    ok: boolean;
    error?: string;
}

export interface LoginFormProps {
    /**
     * Server Action bound by the host app — does the actual /auth/login
     * call, persists the session cookie, and redirects on success.
     * On failure, return `{ ok: false, error }` so the form can surface it.
     */
    action: (input: LoginInput, fromPath: string) => Promise<LoginActionResult | undefined>;
    /** Path to redirect to after a successful login. Default "/". */
    from?: string;
    /** Slot rendered below the submit button (e.g. "Forgot password?" link). */
    footer?: React.ReactNode;
    /** Host-app styling for the submit button (e.g. MDA `bg-mda-action`). */
    submitClassName?: string;
    /** Host-app styling for email/password inputs (e.g. MDA focus ring). */
    inputClassName?: string;
}

/**
 * Shared sign-in form. Each portal wires its own server action via the
 * `action` prop. This component owns the schema, validation, pending state,
 * and error rendering — no app-level duplication.
 */
export function LoginForm({
    action,
    from = "/",
    footer,
    submitClassName,
    inputClassName,
}: LoginFormProps) {
    const [pending, startTransition] = useTransition();
    const [serverError, setServerError] = useState<string | null>(null);
    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm<LoginInput>({
        resolver: zodResolver(loginSchema),
        defaultValues: { email: "", password: "" },
    });

    const onSubmit = (values: LoginInput) => {
        setServerError(null);
        startTransition(async () => {
            const result = await action(values, from);
            // Server Actions that redirect throw — we only see a result on failure.
            if (result && !result.ok) {
                setServerError(result.error ?? "Sign in failed");
            }
        });
    };

    return (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
            <FormField label="Email" error={errors.email?.message} required>
                <Input
                    type="email"
                    autoComplete="email"
                    autoFocus
                    {...register("email")}
                    className={inputClassName}
                />
            </FormField>
            <FormField label="Password" error={errors.password?.message} required>
                <Input
                    type="password"
                    autoComplete="current-password"
                    {...register("password")}
                    className={inputClassName}
                />
            </FormField>
            {serverError && (
                <p role="alert" className="text-sm text-danger">
                    {serverError}
                </p>
            )}
            <Button type="submit" disabled={pending} className={cn("w-full", submitClassName)}>
                {pending ? "Signing in…" : "Sign in"}
            </Button>
            {footer}
        </form>
    );
}
