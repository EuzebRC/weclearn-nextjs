"use client";
import React, { useState, useMemo } from "react";
import dynamic from "next/dynamic";
import type { ApexOptions } from 'apexcharts';
import { Dropdown } from "@/components/ui/dropdown/Dropdown";

const ReactApexChart = dynamic(() => import("react-apexcharts"), { ssr: false });

type Range = "month" | "day" | "hour";

const sampleData = {
  month: {
    categories: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
    series: [1200, 1500, 1700, 1400, 1600, 1800, 1900, 2200, 2000, 2400, 2600, 2800],
  },
  day: {
    categories: Array.from({ length: 24 }).map((_, i) => `${i}:00`),
    series: Array.from({ length: 24 }).map((_, i) => Math.round(200 + Math.sin(i / 3) * 80 + Math.random() * 60)),
  },
  hour: {
    categories: Array.from({ length: 60 }).map((_, i) => `${i}`),
    series: Array.from({ length: 60 }).map((_, i) => Math.round(5 + Math.sin(i / 6) * 3 + Math.random() * 4)),
  },
};

export default function VisitsTrendChart({ initialRange = "month" }: { initialRange?: Range }) {
  const [range, setRange] = useState<Range>(initialRange);

  const data = useMemo(() => sampleData[range], [range]);

  const options = useMemo<ApexOptions>(() => ({
    chart: {
      id: "visits-trend",
      toolbar: { show: false },
      zoom: { enabled: false },
      animations: { enabled: true },
    },
    dataLabels: { enabled: false },
    stroke: { curve: "smooth", width: 2 },
    fill: { type: "gradient", gradient: { shadeIntensity: 1, opacityFrom: 0.35, opacityTo: 0.05 } },
    xaxis: { categories: data.categories },
    yaxis: { labels: { formatter: (val: number) => String(Math.round(val)) } },
    tooltip: { theme: "light" },
  }), [data.categories]);

  const series = useMemo(() => [{ name: "Visits", data: data.series }], [data.series]);

  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-5 md:p-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-gray-800">Visits Trend</h3>
          <p className="mt-1 text-sm text-gray-500">Increase / decrease in visits — switch timeframe</p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setRange("month")}
            className={`rounded-md px-3 py-1 text-sm ${range === "month" ? "bg-gray-100 text-gray-900" : "text-gray-500"}`}
          >
            Month
          </button>
          <button
            onClick={() => setRange("day")}
            className={`rounded-md px-3 py-1 text-sm ${range === "day" ? "bg-gray-100 text-gray-900" : "text-gray-500"}`}
          >
            Day
          </button>
          <button
            onClick={() => setRange("hour")}
            className={`rounded-md px-3 py-1 text-sm ${range === "hour" ? "bg-gray-100 text-gray-900" : "text-gray-500"}`}
          >
            Hour
          </button>
        </div>
      </div>

      <div className="mt-4">
        <ReactApexChart options={options} series={series} type="area" height={260} />
      </div>
    </div>
  );
}
