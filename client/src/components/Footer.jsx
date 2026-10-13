import React from 'react';
import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer className="bg-slate-900 border-t border-slate-800 text-slate-400 py-10 mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 text-center sm:text-left">
        <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-2.5">
            <span className="text-2xl">🏏</span>
            <div className="flex flex-col text-left">
              <span className="font-extrabold text-lg text-white">
                Cric<span className="text-accent">Track</span>
              </span>
              <span className="text-[10px] uppercase tracking-wider text-slate-500 font-semibold -mt-1">
                Cricket Tournament Management System
              </span>
            </div>
          </div>

          <div className="flex flex-wrap justify-center gap-6 text-xs font-bold text-slate-300">
            <Link to="/tournaments" className="hover:text-accent transition">Tournaments</Link>
            <Link to="/matches" className="hover:text-accent transition">Live Scoreboards</Link>
            <Link to="/teams" className="hover:text-accent transition">Teams & Squads</Link>
            <Link to="/points-table" className="hover:text-accent transition">Points Table</Link>
          </div>
        </div>

        <div className="pt-6 border-t border-slate-800/80 flex flex-col sm:flex-row justify-between items-center gap-2 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} CricTrack — Sports Tournament Management System. Built with MERN Stack.</p>
          <p className="text-slate-400 font-medium">Designed for College Project Demonstrations & Live Tournament Administration.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
