import { Response, NextFunction } from 'express';
import pool from '../config/db.js';
import { AuthenticatedRequest } from '../types/index.js';
import {
  createBookingSchema,
  updateBookingStatusSchema,
  createPaymentSchema,
  createReviewSchema,
  createComplaintSchema
} from '../validators/booking.validator.js';

export async function createBooking(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  const conn = await pool.getConnection();
  try {
    if (!req.user || req.user.role !== 'customer') {
      res.status(403).json({ success: false, message: 'Only registered customers can create booking requests.' });
      return;
    }

    const customerId = req.user.id;
    const data = createBookingSchema.parse(req.body);

    // Look up worker profile and category unambiguously
    const [workers]: any = data.workerUserId
      ? await conn.query(
          `SELECT wp.id, wp.user_id, wp.category_id, wp.service_price, wp.full_name, u.is_active
           FROM worker_profiles wp
           JOIN users u ON u.id = wp.user_id
           WHERE wp.user_id = ?`,
          [data.workerUserId]
        )
      : await conn.query(
          `SELECT wp.id, wp.user_id, wp.category_id, wp.service_price, wp.full_name, u.is_active
           FROM worker_profiles wp
           JOIN users u ON u.id = wp.user_id
           WHERE (wp.id = ? OR wp.user_id = ?)
           ORDER BY (wp.id = ?) DESC
           LIMIT 1`,
          [data.workerId, data.workerId, data.workerId]
        );

    if (workers.length === 0 || !workers[0].is_active) {
      res.status(404).json({ success: false, message: 'Selected professional is unavailable or does not exist.' });
      return;
    }

    const worker = workers[0];
    const workerUserId = worker.user_id;

    if (workerUserId === customerId) {
      res.status(400).json({ success: false, message: 'You cannot book your own service.' });
      return;
    }

    await conn.beginTransaction();

    const [bookingRes]: any = await conn.query(
      `INSERT INTO bookings (customer_id, worker_id, service_category_id, requested_date, requested_time, service_description, service_amount, status, payment_status, customer_address)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'pending', 'pending', ?)`,
      [customerId, workerUserId, worker.category_id, data.requestedDate, data.requestedTime, data.serviceDescription, worker.service_price, data.customerAddress]
    );

    const bookingId = bookingRes.insertId;

    // Send notification to worker
    await conn.query(
      `INSERT INTO notifications (user_id, title, message, type, link)
       VALUES (?, 'New Booking Request', ?, 'booking', '/worker/bookings')`,
      [workerUserId, `You have an incoming booking request from ${req.user.fullName || 'a customer'} for ${data.requestedDate}.`]
    );

    // Send confirmation notification to customer
    await conn.query(
      `INSERT INTO notifications (user_id, title, message, type, link)
       VALUES (?, 'Booking Request Submitted', ?, 'booking', '/customer/bookings')`,
      [customerId, `Your booking request #${bookingId} with ${worker.full_name} for ${data.requestedDate} has been submitted.`]
    );

    await conn.commit();

    res.status(201).json({
      success: true,
      message: 'Booking request submitted successfully! Awaiting worker confirmation.',
      bookingId
    });
  } catch (err) {
    await conn.rollback();
    next(err);
  } finally {
    conn.release();
  }
}

