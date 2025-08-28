import React from "react";
import { Head } from "@inertiajs/react";

interface Props {
    children: React.ReactNode;
    title?: string;
}

export default function AuthenticatedLayout({ children, title }: Props) {
    return (
        <div className="min-h-screen bg-gray-100">
            <Head title={title || "Dashboard"} />

            {/* Header */}
            <header className="bg-white shadow">
                <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
                    <h1 className="text-3xl font-bold text-gray-900">
                        {title || "Dashboard"}
                    </h1>
                </div>
            </header>

            {/* Contenu */}
            <main>{children}</main>
        </div>
    );
}
