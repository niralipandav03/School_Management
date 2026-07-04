// components/tables/StudentTable.jsx
/* eslint-disable react-hooks/set-state-in-effect */

import { useEffect, useState } from "react";

import { getStudents } from "../../api/studentApi";

export default function StudentTable() {

  const [students, setStudents] = useState([]);

  const fetchStudents = async () => {
    try {
      const data = await getStudents();
      setStudents(data.data || data || []);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  return (
    <div className="bg-[#161b22] border border-gray-800 rounded-2xl p-5 mt-6 overflow-auto">
      
      <div className="flex justify-between mb-5">
        
        <input
          type="text"
          placeholder="Search Student..."
          className="bg-[#0d1117] border border-gray-700 px-4 py-2 rounded-xl w-80"
        />

        <button className="bg-cyan-500 px-5 py-2 rounded-xl">
          Add Student
        </button>
      </div>

      <table className="w-full">
        <thead>
          <tr className="border-b border-gray-700 text-left">
            <th className="pb-4">Photo</th>
            <th className="pb-4">Name</th>
            <th className="pb-4">Class</th>
            <th className="pb-4">Email</th>
            <th className="pb-4">Actions</th>
          </tr>
        </thead>

        <tbody>
          {students.map((student) => (
            <tr
              key={student._id}
              className="border-b border-gray-800 hover:bg-gray-800/30"
            >
              <td className="py-4">
                <img
                  src={student.photo}
                  alt=""
                  className="w-10 h-10 rounded-full"
                />
              </td>

              <td>{student.name}</td>
              <td>{student.className}</td>
              <td>{student.email}</td>

              <td>
                <div className="flex gap-3">
                  
                  <button className="bg-cyan-500 px-4 py-1 rounded-lg">
                    Edit
                  </button>

                  <button className="bg-red-500 px-4 py-1 rounded-lg">
                    Delete
                  </button>

                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
