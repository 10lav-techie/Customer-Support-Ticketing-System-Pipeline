import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import ComplaintList from './ComplaintList';

export default function Dashboard() {
  const { user } = useAuth();

  return (
    <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
      <div className="px-4 py-6 sm:px-0">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">
          Welcome, {user?.fullName}
        </h1>
        <div className="bg-white shadow overflow-hidden sm:rounded-lg">
          <ComplaintList />
        </div>
      </div>
    </div>
  );
}
