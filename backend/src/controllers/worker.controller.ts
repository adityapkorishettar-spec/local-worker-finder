import { Request, Response, NextFunction } from 'express';
import pool from '../config/db.js';

export async function getWorkers(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const {
      search,
      category,
      city,
      locality,
      minPrice,
      maxPrice,
      minExperience,
      sortBy = 'rating_desc',
      page = '1',
      limit = '12'
    } = req.query;

    const pageNum = Math.max(1, parseInt(page as string, 10) || 1);
    const limitNum = Math.max(1, Math.min(50, parseInt(limit as string, 10) || 12));
    const offset = (pageNum - 1) * limitNum;

    const conditions: string[] = ['u.is_active = true', 'sc.is_active = true'];
    const params: any[] = [];

    // Search keyword across worker name, profession, description
    if (search && typeof search === 'string' && search.trim() !== '') {
      conditions.push('(wp.full_name LIKE ? OR sc.name LIKE ? OR wp.description LIKE ?)');
      const term = `%${search.trim()}%`;
      params.push(term, term, term);
    }

    // Category filter (slug or ID)
    if (category && typeof category === 'string' && category.trim() !== '') {
      if (!isNaN(Number(category))) {
        conditions.push('sc.id = ?');
        params.push(Number(category));
      } else {
        conditions.push('sc.slug = ?');
        params.push(category.trim().toLowerCase());
      }
    }

    // City filter
    if (city && typeof city === 'string' && city.trim() !== '') {
      conditions.push('LOWER(wp.city) = LOWER(?)');
      params.push(city.trim());
    }

    // Locality filter
    if (locality && typeof locality === 'string' && locality.trim() !== '') {
      conditions.push('wp.locality LIKE ?');
      params.push(`%${locality.trim()}%`);
    }

    // Min Experience
    if (minExperience && !isNaN(Number(minExperience))) {
      conditions.push('wp.experience_years >= ?');
      params.push(Number(minExperience));
    }

    // Price range
    if (minPrice && !isNaN(Number(minPrice))) {
      conditions.push('wp.service_price >= ?');
      params.push(Number(minPrice));
    }
    if (maxPrice && !isNaN(Number(maxPrice))) {
      conditions.push('wp.service_price <= ?');
      params.push(Number(maxPrice));
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    // Sorting
    let orderBy = 'averageRating DESC, totalReviews DESC';
    if (sortBy === 'price_asc') {
      orderBy = 'wp.service_price ASC';
    } else if (sortBy === 'price_desc') {
      orderBy = 'wp.service_price DESC';
    } else if (sortBy === 'exp_desc') {
      orderBy = 'wp.experience_years DESC';
    } else if (sortBy === 'newest') {
      orderBy = 'wp.created_at DESC';
    }

    // Total Count query
    const countSql = `
      SELECT COUNT(DISTINCT wp.id) AS total
      FROM worker_profiles wp
      JOIN users u ON u.id = wp.user_id
      JOIN service_categories sc ON sc.id = wp.category_id
      ${whereClause}
    `;
    const [countRows]: any = await pool.query(countSql, params);
    const total = countRows[0]?.total || 0;

    // Fetch workers query with aggregated ratings
    const querySql = `
      SELECT 
        wp.id,
        wp.user_id AS userId,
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
        sc.id AS categoryId,
        sc.name AS categoryName,
        sc.slug AS categorySlug,
        sc.icon AS categoryIcon,
        ROUND(COALESCE(AVG(r.rating), 0), 1) AS averageRating,
        COUNT(r.id) AS totalReviews
      FROM worker_profiles wp
      JOIN users u ON u.id = wp.user_id
      JOIN service_categories sc ON sc.id = wp.category_id
      LEFT JOIN reviews r ON r.worker_id = wp.user_id
      ${whereClause}
      GROUP BY wp.id, sc.id
      ORDER BY ${orderBy}
      LIMIT ? OFFSET ?
    `;

    const [workers]: any = await pool.query(querySql, [...params, limitNum, offset]);

    res.json({
      success: true,
      workers,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum)
      }
    });
  } catch (err) {
    next(err);
  }
}

export async function getWorkerById(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { id } = req.params;
    const { by } = req.query;
    const workerId = Number(id);

    if (isNaN(workerId)) {
      res.status(400).json({ success: false, message: 'Invalid worker ID' });
      return;
    }

    const matchCondition = by === 'user' ? 'wp.user_id = ?' : 'wp.id = ?';

    // Worker details
    const [workers]: any = await pool.query(
      `SELECT 
        wp.id,
        wp.user_id AS userId,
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
        sc.id AS categoryId,
        sc.name AS categoryName,
        sc.slug AS categorySlug,
        sc.icon AS categoryIcon,
        ROUND(COALESCE(AVG(r.rating), 0), 1) AS averageRating,
        COUNT(r.id) AS totalReviews
      FROM worker_profiles wp
      JOIN users u ON u.id = wp.user_id
      JOIN service_categories sc ON sc.id = wp.category_id
      LEFT JOIN reviews r ON r.worker_id = wp.user_id
      WHERE ${matchCondition} AND u.is_active = true
      GROUP BY wp.id, sc.id`,
      [workerId]
    );

    if (workers.length === 0) {
      res.status(404).json({ success: false, message: 'Worker profile not found' });
      return;
    }

    const worker = workers[0];

    // Reviews list
    const [reviews]: any = await pool.query(
      `SELECT 
        r.id,
        r.rating,
        r.review_text AS reviewText,
        r.created_at AS createdAt,
        cp.full_name AS customerName,
        cp.city AS customerCity
      FROM reviews r
      JOIN users u ON u.id = r.customer_id
      JOIN customer_profiles cp ON cp.user_id = u.id
      WHERE r.worker_id = ?
      ORDER BY r.created_at DESC`,
      [worker.userId]
    );

    res.json({
      success: true,
      worker: {
        ...worker,
        reviews
      }
    });
  } catch (err) {
    next(err);
  }
}

export async function getCategories(_req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const [categories]: any = await pool.query(
      `SELECT 
        sc.id,
        sc.name,
        sc.slug,
        sc.icon,
        sc.description,
        COUNT(wp.id) AS totalWorkers
      FROM service_categories sc
      LEFT JOIN worker_profiles wp ON wp.category_id = sc.id
      LEFT JOIN users u ON u.id = wp.user_id AND u.is_active = true
      WHERE sc.is_active = true
      GROUP BY sc.id
      ORDER BY sc.name ASC`
    );

    res.json({
      success: true,
      categories
    });
  } catch (err) {
    next(err);
  }
}
