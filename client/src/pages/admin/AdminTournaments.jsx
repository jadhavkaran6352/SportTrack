import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaTrophy, FaPlus, FaEdit, FaTrash, FaSearch, FaCog, FaCalendarAlt, FaMapMarkerAlt, FaUsers, FaExchangeAlt } from 'react-icons/fa';
import { tournamentService } from '../../services/tournamentService';
import { sportService } from '../../services/sportService';
import Modal from '../../components/Modal';
import LoadingSpinner from '../../components/LoadingSpinner';
import Badge from '../../components/Badge';

const AdminTournaments = () => {
  const navigate = useNavigate();
  const [tournaments, setTournaments] = useState([]);
  const [sports, setSports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  // Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState('add');
  const [currentId, setCurrentId] = useState(null);

  // Form
  const [name, setName] = useState('');
  const [sport, setSport] = useState('');
  const [description, setDescription] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [venue, setVenue] = useState('');
  const [format, setFormat] = useState('League');
  const [maxTeams, setMaxTeams] = useState(8);
  const [status, setStatus] = useState('Upcoming');
  const [image, setImage] = useState('');
  const [formError, setFormError] = useState('');
  const [formLoading, setFormLoading] = useState(false);

  const fetchTourneysAndSports = async () => {
    try {
      const [tData, sData] = await Promise.all([
        tournamentService.getTournaments(),
        sportService.getSports({ status: 'Active' }),
      ]);
      setTournaments(tData);
      setSports(sData);
      if (sData.length > 0 && !sport) {
        setSport(sData[0]._id);
      }
    } catch (err) {
      console.error('Error loading tournaments:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTourneysAndSports();
  }, []);

  const openAddModal = () => {
    setModalMode('add');
    setCurrentId(null);
    setName('');
    setSport(sports[0]?._id || '');
    setDescription('');
    setStartDate(new Date().toISOString().split('T')[0]);
    setEndDate(new Date(Date.now() + 14 * 86400000).toISOString().split('T')[0]);
    setVenue('');
    setFormat('League');
    setMaxTeams(8);
    setStatus('Upcoming');
    setImage('');
    setFormError('');
    setIsModalOpen(true);
  };

  const openEditModal = (t) => {
    setModalMode('edit');
    setCurrentId(t._id);
    setName(t.name);
    setSport(t.sport?._id || t.sport || '');
    setDescription(t.description || '');
    setStartDate(t.startDate ? new Date(t.startDate).toISOString().split('T')[0] : '');
    setEndDate(t.endDate ? new Date(t.endDate).toISOString().split('T')[0] : '');
    setVenue(t.venue || '');
    setFormat(t.format || 'League');
    setMaxTeams(t.maxTeams || 8);
    setStatus(t.status || 'Upcoming');
    setImage(t.image || '');
    setFormError('');
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormLoading(true);
    setFormError('');

    if (new Date(startDate) > new Date(endDate)) {
      setFormError('Start date cannot be after end date');
      setFormLoading(false);
      return;
    }

    try {
      const payload = {
        name: name.trim(),
        sport,
        description: description.trim(),
        startDate,
        endDate,
        venue: venue.trim(),
        format,
        maxTeams: Number(maxTeams),
        status,
        image,
      };

      if (modalMode === 'add') {
        await tournamentService.createTournament(payload);
        showSuccess('Tournament created successfully!');
      } else {
        await tournamentService.updateTournament(currentId, payload);
        showSuccess('Tournament updated successfully!');
      }
      setIsModalOpen(false);
      fetchTourneysAndSports();
    } catch (err) {
      setFormError(err.response?.data?.message || 'Failed to save tournament');
    } finally {
      setFormLoading(false);
    }
  };

  const handleQuickStatusChange = async (tourneyId, newStatus) => {
    try {
      await tournamentService.updateTournament(tourneyId, { status: newStatus });
      showSuccess(`Tournament status updated to ${newStatus}!`);
      fetchTourneysAndSports();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update status');
    }
  };

  const handleDelete = async (id, tourneyName) => {
    if (window.confirm(`Are you sure you want to delete "${tourneyName}"? This will also remove all its teams, players, and match records.`)) {
      try {
        await tournamentService.deleteTournament(id);
        showSuccess('Tournament deleted successfully!');
        fetchTourneysAndSports();
      } catch (err) {
        alert(err.response?.data?.message || 'Error deleting tournament');
      }
    }
  };

  const showSuccess = (msg) => {
    setSuccessMessage(msg);
    setTimeout(() => setSuccessMessage(''), 4000);
  };

  const filteredTournaments = tournaments.filter(t =>
    t.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    t.venue?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    t.sport?.name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const statusOptions = ['Upcoming', 'Ongoing', 'Completed', 'Postponed', 'Cancelled'];

  if (loading) return <LoadingSpinner text="Loading Tournaments Data..." />;

  return (
    <div className="space-y-8">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
        <div>
          <h2 className="text-2xl font-black text-dark flex items-center gap-2.5">
            <FaTrophy className="text-accent" />
            <span>Tournaments Management</span>
          </h2>
          <p className="text-xs text-gray-500 mt-0.5">Create, edit any details, and manage status of all sports tournaments</p>
        </div>

        <button
          onClick={openAddModal}
          className="bg-primary hover:bg-blue-900 text-white text-xs font-bold px-5 py-3 rounded-xl shadow-md shadow-primary/25 transition flex items-center gap-2 self-start sm:self-auto"
        >
          <FaPlus />
          <span>Create Tournament</span>
        </button>
      </div>

      {/* Success Notification Banner */}
      {successMessage && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold flex items-center gap-2 animate-in fade-in">
          <span>✓</span>
          <span>{successMessage}</span>
        </div>
      )}

      {/* Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex items-center justify-between">
        <div className="relative w-full sm:w-96">
          <FaSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
          <input
            type="text"
            placeholder="Search tournament name, sport or venue..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
        </div>
        <span className="text-xs font-bold text-gray-400 hidden sm:inline">
          {filteredTournaments.length} Tournaments Listed
        </span>
      </div>

      {/* Tournaments Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredTournaments.map((t) => (
          <div
            key={t._id}
            className="bg-white rounded-3xl border border-gray-100 shadow-sm hover:shadow-xl transition-all p-6 flex flex-col justify-between space-y-4"
          >
            <div className="space-y-3">
              <div className="flex justify-between items-start">
                <span className="text-xs font-bold bg-primary/10 text-primary px-3 py-1 rounded-full">
                  {t.sport?.name || 'Sport'}
                </span>
                <Badge status={t.status} />
              </div>

              <div>
                <span className="text-[10px] font-bold text-accent uppercase">{t.format} Format</span>
                <h3 className="font-extrabold text-lg text-dark">{t.name}</h3>
                <p className="text-xs text-gray-500 line-clamp-2 mt-1">{t.description}</p>
              </div>

              <div className="space-y-1.5 text-xs text-gray-600 border-t border-gray-50 pt-3">
                <div className="flex items-center gap-2">
                  <FaCalendarAlt className="text-primary text-xs" />
                  <span>{new Date(t.startDate).toLocaleDateString()} - {new Date(t.endDate).toLocaleDateString()}</span>
                </div>
                <div className="flex items-center gap-2">
                  <FaMapMarkerAlt className="text-rose-500 text-xs" />
                  <span className="truncate">{t.venue}</span>
                </div>
                <div className="flex items-center gap-2">
                  <FaUsers className="text-emerald-600 text-xs" />
                  <span>Max {t.maxTeams} Teams</span>
                </div>
              </div>

              {/* Quick Change Status Dropdown */}
              <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100 flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold text-slate-500 flex items-center gap-1">
                  <FaExchangeAlt className="text-[10px]" /> Status:
                </span>
                <select
                  value={t.status}
                  onChange={(e) => handleQuickStatusChange(t._id, e.target.value)}
                  className="px-2.5 py-1 rounded-lg border border-slate-200 text-xs font-extrabold text-slate-800 bg-white focus:outline-none focus:ring-1 focus:ring-primary cursor-pointer"
                >
                  {statusOptions.map((opt) => (
                    <option key={opt} value={opt}>{opt}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Actions Bar */}
            <div className="pt-3 border-t border-gray-100 flex items-center justify-between gap-2">
              <button
                onClick={() => navigate(`/admin/tournaments/manage/${t._id}`)}
                className="flex-1 bg-primary hover:bg-blue-900 text-white text-xs font-bold py-2.5 rounded-xl shadow-sm transition flex items-center justify-center gap-1.5"
              >
                <FaCog className="text-xs text-accent" />
                <span>Manage Hub</span>
              </button>
              
              <button
                onClick={() => openEditModal(t)}
                className="p-2.5 rounded-xl bg-blue-50 text-primary hover:bg-primary hover:text-white transition"
                title="Edit Tournament Details"
              >
                <FaEdit />
              </button>

              <button
                onClick={() => handleDelete(t._id, t.name)}
                className="p-2.5 rounded-xl bg-rose-50 text-rose-600 hover:bg-rose-600 hover:text-white transition"
                title="Delete Tournament"
              >
                <FaTrash />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Add / Edit Tournament Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={modalMode === 'add' ? 'Create New Tournament' : 'Edit Tournament Details'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {formError && (
            <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-600 text-xs font-bold">
              {formError}
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
              Tournament Name *
            </label>
            <input
              type="text"
              required
              placeholder="e.g. College Cricket Championship 2026"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                Sport Category *
              </label>
              <select
                required
                value={sport}
                onChange={(e) => setSport(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm font-bold text-gray-700 bg-white"
              >
                {sports.map((s) => (
                  <option key={s._id} value={s._id}>{s.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                Tournament Format *
              </label>
              <select
                value={format}
                onChange={(e) => setFormat(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm font-bold text-gray-700 bg-white"
              >
                <option value="League">League</option>
                <option value="Knockout">Knockout</option>
                <option value="Round Robin">Round Robin</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                Start Date *
              </label>
              <input
                type="date"
                required
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                End Date *
              </label>
              <input
                type="date"
                required
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                Venue Location *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Main Campus Stadium, Kolhapur"
                value={venue}
                onChange={(e) => setVenue(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                Max Participating Teams *
              </label>
              <input
                type="number"
                min="2"
                max="64"
                required
                value={maxTeams}
                onChange={(e) => setMaxTeams(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                Tournament Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm font-bold text-gray-700 bg-white"
              >
                {statusOptions.map((opt) => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                Image / Banner URL (optional)
              </label>
              <input
                type="text"
                placeholder="https://example.com/banner.jpg"
                value={image}
                onChange={(e) => setImage(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
              Description *
            </label>
            <textarea
              rows="3"
              required
              placeholder="Tournament background, rules and details..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
            ></textarea>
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
              {formLoading ? 'Saving...' : modalMode === 'add' ? 'Create Tournament' : 'Save Changes'}
            </button>
          </div>
        </form>
      </Modal>

    </div>
  );
};

export default AdminTournaments;
