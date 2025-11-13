import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';

const DonationConfirmation = () => {
  const { listingId } = useParams();
  const navigate = useNavigate();
  const [donation, setDonation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchDonationDetails = async () => {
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
        setError(err.response?.data?.message || 'Failed to fetch donation details');
        setLoading(false);
      }
    };

    if (listingId) {
      fetchDonationDetails();
    }
  }, [listingId]);

  const handleTrackDonation = () => {
    navigate(`/donor/tracking/${listingId}`);
  };

  const handleBackHome = () => {
    navigate('/');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
          <p className="mt-4 text-gray-600">Processing your donation...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-red-50 to-orange-100 px-4">
        <div className="bg-white rounded-lg shadow-xl p-8 max-w-md w-full text-center">
          <div className="text-red-600 text-5xl mb-4">⚠️</div>
          <h2 className="text-2xl font-bold text-gray-800 mb-4">Error</h2>
          <p className="text-gray-600 mb-6">{error}</p>
          <button
            onClick={handleBackHome}
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2 px-4 rounded-lg transition"
          >
            Go Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-100 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl mx-auto">
        {/* Success Header */}
        <div className="bg-white rounded-lg shadow-lg p-8 mb-8">
          <div className="text-center mb-8">
            <div className="inline-block bg-green-100 rounded-full p-4 mb-4">
              <svg
                className="h-12 w-12 text-green-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M5 13l4 4L19 7"
                />
              </svg>
            </div>
            <h1 className="text-4xl font-bold text-gray-800 mb-2">
              Thank You! 🎉
            </h1>
            <p className="text-xl text-gray-600">
              Your donation has been successfully submitted
            </p>
          </div>

          {/* Donation Details */}
          <div className="bg-gray-50 rounded-lg p-6 mb-8">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">
              Donation Details
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <div>
                <p className="text-sm text-gray-500 mb-1">Item</p>
                <p className="text-lg font-semibold text-gray-800">
                  {donation?.title}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-500 mb-1">Quantity</p>
                <p className="text-lg font-semibold text-gray-800">
                  {donation?.quantity}
                </p>
              </div>
            </div>

            <div className="bg-white rounded p-4 mb-4">
              <p className="text-sm text-gray-500 mb-2">Description</p>
              <p className="text-gray-700">{donation?.description}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-white rounded p-4">
                <p className="text-sm text-gray-500 mb-1">Pickup Location</p>
                <p className="text-gray-800 font-medium">
                  {donation?.pickupLocation?.address}
                </p>
              </div>
              <div className="bg-white rounded p-4">
                <p className="text-sm text-gray-500 mb-1">Available Until</p>
                <p className="text-gray-800 font-medium">
                  {new Date(donation?.availableUntil).toLocaleDateString()}
                </p>
              </div>
            </div>
          </div>

          {/* Tracking Information */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mb-8">
            <div className="flex items-start gap-4">
              <div className="text-blue-600 text-2xl">📍</div>
              <div>
                <h3 className="font-semibold text-blue-900 mb-2">Track Your Donation</h3>
                <p className="text-blue-800 text-sm mb-4">
                  You can track your donation status and see when it's delivered to the recipient.
                </p>
                <div className="bg-white rounded p-3 text-sm text-gray-700">
                  <strong>Donation ID:</strong> {donation?._id}
                </div>
              </div>
            </div>
          </div>

          {/* What Happens Next */}
          <div className="bg-indigo-50 rounded-lg p-6 mb-8">
            <h3 className="font-semibold text-indigo-900 mb-4 text-lg">What Happens Next?</h3>
            <div className="space-y-3">
              <div className="flex gap-3">
                <div className="flex-shrink-0">
                  <span className="flex items-center justify-center h-8 w-8 rounded-full bg-indigo-600 text-white text-sm font-semibold">
                    1
                  </span>
                </div>
                <div>
                  <p className="font-medium text-indigo-900">Waiting for Acceptance</p>
                  <p className="text-sm text-indigo-700">
                    Recipients or volunteers will review your donation listing
                  </p>
                </div>
              </div>

              <div className="flex gap-3">
                <div className="flex-shrink-0">
                  <span className="flex items-center justify-center h-8 w-8 rounded-full bg-indigo-600 text-white text-sm font-semibold">
                    2
                  </span>
                </div>
                <div>
                  <p className="font-medium text-indigo-900">In Transit</p>
                  <p className="text-sm text-indigo-700">
                    A volunteer will pick up and deliver your donation
                  </p>
                </div>
              </div>

              <div className="flex gap-3">
                <div className="flex-shrink-0">
                  <span className="flex items-center justify-center h-8 w-8 rounded-full bg-indigo-600 text-white text-sm font-semibold">
                    3
                  </span>
                </div>
                <div>
                  <p className="font-medium text-indigo-900">Delivered</p>
                  <p className="text-sm text-indigo-700">
                    You'll receive confirmation once the donation is received
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Impact Message */}
          <div className="bg-green-50 border-l-4 border-green-600 rounded-r-lg p-6 mb-8">
            <h3 className="font-semibold text-green-900 mb-2">Your Impact Matters! 💚</h3>
            <p className="text-green-800 text-sm">
              You're making a real difference in someone's life. Your donation helps us create a more
              sustainable and compassionate community where resources are shared and no one goes in need.
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-4">
            <button
              onClick={handleTrackDonation}
              className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 px-6 rounded-lg transition transform hover:scale-105 flex items-center justify-center gap-2"
            >
              <span>📊</span>
              Track Donation
            </button>
            <button
              onClick={handleBackHome}
              className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold py-3 px-6 rounded-lg transition transform hover:scale-105 flex items-center justify-center gap-2"
            >
              <span>🏠</span>
              Back to Home
            </button>
          </div>
        </div>

        {/* Additional Info Card */}
        <div className="bg-white rounded-lg shadow-lg p-8">
          <h3 className="text-xl font-bold text-gray-800 mb-4">Questions?</h3>
          <p className="text-gray-600 mb-4">
            If you need help or have questions about your donation, please don't hesitate to contact us.
          </p>
          <div className="flex gap-4">
            <a
              href="mailto:support@refed.com"
              className="text-indigo-600 hover:text-indigo-700 font-semibold"
            >
              📧 Email Support
            </a>
            <a
              href="/contact"
              className="text-indigo-600 hover:text-indigo-700 font-semibold"
            >
              💬 Contact Us
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DonationConfirmation;
