const Booking = require('../models/Booking');

// Check field availability
const checkAvailability = async (fieldId, startTime, endTime, excludeBookingId = null) => {
  try {
    let query = {
      field: fieldId,
      status: { $in: ['pending', 'confirmed'] },
      $or: [
        { startTime: { $lt: endTime, $gte: startTime } },
        { endTime: { $gt: startTime, $lte: endTime } },
        { startTime: { $lte: startTime }, endTime: { $gte: endTime } },
      ],
    };

    if (excludeBookingId) {
      query._id = { $ne: excludeBookingId };
    }

    const booking = await Booking.findOne(query);
    return !booking;
  } catch (error) {
    console.error('Check availability error:', error);
    throw error;
  }
};

// Calculate duration in hours
const calculateDuration = (startTime, endTime) => {
  const start = new Date(startTime);
  const end = new Date(endTime);
  const durationMs = end.getTime() - start.getTime();
  const durationHours = durationMs / (1000 * 60 * 60);
  return Math.ceil(durationHours);
};

// Calculate total price
const calculateTotalPrice = (duration, pricePerHour) => {
  return duration * pricePerHour;
};

// Get booking statistics for field owner
const getFieldStatistics = async (fieldId) => {
  try {
    const totalBookings = await Booking.countDocuments({ field: fieldId });
    const completedBookings = await Booking.countDocuments({
      field: fieldId,
      status: 'completed',
    });
    const pendingBookings = await Booking.countDocuments({
      field: fieldId,
      status: 'pending',
    });

    const revenue = await Booking.aggregate([
      { $match: { field: fieldId, status: 'completed' } },
      { $group: { _id: null, total: { $sum: '$totalPrice' } } },
    ]);

    return {
      totalBookings,
      completedBookings,
      pendingBookings,
      revenue: revenue[0]?.total || 0,
    };
  } catch (error) {
    console.error('Get statistics error:', error);
    throw error;
  }
};

// Get user booking history
const getUserBookingHistory = async (userId) => {
  try {
    const bookings = await Booking.find({ user: userId })
      .populate('field', 'name location')
      .sort({ createdAt: -1 });

    return bookings;
  } catch (error) {
    console.error('Get history error:', error);
    throw error;
  }
};

module.exports = {
  checkAvailability,
  calculateDuration,
  calculateTotalPrice,
  getFieldStatistics,
  getUserBookingHistory,
};
