const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const {
  getMyDonations,
  getReceivedDonations,
  getTrackingDetails,
  updateDonationStatus,
  markAsReceived,
  assignVolunteer,
  getVolunteerMissions,
  getDonationStatistics
} = require('../controllers/donationTrackingController');

// Donor routes
router.get('/my-donations', protect, getMyDonations);
router.get('/statistics', protect, getDonationStatistics);

// Receiver routes
router.get('/received-donations', protect, getReceivedDonations);

// Volunteer routes
router.get('/volunteer/active-missions', protect, getVolunteerMissions);

// Shared tracking routes
router.get('/:listingId', protect, getTrackingDetails);
router.put('/:listingId/status', protect, updateDonationStatus);
router.post('/:listingId/receive', protect, markAsReceived);
router.put('/:listingId/assign-volunteer', protect, assignVolunteer);

module.exports = router;
