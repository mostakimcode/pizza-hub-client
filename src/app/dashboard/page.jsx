"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "../lib/auth-client";
import { dashboardPath } from "../lib/format";
import Spinner from "../components/Spinner";
export default function DashboardHome() {
  const router = useRouter();
  const { data, isPending } = authClient.useSession();
  useEffect(() => { if (!isPending) router.replace(data?.user ? dashboardPath(data.user.role) : "/login"); }, [isPending, data, router]);
  return <Spinner label="Opening your dashboard…" />;
}
