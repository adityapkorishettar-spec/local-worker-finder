import { Request, Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import pool from '../config/db.js';
import { signToken, setAuthCookie, clearAuthCookie } from '../utils/token.js';
import {
  customerRegisterSchema,
  workerRegisterSchema,
  loginSchema,
  updateCustomerProfileSchema,
  updateWorkerProfileSchema
} from '../validators/auth.validator.js';
import { AuthenticatedRequest } from '../types/index.js';

export async function registerCustomer(req: Request, res: Response, next: NextFunction): Promise<void> {
  const conn = await pool.getConnection();
  try {
    const data = customerRegisterSchema.parse(req.body);

    // Check duplicate username
    const [existing]: any = await conn.query('SELECT id FROM users WHERE username = ?', [data.username]);
    if (existing.length > 0) {
      res.status(409).json({ success: false, message: 'Username is already taken. Please choose another.' });
      return;
    }

    await conn.beginTransaction();

    const passwordHash = await bcrypt.hash(data.password, 10);
    const [userRes]: any = await conn.query(
      'INSERT INTO users (username, password_hash, role, is_active) VALUES (?, ?, ?, true)',
      [data.username, passwordHash, 'customer']
    );
    const userId = userRes.insertId;

    await conn.query(
      `INSERT INTO customer_profiles (user_id, full_name, phone, email, address, city, locality, pincode)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [userId, data.fullName, data.phone, data.email || null, data.address || null, data.city, data.locality, data.pincode]
    );

    // Initial welcome notification
    await conn.query(
      `INSERT INTO notifications (user_id, title, message, type)
       VALUES (?, 'Welcome to Local Worker Finder', 'Your customer account has been created successfully. Explore local experts in your area!', 'general')`,
      [userId]
    );

    await conn.commit();

    const authUser = {
      id: userId,
      username: data.username,
      role: 'customer' as const,
      fullName: data.fullName,
      phone: data.phone
    };

    const token = signToken(authUser);
    setAuthCookie(res, token);

    res.status(201).json({
      success: true,
      message: 'Customer account registered successfully',
      token,
      user: authUser
    });
  } catch (err) {
    await conn.rollback();
    next(err);
  } finally {
    conn.release();
  }
}

export async function registerWorker(req: Request, res: Response, next: NextFunction): Promise<void> {
  const conn = await pool.getConnection();
  try {
    const data = workerRegisterSchema.parse(req.body);

    // Check duplicate username
    const [existing]: any = await conn.query('SELECT id FROM users WHERE username = ?', [data.username]);
    if (existing.length > 0) {
      res.status(409).json({ success: false, message: 'Username is already taken. Please choose another.' });
      return;
    }

    // Verify category exists
    const [cats]: any = await conn.query('SELECT id FROM service_categories WHERE id = ? AND is_active = true', [data.categoryId]);
    if (cats.length === 0) {
      res.status(400).json({ success: false, message: 'Invalid or inactive service category selected.' });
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

    // Initial welcome notification
    await conn.query(
      `INSERT INTO notifications (user_id, title, message, type)
       VALUES (?, 'Welcome, Professional!', 'Your worker profile is active. You will now receive booking requests from local customers.', 'general')`,
      [userId]
    );

    await conn.commit();

    const authUser = {
      id: userId,
      username: data.username,
      role: 'worker' as const,
      fullName: data.fullName,
      phone: data.phone
    };

    const token = signToken(authUser);
    setAuthCookie(res, token);

    res.status(201).json({
      success: true,
      message: 'Worker profile created successfully',
      token,
      user: authUser
    });
  } catch (err) {
    await conn.rollback();
    next(err);
  } finally {
    conn.release();
  }
}

export async function login(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const data = loginSchema.parse(req.body);

    const [rows]: any = await pool.query('SELECT * FROM users WHERE username = ?', [data.username]);
    if (rows.length === 0) {
      res.status(401).json({ success: false, message: 'Invalid username or password.' });
      return;
    }

    const user = rows[0];

    if (!user.is_active) {
      res.status(403).json({ success: false, message: 'Your account has been deactivated. Please contact support.' });
      return;
    }

    const isMatch = await bcrypt.compare(data.password, user.password_hash);
    if (!isMatch) {
      res.status(401).json({ success: false, message: 'Invalid username or password.' });
      return;
    }

    let fullName = user.username;
    let phone = '';

    if (user.role === 'customer') {
      const [cp]: any = await pool.query('SELECT full_name, phone FROM customer_profiles WHERE user_id = ?', [user.id]);
      if (cp.length > 0) {
        fullName = cp[0].full_name;
        phone = cp[0].phone;
      }
    } else if (user.role === 'worker') {
      const [wp]: any = await pool.query('SELECT full_name, phone FROM worker_profiles WHERE user_id = ?', [user.id]);
      if (wp.length > 0) {
        fullName = wp[0].full_name;
        phone = wp[0].phone;
      }
    } else if (user.role === 'admin') {
      fullName = 'Administrator';
    }

    const authUser = {
      id: user.id,
      username: user.username,
      role: user.role,
      fullName,
      phone
    };

    const token = signToken(authUser);
    setAuthCookie(res, token);

    res.json({
      success: true,
      message: 'Logged in successfully',
      token,
      user: authUser
    });
  } catch (err) {
    next(err);
  }
}

export async function logout(_req: Request, res: Response): Promise<void> {
  clearAuthCookie(res);
  res.json({ success: true, message: 'Logged out successfully' });
}

export async function getMe(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Not authenticated' });
      return;
    }

    const userId = req.user.id;
    const [userRows]: any = await pool.query('SELECT id, username, role, is_active, created_at FROM users WHERE id = ?', [userId]);

    if (userRows.length === 0) {
      res.status(404).json({ success: false, message: 'User not found' });
      return;
    }

    const user = userRows[0];
    let profile: any = null;

    if (user.role === 'customer') {
      const [cp]: any = await pool.query('SELECT * FROM customer_profiles WHERE user_id = ?', [userId]);
      profile = cp[0] || null;
    } else if (user.role === 'worker') {
      const [wp]: any = await pool.query(
        `SELECT wp.*, sc.name AS category_name, sc.slug AS category_slug, sc.icon AS category_icon,
                COALESCE(AVG(r.rating), 0) AS average_rating,
                COUNT(r.id) AS total_reviews
         FROM worker_profiles wp
         JOIN service_categories sc ON sc.id = wp.category_id
         LEFT JOIN reviews r ON r.worker_id = wp.user_id
         WHERE wp.user_id = ?
         GROUP BY wp.id, sc.id`,
        [userId]
      );
      profile = wp[0] || null;
    }

    res.json({
      success: true,
      user: {
        id: user.id,
        username: user.username,
        role: user.role,
        isActive: Boolean(user.is_active),
        createdAt: user.created_at,
        profile
      }
    });
  } catch (err) {
    next(err);
  }
}

export async function updateProfile(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Not authenticated' });
      return;
    }

    const userId = req.user.id;
    const role = req.user.role;

    if (role === 'customer') {
      const data = updateCustomerProfileSchema.parse(req.body);
      await pool.query(
        `UPDATE customer_profiles
         SET full_name = COALESCE(?, full_name),
             phone = COALESCE(?, phone),
             email = COALESCE(?, email),
             address = COALESCE(?, address),
             city = COALESCE(?, city),
             locality = COALESCE(?, locality),
             pincode = COALESCE(?, pincode)
         WHERE user_id = ?`,
        [
          data.fullName ?? null,
          data.phone ?? null,
          data.email === '' ? null : (data.email ?? null),
          data.address ?? null,
          data.city ?? null,
          data.locality ?? null,
          data.pincode ?? null,
          userId
        ]
      );
    } else if (role === 'worker') {
      const data = updateWorkerProfileSchema.parse(req.body);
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
    } else {
      res.status(400).json({ success: false, message: 'Admin profile updates cannot be made via this endpoint.' });
      return;
    }

    res.json({ success: true, message: 'Profile updated successfully' });
  } catch (err) {
    next(err);
  }
}

export async function uploadProfilePhoto(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Not authenticated' });
      return;
    }

    if (!req.file) {
      res.status(400).json({ success: false, message: 'Please select an image file to upload.' });
      return;
    }

    const imageUrl = `/uploads/profiles/${req.file.filename}`;
    const userId = req.user.id;
    const role = req.user.role;

    if (role === 'customer') {
      await pool.query('UPDATE customer_profiles SET profile_image = ? WHERE user_id = ?', [imageUrl, userId]);
    } else if (role === 'worker') {
      await pool.query('UPDATE worker_profiles SET profile_image = ? WHERE user_id = ?', [imageUrl, userId]);
    } else {
      res.status(400).json({ success: false, message: 'Admin accounts do not have profile photos.' });
      return;
    }

    res.json({
      success: true,
      message: 'Profile photograph updated successfully.',
      profileImage: imageUrl
    });
  } catch (err) {
    next(err);
  }
}