export async function getMyBookings(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Not authenticated' });
      return;
    }

    const { status } = req.query;
    const userId = req.user.id;
    const role = req.user.role;

    let query = '';
    const params: any[] = [];

    if (role === 'customer') {
      query = `
        SELECT 
          b.id,
          b.requested_date AS requestedDate,
          b.requested_time AS requestedTime,
          b.service_description AS serviceDescription,
          b.service_amount AS serviceAmount,
          b.status,
          b.payment_status AS paymentStatus,
          b.customer_address AS customerAddress,
          b.cancellation_reason AS cancellationReason,
          b.created_at AS createdAt,
          sc.name AS categoryName,
          sc.slug AS categorySlug,
          sc.icon AS categoryIcon,
          wp.id AS workerProfileId,
          wp.user_id AS workerUserId,
          wp.full_name AS workerName,
          wp.phone AS workerPhone,
          wp.locality AS workerLocality,
          wp.city AS workerCity,
          r.id AS reviewId,
          r.rating AS reviewRating,
          r.review_text AS reviewText,
          p.id AS paymentId,
          p.payment_method AS paymentMethod,
          p.payment_status AS paymentRecordStatus,
          p.transaction_reference AS transactionReference
        FROM bookings b
        JOIN service_categories sc ON sc.id = b.service_category_id
        JOIN worker_profiles wp ON wp.user_id = b.worker_id
        LEFT JOIN reviews r ON r.booking_id = b.id
        LEFT JOIN payments p ON p.booking_id = b.id
        WHERE b.customer_id = ?
      `;
      params.push(userId);
    } else if (role === 'worker') {
      query = `
        SELECT 
          b.id,
          b.requested_date AS requestedDate,
          b.requested_time AS requestedTime,
          b.service_description AS serviceDescription,
          b.service_amount AS serviceAmount,
          b.status,
          b.payment_status AS paymentStatus,
          b.customer_address AS customerAddress,
          b.cancellation_reason AS cancellationReason,
          b.created_at AS createdAt,
          sc.name AS categoryName,
          sc.slug AS categorySlug,
          sc.icon AS categoryIcon,
          cp.user_id AS customerUserId,
          cp.full_name AS customerName,
          cp.phone AS customerPhone,
          cp.locality AS customerLocality,
          cp.city AS customerCity,
          r.id AS reviewId,
          r.rating AS reviewRating,
          r.review_text AS reviewText,
          p.id AS paymentId,
          p.payment_method AS paymentMethod,
          p.payment_status AS paymentRecordStatus,
          p.transaction_reference AS transactionReference
        FROM bookings b
        JOIN service_categories sc ON sc.id = b.service_category_id
        JOIN customer_profiles cp ON cp.user_id = b.customer_id
        LEFT JOIN reviews r ON r.booking_id = b.id
        LEFT JOIN payments p ON p.booking_id = b.id
        WHERE b.worker_id = ?
      `;
      params.push(userId);
    } else if (role === 'admin') {
      query = `
        SELECT 
          b.id,
          b.requested_date AS requestedDate,
          b.requested_time AS requestedTime,
          b.service_description AS serviceDescription,
          b.service_amount AS serviceAmount,
          b.status,
          b.payment_status AS paymentStatus,
          b.customer_address AS customerAddress,
          b.cancellation_reason AS cancellationReason,
          b.created_at AS createdAt,
          sc.name AS categoryName,
          cp.full_name AS customerName,
          cp.phone AS customerPhone,
          wp.full_name AS workerName,
          wp.phone AS workerPhone,
          p.payment_method AS paymentMethod
        FROM bookings b
        JOIN service_categories sc ON sc.id = b.service_category_id
        JOIN customer_profiles cp ON cp.user_id = b.customer_id
        JOIN worker_profiles wp ON wp.user_id = b.worker_id
        LEFT JOIN payments p ON p.booking_id = b.id
        WHERE 1=1
      `;
    }

    if (status && typeof status === 'string' && status.trim() !== '') {
      query += ' AND b.status = ?';
      params.push(status.trim());
    }

    query += ' ORDER BY b.created_at DESC';

    const [bookings]: any = await pool.query(query, params);

    res.json({
      success: true,
      bookings
    });
  } catch (err) {
    next(err);
  }
}

