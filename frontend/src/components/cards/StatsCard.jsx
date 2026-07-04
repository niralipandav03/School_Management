const StatsCard = ({ title, value, icon }) => {
    return (
      <div className="bg-cardBg border border-borderColor rounded-2xl p-6 hover:border-neonGreen transition-all duration-300 hover:-translate-y-1">
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="text-gray-400 text-sm">{title}</p>
            <h2 className="text-3xl font-bold mt-2">{value}</h2>
          </div>
  
          <div className="w-14 h-14 rounded-xl bg-green-500/10 flex items-center justify-center text-neonGreen">
            {icon}
          </div>
        </div>
  
        <div className="text-sm text-neonGreen">
          +12% growth this month
        </div>
      </div>
    );
  };
  
  export default StatsCard;