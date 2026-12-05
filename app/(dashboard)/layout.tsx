import DashboardLayout from "@/components/layout/DashboardLayout";
import React from "react";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const userRole = 'seller';

  return (
    <DashboardLayout defaultUserRole={userRole}>{children}</DashboardLayout>
  );
}
