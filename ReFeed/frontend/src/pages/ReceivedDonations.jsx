import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const ReceivedDonations = () => {
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedDonation, setSelectedDonation] = useState(null);
  const [thankYouModal, setThankYouModal] = useState(false);
  const [formData, setFormData] = useState({ thankyouNote: '', rating: 5 });
  const navigate = useNavigate();

  useEffect(() => {
    const fetchReceivedDonations = async () => {
      try {
        const token = localStorage.getItem('token');
        const response = await axios.get(
          `${import.meta.env.VITE_API_URL}/api/tracking/received-donations`,
          {
            headers: { Authorization: `Bearer ${token}` }
          }
        );
        setDonations(response.data.data);
        setLoading(false);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to fetch donations');
        setLoading(false);
      }
    };

    fetchReceivedDonations();
  }, []);

  const handleThankYou = (donation) => {
    setSelectedDonation(donation);
    setFormData({ thankyouNote: donation.thankyouNote || '', rating: donation.rating || 5 });
    setThankYouModal(true);
  };

  const handleSubmitThankYou = async () => {
    try {
      const token = localStorage.getItem('token');
      await axios.post(
        `${import.meta.env.VITE_API_URL}/api/tracking/${selectedDonation._id}/receive`,
        {
          thankyouNote: formData.thankyouNote,
          rating: formData.rating
        },
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );

      // Update local state
      setDonations(donations.map(d => 
        d._id === selectedDonation._id 
          ? { ...d, thankyouNote: formData.thankyouNote, rating: formData.rating }
          : d
      ));

      setThankYouModal(false);
      setSelectedDonation(null);
      setFormData({ thankyouNote: '', rating: 5 });
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to submit thank you');
    }
  };

  const handleConfirmReceipt = async (donation) => {
    try {
      const token = localStorage.getItem('token');
      await axios.post(
        `${import.meta.env.VITE_API_URL}/api/tracking/${donation._id}/receive`,
        {},
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );

      // Update local state
      setDonations(donations.map(d => 
        d._id === donation._id 
          ? { ...d, donationStatus: 'received' }
          : d
      ));
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to confirm receipt');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
          <p className="mt-4 text-gray-600">Loading your received donations...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Received Donations</h1>
          <p className="text-gray-600">Thank you to the donors who help us</p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-8 text-red-700">
            {error}
          </div>
        )}

        {/* Donations List */}
        {donations.length === 0 ? (
          <div className="bg-white rounded-lg shadow p-12 text-center">
            <div className="text-5xl mb-4">🎁</div>
            <p className="text-gray-600 text-lg">No donations received yet</p>
            <p className="text-gray-500 mt-2">You haven't received any donations yet</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {donations.map(donation => (
              <div
                key={donation._id}
                className="bg-white rounded-lg shadow hover:shadow-lg transition overflow-hidden"
              >
                {/* Image */}
                <div className="h-48 bg-gray-100 overflow-hidden">
                  {donation.images && donation.images[0] ? (
                    <img
                      src={donation.images[0]}
                      alt={donation.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-400 text-5xl">
                      🎁
                    </div>
                  )}
                </div>

                {/* Content */}
                <div className="p-6">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="text-xl font-bold text-gray-900">{donation.title}</h3>
                      <p className="text-gray-600 text-sm mt-1">{donation.description}</p>
                    </div>
                    <span className={`px-2 py-1 rounded-full text-xs font-semibold whitespace-nowrap ml-2 ${
                      donation.donationStatus === 'received'
                        ? 'bg-green-100 text-green-800'
                        : 'bg-yellow-100 text-yellow-800'
                    }`}>
                      {donation.donationStatus === 'received' ? '✅ Received' : '⏳ Pending'}
                    </span>
                  </div>

                  {/* Donor Info */}
                  <div className="bg-blue-50 rounded-lg p-4 mb-4 border border-blue-200">
                    <p className="text-sm text-blue-600 mb-2">Donated by</p>
                    <div className="flex items-center gap-3">
                      <img
                        src={donation.donor.profileImage || 'https://via.placeholder.com/50'}
                        alt={donation.donor.name}
                        className="w-12 h-12 rounded-full object-cover"
                      />
                      <div>
                        <p className="font-semibold text-gray-900">{donation.donor.name}</p>
                        <p className="text-sm text-gray-600">{donation.donor.email}</p>
                      </div>
                    </div>
                  </div>

                  {/* Item Details */}
                  <div className="grid grid-cols-2 gap-4 mb-4 text-sm">
                    <div>
                      <p className="text-gray-500">Quantity</p>
                      <p className="font-semibold text-gray-900">{donation.quantity}</p>
                    </div>
                    <div>
                      <p className="text-gray-500">Received Date</p>
                      <p className="font-semibold text-gray-900">
                        {donation.receivedAt 
                          ? new Date(donation.receivedAt).toLocaleDateString()
                          : 'Not yet'}
                      </p>
                    </div>
                  </div>

                  {/* Thank You Note */}
                  {donation.thankyouNote && (
                    <div className="bg-green-50 rounded-lg p-4 mb-4 border-l-4 border-green-500">
                      <p className="text-sm text-green-900">
                        <strong>💬 Your message:</strong>
                      </p>
                      <p className="text-green-800 text-sm mt-1">{donation.thankyouNote}</p>
                    </div>
                  )}

                  {/* Rating */}
                  {donation.rating && (
                    <div className="flex items-center gap-2 mb-4">
                      <span className="text-sm font-semibold text-gray-700">Your rating:</span>
                      <span className="text-lg">
                        {Array(donation.rating).fill('⭐').join('')}
                        <span className="text-gray-400 text-xs ml-1">({donation.rating}/5)</span>
                      </span>
                    </div>
                  )}

                  {/* Actions */}
                  <div className="flex gap-3">
                    <button
                      onClick={() => handleThankYou(donation)}
                      className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2 px-4 rounded-lg transition flex items-center justify-center gap-2"
                    >
                      <span>💬</span> {donation.thankyouNote ? 'Edit' : 'Thank'} Donor
                    </button>
                    {donation.donationStatus !== 'received' && (
                      <button
                        onClick={() => handleConfirmReceipt(donation)}
                        className="flex-1 bg-green-600 hover:bg-green-700 text-white font-semibold py-2 px-4 rounded-lg transition"
                      >
                        ✅ Confirm Receipt
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Thank You Modal */}
      {thankYouModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg max-w-md w-full p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Thank You Message</h2>

            {/* Rating */}
            <div className="mb-6">
              <label className="block text-sm font-semibold text-gray-700 mb-3">
                How would you rate this donation?
              </label>
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map(star => (
                  <button
                    key={star}
                    onClick={() => setFormData({ ...formData, rating: star })}
                    className={`text-3xl transition ${
                      star <= formData.rating ? 'text-yellow-400' : 'text-gray-300'
                    }`}
                  >
                    ⭐
                  </button>
                ))}
              </div>
            </div>

            {/* Message */}
            <div className="mb-6">
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Message (Optional)
              </label>
              <textarea
                value={formData.thankyouNote}
                onChange={(e) => setFormData({ ...formData, thankyouNote: e.target.value })}
                placeholder="Express your gratitude to the donor..."
                className="w-full h-32 p-3 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500"
              />
              <p className="text-xs text-gray-500 mt-1">{formData.thankyouNote.length}/500</p>
            </div>

            {/* Buttons */}
            <div className="flex gap-3">
              <button
                onClick={() => setThankYouModal(false)}
                className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold py-2 px-4 rounded-lg transition"
              >
                Cancel
              </button>
              <button
                onClick={handleSubmitThankYou}
                className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2 px-4 rounded-lg transition"
              >
                Submit
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ReceivedDonations;
