"use client";

import DashboardLayout from "@/components/layout/DashboardLayout";

const NAV_ITEMS = [
    { name: "Dashboard", href: "/nurse" },
    { name: "Tasks", href: "/nurse/tasks" },
];

export default function NurseLayout({ children }) {
    return (
        <DashboardLayout role="nurse" navItems={NAV_ITEMS}>
            {children}
        </DashboardLayout>
    );
}
