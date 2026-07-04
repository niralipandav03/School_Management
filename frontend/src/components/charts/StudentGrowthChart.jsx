// components/charts/StudentGrowthChart.jsx

import React from "react";

import {
  LineChart,
  Line,
  XAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

const data = [
  { month: "Jan", students: 120 },
  { month: "Feb", students: 200 },
  { month: "Mar", students: 350 },
  { month: "Apr", students: 500 },
];

export default function StudentGrowthChart() {
  return (
    <div className="bg-[#161b22] border border-gray-800 rounded-2xl p-5">
      
      <h2 className="text-xl font-semibold mb-5">
        Student Growth
      </h2>

      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={data}>
          
          <XAxis dataKey="month" stroke="#999" />

          <Tooltip />

          <Line
            type="monotone"
            dataKey="students"
            stroke="#06b6d4"
            strokeWidth={3}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}