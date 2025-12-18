"use client";

import { useSidebar } from "@/context/SidebarContext";
import AppHeader from "@/layout/AppHeader";
import AppSidebar from "@/layout/AppSidebar";
import Backdrop from "@/layout/Backdrop";
import React from "react";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { isExpanded, isHovered, isMobileOpen } = useSidebar();

  // Dynamic class for main content margin based on sidebar state
  const mainContentMargin = isMobileOpen
    ? "ml-0"
    : isExpanded || isHovered
    ? "lg:ml-[290px]"
    : "lg:ml-[90px]";

  return (
    <div className="min-h-full xl:flex">
      {/* Sidebar and Backdrop */}
      <AppSidebar />
      <Backdrop />
      {/* Main Content Area */}
      <div
        className={`flex-1 transition-all  duration-300 ease-in-out ${mainContentMargin}`}
      >
        {/* Header */}
        <AppHeader />
        {/* Page Content: use a white content surface with light padding */}
        <div className="p-4 w-full md:p-6 bg-white" style={{ maxHeight: 'none' }}>
          <div
            className="w-full min-h-[calc(100vh-64px)]"
            style={{
              background: 'linear-gradient(90deg, rgba(0,176,240,0.03) 0%, rgba(255,255,255,0) 30%)',
            }}
          >
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
