"use client";

import { SessionProvider } from "next-auth/react";
import React from "react";
import { ThemeProvider } from "@/context/ThemeContext";
import { SidebarProvider } from "@/context/SidebarContext";
import PageTransition from "@/components/site/PageTransition";
import { ToastProvider } from "@/components/ui/Toast";

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <ThemeProvider>
        <SidebarProvider>
          <ToastProvider>
            <PageTransition>{children}</PageTransition>
          </ToastProvider>
        </SidebarProvider>
      </ThemeProvider>
    </SessionProvider>
  );
}
