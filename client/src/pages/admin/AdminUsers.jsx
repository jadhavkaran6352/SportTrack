import React, { useState, useEffect } from 'react';
import { FaUserCog, FaTrash, FaSearch, FaShieldAlt, FaUser } from 'react-icons/fa';
import { userService } from '../../services/userService';
import LoadingSpinner from '../../components/LoadingSpinner';

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  const fetchUsers = async () => {
    try {
      const data = await userService.getUsers();
      setUsers(data);
    } catch (err) {
      console.error('Error fetching users:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleToggleRole = async (user) => {
    const newRole = user.role === 'admin' ? 'user' : 'admin';
    if (window.confirm(`Change role for "${user.name}" to ${newRole}?`)) {
      try {
        await userService.updateUserRole(user._id, newRole);
        fetchUsers();
      } catch (err) {
        alert(err.response?.data?.message || 'Error updating user role');
      }
    }
  };

  const handleDelete = async (id, userName) => {
    if (window.confirm(`Are you sure you want to delete user "${userName}"?`)) {
      try {
        await userService.deleteUser(id);
        fetchUsers();
      } catch (err) {
        alert(err.response?.data?.message || 'Error deleting user');
      }
    }
  };

  const filteredUsers = users.filter((u) =>
    u.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) return <LoadingSpinner text="Loading Registered Users..." />;

  return (
    <div className="space-y-8">
      
      {/* Header */}
      <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
        <h2 className="text-2xl font-black text-dark flex items-center gap-2.5">
          <FaUserCog className="text-accent" />
          <span>User Accounts & Permissions</span>
        </h2>
        <p className="text-xs text-gray-500 mt-0.5">
          Manage system users, administrators, and assign role-based access controls
        </p>
      </div>

      {/* Search */}
      <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex justify-between items-center">
        <div className="relative w-full sm:w-96">
          <FaSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
          <input
            type="text"
            placeholder="Search by name or email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
        </div>
        <span className="text-xs font-bold text-gray-400 hidden sm:inline">
          {filteredUsers.length} Registered Accounts
        </span>
      </div>

      {/* Users Table */}
      <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-100 text-sm text-left">
            <thead className="bg-slate-900 text-white text-xs uppercase tracking-wider font-semibold">
              <tr>
                <th className="px-6 py-4">User</th>
                <th className="px-6 py-4">Email</th>
                <th className="px-6 py-4 text-center">Assigned Role</th>
                <th className="px-6 py-4 text-center">Registered Date</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 font-medium">
              {filteredUsers.map((u) => (
                <tr key={u._id} className="hover:bg-slate-50/80 transition">
                  <td className="px-6 py-4 flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-primary text-white flex items-center justify-center font-bold text-sm">
                      {u.name?.charAt(0)}
                    </div>
                    <span className="font-extrabold text-dark">{u.name}</span>
                  </td>
                  <td className="px-6 py-4 text-xs text-gray-600">{u.email}</td>
                  <td className="px-6 py-4 text-center">
                    <button
                      onClick={() => handleToggleRole(u)}
                      title="Click to toggle role"
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold transition ${
                        u.role === 'admin'
                          ? 'bg-accent/10 text-accent border border-accent/20 hover:bg-accent hover:text-white'
                          : 'bg-emerald-50 text-emerald-600 border border-emerald-200 hover:bg-emerald-600 hover:text-white'
                      }`}
                    >
                      {u.role === 'admin' ? <FaShieldAlt /> : <FaUser />}
                      <span className="capitalize">{u.role}</span>
                    </button>
                  </td>
                  <td className="px-6 py-4 text-center text-xs text-gray-400">
                    {new Date(u.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 text-right">
                    {u.email !== 'admin@sporttrack.com' && (
                      <button
                        onClick={() => handleDelete(u._id, u.name)}
                        className="p-2 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-600 hover:text-white transition"
                        title="Delete User"
                      >
                        <FaTrash />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};

export default AdminUsers;
