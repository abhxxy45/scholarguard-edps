import React, { useState, useEffect } from 'react';
import { adminApi } from '../../api/adminApi';
import { UserPlus, CheckCircle, AlertTriangle, Loader2 } from 'lucide-react';

/**
 * UserManagementTable Component
 * Searchable, role-filterable user directory with safe account status toggles.
 * Never displays password hashes.
 */
const UserManagementTable = ({ onOpenAddFaculty }) => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [updatingId, setUpdatingId] = useState(null);
  const [message, setMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    fetchUsers();
  }, [roleFilter, statusFilter]);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const params = {};
      if (roleFilter) params.role = roleFilter;
      if (statusFilter !== '') params.active = statusFilter === 'active';
      if (search) params.search = search;

      const data = await adminApi.getUsers(params);
      setUsers(Array.isArray(data) ? data : []);
    } catch (err) {
      setErrorMessage('Failed to load user accounts.');
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchUsers();
  };

  const handleToggleStatus = async (user) => {
    const nextStatus = !user.active;
    const confirmMsg = `Are you sure you want to ${nextStatus ? 'ACTIVATE' : 'DEACTIVATE'} user account "${user.username}"?`;
    if (!window.confirm(confirmMsg)) return;

    try {
      setUpdatingId(user.id);
      await adminApi.updateUserStatus(user.id, nextStatus);
      setMessage(`User "${user.username}" status updated to ${nextStatus ? 'Active' : 'Inactive'}.`);
      // Update local state immediately
      setUsers((prev) =>
        prev.map((u) => (u.id === user.id ? { ...u, active: nextStatus } : u))
      );
      setTimeout(() => setMessage(''), 4000);
    } catch (err) {
      setErrorMessage(err.response?.data?.message || 'Failed to update user status.');
    } finally {
      setUpdatingId(null);
    }
  };

  const getRoleBadge = (role) => {
    switch (role) {
      case 'ADMIN':
        return <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#EBF2EE] dark:bg-[#1A3329] text-[#174A3A] dark:text-[#74D5A4] border border-[#D5E3DB] dark:border-[#2C5242]">Administrator</span>;
      case 'FACULTY':
        return <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#FDF6F3] dark:bg-[#3D231B] text-[#D97757] dark:text-[#FFA382] border border-[#F3CFC4] dark:border-[#6B3B2F]">Faculty Mentor</span>;
      case 'STUDENT':
        return <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#F0F5F2] dark:bg-[#1A3326] text-[#3F7D5A] dark:text-[#74D5A4] border border-[#C2D9CD] dark:border-[#2C5943]">Student</span>;
      default:
        return <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#FAF9F5] dark:bg-[#232926] text-[#73716B] dark:text-[#9DA39F] border border-[#E5E1D8] dark:border-[#2C3330]">{role}</span>;
    }
  };

  return (
    <div className="bg-white dark:bg-[#1C201E] rounded-xl shadow-sm border border-[#E5E1D8] dark:border-[#2C3330] overflow-hidden">
      {/* Header bar */}
      <div className="px-6 py-4 border-b border-[#E5E1D8] dark:border-[#2C3330] bg-[#FAF9F5] dark:bg-[#232926] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h3 className="text-base font-bold text-[#252525] dark:text-white">User Account Directory</h3>
          <p className="text-xs text-[#73716B] dark:text-[#9DA39F]">Manage all registered accounts, role privileges, and authentication states.</p>
        </div>
        <button
          type="button"
          onClick={onOpenAddFaculty}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#174A3A] hover:bg-[#1E5846] text-white text-xs font-semibold rounded-lg shadow-xs hover:shadow-sm hover:-translate-y-0.5 active:translate-y-0.5 active:scale-95 transition-all cursor-pointer"
        >
          <UserPlus className="w-4 h-4 stroke-[2]" />
          <span>Add Faculty Mentor</span>
        </button>
      </div>

      {/* Messages */}
      {message && (
        <div className="mx-6 mt-4 p-3 bg-[#F0F5F2] dark:bg-[#1A3326] border border-[#C2D9CD] dark:border-[#2C5943] text-[#3F7D5A] dark:text-[#74D5A4] rounded-lg text-xs font-medium flex items-center gap-1.5">
          <CheckCircle className="w-4 h-4 shrink-0 stroke-[2]" />
          <span>{message}</span>
        </div>
      )}
      {errorMessage && (
        <div className="mx-6 mt-4 p-3 bg-[#FAF0F0] dark:bg-[#381E1E] border border-[#F0D5D5] dark:border-[#6B2F2F] text-[#B84A4A] dark:text-[#FFA3A3] rounded-lg text-xs font-medium flex items-center gap-1.5">
          <AlertTriangle className="w-4 h-4 shrink-0 stroke-[2]" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Filters & Search */}
      <div className="p-4 border-b border-[#E5E1D8] dark:border-[#2C3330] bg-white dark:bg-[#1C201E]">
        <form onSubmit={handleSearchSubmit} className="flex flex-wrap items-center gap-3">
          <div className="flex-1 min-w-[200px]">
            <input
              type="text"
              placeholder="Search by username, full name, or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full text-xs border border-[#E5E1D8] dark:border-[#2C3330] rounded-lg p-2 focus:ring-1 focus:ring-[#174A3A] focus:border-[#174A3A] bg-white dark:bg-[#232926] text-[#252525] dark:text-white placeholder-[#73716B] dark:placeholder-[#9DA39F]"
            />
          </div>

          <div className="w-36">
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="w-full text-xs border border-[#E5E1D8] dark:border-[#2C3330] rounded-lg p-2 focus:ring-1 focus:ring-[#174A3A] focus:border-[#174A3A] bg-white dark:bg-[#232926] text-[#252525] dark:text-white"
            >
              <option value="">All Roles</option>
              <option value="ADMIN">Administrator</option>
              <option value="FACULTY">Faculty</option>
              <option value="STUDENT">Student</option>
            </select>
          </div>

          <div className="w-32">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full text-xs border border-[#E5E1D8] dark:border-[#2C3330] rounded-lg p-2 focus:ring-1 focus:ring-[#174A3A] focus:border-[#174A3A] bg-white dark:bg-[#232926] text-[#252525] dark:text-white"
            >
              <option value="">All Statuses</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>

          <button
            type="submit"
            className="px-3.5 py-2 bg-[#174A3A] hover:bg-[#1E5846] text-white text-xs font-semibold rounded-lg shadow-sm transition-all cursor-pointer"
          >
            Search
          </button>
        </form>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs text-[#252525] dark:text-[#EBE8E1]">
          <thead className="bg-[#FAF9F5] dark:bg-[#1E2321] text-[#73716B] dark:text-[#9DA39F] font-bold uppercase tracking-wider border-b border-[#E5E1D8] dark:border-[#2C3330]">
            <tr>
              <th className="py-3 px-4 w-12 text-center">ID</th>
              <th className="py-3 px-4">User Details</th>
              <th className="py-3 px-4">Role</th>
              <th className="py-3 px-4">Contact</th>
              <th className="py-3 px-4">Account Status</th>
              <th className="py-3 px-4 text-center">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E5E1D8] dark:divide-[#2C3330]">
            {loading ? (
              <tr>
                <td colSpan="6" className="py-8 text-center text-[#73716B] dark:text-[#9DA39F]">
                  <Loader2 className="w-4 h-4 animate-spin text-[#174A3A] dark:text-[#74D5A4] inline mr-2 stroke-[2]" /> Loading accounts...
                </td>
              </tr>
            ) : users.length > 0 ? (
              users.map((u) => (
                <tr key={u.id} className="hover:bg-[#FAF9F5] dark:hover:bg-[#232926] transition-colors group">
                  <td className="py-3 px-4 text-center font-mono text-[#73716B] dark:text-[#9DA39F]">#{u.id}</td>
                  <td className="py-3 px-4">
                    <div className="font-bold text-[#252525] dark:text-white group-hover:text-[#174A3A] dark:group-hover:text-[#74D5A4] transition-colors">{u.fullName || u.username}</div>
                    <div className="text-[#73716B] dark:text-[#9DA39F] font-mono text-[11px]">@{u.username}</div>
                  </td>
                  <td className="py-3 px-4">{getRoleBadge(u.role)}</td>
                  <td className="py-3 px-4">
                    <div className="text-[#252525] dark:text-white">{u.email}</div>
                    {u.phone && <div className="text-[#73716B] dark:text-[#9DA39F] text-[11px]">{u.phone}</div>}
                  </td>
                  <td className="py-3 px-4">
                    {u.active ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-[#F0F5F2] dark:bg-[#1A3326] text-[#3F7D5A] dark:text-[#74D5A4] border border-[#C2D9CD] dark:border-[#2C5943] shadow-2xs">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#3F7D5A] dark:bg-[#74D5A4]"></span> Active
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-[#FAF0F0] dark:bg-[#381E1E] text-[#B84A4A] dark:text-[#FFA3A3] border border-[#F0D5D5] dark:border-[#6B2F2F] shadow-2xs">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#B84A4A] dark:bg-[#FFA3A3]"></span> Inactive
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-4 text-center">
                    <button
                      type="button"
                      disabled={updatingId === u.id || u.role === 'ADMIN'}
                      onClick={() => handleToggleStatus(u)}
                      className={`px-3 py-1 text-[11px] font-semibold rounded-md border shadow-2xs transition-all ${
                        u.role === 'ADMIN'
                          ? 'opacity-40 cursor-not-allowed bg-[#FAF9F5] dark:bg-[#232926] text-[#73716B] dark:text-[#9DA39F] border-[#E5E1D8] dark:border-[#2C3330]'
                          : u.active
                          ? 'bg-[#FAF0F0] dark:bg-[#381E1E] text-[#B84A4A] dark:text-[#FFA3A3] border-[#F0D5D5] dark:border-[#6B2F2F] hover:bg-[#F5E6E6] hover:border-[#B84A4A] hover:-translate-y-0.5 active:translate-y-0.5 active:scale-95 cursor-pointer'
                          : 'bg-[#F0F5F2] dark:bg-[#1A3326] text-[#3F7D5A] dark:text-[#74D5A4] border-[#C2D9CD] dark:border-[#2C5943] hover:bg-[#E2EEE7] hover:border-[#3F7D5A] hover:-translate-y-0.5 active:translate-y-0.5 active:scale-95 cursor-pointer'
                      }`}
                    >
                      {updatingId === u.id
                        ? 'Saving...'
                        : u.active
                        ? 'Deactivate'
                        : 'Activate'}
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="6" className="py-8 text-center text-[#73716B] dark:text-[#9DA39F]">
                  No user accounts found matching the filter criteria.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="px-6 py-3 bg-[#FAF9F5] dark:bg-[#232926] border-t border-[#E5E1D8] dark:border-[#2C3330] text-xs text-[#73716B] dark:text-[#9DA39F] flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
        <span>Total user accounts: {users.length}</span>
        <span>Passwords secured with BCrypt (never displayed)</span>
      </div>
    </div>
  );
};

export default UserManagementTable;
