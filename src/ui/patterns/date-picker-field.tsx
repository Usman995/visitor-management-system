"use client";

import { format, parseISO } from "date-fns";
import { CalendarIcon } from "lucide-react";
import { useId } from "react";
import type { Control, FieldPath, FieldValues } from "react-hook-form";
import { Controller } from "react-hook-form";
import { cn } from "../lib/utils";
import { Button } from "../primitives/button";
import { Calendar, type CalendarProps } from "../primitives/calendar";
import { Label } from "../primitives/label";
import { Popover, PopoverContent, PopoverTrigger } from "../primitives/popover";

type DatePickerCalendarProps = Omit<CalendarProps, "mode" | "selected" | "onSelect" | "required">;

export interface DatePickerFieldProps<T extends FieldValues> {
    control: Control<T>;
    name: FieldPath<T>;
    label: string;
    error?: string;
    required?: boolean;
    placeholder?: string;
    description?: string;
    /** Applied to the trigger button (`htmlFor` on the label). */
    id?: string;
    triggerClassName?: string;
    /** Override calendar theme tokens (see `--calendar-*` on `Calendar`). */
    themeClassName?: string;
    calendarClassName?: string;
    popoverContentClassName?: string;
    calendarProps?: DatePickerCalendarProps;
}

function parseDateValue(value: string | undefined) {
    if (!value) return undefined;
    try {
        return parseISO(value);
    } catch {
        return undefined;
    }
}

export function DatePickerField<T extends FieldValues>({
    control,
    name,
    label,
    error,
    required,
    placeholder = "Pick a date",
    description,
    id,
    triggerClassName,
    themeClassName,
    calendarClassName,
    popoverContentClassName,
    calendarProps,
}: DatePickerFieldProps<T>) {
    const reactId = useId();
    const triggerId = id ?? `field-${reactId}`;
    const descriptionId = description || error ? `${triggerId}-desc` : undefined;

    return (
        <Controller
            control={control}
            name={name}
            render={({ field }) => {
                const selected = parseDateValue(field.value);

                return (
                    <div className="flex flex-col gap-1.5">
                        <Label htmlFor={triggerId}>
                            {label}
                            {required ? <span className="ml-0.5 text-danger">*</span> : null}
                        </Label>
                        <Popover>
                            <PopoverTrigger asChild>
                                <Button
                                    id={triggerId}
                                    type="button"
                                    variant="outline"
                                    aria-describedby={descriptionId}
                                    aria-invalid={Boolean(error)}
                                    className={cn(
                                        "h-10 w-full justify-start rounded-lg px-3 text-left font-normal",
                                        !field.value && "text-foreground-muted",
                                        triggerClassName,
                                    )}
                                >
                                    <CalendarIcon className="size-4 shrink-0" />
                                    {selected ? format(selected, "PPP") : placeholder}
                                </Button>
                            </PopoverTrigger>
                            <PopoverContent
                                className={cn("w-auto p-0", popoverContentClassName)}
                                align="start"
                            >
                                <Calendar
                                    mode="single"
                                    selected={selected}
                                    onSelect={(date) => {
                                        field.onChange(date ? format(date, "yyyy-MM-dd") : "");
                                    }}
                                    className={cn(themeClassName, calendarClassName)}
                                    {...calendarProps}
                                />
                            </PopoverContent>
                        </Popover>
                        {(description || error) && (
                            <p
                                id={descriptionId}
                                className={cn(
                                    "text-xs",
                                    error ? "text-danger" : "text-foreground-muted",
                                )}
                            >
                                {error ?? description}
                            </p>
                        )}
                    </div>
                );
            }}
        />
    );
}
