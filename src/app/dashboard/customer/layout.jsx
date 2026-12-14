"use client";
import DashboardLayout from "../../../app/components/DashboardLayout";
export default function CustomerLayout({ children }) { return <DashboardLayout allowedRole="customer">{children}</DashboardLayout>; }
