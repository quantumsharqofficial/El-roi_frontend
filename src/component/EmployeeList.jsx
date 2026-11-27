import React, { useState, useEffect, useMemo } from 'react';
import { Search, Plus, CheckCircle2, Clock, AlertCircle, ScanFace, Eye, Edit, Trash2, Calendar, CalendarDays } from 'lucide-react';
import AxiosInstance from '../utilities/AxiosInstance';
import { toast } from 'sonner';

const getWorkingDaysCount = (startDate, endDate) => {
  let count = 0;
  let cur = new Date(startDate);
  const end = new Date(endDate);

  const holidays = [
    "01-01", // New Year
    "01-26", // Republic Day
    "05-01", // May Day
    "08-15", // Independence Day
    "10-02", // Gandhi Jayanti
    "12-25", // Christmas
  ];

  while (cur <= end) {
    const day = cur.getDay();
    if (day !== 0) {
      const monthStr = String(cur.getMonth() + 1).padStart(2, "0");
      const dateStr = String(cur.getDate()).padStart(2, "0");
      const mmdd = `${monthStr}-${dateStr}`;
      if (!holidays.includes(mmdd)) {
        count++;
      }
    }
    cur.setDate(cur.getDate() + 1);
  }
  return count;
};

export default function EmployeeList({ employees, navigate, setDeleteModal }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('All');
  const [localPunchAccess, setLocalPunchAccess] = useState({});

  const handleTogglePunchAccess = async (emp) => {
    const currentVal = localPunchAccess[emp._id] !== undefined ? localPunchAccess[emp._id] : Boolean(emp.mobilePunchAccess);
    const newVal = !currentVal;
    setLocalPunchAccess((prev) => ({ ...prev, [emp._id]: newVal }));
    try {
      await AxiosInstance.put(`/employees/${emp._id}`, { mobilePunchAccess: newVal });
      toast.success(`Mobile Punch Access ${newVal ? 'Enabled' : 'Disabled'} for ${emp.name}`);
    } catch (err) {
      setLocalPunchAccess((prev) => ({ ...prev, [emp._id]: currentVal }));
      toast.error('Failed to update Mobile Punch Access');
    }
  };

  // Build unique designation options dynamically from employee list
  const designationOptions = useMemo(() => {
    const unique = [...new Set(employees.map(e => e.designation).filter(Boolean))].sort();
    return unique;
  }, [employees]);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const filteredEmployees = employees.filter(emp => {
    const matchesSearch = emp.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      emp.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      emp.designation.toLowerCase().includes(searchTerm.toLowerCase());

    if (roleFilter === 'All') return matchesSearch;
    return matchesSearch && emp.designation === roleFilter;
  });

  // Reset to page 1 whenever filter or search changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, roleFilter]);

  const totalEntries = filteredEmployees.length;
  const totalPages = Math.ceil(totalEntries / itemsPerPage) || 1;
  const activePage = Math.min(currentPage, totalPages);

  const indexOfLastItem = activePage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentEmployees = filteredEmployees.slice(indexOfFirstItem, indexOfLastItem);

  return (
    <>
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Employee Directory</h2>
          <p className="text-xs text-slate-500 mt-1">Manage physiotherapists, support staff and administrator accounts</p>
        </div>

        <button
          onClick={() => navigate('/add-employee')}
          className="bg-[#588b12] hover:bg-[#4a750f] text-white px-4.5 py-2.5 rounded-xl text-sm font-bold shadow-md shadow-lime-900/10 hover:shadow-lime-900/20 transition-all flex items-center justify-center gap-2 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Add New Employee
        </button>
      </div>

      {/* Filtering & Search Bar */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col lg:flex-row lg:items-center gap-4 justify-between">
        <div className="relative flex-1 max-w-lg">
          <Search className="absolute left-3 top-3 w-4.5 h-4.5 text-slate-400" />
          <input
            type="text"
            placeholder="Search employees by name, ID, or department..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 focus:outline-none focus:border-[#588b12] focus:bg-white text-sm transition-all placeholder:text-slate-400"
          />
        </div>

        <div className="flex items-center gap-2">
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="pl-3 pr-8 py-2 rounded-xl border border-slate-200 bg-slate-50/50 focus:outline-none focus:border-[#588b12] focus:bg-white text-xs font-bold text-slate-700 transition-all cursor-pointer appearance-none"
            style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%2394a3b8' stroke-width='2.5' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'%3E%3C/polyline%3E%3C/svg%3E")`, backgroundRepeat: 'no-repeat', backgroundPosition: 'right 10px center' }}
          >
            <option value="All">All Designations</option>
            {designationOptions.map((desig) => (
              <option key={desig} value={desig}>{desig}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <div className="w-full overflow-x-auto rounded-xl border border-slate-200">
            <table className="min-w-max w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200 text-slate-500 text-xs font-bold uppercase tracking-wider">
                  {/* <th className="px-6 py-4 whitespace-nowrap">Employee ID</th>
                  <th className="px-6 py-4 whitespace-nowrap">Profile</th> */}
                  <th className="px-6 py-4 whitespace-nowrap">Full Name</th>
                  {/* <th className="px-6 py-4 whitespace-nowrap">Tuesday</th> */}
                  {/* <th className="px-6 py-4 whitespace-nowrap">Sunday</th>
                  <th className="px-6 py-4 whitespace-nowrap">Monday</th>
                  <th className="px-6 py-4 whitespace-nowrap">Wednesday</th>
                  <th className="px-6 py-4 whitespace-nowrap">Thursday</th>
                  <th className="px-6 py-4 whitespace-nowrap">Friday</th>
                  <th className="px-6 py-4 whitespace-nowrap">Saturday</th> */}
                  <th className="px-6 py-4 whitespace-nowrap">Designation</th>
                  <th className="px-6 py-4 whitespace-nowrap">Department</th>
                  <th className="px-6 py-4 whitespace-nowrap">Date of Joining</th>
                  <th className="px-6 py-4 whitespace-nowrap">Status</th>
                  <th className="px-6 py-4 whitespace-nowrap text-center">Mobile Punch</th>
                  <th className="px-6 py-4 whitespace-nowrap text-right">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-200/80 text-sm">
                {currentEmployees.length > 0 ? (
                  currentEmployees.map((emp) => (
                    <tr
                      key={emp.id}
                      className="hover:bg-slate-50/40 transition-colors group"
                    >
                      {/* Employee ID */}
                      {/* <td className="px-6 py-4 font-mono font-bold text-slate-500 whitespace-nowrap group-hover:text-slate-900">
                        {emp.id}
                      </td> */}

                      {/* Profile */}
                      {/* <td className="px-6 py-4">
                        <img
                          src={emp.avatar}
                          alt={emp.name}
                          className="w-9 h-9 rounded-full object-cover border border-slate-200 shadow-inner"
                        />
                      </td> */}

                      {/* Full Name */}
                      <td className="px-6 py-4 font-semibold text-slate-900 whitespace-nowrap">
                        {emp.name}
                      </td>

                      {/* <td className="px-6 py-4 font-semibold text-slate-900 whitespace-nowrap">
                        {emp?.tuesdayShift?.shiftName}:{emp?.tuesdayShift?.shiftTime}
                      </td> */}


                      {/* Designation */}
                      <td className="px-6 py-4 text-slate-650 font-medium whitespace-nowrap">
                        <div className="font-semibold text-slate-900">
                          {emp.designation || "-"}
                        </div>

                        {emp.employeeType === "Probation Period" &&
                          (() => {
                            const start =
                              emp.probationStartDate ||
                              emp.rawDateOfJoining ||
                              new Date();

                            const completed = getWorkingDaysCount(
                              new Date(start),
                              new Date()
                            );

                            const remaining = Math.max(0, 45 - completed);

                            return (
                              <span className="inline-block mt-1 text-[10px] font-extrabold text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-md uppercase tracking-wider">
                                🟡 Probation – {completed} of 45 Days Completed (
                                {remaining} Left)
                              </span>
                            );
                          })()}

                        {emp.employeeType === "Notice Period" &&
                          (() => {
                            const start = emp.noticeStartDate || new Date();

                            const completed = getWorkingDaysCount(
                              new Date(start),
                              new Date()
                            );

                            const remaining = Math.max(0, 30 - completed);

                            return (
                              <span className="inline-block mt-1 text-[10px] font-extrabold text-rose-700 bg-rose-50 border border-rose-200 px-2 py-0.5 rounded-md uppercase tracking-wider">
                                🔴 Notice Period Day {completed} / 30 ({remaining} Days
                                Remaining)
                              </span>
                            );
                          })()}

                        {emp.employeeType &&
                          emp.employeeType !== "Probation Period" &&
                          emp.employeeType !== "Notice Period" && (
                            <span className="inline-block mt-1 text-[10px] font-extrabold text-[#588b12] bg-[#588b12]/10 px-2 py-0.5 rounded-md uppercase tracking-wider">
                              {emp.employeeType}
                            </span>
                          )}
                      </td>

                      {/* Department */}
                      <td className="px-6 py-4 text-slate-500 font-medium whitespace-nowrap">
                        {emp.department || "-"}
                      </td>

                      {/* Date of Joining */}
                      <td className="px-6 py-4 text-slate-500 font-medium whitespace-nowrap">
                        {emp.dateOfJoining || "-"}
                      </td>

                      {/* Status */}
                      <td className="px-6 py-4 whitespace-nowrap">
                        {emp.status === "Active" && (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs font-bold bg-lime-50 text-lime-700 border border-lime-200/60">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Active
                          </span>
                        )}

                        {emp.status === "Onboarding" && (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs font-bold bg-amber-50 text-amber-700 border border-amber-200/60">
                            <Clock className="w-3.5 h-3.5" />
                            Onboarding
                          </span>
                        )}

                        {emp.status === "Deactivated" && (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200/60">
                            <AlertCircle className="w-3.5 h-3.5" />
                            Deactivated
                          </span>
                        )}
                      </td>

                      {/* Mobile Punch Access Toggle */}
                      <td className="px-6 py-4 whitespace-nowrap text-center">
                        <button
                          type="button"
                          onClick={() => handleTogglePunchAccess(emp)}
                          className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                            (localPunchAccess[emp._id] !== undefined ? localPunchAccess[emp._id] : Boolean(emp.mobilePunchAccess))
                              ? 'bg-[#588b12]'
                              : 'bg-slate-300'
                          }`}
                          title={`Click to ${(localPunchAccess[emp._id] !== undefined ? localPunchAccess[emp._id] : Boolean(emp.mobilePunchAccess)) ? 'Disable' : 'Enable'} Mobile Punch Access`}
                        >
                          <span
                            className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out ${
                              (localPunchAccess[emp._id] !== undefined ? localPunchAccess[emp._id] : Boolean(emp.mobilePunchAccess))
                                ? 'translate-x-5'
                                : 'translate-x-0'
                            }`}
                          />
                        </button>
                      </td>

                      {/* Actions */}
                      <td className="px-6 py-4 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-2.5">
                          {/* Face Recognition */}
                          {(!emp.faceVector || emp.faceVector.length === 0) && (
                            <button
                              title="Face Recognition"
                              onClick={() => navigate(`/face-capture/${emp._id}`)}
                              className="w-[34px] h-[34px] flex items-center justify-center rounded-[10px] border border-amber-300 text-amber-500 hover:bg-amber-50 transition-colors cursor-pointer"
                            >
                              <ScanFace
                                className="w-[18px] h-[18px]"
                                strokeWidth={2.5}
                              />
                            </button>
                          )}

                          {/* Daily Tracking */}
                          <button
                            title="Daily Tracking"
                            onClick={() =>
                              navigate(`/employee-tracking/${emp._id}/${emp.id}`)
                            }
                            className="w-[34px] h-[34px] flex items-center justify-center rounded-[10px] border border-[#588b12]/40 text-[#588b12] hover:bg-[#588b12]/10 transition-colors cursor-pointer"
                          >
                            <Calendar
                              className="w-[18px] h-[18px]"
                              strokeWidth={2.5}
                            />
                          </button>

                          {/* Employee Leave History */}
                          <button
                            title="Employee Leave History"
                            onClick={() =>
                              navigate(`/employee-leaves/${emp._id}/${emp.id}`)
                            }
                            className="w-[34px] h-[34px] flex items-center justify-center rounded-[10px] border border-purple-300 text-purple-600 hover:bg-purple-50 transition-colors cursor-pointer"
                          >
                            <CalendarDays
                              className="w-[18px] h-[18px]"
                              strokeWidth={2.5}
                            />
                          </button>

                          {/* View */}
                          <button
                            title="View"
                            onClick={() => navigate(`/view-employee/${emp._id}`)}
                            className="w-[34px] h-[34px] flex items-center justify-center rounded-[10px] border border-blue-300 text-blue-500 hover:bg-blue-50 transition-colors cursor-pointer"
                          >
                            <Eye
                              className="w-[18px] h-[18px]"
                              strokeWidth={2.5}
                            />
                          </button>

                          {/* Edit */}
                          <button
                            title="Edit"
                            onClick={() => navigate(`/edit-employee/${emp._id}`)}
                            className="w-[34px] h-[34px] flex items-center justify-center rounded-[10px] border border-slate-300 text-slate-500 hover:bg-slate-50 transition-colors cursor-pointer"
                          >
                            <Edit
                              className="w-[18px] h-[18px]"
                              strokeWidth={2.5}
                            />
                          </button>

                          {/* Delete */}
                          <button
                            title="Delete"
                            onClick={() =>
                              setDeleteModal({
                                isOpen: true,
                                employee: emp,
                                confirmId: "",
                              })
                            }
                            className="w-[34px] h-[34px] flex items-center justify-center rounded-[10px] border border-rose-300 text-rose-500 hover:bg-rose-50 transition-colors cursor-pointer"
                          >
                            <Trash2
                              className="w-[18px] h-[18px]"
                              strokeWidth={2.5}
                            />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan={15}
                      className="px-6 py-12 text-center text-slate-500 font-medium"
                    >
                      No employees found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-slate-50/60 px-6 py-4 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
          <span>
            Showing {totalEntries === 0 ? 0 : indexOfFirstItem + 1} to {Math.min(indexOfLastItem, totalEntries)} of {totalEntries} entries
          </span>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
              disabled={activePage === 1}
              className="px-2 py-1 rounded border border-slate-200/60 bg-white hover:bg-slate-100 disabled:opacity-50 disabled:hover:bg-white cursor-pointer"
            >
              &lt;
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
              <button
                key={pageNum}
                onClick={() => setCurrentPage(pageNum)}
                className={`px-3 py-1 rounded font-bold cursor-pointer transition-all ${activePage === pageNum
                  ? 'bg-[#588b12] text-white'
                  : 'border border-slate-200/60 bg-white text-slate-650 hover:bg-slate-100'
                  }`}
              >
                {pageNum}
              </button>
            ))}
            <button
              onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
              disabled={activePage === totalPages}
              className="px-2 py-1 rounded border border-slate-200/60 bg-white hover:bg-slate-100 disabled:opacity-50 disabled:hover:bg-white cursor-pointer"
            >
              &gt;
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
