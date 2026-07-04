// components/cards/DashboardCard.jsx

import React from "react";

export default function DashboardCard({
  title,
  value,
}) {
  return (
    <div className="bg-[#161b22] border border-gray-800 rounded-2xl p-5 hover:border-cyan-500 transition-all">
      
      <p className="text-gray-400">
        {title}
      </p>

      <h2 className="text-3xl font-bold text-white mt-3">
        {value}
      </h2>
    </div>
  );
}