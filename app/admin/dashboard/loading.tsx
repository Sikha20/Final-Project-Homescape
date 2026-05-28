import React from 'react';

export default function Loading() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 mt-12 animate-in fade-in duration-500">
      <div className="mb-10 text-center sm:text-left">
        <div className="h-10 w-64 bg-gray-200 rounded-lg mb-2 animate-pulse"></div>
        <div className="h-4 w-48 bg-gray-100 rounded-lg animate-pulse"></div>
      </div>

      <div className="flex flex-col sm:flex-row gap-6 items-center justify-between mb-10 bg-white p-2 rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="flex bg-gray-100/80 p-1 rounded-xl w-fit">
          <div className="px-10 py-5 bg-white/40 rounded-lg animate-pulse"></div>
          <div className="px-10 py-5 bg-transparent rounded-lg"></div>
        </div>
        <div className="w-full sm:w-80 h-10 bg-gray-100 rounded-xl animate-pulse"></div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
        {[...Array(6)].map((_, i) => (
          <div key={i} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 h-[400px] flex flex-col gap-4 animate-pulse">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-gray-100 rounded-full"></div>
              <div className="h-4 w-32 bg-gray-100 rounded"></div>
            </div>
            <div className="w-full flex-1 bg-gray-50 rounded-xl mt-2"></div>
            <div className="h-4 w-3/4 bg-gray-100 rounded"></div>
            <div className="h-4 w-1/2 bg-gray-50 rounded mt-4"></div>
          </div>
        ))}
      </div>
    </div>
  );
}
