"use client";
import DashboardLayout from "../../../app/components/DashboardLayout";
export default function AdminLayout({ children }) { return <DashboardLayout allowedRole="admin">{children}</DashboardLayout>; }
