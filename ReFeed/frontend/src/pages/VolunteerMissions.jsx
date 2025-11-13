import React, { useEffect, useState } from 'react';
import axios from 'axios';

const VolunteerMissions = () => {
  const [missions, setMissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedMission, setSelectedMission] = useState(null);
  const [updateModal, setUpdateModal] = useState(false);
  const [statusUpdate, setStatusUpdate] = useState({ status: 'in-transit', message: '' });

  useEffect(() => {
    const fetchMissions = async () => {
      try {
        const token = localStorage.getItem('token');
        const response = await axios.get(
          `${import.meta.env.VITE_API_URL}/api/tracking/volunteer/active-missions`,
          {
            headers: { Authorization: `Bearer ${token}` }
          }
        );
        setMissions(response.data.data);
        setLoading(false);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to fetch missions');
        setLoading(false);
      }
    };

    fetchMissions();
  }, []);

  const handleStatusUpdate = (mission) => {
    setSelectedMission(mission);
    setStatusUpdate({ status: mission.donationStatus || 'in-transit', message: '' });
    setUpdateModal(true);
  };

  const handleSubmitUpdate = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.put(
        `${import.meta.env.VITE_API_URL}/api/tracking/${selectedMission._id}/status`,
        {
          status: statusUpdate.status,
          message: statusUpdate.message
        },
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );

      // Update local state
      setMissions(missions.map(m => 
        m._id === selectedMission._id ? response.data.data : m
      ));

      setUpdateModal(false);
      setSelectedMission(null);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update status');
    }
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

  const getStatusColor = (status) => {
    const colors = {
      pending: 'bg-yellow-100 text-yellow-800',
      'in-transit': 'bg-blue-100 text-blue-800',
      received: 'bg-green-100 text-green-800'
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
          <p className="mt-4 text-gray-600">Loading your missions...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Active Missions</h1>
          <p className="text-gray-600">Manage your delivery missions and track donations</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <p className="text-gray-500 text-sm">Total Active Missions</p>
            <p className="text-3xl font-bold text-gray-900 mt-2">{missions.length}</p>
          </div>
          <div className="bg-indigo-50 rounded-lg shadow p-6">
            <p className="text-indigo-700 text-sm">Items Being Delivered</p>
            <p className="text-3xl font-bold text-indigo-600 mt-2">
              {missions.reduce((sum, m) => sum + parseInt(m.quantity || 1), 0)}
            </p>
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-8 text-red-700">
            {error}
          </div>
        )}

        {/* Missions List */}
        {missions.length === 0 ? (
          <div className="bg-white rounded-lg shadow p-12 text-center">
            <div className="text-5xl mb-4">🚗</div>
            <p className="text-gray-600 text-lg">No active missions</p>
            <p className="text-gray-500 mt-2">You don't have any active missions at the moment</p>
          </div>
        ) : (
          <div className="space-y-6">
            {missions.map(mission => (
              <div
                key={mission._id}
                className="bg-white rounded-lg shadow hover:shadow-lg transition overflow-hidden"
              >
                <div className="p-6">
                  <div className="flex justify-between items-start mb-6">
                    <div>
                      <h3 className="text-2xl font-bold text-gray-900">{mission.title}</h3>
                      <p className="text-gray-600 text-sm mt-1">{mission.description}</p>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-sm font-semibold whitespace-nowrap ${getStatusColor(mission.donationStatus)}`}>
                      {getStatusIcon(mission.donationStatus)} {mission.donationStatus?.toUpperCase()}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-6">
                    {/* Donor Info */}
                    <div className="bg-blue-50 rounded-lg p-4">
                      <p className="text-sm text-blue-600 font-semibold mb-3">📦 From Donor</p>
                      <div className="flex items-center gap-3">
                        <img
                          src={mission.donor.profileImage || 'https://via.placeholder.com/50'}
                          alt={mission.donor.name}
                          className="w-12 h-12 rounded-full object-cover"
                        />
                        <div>
                          <p className="font-semibold text-gray-900 text-sm">{mission.donor.name}</p>
                          <p className="text-xs text-gray-600">{mission.donor.email}</p>
                        </div>
                      </div>
                      <p className="text-xs text-gray-600 mt-2 flex items-center gap-1">
                        📍 {mission.pickupLocation?.address}
                      </p>
                    </div>

                    {/* Recipient Info */}
                    {mission.receiverId && (
                      <div className="bg-green-50 rounded-lg p-4">
                        <p className="text-sm text-green-600 font-semibold mb-3">📍 To Recipient</p>
                        <div className="flex items-center gap-3">
                          <img
                            src={mission.receiverId.profileImage || 'https://via.placeholder.com/50'}
                            alt={mission.receiverId.name}
                            className="w-12 h-12 rounded-full object-cover"
                          />
                          <div>
                            <p className="font-semibold text-gray-900 text-sm">{mission.receiverId.name}</p>
                            <p className="text-xs text-gray-600">{mission.receiverId.email}</p>
                          </div>
                        </div>
                        <p className="text-xs text-gray-600 mt-2 flex items-center gap-1">
                          📍 {mission.receiverId.address?.city}
                        </p>
                      </div>
                    )}

                    {/* Item Details */}
                    <div className="bg-purple-50 rounded-lg p-4">
                      <p className="text-sm text-purple-600 font-semibold mb-3">📦 Item Details</p>
                      <div className="space-y-2 text-sm">
                        <div>
                          <p className="text-gray-600">Quantity</p>
                          <p className="font-semibold text-gray-900">{mission.quantity}</p>
                        </div>
                        <div>
                          <p className="text-gray-600">Available Until</p>
                          <p className="font-semibold text-gray-900">
                            {new Date(mission.availableUntil).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Timeline */}
                  {mission.trackingNotes && mission.trackingNotes.length > 0 && (
                    <div className="bg-gray-50 rounded-lg p-4 mb-6">
                      <p className="text-sm font-semibold text-gray-700 mb-3">📋 Timeline</p>
                      <div className="space-y-2">
                        {mission.trackingNotes.slice(-3).map((note, idx) => (
                          <div key={idx} className="text-sm text-gray-600 flex gap-2">
                            <span>{getStatusIcon(note.status)}</span>
                            <div>
                              <p className="font-medium text-gray-900">{note.status}</p>
                              <p className="text-xs text-gray-500">
                                {new Date(note.timestamp).toLocaleString()}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Special Handling */}
                  {mission.requirements?.specialHandling && (
                    <div className="bg-orange-50 border border-orange-200 rounded-lg p-4 mb-6 text-orange-800">
                      <p className="text-sm font-semibold mb-2">⚠️ Special Handling Required</p>
                      <p className="text-sm">{mission.requirements.specialHandling}</p>
                    </div>
                  )}

                  {/* Action Buttons */}
                  <div className="flex gap-3">
                    <button
                      onClick={() => handleStatusUpdate(mission)}
                      className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2 px-4 rounded-lg transition"
                    >
                      📝 Update Status
                    </button>
                    {mission.donor.phone && (
                      <a
                        href={`tel:${mission.donor.phone}`}
                        className="flex-1 bg-green-600 hover:bg-green-700 text-white font-semibold py-2 px-4 rounded-lg transition text-center"
                      >
                        📞 Call Donor
                      </a>
                    )}
                    {mission.receiverId?.phone && (
                      <a
                        href={`tel:${mission.receiverId.phone}`}
                        className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg transition text-center"
                      >
                        📞 Call Recipient
                      </a>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Status Update Modal */}
      {updateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg max-w-md w-full p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Update Mission Status</h2>

            {/* Status Options */}
            <div className="mb-6">
              <label className="block text-sm font-semibold text-gray-700 mb-3">
                Status
              </label>
              <select
                value={statusUpdate.status}
                onChange={(e) => setStatusUpdate({ ...statusUpdate, status: e.target.value })}
                className="w-full p-2 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500"
              >
                <option value="pending">⏳ Pending Pickup</option>
                <option value="in-transit">🚗 In Transit</option>
                <option value="received">✅ Delivered & Received</option>
              </select>
            </div>

            {/* Message */}
            <div className="mb-6">
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Update Message (Optional)
              </label>
              <textarea
                value={statusUpdate.message}
                onChange={(e) => setStatusUpdate({ ...statusUpdate, message: e.target.value })}
                placeholder="Add details about this update..."
                className="w-full h-24 p-3 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>

            {/* Buttons */}
            <div className="flex gap-3">
              <button
                onClick={() => setUpdateModal(false)}
                className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold py-2 px-4 rounded-lg transition"
              >
                Cancel
              </button>
              <button
                onClick={handleSubmitUpdate}
                className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2 px-4 rounded-lg transition"
              >
                Update
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default VolunteerMissions;
