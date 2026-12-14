"use client";
import { Toaster } from "react-hot-toast";

export default function ToastProvider() {
  return <Toaster position="top-right" toastOptions={{ duration: 3200, style: { borderRadius: "12px", background: "#2b211d", color: "#fffaf4" } }} />;
}
