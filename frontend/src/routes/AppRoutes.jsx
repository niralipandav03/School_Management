import { BrowserRouter, Routes, Route } from 'react-router-dom'

import AdminLayout from '../layouts/AdminLayout'

import Dashboard from '../pages/dashboard/Dashboard'
import Students from '../pages/students/Students'
import Teachers from '../pages/teachers/Teachers'
import Attendance from '../pages/attendance/Attendance'
import Exams from '../pages/exams/Exams'
import Fees from '../pages/fees/Fees'
import Reports from '../pages/reports/Reports'

function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path='/' element={<AdminLayout />}>
          <Route index element={<Dashboard />} />
          <Route path='students' element={<Students />} />
          <Route path='teachers' element={<Teachers />} />
          <Route path='attendance' element={<Attendance />} />
          <Route path='exams' element={<Exams />} />
          <Route path='fees' element={<Fees />} />
          <Route path='reports' element={<Reports />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default AppRoutes