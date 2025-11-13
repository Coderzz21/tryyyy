import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const MyDonations = () => {
  const [donations, setDonations] = useState([]);
  const [statistics, setStatistics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState('all');
  const navigate = useNavigate();

  useEffect(() => {
    const fetchDonations = async () => {
      try {
        const token = localStorage.getItem('token');
        const [donationsRes, statsRes] = await Promise.all([
          axios.get(
            `${import.meta.env.VITE_API_URL}/api/tracking/my-donations`,
            {
              headers: { Authorization: `Bearer ${token}` }
            }
          ),
          axios.get(
            `${import.meta.env.VITE_API_URL}/api/tracking/statistics`,
            {
              headers: { Authorization: `Bearer ${token}` }
            }
          )
        ]);
        setDonations(donationsRes.data.data);
        setStatistics(statsRes.data.data);
        setLoading(false);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to fetch donations');
        setLoading(false);
      }
    };

    fetchDonations();
  }, []);

  const filteredDonations = donations.filter(donation => {
    if (filter === 'all') return true;
    return donation.donationStatus === filter;
  });

  const getStatusColor = (status) => {
    const colors = {
      pending: 'bg-yellow-100 text-yellow-800',
      'in-transit': 'bg-blue-100 text-blue-800',
      received: 'bg-green-100 text-green-800',
      cancelled: 'bg-red-100 text-red-800'
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  const getStatusIcon = (status) => {
    const icons = {
      pending: '⏳',
      'in-transit': '🚗',
      received: '✅',
      cancelled: '❌'
    };
    return icons[status] || '•';
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
          <p className="mt-4 text-gray-600">Loading your donations...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">My Donations</h1>
          <p className="text-gray-600">Track and manage all your donations in one place</p>
        </div>

        {/* Statistics Cards */}
        {statistics && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
            <div className="bg-white rounded-lg shadow p-6">
              <p className="text-gray-500 text-sm">Total Donations</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">{statistics.totalDonations}</p>
            </div>
            <div className="bg-yellow-50 rounded-lg shadow p-6 border-l-4 border-yellow-400">
              <p className="text-yellow-700 text-sm">Pending</p>
              <p className="text-3xl font-bold text-yellow-600 mt-2">{statistics.pending}</p>
            </div>
            <div className="bg-blue-50 rounded-lg shadow p-6 border-l-4 border-blue-400">
              <p className="text-blue-700 text-sm">In Transit</p>
              <p className="text-3xl font-bold text-blue-600 mt-2">{statistics.inTransit}</p>
            </div>
            <div className="bg-green-50 rounded-lg shadow p-6 border-l-4 border-green-400">
              <p className="text-green-700 text-sm">Received</p>
              <p className="text-3xl font-bold text-green-600 mt-2">{statistics.received}</p>
            </div>
            <div className="bg-indigo-50 rounded-lg shadow p-6 border-l-4 border-indigo-400">
              <p className="text-indigo-700 text-sm">Success Rate</p>
              <p className="text-3xl font-bold text-indigo-600 mt-2">{statistics.successRate}%</p>
            </div>
          </div>
        )}

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-8 text-red-700">
            {error}
          </div>
        )}

        {/* Filter Buttons */}
        <div className="flex gap-2 mb-8 flex-wrap">
          {['all', 'pending', 'in-transit', 'received', 'cancelled'].map(status => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={`px-4 py-2 rounded-lg font-semibold transition ${
                filter === status
                  ? 'bg-indigo-600 text-white'
                  : 'bg-white text-gray-700 border border-gray-300 hover:border-indigo-600'
              }`}
            >
              {status === 'all' ? 'All' : status.replace('-', ' ').toUpperCase()}
            </button>
          ))}
        </div>

        {/* Donations List */}
        {filteredDonations.length === 0 ? (
          <div className="bg-white rounded-lg shadow p-12 text-center">
            <div className="text-5xl mb-4">📭</div>
            <p className="text-gray-600 text-lg">No donations found</p>
            <button
              onClick={() => navigate('/donate-items')}
              className="mt-4 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2 px-6 rounded-lg"
            >
              Make Your First Donation
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredDonations.map(donation => (
              <div
                key={donation._id}
                className="bg-white rounded-lg shadow hover:shadow-lg transition overflow-hidden"
              >
                <div className="flex flex-col md:flex-row">
                  {/* Image */}
                  <div className="md:w-32 h-32 overflow-hidden bg-gray-100 flex-shrink-0">
                    {donation.images && donation.images[0] ? (
                      <img
                        src={donation.images[0]}
                        alt={donation.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-gray-400 text-4xl">
                        📦
                      </div>
                    )}
                  </div>

                  {/* Content */}
                  <div className="flex-1 p-6">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <h3 className="text-xl font-bold text-gray-900">{donation.title}</h3>
                        <p className="text-gray-600 text-sm mt-1">{donation.description}</p>
                      </div>
                      <span className={`px-3 py-1 rounded-full text-sm font-semibold whitespace-nowrap ml-4 ${getStatusColor(donation.donationStatus)}`}>
                        {getStatusIcon(donation.donationStatus)} {donation.donationStatus.toUpperCase()}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4 text-sm">
                      <div>
                        <p className="text-gray-500">Quantity</p>
                        <p className="font-semibold text-gray-900">{donation.quantity}</p>
                      </div>
                      <div>
                        <p className="text-gray-500">Created</p>
                        <p className="font-semibold text-gray-900">
                          {new Date(donation.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                      {donation.receiverId && (
                        <div>
                          <p className="text-gray-500">Recipient</p>
                          <p className="font-semibold text-gray-900">{donation.receiverId.name}</p>
                        </div>
                      )}
                      {donation.volunteerId && (
                        <div>
                          <p className="text-gray-500">Volunteer</p>
                          <p className="font-semibold text-gray-900">{donation.volunteerId.name}</p>
                        </div>
                      )}
                    </div>

                    {donation.thankyouNote && (
                      <div className="mt-4 bg-green-50 rounded p-3 border-l-4 border-green-500">
                        <p className="text-sm text-green-900">
                          <strong>💬 Recipient's message:</strong> {donation.thankyouNote}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Action */}
                  <div className="p-6 md:w-40 flex items-center justify-center">
                    <button
                      onClick={() => navigate(`/donation-tracking/${donation._id}`)}
                      className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2 px-4 rounded-lg transition"
                    >
                      Track 📍
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default MyDonations;
