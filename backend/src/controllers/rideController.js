import { supabase, supabaseAdmin } from '../config/supabase.js';

export const createRide = async (req, res) => {
  try {
    const { pickup_location, drop_location, ride_date, ride_time, passengers, notes } = req.body;
    console.log('Received ride booking request:', { pickup_location, drop_location, ride_date, ride_time, passengers, notes });
    console.log('User data:', req.user);

    // Validate required fields
    const missingFields = [];
    if (!pickup_location) missingFields.push('pickup_location');
    if (!drop_location) missingFields.push('drop_location');
    if (!ride_date) missingFields.push('ride_date');
    if (!ride_time) missingFields.push('ride_time');

    if (missingFields.length > 0) {
      return res.status(400).json({ 
        error: 'Missing required fields', 
        fields: missingFields
      });
    }

    if (!req.user?.userId) {
      console.error('Authentication error: Invalid user data in token', req.user);
      return res.status(401).json({ error: 'User not authenticated properly' });
    }

    // Validate date and time format
    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
    const timeRegex = /^([01]\d|2[0-3]):([0-5]\d)$/;

    if (!dateRegex.test(ride_date)) {
      return res.status(400).json({ error: 'Invalid date format. Use YYYY-MM-DD' });
    }

    if (!timeRegex.test(ride_time)) {
      return res.status(400).json({ error: 'Invalid time format. Use HH:mm (24-hour)' });
    }

    // Validate passengers count
    const passengersCount = parseInt(passengers) || 1;
    if (passengersCount < 1 || passengersCount > 4) {
      return res.status(400).json({ error: 'Invalid number of passengers. Must be between 1 and 4' });
    }

    const rideData = {
      user_id: req.user.userId,
      pickup_location,
      drop_location,
      ride_date,
      ride_time,
      passengers: passengersCount,
      notes: notes?.trim(),
      status: 'pending',
      created_at: new Date().toISOString()
    };
    console.log('Attempting to insert ride data:', rideData);

    const { data, error } = await supabaseAdmin
      .from('rides')
      .insert([rideData])
      .select()
      .single();

    if (error) {
      console.error('Supabase error:', error);
      throw error;
    }

    res.status(201).json({
      message: 'Ride booked successfully',
      ride: data
    });
  } catch (error) {
    console.error('Create ride error:', error.message);
    res.status(500).json({ error: error.message || 'Failed to book ride' });
  }
};

export const getUserRides = async (req, res) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('rides')
      .select(`
        *,
        driver:driver_id (id, name, phone)
      `)
      .eq('user_id', req.user.userId)
      .order('created_at', { ascending: false });

    if (error) throw error;

    res.json({ rides: data });
  } catch (error) {
    console.error('Get rides error:', error);
    res.status(500).json({ error: 'Failed to fetch rides' });
  }
};

export const getAvailableRides = async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('rides')
      .select(`
        *,
        user:user_id (id, name, phone)
      `)
      .eq('status', 'pending')
      .order('created_at', { ascending: false });

    if (error) throw error;

    res.json({ rides: data });
  } catch (error) {
    console.error('Get available rides error:', error);
    res.status(500).json({ error: 'Failed to fetch rides' });
  }
};

export const acceptRide = async (req, res) => {
  try {
    const { rideId } = req.params;

    if (req.user.role !== 'driver') {
      return res.status(403).json({ error: 'Only drivers can accept rides' });
    }

    const { data, error } = await supabaseAdmin
      .from('rides')
      .update({
        driver_id: req.user.userId,
        status: 'accepted'
      })
      .eq('id', rideId)
      .eq('status', 'pending')
      .select()
      .single();

    if (error) throw error;

    if (!data) {
      return res.status(404).json({ error: 'Ride not found or already accepted' });
    }

    res.json({
      message: 'Ride accepted successfully',
      ride: data
    });
  } catch (error) {
    console.error('Accept ride error:', error);
    res.status(500).json({ error: 'Failed to accept ride' });
  }
};

export const updateRideStatus = async (req, res) => {
  try {
    const { rideId } = req.params;
    const { status } = req.body;

    const validStatuses = ['pending', 'accepted', 'in_progress', 'completed', 'cancelled'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }

    const { data, error } = await supabaseAdmin
      .from('rides')
      .update({ status })
      .eq('id', rideId)
      .select()
      .single();

    if (error) throw error;

    res.json({
      message: 'Ride status updated',
      ride: data
    });
  } catch (error) {
    console.error('Update ride status error:', error);
    res.status(500).json({ error: 'Failed to update ride status' });
  }
};

export const getDriverRides = async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('rides')
      .select(`
        *,
        user:user_id (id, name, phone)
      `)
      .eq('driver_id', req.user.userId)
      .order('created_at', { ascending: false });

    if (error) throw error;

    res.json({ rides: data });
  } catch (error) {
    console.error('Get driver rides error:', error);
    res.status(500).json({ error: 'Failed to fetch rides' });
  }
};