export async function getBookingById(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Not authenticated' });
      return;
    }

    const { id } = req.params;
    const bookingId = Number(id);

    const [rows]: any = await pool.query(
      `SELECT 
        b.id,
        b.customer_id AS customerId,
        b.worker_id AS workerId,
        b.service_category_id AS serviceCategoryId,
        b.requested_date AS requestedDate,
        b.requested_time AS requestedTime,
        b.service_description AS serviceDescription,
        b.service_amount AS serviceAmount,
        b.status,
        b.payment_status AS paymentStatus,
        b.customer_address AS customerAddress,
        b.cancellation_reason AS cancellationReason,
        b.created_at AS createdAt,
        sc.name AS categoryName,
        sc.slug AS categorySlug,
        cp.full_name AS customerName,
        cp.phone AS customerPhone,
        cp.city AS customerCity,
        cp.locality AS customerLocality,
        wp.full_name AS workerName,
        wp.phone AS workerPhone,
        wp.city AS workerCity,
        wp.locality AS workerLocality,
        r.id AS reviewId,
        r.rating AS reviewRating,
        r.review_text AS reviewText,
        p.id AS paymentId,
        p.amount AS paymentAmount,
        p.payment_method AS paymentMethod,
        p.payment_status AS paymentRecordStatus,
        p.transaction_reference AS transactionReference,
        p.created_at AS paymentDate
       FROM bookings b
       JOIN service_categories sc ON sc.id = b.service_category_id
       JOIN customer_profiles cp ON cp.user_id = b.customer_id
       JOIN worker_profiles wp ON wp.user_id = b.worker_id
       LEFT JOIN reviews r ON r.booking_id = b.id
       LEFT JOIN payments p ON p.booking_id = b.id
       WHERE b.id = ?`,
      [bookingId]
    );

    if (rows.length === 0) {
      res.status(404).json({ success: false, message: 'Booking not found' });
      return;
    }

    const booking = rows[0];

    // Access control: customer, worker, or admin
    if (
      req.user.role !== 'admin' &&
      req.user.id !== booking.customerId &&
      req.user.id !== booking.workerId
    ) {
      res.status(403).json({ success: false, message: 'Unauthorized to view this booking.' });
      return;
    }

    res.json({
      success: true,
      booking
    });
  } catch (err) {
    next(err);
  }
}

export async function updateBookingStatus(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  const conn = await pool.getConnection();
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Not authenticated' });
      return;
    }

    const { id } = req.params;
    const bookingId = Number(id);
    const data = updateBookingStatusSchema.parse(req.body);

    const [rows]: any = await conn.query('SELECT * FROM bookings WHERE id = ?', [bookingId]);
    if (rows.length === 0) {
      res.status(404).json({ success: false, message: 'Booking not found' });
      return;
    }

    const booking = rows[0];
    const userRole = req.user.role;
    const userId = req.user.id;

    // State machine and permission checks
    if (userRole === 'customer') {
      if (booking.customer_id !== userId) {
        res.status(403).json({ success: false, message: 'Unauthorized modification attempt.' });
        return;
      }
      if (data.status !== 'cancelled') {
        res.status(400).json({ success: false, message: 'Customers may only cancel pending or accepted bookings.' });
        return;
      }
      if (booking.status === 'completed' || booking.status === 'rejected') {
        res.status(400).json({ success: false, message: `Cannot cancel a booking that is already ${booking.status}.` });
        return;
      }
    } else if (userRole === 'worker') {
      if (booking.worker_id !== userId) {
        res.status(403).json({ success: false, message: 'Unauthorized: you are not assigned to this booking.' });
        return;
      }
      // Valid transitions for worker:
      // pending -> accepted, rejected
      // accepted -> in_progress, completed
      // in_progress -> completed
      if (booking.status === 'pending' && !['accepted', 'rejected'].includes(data.status)) {
        res.status(400).json({ success: false, message: 'Pending bookings must be accepted or rejected first.' });
        return;
      }
      if (['accepted', 'in_progress'].includes(booking.status) && !['in_progress', 'completed'].includes(data.status)) {
        res.status(400).json({ success: false, message: 'Active bookings can only be set to in_progress or completed.' });
        return;
      }
    } else if (userRole !== 'admin') {
      res.status(403).json({ success: false, message: 'Unauthorized role.' });
      return;
    }

    await conn.beginTransaction();

    await conn.query(
      `UPDATE bookings
       SET status = ?, cancellation_reason = ?
       WHERE id = ?`,
      [data.status, data.cancellationReason || null, bookingId]
    );

    // Notify appropriate party
    if (userRole === 'worker') {
      let title = `Booking ${data.status.replace('_', ' ').toUpperCase()}`;
      let message = `Your service booking for ${booking.requested_date} has been updated to: ${data.status}.`;
      if (data.status === 'accepted') {
        message = `Your booking request has been accepted by the technician. You can proceed to payment.`;
      } else if (data.status === 'completed') {
        message = `Your service has been marked completed by the technician. Please rate your experience!`;
      }
      await conn.query(
        `INSERT INTO notifications (user_id, title, message, type, link) VALUES (?, ?, ?, 'booking', '/customer/bookings')`,
        [booking.customer_id, title, message]
      );
    } else if (userRole === 'customer' && data.status === 'cancelled') {
      await conn.query(
        `INSERT INTO notifications (user_id, title, message, type, link) VALUES (?, 'Booking Cancelled', 'The customer cancelled their booking request.', 'booking', '/worker/bookings')`,
        [booking.worker_id]
      );
    } else if (userRole === 'admin') {
      await conn.query(
        `INSERT INTO notifications (user_id, title, message, type, link) VALUES (?, ?, ?, 'booking', '/customer/bookings')`,
        [booking.customer_id, `Booking #${bookingId} Updated by Admin`, `Booking status was updated to ${data.status}.`]
      );
      await conn.query(
        `INSERT INTO notifications (user_id, title, message, type, link) VALUES (?, ?, ?, 'booking', '/worker/bookings')`,
        [booking.worker_id, `Booking #${bookingId} Updated by Admin`, `Booking status was updated to ${data.status}.`]
      );
    }

    await conn.commit();

    res.json({
      success: true,
      message: `Booking successfully marked as ${data.status}.`
    });
  } catch (err) {
    await conn.rollback();
    next(err);
  } finally {
    conn.release();
  }
}

