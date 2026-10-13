import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

// Layouts
import MainLayout from './layouts/MainLayout';
import AdminLayout from './layouts/AdminLayout';

// Protection
import ProtectedRoute from './components/ProtectedRoute';
import AdminRoute from './components/AdminRoute';

// Public & End-User Pages
import Home from './pages/Home';
import Sports from './pages/Sports';
import Tournaments from './pages/Tournaments';
import TournamentDetails from './pages/TournamentDetails';
import Matches from './pages/Matches';
import MatchDetails from './pages/MatchDetails';
import Teams from './pages/Teams';
import TeamDetails from './pages/TeamDetails';
import Players from './pages/Players';
import PlayerDetails from './pages/PlayerDetails';
import Results from './pages/Results';
import PointsTablePage from './pages/PointsTablePage';
import Statistics from './pages/Statistics';
import Profile from './pages/Profile';
import Login from './pages/Login';
import Register from './pages/Register';
import UserDashboard from './pages/UserDashboard';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminSports from './pages/admin/AdminSports';
import AdminTournaments from './pages/admin/AdminTournaments';
import AdminTournamentManage from './pages/admin/AdminTournamentManage';
import AdminTeams from './pages/admin/AdminTeams';
import AdminPlayers from './pages/admin/AdminPlayers';
import AdminFixtures from './pages/admin/AdminFixtures';
import AdminScores from './pages/admin/AdminScores';
import AdminResults from './pages/admin/AdminResults';
import AdminReports from './pages/admin/AdminReports';
import AdminUsers from './pages/admin/AdminUsers';

function App() {
  return (
    <Routes>
      {/* 1. PUBLIC & USER FACING ROUTES */}
      <Route element={<MainLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/sports" element={<Sports />} />
        <Route path="/tournaments" element={<Tournaments />} />
        <Route path="/tournaments/:id" element={<TournamentDetails />} />
        <Route path="/matches" element={<Matches />} />
        <Route path="/matches/:id" element={<MatchDetails />} />
        <Route path="/teams" element={<Teams />} />
        <Route path="/teams/:id" element={<TeamDetails />} />
        <Route path="/players" element={<Players />} />
        <Route path="/players/:id" element={<PlayerDetails />} />
        <Route path="/results" element={<Results />} />
        <Route path="/points-table" element={<PointsTablePage />} />
        <Route path="/statistics" element={<Statistics />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Authenticated User Routes */}
        <Route element={<ProtectedRoute />}>
          <Route path="/user/dashboard" element={<UserDashboard />} />
          <Route path="/profile" element={<Profile />} />
        </Route>
      </Route>

      {/* 2. ADMIN SECURE MANAGEMENT ROUTES */}
      <Route element={<AdminRoute />}>
        <Route element={<AdminLayout />}>
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
          <Route path="/admin/sports" element={<AdminSports />} />
          <Route path="/admin/tournaments" element={<AdminTournaments />} />
          <Route path="/admin/tournaments/manage/:id" element={<AdminTournamentManage />} />
          <Route path="/admin/teams" element={<AdminTeams />} />
          <Route path="/admin/players" element={<AdminPlayers />} />
          <Route path="/admin/fixtures" element={<AdminFixtures />} />
          <Route path="/admin/scores" element={<AdminScores />} />
          <Route path="/admin/results" element={<AdminResults />} />
          <Route path="/admin/points-table" element={<PointsTablePage />} />
          <Route path="/admin/reports" element={<AdminReports />} />
          <Route path="/admin/users" element={<AdminUsers />} />
        </Route>
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
