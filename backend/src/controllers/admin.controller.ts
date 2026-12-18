import { Request, Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import pool from '../config/db.js';
import { updateComplaintStatusSchema } from '../validators/booking.validator.js';
import { workerRegisterSchema, updateWorkerProfileSchema } from '../validators/auth.validator.js';
import { z } from 'zod';

export async function getDashboardStats(_req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    // 1. Total counts
    const [userCounts]: any = await pool.query(`
      SELECT 
        SUM(CASE WHEN role = 'customer' THEN 1 ELSE 0 END) AS totalCustomers,
        SUM(CASE WHEN role = 'worker' THEN 1 ELSE 0 END) AS totalWorkers,
        COUNT(id) AS totalUsers
      FROM users
    `);

    // 2. Booking statistics
    const [bookingCounts]: any = await pool.query(`
      SELECT 
        COUNT(id) AS totalBookings,
        SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) AS pendingBookings,
        SUM(CASE WHEN status = 'accepted' THEN 1 ELSE 0 END) AS acceptedBookings,
        SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) AS completedBookings,
        SUM(CASE WHEN status = 'cancelled' THEN 1 ELSE 0 END) AS cancelledBookings,
        COALESCE(SUM(CASE WHEN payment_status = 'paid' THEN service_amount ELSE 0 END), 0) AS totalRevenue
      FROM bookings
    `);

    // 3. Payment counts
    const [paymentStats]: any = await pool.query(`
      SELECT 
        COUNT(id) AS totalPayments,
        COALESCE(SUM(amount), 0) AS totalAmountPaid,
        SUM(CASE WHEN payment_method = 'simulated_online' THEN 1 ELSE 0 END) AS onlineCount,
        SUM(CASE WHEN payment_method = 'offline_cash' THEN 1 ELSE 0 END) AS cashCount
      FROM payments
      WHERE payment_status = 'paid'
    `);

    // 4. Complaint counts
    const [complaintStats]: any = await pool.query(`
      SELECT 
        COUNT(id) AS totalComplaints,
        SUM(CASE WHEN status = 'open' THEN 1 ELSE 0 END) AS openComplaints,
        SUM(CASE WHEN status = 'resolved' THEN 1 ELSE 0 END) AS resolvedComplaints
      FROM complaints
    `);

    // 5. Recent bookings (last 5)
    const [recentBookings]: any = await pool.query(`
      SELECT 
        b.id,
        b.requested_date AS requestedDate,
        b.service_amount AS serviceAmount,
        b.status,
        b.payment_status AS paymentStatus,
        b.created_at AS createdAt,
        sc.name AS categoryName,
        cp.full_name AS customerName,
        wp.full_name AS workerName
      FROM bookings b
      JOIN service_categories sc ON sc.id = b.service_category_id
      JOIN customer_profiles cp ON cp.user_id = b.customer_id
      JOIN worker_profiles wp ON wp.user_id = b.worker_id
      ORDER BY b.created_at DESC
      LIMIT 5
    `);

    // 6. Recent complaints (last 5)
    const [recentComplaints]: any = await pool.query(`
      SELECT 
        c.id,
        c.subject,
        c.status,
        c.created_at AS createdAt,
        cp.full_name AS customerName
      FROM complaints c
      JOIN customer_profiles cp ON cp.user_id = c.customer_id
      ORDER BY c.created_at DESC
      LIMIT 5
    `);

    res.json({
      success: true,
      stats: {
        totalCustomers: Number(userCounts[0]?.totalCustomers || 0),
        totalWorkers: Number(userCounts[0]?.totalWorkers || 0),
        totalUsers: Number(userCounts[0]?.totalUsers || 0),
        totalBookings: Number(bookingCounts[0]?.totalBookings || 0),
        pendingBookings: Number(bookingCounts[0]?.pendingBookings || 0),
        acceptedBookings: Number(bookingCounts[0]?.acceptedBookings || 0),
        completedBookings: Number(bookingCounts[0]?.completedBookings || 0),
        cancelledBookings: Number(bookingCounts[0]?.cancelledBookings || 0),
        totalRevenue: Number(bookingCounts[0]?.totalRevenue || 0),
        totalPayments: Number(paymentStats[0]?.totalPayments || 0),
        onlinePaymentCount: Number(paymentStats[0]?.onlineCount || 0),
        cashPaymentCount: Number(paymentStats[0]?.cashCount || 0),
        totalComplaints: Number(complaintStats[0]?.totalComplaints || 0),
        openComplaints: Number(complaintStats[0]?.openComplaints || 0),
        resolvedComplaints: Number(complaintStats[0]?.resolvedComplaints || 0),
        recentBookings,
        recentComplaints
      }
    });
  } catch (err) {
    next(err);
  }
}