export async function processPayment(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  const conn = await pool.getConnection();
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Not authenticated' });
      return;
    }

    const { id } = req.params;
    const bookingId = Number(id);
    const data = createPaymentSchema.parse(req.body);

    const [rows]: any = await conn.query('SELECT * FROM bookings WHERE id = ?', [bookingId]);
    if (rows.length === 0) {
      res.status(404).json({ success: false, message: 'Booking not found' });
      return;
    }

    const booking = rows[0];

    // Check ownership: customer who booked, worker assigned, or admin
    if (req.user.role === 'customer' && booking.customer_id !== req.user.id) {
      res.status(403).json({ success: false, message: 'Unauthorized to process payment for this booking.' });
      return;
    }

    if (booking.payment_status === 'paid') {
      res.status(400).json({ success: false, message: 'This booking has already been paid.' });
      return;
    }

    if (['rejected', 'cancelled'].includes(booking.status)) {
      res.status(400).json({ success: false, message: `Cannot process payment for a ${booking.status} booking.` });
      return;
    }

    // Check if an offline or pending payment record already exists for this booking
    const [existingPayments]: any = await conn.query(
      'SELECT id, payment_method, payment_status FROM payments WHERE booking_id = ?',
      [bookingId]
    );

    await conn.beginTransaction();

    const timestamp = Date.now().toString().slice(-6);
    const refPrefix = data.paymentMethod === 'simulated_online' ? 'TXN-SIM' : 'CASH-REC';
    const transactionRef = `${refPrefix}-${bookingId}-${timestamp}`;
    const paymentStatus = data.paymentMethod === 'simulated_online' ? 'paid' : 'pending';

    let paymentId: number;

    if (existingPayments.length > 0 && data.paymentMethod === 'simulated_online') {
      // Customer chose offline cash earlier and is now settling online instead
      paymentId = existingPayments[0].id;
      await conn.query(
        `UPDATE payments SET payment_method = ?, payment_status = 'paid', transaction_reference = ?, notes = ? WHERE id = ?`,
        [data.paymentMethod, transactionRef, data.notes || 'Simulated instant digital payment demonstration.', paymentId]
      );
    } else if (existingPayments.length > 0) {
      await conn.rollback();
      res.status(400).json({ success: false, message: 'An offline payment record already exists for this booking and is awaiting settlement.' });
      return;
    } else {
      const [payRes]: any = await conn.query(
        `INSERT INTO payments (booking_id, amount, payment_method, payment_status, transaction_reference, notes)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [
          bookingId,
          booking.service_amount,
          data.paymentMethod,
          paymentStatus,
          transactionRef,
          data.notes || (data.paymentMethod === 'simulated_online'
            ? 'Simulated instant digital payment demonstration.'
            : 'Offline cash payment selected — awaiting technician collection.')
        ]
      );
      paymentId = payRes.insertId;
    }

    await conn.query(
      `UPDATE bookings SET payment_status = ? WHERE id = ?`,
      [paymentStatus, bookingId]
    );

    // Notify worker
    const notifTitle = data.paymentMethod === 'simulated_online' ? 'Payment Received' : 'Cash Payment Selected';
    const notifMsg = data.paymentMethod === 'simulated_online'
      ? `Simulated online payment of ₹${booking.service_amount} recorded for Booking #${bookingId}.`
      : `Customer selected Offline Cash settlement (₹${booking.service_amount}) for Booking #${bookingId}. Mark it paid once collected.`;

    await conn.query(
      `INSERT INTO notifications (user_id, title, message, type, link)
       VALUES (?, ?, ?, 'payment', '/worker/earnings')`,
      [booking.worker_id, notifTitle, notifMsg]
    );

    await conn.commit();

    res.status(201).json({
      success: true,
      message: data.paymentMethod === 'simulated_online'
        ? 'Simulated payment processed successfully (demonstration mode)'
        : 'Offline cash payment recorded. Awaiting technician collection.',
      payment: {
        id: paymentId,
        bookingId,
        amount: booking.service_amount,
        paymentMethod: data.paymentMethod,
        paymentStatus,
        transactionReference: transactionRef,
        isSimulated: true
      }
    });
  } catch (err) {
    await conn.rollback();
    next(err);
  } finally {
    conn.release();
  }
}

