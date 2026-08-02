"use client";

import {
    Bar,
    BarChart,
    CartesianGrid,
    Cell,
    Line,
    LineChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from "recharts";

const AXIS = { fontSize: 12, fill: "#6b7280" };
const GRID = "#e5e7eb";
const BRAND = "#087f3c";

const tooltipStyle = {
    borderRadius: 10,
    border: "1px solid #e5e7eb",
    boxShadow: "0 4px 8px -2px rgb(0 0 0 / 0.08)",
    fontSize: 12,
};

export interface SeriesPoint {
    label: string;
    value: number;
}

export function BarSeries({
    data,
    height = 220,
    highlightMax = false,
    color = BRAND,
}: {
    data: SeriesPoint[];
    height?: number;
    highlightMax?: boolean;
    color?: string;
}) {
    const max = Math.max(...data.map((d) => d.value), 0);
    return (
        <ResponsiveContainer width="100%" height={height}>
            <BarChart data={data} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                <CartesianGrid vertical={false} stroke={GRID} />
                <XAxis dataKey="label" tick={AXIS} tickLine={false} axisLine={{ stroke: GRID }} />
                <YAxis tick={AXIS} tickLine={false} axisLine={false} allowDecimals={false} />
                <Tooltip cursor={{ fill: "rgba(8,127,60,0.06)" }} contentStyle={tooltipStyle} />
                <Bar dataKey="value" radius={[4, 4, 0, 0]} maxBarSize={44}>
                    {data.map((d) => (
                        <Cell
                            key={d.label}
                            fill={highlightMax && d.value === max && max > 0 ? "#12a150" : color}
                        />
                    ))}
                </Bar>
            </BarChart>
        </ResponsiveContainer>
    );
}

export function LineSeries({ data, height = 220 }: { data: SeriesPoint[]; height?: number }) {
    return (
        <ResponsiveContainer width="100%" height={height}>
            <LineChart data={data} margin={{ top: 8, right: 12, left: -18, bottom: 0 }}>
                <CartesianGrid vertical={false} stroke={GRID} />
                <XAxis dataKey="label" tick={AXIS} tickLine={false} axisLine={{ stroke: GRID }} />
                <YAxis tick={AXIS} tickLine={false} axisLine={false} allowDecimals={false} />
                <Tooltip contentStyle={tooltipStyle} />
                <Line
                    type="monotone"
                    dataKey="value"
                    stroke={BRAND}
                    strokeWidth={2.5}
                    dot={{ r: 3, fill: BRAND }}
                    activeDot={{ r: 5 }}
                />
            </LineChart>
        </ResponsiveContainer>
    );
}
