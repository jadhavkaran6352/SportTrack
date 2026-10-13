import React, { useState, useEffect } from 'react';
import { FaRunning, FaPlus, FaEdit, FaTrash, FaSearch, FaCheck, FaTimes } from 'react-icons/fa';
import { sportService } from '../../services/sportService';
import Modal from '../../components/Modal';
import LoadingSpinner from '../../components/LoadingSpinner';
import Badge from '../../components/Badge';

const AdminSports = () => {
  const [sports, setSports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState('add'); // 'add' or 'edit'
  const [currentSportId, setCurrentSportId] = useState(null);
  
  // Form fields
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [image, setImage] = useState('🏆');
  const [status, setStatus] = useState('Active');
  const [formError, setFormError] = useState('');
  const [formLoading, setFormLoading] = useState(false);

  const fetchSports = async () => {
    try {
      const data = await sportService.getSports();
      setSports(data);
    } catch (err) {
      console.error('Error fetching sports:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSports();
  }, []);

  const openAddModal = () => {
    setModalMode('add');
    setCurrentSportId(null);
    setName('');
    setDescription('');
    setImage('🏆');
    setStatus('Active');
    setFormError('');
    setIsModalOpen(true);
  };

  const openEditModal = (sport) => {
    setModalMode('edit');
    setCurrentSportId(sport._id);
    setName(sport.name);
    setDescription(sport.description || '');
    setImage(sport.image || '🏆');
    setStatus(sport.status || 'Active');
    setFormError('');
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormLoading(true);
    setFormError('');

    try {
      if (modalMode === 'add') {
        await sportService.createSport({ name, description, image, status });
      } else {
        await sportService.updateSport(currentSportId, { name, description, image, status });
      }
      setIsModalOpen(false);
      fetchSports();
    } catch (err) {
      setFormError(err.response?.data?.message || 'Failed to save sport');
    } finally {
      setFormLoading(false);
    }
  };

  const handleDelete = async (id, sportName) => {
    if (window.confirm(`Are you sure you want to delete "${sportName}"?`)) {
      try {
        await sportService.deleteSport(id);
        fetchSports();
      } catch (err) {
        alert(err.response?.data?.message || 'Error deleting sport');
      }
    }
  };

  const toggleStatus = async (sport) => {
    const newStatus = sport.status === 'Active' ? 'Inactive' : 'Active';
    try {
      await sportService.updateSport(sport._id, { status: newStatus });
      fetchSports();
    } catch (err) {
      alert(err.response?.data?.message || 'Error toggling sport status');
    }
  };

  const filteredSports = sports.filter(s =>
    s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.description?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const emojiOptions = ['🏏', '⚽', '🤼', '🏀', '🏐', '🏸', '♟️', '🏓', '🎾', '🏒', '🥊', '🏊', '🏆'];

  if (loading) return <LoadingSpinner text="Loading Sports Catalog..." />;

  return (
    <div className="space-y-8">
      
      {/* Action Header */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
        <div>
          <h2 className="text-2xl font-black text-dark flex items-center gap-2.5">
            <FaRunning className="text-accent" />
            <span>Sport Categories Management</span>
          </h2>
          <p className="text-xs text-gray-500 mt-0.5">Add, modify, and manage all active sports supported on SportTrack</p>
        </div>

        <button
          onClick={openAddModal}
          className="bg-primary hover:bg-blue-900 text-white text-xs font-bold px-5 py-3 rounded-xl shadow-md shadow-primary/25 transition flex items-center gap-2 self-start sm:self-auto"
        >
          <FaPlus />
          <span>Add New Sport</span>
        </button>
      </div>

      {/* Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex items-center justify-between">
        <div className="relative w-full sm:w-96">
          <FaSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
          <input
            type="text"
            placeholder="Search sports..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
        </div>
        <span className="text-xs font-bold text-gray-400 hidden sm:inline">
          {filteredSports.length} Sports Found
        </span>
      </div>

      {/* Sports Table */}
      <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-100 text-sm text-left">
            <thead className="bg-slate-900 text-white text-xs uppercase tracking-wider font-semibold">
              <tr>
                <th className="px-6 py-4">Icon & Sport Name</th>
                <th className="px-6 py-4">Description</th>
                <th className="px-6 py-4 text-center">Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 font-medium">
              {filteredSports.map((sport) => (
                <tr key={sport._id} className="hover:bg-slate-50/80 transition">
                  <td className="px-6 py-4 flex items-center gap-3">
                    <span className="text-3xl p-2 bg-gray-50 rounded-xl border border-gray-100 shadow-sm">
                      {sport.image || '🏆'}
                    </span>
                    <span className="font-extrabold text-dark text-base">{sport.name}</span>
                  </td>
                  <td className="px-6 py-4 text-xs text-gray-500 max-w-xs truncate">
                    {sport.description || 'No description provided.'}
                  </td>
                  <td className="px-6 py-4 text-center">
                    <button
                      onClick={() => toggleStatus(sport)}
                      title="Click to toggle status"
                      className="cursor-pointer"
                    >
                      <Badge status={sport.status} />
                    </button>
                  </td>
                  <td className="px-6 py-4 text-right space-x-2">
                    <button
                      onClick={() => openEditModal(sport)}
                      className="p-2 rounded-lg bg-blue-50 text-primary hover:bg-primary hover:text-white transition"
                      title="Edit Sport"
                    >
                      <FaEdit />
                    </button>
                    <button
                      onClick={() => handleDelete(sport._id, sport.name)}
                      className="p-2 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-600 hover:text-white transition"
                      title="Delete Sport"
                    >
                      <FaTrash />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Sport Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={modalMode === 'add' ? 'Add New Sport Category' : 'Edit Sport Details'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {formError && (
            <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-600 text-xs font-bold">
              {formError}
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
              Sport Name *
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Cricket, Football, Kabaddi, Chess"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
              Select Icon / Emoji
            </label>
            <div className="flex flex-wrap gap-2 mb-2">
              {emojiOptions.map((e) => (
                <button
                  type="button"
                  key={e}
                  onClick={() => setImage(e)}
                  className={`text-2xl p-2 rounded-xl border transition ${
                    image === e ? 'bg-primary/10 border-primary scale-110' : 'bg-gray-50 border-gray-200 hover:bg-gray-100'
                  }`}
                >
                  {e}
                </button>
              ))}
            </div>
            <input
              type="text"
              placeholder="Or enter custom image URL / emoji"
              value={image}
              onChange={(e) => setImage(e.target.value)}
              className="w-full px-4 py-2 rounded-xl border border-gray-200 text-xs"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
              Description
            </label>
            <textarea
              rows="3"
              placeholder="Sport rules, format details, and category information..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
            ></textarea>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
              Status
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm font-bold text-gray-700 bg-white"
            >
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>

          <div className="pt-4 border-t border-gray-100 flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="px-5 py-2.5 rounded-xl border border-gray-200 text-xs font-bold text-gray-600 hover:bg-gray-50 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={formLoading}
              className="px-6 py-2.5 rounded-xl bg-primary hover:bg-blue-900 text-white text-xs font-bold shadow-md shadow-primary/25 transition disabled:opacity-50"
            >
              {formLoading ? 'Saving...' : modalMode === 'add' ? 'Create Sport' : 'Save Changes'}
            </button>
          </div>
        </form>
      </Modal>

    </div>
  );
};

export default AdminSports;