export async function updateBookingPaymentStatus(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  const conn = await pool.getConnection();
  try {
    if (!req.user || !['worker', 'admin'].includes(req.user.role)) {
      res.status(403).json({ success: false, message: 'Only assigned workers or administrators can update payment status.' });
      return;
    }

    const bookingId = Number(req.params.id);
    const { paymentStatus } = req.body;
    if (!['pending', 'paid', 'failed', 'refunded'].includes(paymentStatus)) {
      res.status(400).json({ success: false, message: 'Invalid payment status.' });
      return;
    }

    const [bookings]: any = await conn.query('SELECT * FROM bookings WHERE id = ?', [bookingId]);
    if (bookings.length === 0) {
      res.status(404).json({ success: false, message: 'Booking not found' });
      return;
    }

    const booking = bookings[0];
    if (req.user.role === 'worker' && booking.worker_id !== req.user.id) {
      res.status(403).json({ success: false, message: 'Unauthorized: you are not assigned to this booking.' });
      return;
    }

    await conn.beginTransaction();

    const [payments]: any = await conn.query('SELECT id FROM payments WHERE booking_id = ?', [bookingId]);
    if (payments.length > 0) {
      await conn.query('UPDATE payments SET payment_status = ? WHERE booking_id = ?', [paymentStatus, bookingId]);
    } else if (paymentStatus === 'paid') {
      const txRef = `CASH-REC-${bookingId}-${Date.now().toString().slice(-6)}`;
      await conn.query(
        `INSERT INTO payments (booking_id, amount, payment_method, payment_status, transaction_reference, notes)
         VALUES (?, ?, 'offline_cash', 'paid', ?, 'Marked as paid upon cash receipt.')`,
        [bookingId, booking.service_amount, txRef]
      );
    }

    await conn.query('UPDATE bookings SET payment_status = ? WHERE id = ?', [paymentStatus, bookingId]);

    await conn.query(
      `INSERT INTO notifications (user_id, title, message, type, link)
       VALUES (?, 'Payment Status Updated', ?, 'payment', '/customer/bookings')`,
      [booking.customer_id, `Payment status for Booking #${bookingId} was marked as ${paymentStatus}.`]
    );

    await conn.commit();
    res.json({ success: true, message: `Payment status updated to ${paymentStatus}.` });
  } catch (err) {
    await conn.rollback();
    next(err);
  } finally {
    conn.release();
  }
}

