import { Bell, Search } from 'lucide-react';

const Topbar = () => {
  return (
    <div className="h-[70px] bg-cardBg border-b border-borderColor flex items-center justify-between px-6">
      <div className="flex items-center bg-black border border-borderColor rounded-xl px-4 py-2 w-[350px]">
        <Search className="text-gray-400" size={18} />

        <input
          type="text"
          placeholder="Search here..."
          className="bg-transparent outline-none px-3 w-full text-white"
        />
      </div>

      <div className="flex items-center gap-5">
        <button className="relative p-2 rounded-full bg-black border border-borderColor hover:border-neonGreen transition-all">
          <Bell size={20} />

          <span className="absolute top-0 right-0 w-2 h-2 bg-neonGreen rounded-full"></span>
        </button>

        <div className="flex items-center gap-3">
          <img
            src="https://i.pravatar.cc/40"
            alt="admin"
            className="w-10 h-10 rounded-full border-2 border-neonGreen"
          />

          <div>
            <h3 className="font-semibold">Admin</h3>
            <p className="text-xs text-gray-400">Administrator</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Topbar;