import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';

const DonationTracking = () => {
  const { listingId } = useParams();
  const navigate = useNavigate();
  const [donation, setDonation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [statusColors, setStatusColors] = useState({
    pending: 'bg-yellow-100 text-yellow-800 border-yellow-300',
    'in-transit': 'bg-blue-100 text-blue-800 border-blue-300',
    received: 'bg-green-100 text-green-800 border-green-300',
    cancelled: 'bg-red-100 text-red-800 border-red-300'
  });

  useEffect(() => {
    const fetchTrackingData = async () => {
      try {
        const token = localStorage.getItem('token');
        const response = await axios.get(
          `${import.meta.env.VITE_API_URL}/api/tracking/${listingId}`,
          {
            headers: { Authorization: `Bearer ${token}` }
          }
        );
        setDonation(response.data.data);
        setLoading(false);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to fetch tracking data');
        setLoading(false);
      }
    };

    if (listingId) {
      fetchTrackingData();
    }
  }, [listingId]);

  const getStatusIcon = (status) => {
    const icons = {
      created: '📝',
      accepted: '✅',
      'in-transit': '🚗',
      delivered: '📦',
      received: '🎉'
    };
    return icons[status] || '•';
  };

  const getStatusProgress = (status) => {
    const statusOrder = {
      pending: 25,
      'in-transit': 50,
      received: 100
    };
    return statusOrder[status] || 0;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
          <p className="mt-4 text-gray-600">Loading tracking information...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
        <div className="bg-white rounded-lg shadow-lg p-8 max-w-md w-full text-center">
          <div className="text-red-600 text-5xl mb-4">⚠️</div>
          <h2 className="text-2xl font-bold text-gray-800 mb-4">Error</h2>
          <p className="text-gray-600 mb-6">{error}</p>
          <button
            onClick={() => navigate('/donor/my-donations')}
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2 px-4 rounded-lg"
          >
            Back to Donations
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => navigate('/donor/my-donations')}
            className="text-indigo-600 hover:text-indigo-700 font-semibold mb-4 flex items-center gap-2"
          >
            ← Back to Donations
          </button>
          <h1 className="text-4xl font-bold text-gray-900">Track Your Donation</h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Tracking */}
          <div className="lg:col-span-2">
            {/* Item Details Card */}
            <div className="bg-white rounded-lg shadow-lg p-8 mb-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Donation Item</h2>

              <div className="flex gap-6 mb-8">
                {donation?.images && donation.images[0] && (
                  <img
                    src={donation.images[0]}
                    alt={donation.title}
                    className="w-40 h-40 object-cover rounded-lg"
                  />
                )}
                <div className="flex-1">
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">
                    {donation?.title}
                  </h3>
                  <p className="text-gray-600 mb-4">{donation?.description}</p>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-500">Quantity</p>
                      <p className="font-semibold text-gray-900">{donation?.quantity}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Category</p>
                      <p className="font-semibold text-gray-900 capitalize">
                        {donation?.foodType || 'Item'}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Status Badge */}
              <div className="border-t pt-6">
                <p className="text-sm text-gray-500 mb-2">Current Status</p>
                <div className={`inline-block px-4 py-2 rounded-full border-2 font-semibold ${statusColors[donation?.donationStatus]}`}>
                  {donation?.donationStatus?.toUpperCase()}
                </div>
              </div>
            </div>

            {/* Progress Timeline */}
            <div className="bg-white rounded-lg shadow-lg p-8 mb-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Status Timeline</h2>

              {/* Progress Bar */}
              <div className="mb-8">
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-gradient-to-r from-indigo-500 to-indigo-600 h-2 rounded-full transition-all duration-500"
                    style={{ width: `${getStatusProgress(donation?.donationStatus)}%` }}
                  ></div>
                </div>
                <div className="flex justify-between mt-4 text-xs font-semibold text-gray-600">
                  <span>📝 Created</span>
                  <span>🚗 In Transit</span>
                  <span>🎉 Received</span>
                </div>
              </div>

              {/* Timeline Events */}
              <div className="space-y-6">
                {donation?.trackingNotes && donation.trackingNotes.length > 0 ? (
                  donation.trackingNotes.map((note, index) => (
                    <div key={index} className="flex gap-4">
                      <div className="flex-shrink-0">
                        <div className="flex items-center justify-center h-10 w-10 rounded-full bg-indigo-100">
                          <span className="text-lg">{getStatusIcon(note.status)}</span>
                        </div>
                      </div>
                      <div className="flex-1">
                        <p className="font-semibold text-gray-900 capitalize">
                          {note.status}
                        </p>
                        <p className="text-gray-600 text-sm">{note.message}</p>
                        <p className="text-gray-400 text-xs mt-1">
                          {new Date(note.timestamp).toLocaleString()}
                        </p>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center text-gray-500 py-4">
                    <p>No updates yet. Check back soon!</p>
                  </div>
                )}
              </div>
            </div>

            {/* Recipient Information */}
            {donation?.receiverId && (
              <div className="bg-white rounded-lg shadow-lg p-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-6">Recipient Information</h2>

                <div className="flex items-start gap-4">
                  <img
                    src={donation.receiverId.profileImage || 'https://via.placeholder.com/80'}
                    alt={donation.receiverId.name}
                    className="w-20 h-20 rounded-full object-cover"
                  />
                  <div className="flex-1">
                    <h3 className="text-xl font-semibold text-gray-900">
                      {donation.receiverId.name}
                    </h3>
                    <div className="mt-4 space-y-2 text-gray-600">
                      <div className="flex items-center gap-2">
                        <span>📍</span>
                        <span>{donation.receiverId.address?.city || 'Location'}</span>
                      </div>
                      {donation.thankyouNote && (
                        <div className="mt-4 bg-green-50 rounded-lg p-4 border-l-4 border-green-500">
                          <p className="text-sm text-green-900 font-semibold mb-2">💬 Thank you message:</p>
                          <p className="text-green-800">{donation.thankyouNote}</p>
                        </div>
                      )}
                      {donation.rating && (
                        <div className="flex items-center gap-2">
                          <span>⭐ Rating:</span>
                          <span className="font-semibold">
                            {Array(donation.rating).fill('⭐').join('')}
                            ({donation.rating}/5)
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Side Panel */}
          <div className="lg:col-span-1">
            {/* Pickup Details */}
            <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Pickup Location</h3>
              <div className="space-y-3 text-gray-600">
                <div>
                  <p className="text-sm text-gray-500">Address</p>
                  <p className="font-medium">{donation?.pickupLocation?.address}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Available Until</p>
                  <p className="font-medium">
                    {new Date(donation?.availableUntil).toLocaleDateString()}
                  </p>
                </div>
                {donation?.requirements?.specialHandling && (
                  <div>
                    <p className="text-sm text-gray-500">Special Handling</p>
                    <p className="font-medium">{donation.requirements.specialHandling}</p>
                  </div>
                )}
              </div>
            </div>

            {/* Volunteer Information */}
            {donation?.volunteerId && (
              <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4">Delivery Volunteer</h3>
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <img
                      src={donation.volunteerId.profileImage || 'https://via.placeholder.com/60'}
                      alt={donation.volunteerId.name}
                      className="w-12 h-12 rounded-full object-cover"
                    />
                    <div>
                      <p className="font-semibold text-gray-900">{donation.volunteerId.name}</p>
                      <p className="text-sm text-gray-500">🙋 Volunteer</p>
                    </div>
                  </div>
                  {donation.volunteerId.phone && (
                    <a
                      href={`tel:${donation.volunteerId.phone}`}
                      className="block text-center bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2 px-4 rounded-lg mt-4 transition"
                    >
                      📞 Contact Volunteer
                    </a>
                  )}
                </div>
              </div>
            )}

            {/* Quick Stats */}
            <div className="bg-indigo-50 rounded-lg p-6 border border-indigo-200">
              <h3 className="text-lg font-bold text-indigo-900 mb-4">Donation ID</h3>
              <p className="text-sm text-indigo-700 break-all font-mono">{donation?._id}</p>
              <p className="text-xs text-indigo-600 mt-4">
                Created: {new Date(donation?.createdAt).toLocaleDateString()}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DonationTracking;