export async function getCustomers(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { search } = req.query;
    let sql = `
      SELECT 
        u.id,
        u.username,
        u.is_active AS isActive,
        u.created_at AS createdAt,
        cp.full_name AS fullName,
        cp.phone,
        cp.email,
        cp.city,
        cp.locality,
        cp.pincode,
        COUNT(b.id) AS totalBookings
      FROM users u
      JOIN customer_profiles cp ON cp.user_id = u.id
      LEFT JOIN bookings b ON b.customer_id = u.id
      WHERE u.role = 'customer'
    `;
    const params: any[] = [];

    if (search && typeof search === 'string' && search.trim() !== '') {
      sql += ' AND (cp.full_name LIKE ? OR u.username LIKE ? OR cp.phone LIKE ? OR cp.locality LIKE ?)';
      const term = `%${search.trim()}%`;
      params.push(term, term, term, term);
    }

    sql += ' GROUP BY u.id, cp.id ORDER BY u.created_at DESC';

    const [customers]: any = await pool.query(sql, params);

    res.json({ success: true, customers });
  } catch (err) {
    next(err);
  }
}

export async function getAdminWorkers(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { search, category } = req.query;
    let sql = `
      SELECT 
        u.id AS userId,
        u.username,
        u.is_active AS isActive,
        u.created_at AS createdAt,
        wp.id AS workerProfileId,
        wp.category_id AS categoryId,
        wp.full_name AS fullName,
        wp.phone,
        wp.experience_years AS experienceYears,
        wp.description,
        wp.city,
        wp.locality,
        wp.pincode,
        wp.pricing_type AS pricingType,
        wp.service_price AS servicePrice,
        wp.profile_image AS profileImage,
        sc.name AS categoryName,
        ROUND(COALESCE(AVG(r.rating), 0), 1) AS averageRating,
        COUNT(DISTINCT r.id) AS totalReviews,
        COUNT(DISTINCT b.id) AS totalBookings
      FROM users u
      JOIN worker_profiles wp ON wp.user_id = u.id
      JOIN service_categories sc ON sc.id = wp.category_id
      LEFT JOIN reviews r ON r.worker_id = u.id
      LEFT JOIN bookings b ON b.worker_id = u.id
      WHERE u.role = 'worker'
    `;
    const params: any[] = [];

    if (search && typeof search === 'string' && search.trim() !== '') {
      sql += ' AND (wp.full_name LIKE ? OR u.username LIKE ? OR wp.phone LIKE ? OR wp.locality LIKE ?)';
      const term = `%${search.trim()}%`;
      params.push(term, term, term, term);
    }

    if (category && typeof category === 'string' && category.trim() !== '') {
      sql += ' AND sc.slug = ?';
      params.push(category.trim().toLowerCase());
    }

    sql += ' GROUP BY u.id, wp.id, sc.id ORDER BY u.created_at DESC';

    const [workers]: any = await pool.query(sql, params);

    res.json({ success: true, workers });
  } catch (err) {
    next(err);
  }
}

export async function toggleUserStatus(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { id } = req.params;
    const userId = Number(id);

    const [rows]: any = await pool.query('SELECT id, is_active, role FROM users WHERE id = ?', [userId]);
    if (rows.length === 0) {
      res.status(404).json({ success: false, message: 'User not found' });
      return;
    }

    if (rows[0].role === 'admin') {
      res.status(400).json({ success: false, message: 'Administrator accounts cannot be deactivated.' });
      return;
    }

    const newStatus = !rows[0].is_active;
    await pool.query('UPDATE users SET is_active = ? WHERE id = ?', [newStatus, userId]);

    res.json({
      success: true,
      message: `Account successfully ${newStatus ? 'activated' : 'deactivated'}.`,
      isActive: newStatus
    });
  } catch (err) {
    next(err);
  }
}

