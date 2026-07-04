import {
    ResponsiveContainer,
    LineChart,
    Line,
    XAxis,
    YAxis,
    Tooltip,
  } from 'recharts'
  
  const data = [
    { month: 'Jan', revenue: 4000 },
    { month: 'Feb', revenue: 6000 },
    { month: 'Mar', revenue: 7000 },
    { month: 'Apr', revenue: 9000 },
    { month: 'May', revenue: 12000 },
  ]
  
  function RevenueChart() {
    return (
      <div className='bg-white rounded-2xl shadow-md p-6 h-[400px]'>
        <h2 className='text-xl font-bold mb-5'>Revenue Analytics</h2>
  
        <ResponsiveContainer width='100%' height='100%'>
          <LineChart data={data}>
            <XAxis dataKey='month' />
            <YAxis />
            <Tooltip />
            <Line type='monotone' dataKey='revenue' stroke='#4F46E5' />
          </LineChart>
        </ResponsiveContainer>
      </div>
    )
  }
  
  export default RevenueChart