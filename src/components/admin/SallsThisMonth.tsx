"use client";
import React, { useMemo } from "react";
import dynamic from "next/dynamic";

const ReactApexChart = dynamic(() => import("react-apexcharts"), { ssr: false });

export default function SallsThisMonth({ visits = 12034, enrollments = 360 }: { visits?: number; enrollments?: number; }) {
  const percentage = useMemo(() => {
    if (!visits || visits <= 0) return 0;
    return Math.round((enrollments / visits) * 100 * 100) / 100; // two decimals
  }, [visits, enrollments]);

  const series = [percentage];
  const options = {
    chart: { sparkline: { enabled: true } },
    colors: ["#465FFF"],
    plotOptions: {
      radialBar: {
        startAngle: -90,
        endAngle: 90,
        hollow: { size: "70%" },
        dataLabels: {
          name: { show: false },
          value: { fontSize: "28px", formatter: (val: any) => `${val}%` },
        },
      },
    },
  };

  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-5 md:p-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-gray-800">Salls this month</h3>
          <p className="mt-1 text-sm text-gray-500">Conversion rate (enrollments / visits)</p>
        </div>
      </div>

      <div className="mt-6 flex items-center justify-center">
        <div className="w-40 h-40">
          <ReactApexChart options={options} series={series} type="radialBar" height={160} />
        </div>
      </div>

      <p className="mt-6 text-center text-sm text-gray-500">{enrollments.toLocaleString()} enrollments from {visits.toLocaleString()} visits</p>
    </div>
  );
}
