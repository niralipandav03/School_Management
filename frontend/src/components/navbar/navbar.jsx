// components/navbar/Navbar.jsx

import React from "react";

import {
  Bell,
  Search,
  Moon,
} from "lucide-react";

export default function Navbar() {
  return (
    <div className="flex justify-between items-center mb-8">
      
      <div>
        <h2 className="text-3xl font-bold text-white">
          Admin Dashboard
        </h2>

        <p className="text-gray-400 mt-1">
          Elegant School Management System
        </p>
      </div>

      <div className="flex items-center gap-4">
        
        <div className="flex items-center bg-[#161b22] border border-gray-700 px-4 py-2 rounded-xl">
          <Search size={18} />
          
          <input
            type="text"
            placeholder="Search..."
            className="bg-transparent outline-none ml-3"
          />
        </div>

        <button className="bg-[#161b22] p-3 rounded-xl">
          <Bell size={20} />
        </button>

        <button className="bg-[#161b22] p-3 rounded-xl">
          <Moon size={20} />
        </button>

        <img
          src="https://i.pravatar.cc/40"
          alt=""
          className="rounded-full"
        />
      </div>
    </div>
  );
}