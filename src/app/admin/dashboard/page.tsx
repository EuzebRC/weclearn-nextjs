import type { Metadata } from "next";
import React from "react";
import UsersCard from "@/components/admin/UsersCard";
import StudentsCard from "@/components/admin/StudentsCard";
import MonthlyVisitsCard from "@/components/admin/MonthlyVisitsCard";
import MonthlyEnrollmentsCard from "@/components/admin/MonthlyEnrollmentsCard";
import SallsThisMonth from "@/components/admin/SallsThisMonth";
import VisitsTrendChart from "@/components/admin/VisitsTrendChart";


export const metadata: Metadata = {
  title:
    "Dashboard | WECLEARN - Learning Management System",
  description: "Admin dashboard for WECLEARN",
};

export default function Dashboard() {
  return (
    <div className="grid grid-cols-12 gap-4 md:gap-6">
      {/* Left column: key metrics */}
      <div className="col-span-12 space-y-6 xl:col-span-7">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <UsersCard />
          <StudentsCard />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="w-full">
            <MonthlyVisitsCard />
          </div>
          <div className="w-full">
            <MonthlyEnrollmentsCard />
          </div>
        </div>
      </div>

      {/* Right column: conversion / sales metric */}
      <div className="col-span-12 xl:col-span-5">
        <SallsThisMonth visits={12034} enrollments={360} />
      </div>

      {/* Visits trend (full width at bottom) */}
      <div className="col-span-12">
        <VisitsTrendChart initialRange="month" />
      </div>
    </div>
  );
}
