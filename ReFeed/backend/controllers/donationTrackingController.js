const Listing = require('../models/Listing');
const User = require('../models/User');

// @desc    Get all donations by a donor
// @route   GET /api/tracking/my-donations
// @access  Private
exports.getMyDonations = async (req, res) => {
  try {
    const donations = await Listing.find({ donor: req.user.id })
      .populate('receiverId', 'name email phone profileImage address')
      .populate('volunteerId', 'name profileImage phone')
      .populate('donor', 'name email profileImage')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: donations.length,
      data: donations
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get donations received by a receiver
// @route   GET /api/tracking/received-donations
// @access  Private
exports.getReceivedDonations = async (req, res) => {
  try {
    const donations = await Listing.find({ receiverId: req.user.id })
      .populate('donor', 'name email phone profileImage address bio')
      .populate('volunteerId', 'name profileImage phone')
      .sort({ receivedAt: -1 });

    res.status(200).json({
      success: true,
      count: donations.length,
      data: donations
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get tracking details for a specific donation
// @route   GET /api/tracking/:listingId
// @access  Private
exports.getTrackingDetails = async (req, res) => {
  try {
    const listing = await Listing.findById(req.params.listingId)
      .populate('donor', 'name email phone profileImage address')
      .populate('receiverId', 'name email phone profileImage address')
      .populate('volunteerId', 'name email phone profileImage')
      .populate('trackingNotes.updatedBy', 'name');

    if (!listing) {
      return res.status(404).json({
        success: false,
        message: 'Listing not found'
      });
    }

    // Check if user is donor or receiver
    const isDonor = listing.donor._id.toString() === req.user.id;
    const isReceiver = listing.receiverId && listing.receiverId._id.toString() === req.user.id;
    const isVolunteer = listing.volunteerId && listing.volunteerId._id.toString() === req.user.id;

    if (!isDonor && !isReceiver && !isVolunteer && req.user.userType !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view this tracking information'
      });
    }

    res.status(200).json({
      success: true,
      data: listing
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Update donation status (for volunteers or admins)
// @route   PUT /api/tracking/:listingId/status
// @access  Private
exports.updateDonationStatus = async (req, res) => {
  try {
    const { status, message } = req.body;

    const listing = await Listing.findById(req.params.listingId);

    if (!listing) {
      return res.status(404).json({
        success: false,
        message: 'Listing not found'
      });
    }

    // Only volunteers, donors, or admins can update
    const isDonor = listing.donor.toString() === req.user.id;
    const isVolunteer = listing.volunteerId && listing.volunteerId.toString() === req.user.id;
    const isAdmin = req.user.userType === 'admin';

    if (!isDonor && !isVolunteer && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update donation status'
      });
    }

    listing.donationStatus = status;

    // Add tracking note
    listing.trackingNotes.push({
      status,
      message: message || `Donation status updated to ${status}`,
      updatedBy: req.user.id,
      timestamp: new Date()
    });

    if (status === 'received') {
      listing.receivedAt = new Date();
      listing.status = 'completed';
    }

    await listing.save();

    const updatedListing = await listing.populate([
      { path: 'donor', select: 'name email phone profileImage' },
      { path: 'receiverId', select: 'name email phone profileImage' },
      { path: 'volunteerId', select: 'name profileImage phone' }
    ]);

    res.status(200).json({
      success: true,
      message: 'Donation status updated successfully',
      data: updatedListing
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Mark donation as received (by receiver)
// @route   POST /api/tracking/:listingId/receive
// @access  Private
exports.markAsReceived = async (req, res) => {
  try {
    const { thankyouNote, rating } = req.body;

    const listing = await Listing.findById(req.params.listingId);

    if (!listing) {
      return res.status(404).json({
        success: false,
        message: 'Listing not found'
      });
    }

    // Only receiver can mark as received
    if (!(listing.receiverId && listing.receiverId.toString() === req.user.id)) {
      return res.status(403).json({
        success: false,
        message: 'Only the receiver can mark this as received'
      });
    }

    listing.donationStatus = 'received';
    listing.receivedAt = new Date();
    listing.status = 'completed';
    if (thankyouNote) listing.thankyouNote = thankyouNote;
    if (rating) listing.rating = rating;

    listing.trackingNotes.push({
      status: 'received',
      message: 'Donation received by recipient',
      updatedBy: req.user.id,
      timestamp: new Date()
    });

    await listing.save();

    const updatedListing = await listing.populate([
      { path: 'donor', select: 'name email phone profileImage' },
      { path: 'receiverId', select: 'name email phone profileImage' },
      { path: 'volunteerId', select: 'name profileImage' }
    ]);

    res.status(200).json({
      success: true,
      message: 'Donation marked as received',
      data: updatedListing
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Assign volunteer to a donation
// @route   PUT /api/tracking/:listingId/assign-volunteer
// @access  Private (Admin or Donor)
exports.assignVolunteer = async (req, res) => {
  try {
    const { volunteerId } = req.body;

    const listing = await Listing.findById(req.params.listingId);

    if (!listing) {
      return res.status(404).json({
        success: false,
        message: 'Listing not found'
      });
    }

    // Only donor or admin can assign volunteer
    if (listing.donor.toString() !== req.user.id && req.user.userType !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to assign volunteer'
      });
    }

    const volunteer = await User.findById(volunteerId);
    if (!volunteer || volunteer.userType !== 'volunteer') {
      return res.status(404).json({
        success: false,
        message: 'Volunteer not found'
      });
    }

    listing.volunteerId = volunteerId;
    listing.donationStatus = 'in-transit';

    listing.trackingNotes.push({
      status: 'in-transit',
      message: `Volunteer ${volunteer.name} assigned for delivery`,
      updatedBy: req.user.id,
      timestamp: new Date()
    });

    await listing.save();

    const updatedListing = await listing.populate([
      { path: 'donor', select: 'name email phone profileImage' },
      { path: 'receiverId', select: 'name email phone profileImage' },
      { path: 'volunteerId', select: 'name profileImage phone email' }
    ]);

    res.status(200).json({
      success: true,
      message: 'Volunteer assigned successfully',
      data: updatedListing
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get volunteer's active deliveries
// @route   GET /api/tracking/volunteer/active-missions
// @access  Private
exports.getVolunteerMissions = async (req, res) => {
  try {
    const missions = await Listing.find({
      volunteerId: req.user.id,
      donationStatus: { $in: ['in-transit', 'pending'] }
    })
      .populate('donor', 'name email phone profileImage address')
      .populate('receiverId', 'name email phone profileImage address')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: missions.length,
      data: missions
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get donation statistics for a donor
// @route   GET /api/tracking/statistics
// @access  Private
exports.getDonationStatistics = async (req, res) => {
  try {
    const donations = await Listing.find({ donor: req.user.id });

    const stats = {
      totalDonations: donations.length,
      pending: donations.filter(d => d.donationStatus === 'pending').length,
      inTransit: donations.filter(d => d.donationStatus === 'in-transit').length,
      received: donations.filter(d => d.donationStatus === 'received').length,
      cancelled: donations.filter(d => d.donationStatus === 'cancelled').length,
      successRate: donations.length > 0 
        ? Math.round((donations.filter(d => d.donationStatus === 'received').length / donations.length) * 100)
        : 0
    };

    res.status(200).json({
      success: true,
      data: stats
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
