import { GeistMono } from "geist/font/mono";
import { GeistSans } from "geist/font/sans";
import type { Metadata } from "next";
import { Toaster } from "@/ui/primitives/toaster";
import { DemoStoreProvider } from "@/features/demo-store/store";
import "./globals.css";

export const metadata: Metadata = {
    title: "NNPC Visitor Management System",
    description:
        "Enterprise Visitor Management System — pre-registration, reception, screening, badging and emergency evacuation across NNPC sites.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
    return (
        <html
            lang="en"
            className={`${GeistSans.variable} ${GeistMono.variable} h-full antialiased`}
        >
            <body className="min-h-full flex flex-col">
                <DemoStoreProvider>{children}</DemoStoreProvider>
                <Toaster />
            </body>
        </html>
    );
}
