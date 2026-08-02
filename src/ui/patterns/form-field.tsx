import type { HTMLAttributes, ReactElement, ReactNode } from "react";
import { useId } from "react";
import { cn } from "../lib/utils";
import { Label } from "../primitives/label";

export interface FormFieldProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
    label: ReactNode;
    /** Inline help text shown below the label. */
    description?: ReactNode;
    /** Validation error from RHF. Replaces description when set. */
    error?: string;
    required?: boolean;
    /** The control element. Receives `id` and `aria-*` props via React.cloneElement. */
    children: ReactElement<{
        id?: string;
        "aria-describedby"?: string;
        "aria-invalid"?: boolean;
        required?: boolean;
    }>;
}

/**
 * Wraps a control with its label, description, and error message.
 * Auto-generates an `id` and wires `aria-describedby` / `aria-invalid` so
 * screen readers announce state.
 *
 * Usage:
 *   <FormField label="Email" error={errors.email?.message}>
 *     <Input type="email" {...register("email")} />
 *   </FormField>
 */
export function FormField({
    label,
    description,
    error,
    required,
    children,
    className,
    ...props
}: FormFieldProps) {
    const reactId = useId();
    const id = children.props.id ?? `field-${reactId}`;
    const descriptionId = description || error ? `${id}-desc` : undefined;

    const control = {
        ...children,
        props: {
            ...children.props,
            id,
            required: required ?? children.props.required,
            "aria-describedby": descriptionId,
            "aria-invalid": Boolean(error),
        },
    } as ReactElement;

    return (
        <div className={cn("flex flex-col gap-1.5", className)} {...props}>
            <Label htmlFor={id}>
                {label}
                {required && <span className="ml-0.5 text-danger">*</span>}
            </Label>
            {control}
            {(description || error) && (
                <p
                    id={descriptionId}
                    className={cn("text-xs", error ? "text-danger" : "text-foreground-muted")}
                >
                    {error ?? description}
                </p>
            )}
        </div>
    );
}
