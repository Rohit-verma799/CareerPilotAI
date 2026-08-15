import React from 'react';

export default function Footer() {
  return (
    <footer className="border-t border-zinc-200 bg-white py-6 mt-auto">
      <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between">
        <p className="text-sm text-zinc-500 font-medium">
          &copy; {new Date().getFullYear()} CareerPilot AI. All rights reserved.
        </p>
        <p className="text-sm text-zinc-400 mt-2 md:mt-0 font-mono">
          Built by <span className="font-semibold text-zinc-600">Rohit Verma</span>
        </p>
      </div>
    </footer>
  );
}
