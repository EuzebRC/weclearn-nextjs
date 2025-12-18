"use client";
import React from "react";
import { UserIcon } from "@/icons";

export default function StudentsCard({ students = 1240 }: { students?: number }) {
  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-5 md:p-6">
      <div className="flex items-center gap-4">
        <div className="flex items-center justify-center w-12 h-12 bg-gray-100 rounded-xl">
          <UserIcon className="text-gray-800" />
        </div>
        <div>
          <p className="text-sm text-gray-500">Students</p>
          <h4 className="mt-1 font-bold text-gray-800 text-title-sm">{students.toLocaleString()}</h4>
        </div>
      </div>
    </div>
  );
}
