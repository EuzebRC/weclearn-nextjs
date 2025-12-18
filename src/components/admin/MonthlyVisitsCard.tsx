"use client";
import React from "react";
import { EyeIcon } from "@/icons";

export default function MonthlyVisitsCard({ visits = 12034 }: { visits?: number }) {
  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-5 md:p-6">
      <div className="flex items-center gap-4">
        <div className="flex items-center justify-center w-12 h-12 bg-gray-100 rounded-xl">
          <EyeIcon className="text-gray-800" />
        </div>
        <div>
          <p className="text-sm text-gray-500">Monthly Visits</p>
          <h4 className="mt-1 font-bold text-gray-800 text-title-sm">{visits.toLocaleString()}</h4>
        </div>
      </div>
    </div>
  );
}