export async function getAllComplaints(_req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const [complaints]: any = await pool.query(`
      SELECT 
        c.id,
        c.subject,
        c.description,
        c.status,
        c.admin_notes AS adminNotes,
        c.created_at AS createdAt,
        c.updated_at AS updatedAt,
        c.booking_id AS bookingId,
        cp.full_name AS customerName,
        cp.phone AS customerPhone,
        wp.full_name AS workerName,
        wp.phone AS workerPhone
      FROM complaints c
      JOIN customer_profiles cp ON cp.user_id = c.customer_id
      LEFT JOIN worker_profiles wp ON wp.user_id = c.worker_id
      ORDER BY c.created_at DESC
    `);

    res.json({ success: true, complaints });
  } catch (err) {
    next(err);
  }
}

export async function updateComplaint(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { id } = req.params;
    const complaintId = Number(id);
    const { status, adminNotes } = req.body;

    const [rows]: any = await pool.query('SELECT id, customer_id FROM complaints WHERE id = ?', [complaintId]);
    if (rows.length === 0) {
      res.status(404).json({ success: false, message: 'Complaint not found' });
      return;
    }

    await pool.query(
      'UPDATE complaints SET status = ?, admin_notes = ? WHERE id = ?',
      [status, adminNotes || null, complaintId]
    );

    // Notify customer
    await pool.query(
      `INSERT INTO notifications (user_id, title, message, type, link)
       VALUES (?, 'Complaint Updated', ?, 'complaint', '/customer/complaints')`,
      [rows[0].customer_id, `Your complaint #${complaintId} has been updated to: ${status}.`]
    );

    res.json({ success: true, message: 'Complaint updated successfully' });
  } catch (err) {
    next(err);
  }
}

export async function getAllPayments(_req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const [payments]: any = await pool.query(`
      SELECT 
        p.id,
        p.booking_id AS bookingId,
        p.amount,
        p.payment_method AS paymentMethod,
        p.payment_status AS paymentStatus,
        p.transaction_reference AS transactionReference,
        p.notes,
        p.created_at AS createdAt,
        cp.full_name AS customerName,
        wp.full_name AS workerName,
        sc.name AS categoryName
      FROM payments p
      JOIN bookings b ON b.id = p.booking_id
      JOIN customer_profiles cp ON cp.user_id = b.customer_id
      JOIN worker_profiles wp ON wp.user_id = b.worker_id
      JOIN service_categories sc ON sc.id = b.service_category_id
      ORDER BY p.created_at DESC
    `);

    res.json({ success: true, payments });
  } catch (err) {
    next(err);
  }
}

export async function getAllReviews(_req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const [reviews]: any = await pool.query(`
      SELECT 
        r.id,
        r.rating,
        r.review_text AS reviewText,
        r.created_at AS createdAt,
        r.booking_id AS bookingId,
        cp.full_name AS customerName,
        wp.full_name AS workerName,
        sc.name AS categoryName
      FROM reviews r
      JOIN customer_profiles cp ON cp.user_id = r.customer_id
      JOIN worker_profiles wp ON wp.user_id = r.worker_id
      JOIN bookings b ON b.id = r.booking_id
      JOIN service_categories sc ON sc.id = b.service_category_id
      ORDER BY r.created_at DESC
    `);

    res.json({ success: true, reviews });
  } catch (err) {
    next(err);
  }
}

export async function createCategory(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const schema = z.object({
      name: z.string().min(2),
      slug: z.string().min(2),
      icon: z.string().default('Wrench'),
      description: z.string().optional()
    });

    const data = schema.parse(req.body);

    const [resRow]: any = await pool.query(
      'INSERT INTO service_categories (name, slug, icon, description, is_active) VALUES (?, ?, ?, ?, true)',
      [data.name, data.slug, data.icon, data.description || null]
    );

    res.status(201).json({
      success: true,
      message: 'Category created successfully',
      categoryId: resRow.insertId
    });
  } catch (err) {
    next(err);
  }
}

export async function toggleCategory(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { id } = req.params;
    const catId = Number(id);

    const [rows]: any = await pool.query('SELECT id, is_active FROM service_categories WHERE id = ?', [catId]);
    if (rows.length === 0) {
      res.status(404).json({ success: false, message: 'Category not found' });
      return;
    }

    const newStatus = !rows[0].is_active;
    await pool.query('UPDATE service_categories SET is_active = ? WHERE id = ?', [newStatus, catId]);

    res.json({
      success: true,
      message: `Category ${newStatus ? 'activated' : 'deactivated'}.`,
      isActive: newStatus
    });
  } catch (err) {
    next(err);
  }
}