export async function submitReview(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  const conn = await pool.getConnection();
  try {
    if (!req.user || req.user.role !== 'customer') {
      res.status(403).json({ success: false, message: 'Only customers can submit reviews.' });
      return;
    }

    const { id } = req.params;
    const bookingId = Number(id);
    const data = createReviewSchema.parse(req.body);

    const [rows]: any = await conn.query('SELECT * FROM bookings WHERE id = ?', [bookingId]);
    if (rows.length === 0) {
      res.status(404).json({ success: false, message: 'Booking not found' });
      return;
    }

    const booking = rows[0];

    if (booking.customer_id !== req.user.id) {
      res.status(403).json({ success: false, message: 'Unauthorized review submission.' });
      return;
    }

    if (booking.status !== 'completed') {
      res.status(400).json({ success: false, message: 'Reviews can only be submitted after a booking is marked completed.' });
      return;
    }

    // Check if review already exists
    const [existing]: any = await conn.query('SELECT id FROM reviews WHERE booking_id = ?', [bookingId]);
    if (existing.length > 0) {
      res.status(409).json({ success: false, message: 'A review has already been submitted for this booking.' });
      return;
    }

    await conn.beginTransaction();

    await conn.query(
      `INSERT INTO reviews (booking_id, customer_id, worker_id, rating, review_text)
       VALUES (?, ?, ?, ?, ?)`,
      [bookingId, req.user.id, booking.worker_id, data.rating, data.reviewText]
    );

    // Notify worker
    await conn.query(
      `INSERT INTO notifications (user_id, title, message, type, link)
       VALUES (?, 'New Customer Review', ?, 'review', '/worker/reviews')`,
      [booking.worker_id, `You received a ${data.rating}-star review for Booking #${bookingId}.`]
    );

    await conn.commit();

    res.status(201).json({
      success: true,
      message: 'Thank you! Your review has been published.'
    });
  } catch (err) {
    await conn.rollback();
    next(err);
  } finally {
    conn.release();
  }
}

export async function submitComplaint(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user || req.user.role !== 'customer') {
      res.status(403).json({ success: false, message: 'Only customers can file complaints.' });
      return;
    }

    const data = createComplaintSchema.parse(req.body);

    const [resRow]: any = await pool.query(
      `INSERT INTO complaints (customer_id, worker_id, booking_id, subject, description, status)
       VALUES (?, ?, ?, ?, ?, 'open')`,
      [req.user.id, data.workerId || null, data.bookingId || null, data.subject, data.description]
    );

    res.status(201).json({
      success: true,
      message: 'Complaint submitted successfully. Our team will review it shortly.',
      complaintId: resRow.insertId
    });
  } catch (err) {
    next(err);
  }
}

export async function getMyNotifications(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Not authenticated' });
      return;
    }

    const [notifications]: any = await pool.query(
      `SELECT id, title, message, type, link, is_read AS isRead, created_at AS createdAt
       FROM notifications
       WHERE user_id = ?
       ORDER BY created_at DESC
       LIMIT 30`,
      [req.user.id]
    );

    res.json({
      success: true,
      notifications
    });
  } catch (err) {
    next(err);
  }
}

export async function getMyReviews(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Not authenticated' });
      return;
    }

    const [reviews]: any = await pool.query(
      `SELECT 
        r.id,
        r.booking_id AS bookingId,
        r.rating,
        r.review_text AS reviewText,
        r.created_at AS createdAt,
        wp.id AS workerProfileId,
        wp.full_name AS workerName,
        wp.locality AS workerLocality,
        sc.name AS categoryName,
        b.requested_date AS requestedDate
       FROM reviews r
       JOIN worker_profiles wp ON wp.user_id = r.worker_id
       JOIN bookings b ON b.id = r.booking_id
       JOIN service_categories sc ON sc.id = b.service_category_id
       WHERE r.customer_id = ?
       ORDER BY r.created_at DESC`,
      [req.user.id]
    );

    res.json({ success: true, reviews });
  } catch (err) {
    next(err);
  }
}

export async function markNotificationAsRead(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Not authenticated' });
      return;
    }

    const { id } = req.params;
    await pool.query('UPDATE notifications SET is_read = true WHERE id = ? AND user_id = ?', [id, req.user.id]);

    res.json({ success: true, message: 'Notification marked as read' });
  } catch (err) {
    next(err);
  }
}

export async function markAllNotificationsAsRead(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Not authenticated' });
      return;
    }

    await pool.query('UPDATE notifications SET is_read = true WHERE user_id = ?', [req.user.id]);
    res.json({ success: true, message: 'All notifications marked as read' });
  } catch (err) {
    next(err);
  }
}