export async function createWorkerByAdmin(req: Request, res: Response, next: NextFunction): Promise<void> {
  const conn = await pool.getConnection();
  try {
    const data = workerRegisterSchema.parse(req.body);

    const [existing]: any = await conn.query('SELECT id FROM users WHERE username = ?', [data.username]);
    if (existing.length > 0) {
      res.status(409).json({ success: false, message: 'Username is already taken.' });
      return;
    }

    const [cats]: any = await conn.query('SELECT id FROM service_categories WHERE id = ?', [data.categoryId]);
    if (cats.length === 0) {
      res.status(400).json({ success: false, message: 'Invalid service category.' });
      return;
    }

    await conn.beginTransaction();

    const passwordHash = await bcrypt.hash(data.password, 10);
    const [userRes]: any = await conn.query(
      'INSERT INTO users (username, password_hash, role, is_active) VALUES (?, ?, ?, true)',
      [data.username, passwordHash, 'worker']
    );
    const userId = userRes.insertId;

    await conn.query(
      `INSERT INTO worker_profiles (user_id, category_id, full_name, phone, experience_years, description, city, locality, pincode, pricing_type, service_price)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [userId, data.categoryId, data.fullName, data.phone, data.experienceYears, data.description, data.city, data.locality, data.pincode, data.pricingType, data.servicePrice]
    );

    await conn.commit();
    res.status(201).json({ success: true, message: 'Worker added successfully.', userId });
  } catch (err) {
    await conn.rollback();
    next(err);
  } finally {
    conn.release();
  }
}

export async function updateWorkerByAdmin(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = Number(req.params.userId);
    const data = updateWorkerProfileSchema.parse(req.body);

    const [existing]: any = await pool.query('SELECT id FROM worker_profiles WHERE user_id = ?', [userId]);
    if (existing.length === 0) {
      res.status(404).json({ success: false, message: 'Worker profile not found.' });
      return;
    }

    await pool.query(
      `UPDATE worker_profiles
       SET full_name = COALESCE(?, full_name),
           phone = COALESCE(?, phone),
           category_id = COALESCE(?, category_id),
           experience_years = COALESCE(?, experience_years),
           description = COALESCE(?, description),
           city = COALESCE(?, city),
           locality = COALESCE(?, locality),
           pincode = COALESCE(?, pincode),
           pricing_type = COALESCE(?, pricing_type),
           service_price = COALESCE(?, service_price)
       WHERE user_id = ?`,
      [
        data.fullName ?? null,
        data.phone ?? null,
        data.categoryId ?? null,
        data.experienceYears ?? null,
        data.description ?? null,
        data.city ?? null,
        data.locality ?? null,
        data.pincode ?? null,
        data.pricingType ?? null,
        data.servicePrice ?? null,
        userId
      ]
    );

    res.json({ success: true, message: 'Worker details updated successfully.' });
  } catch (err) {
    next(err);
  }
}

export async function deleteUserByAdmin(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = Number(req.params.id);
    const [rows]: any = await pool.query('SELECT id, role FROM users WHERE id = ?', [userId]);
    if (rows.length === 0) {
      res.status(404).json({ success: false, message: 'User not found.' });
      return;
    }
    if (rows[0].role === 'admin') {
      res.status(400).json({ success: false, message: 'Administrator accounts cannot be deleted.' });
      return;
    }

    await pool.query('DELETE FROM users WHERE id = ?', [userId]);
    res.json({ success: true, message: 'User account removed successfully.' });
  } catch (err) {
    next(err);
  }
}

export async function updatePaymentStatusByAdmin(req: Request, res: Response, next: NextFunction): Promise<void> {
  const conn = await pool.getConnection();
  try {
    const paymentId = Number(req.params.id);
    const { paymentStatus } = req.body;
    if (!['pending', 'paid', 'failed', 'refunded'].includes(paymentStatus)) {
      res.status(400).json({ success: false, message: 'Invalid payment status.' });
      return;
    }

    const [rows]: any = await conn.query('SELECT id, booking_id FROM payments WHERE id = ?', [paymentId]);
    if (rows.length === 0) {
      res.status(404).json({ success: false, message: 'Payment record not found.' });
      return;
    }

    await conn.beginTransaction();
    await conn.query('UPDATE payments SET payment_status = ? WHERE id = ?', [paymentStatus, paymentId]);
    await conn.query('UPDATE bookings SET payment_status = ? WHERE id = ?', [paymentStatus, rows[0].booking_id]);
    await conn.commit();

    res.json({ success: true, message: `Payment #${paymentId} marked as ${paymentStatus}.` });
  } catch (err) {
    await conn.rollback();
    next(err);
  } finally {
    conn.release();
  }
}
