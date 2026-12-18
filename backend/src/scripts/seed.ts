import bcrypt from 'bcryptjs';
import pool from '../config/db.js';

async function seed() {
  console.log('🌱 Starting database seeding for Local Worker Finder (Hubli)...');
  const conn = await pool.getConnection();

  try {
    await conn.beginTransaction();

    // Disable FK checks to clear tables
    await conn.query('SET FOREIGN_KEY_CHECKS = 0');
    await conn.query('TRUNCATE TABLE notifications');
    await conn.query('TRUNCATE TABLE complaints');
    await conn.query('TRUNCATE TABLE reviews');
    await conn.query('TRUNCATE TABLE payments');
    await conn.query('TRUNCATE TABLE bookings');
    await conn.query('TRUNCATE TABLE worker_profiles');
    await conn.query('TRUNCATE TABLE customer_profiles');
    await conn.query('TRUNCATE TABLE service_categories');
    await conn.query('TRUNCATE TABLE users');
    await conn.query('SET FOREIGN_KEY_CHECKS = 1');

    console.log('✅ Cleared old records.');

    // 1. Password Hashes
    const adminHash = await bcrypt.hash('Admin@123', 10);
    const customerHash = await bcrypt.hash('Customer@123', 10);
    const workerHash = await bcrypt.hash('Worker@123', 10);

    // 2. Service Categories
    const categories = [
      { name: 'Plumbing', slug: 'plumbing', icon: 'Wrench', description: 'Pipe leaks, tap replacement, drainage clogs, and sanitary installations.' },
      { name: 'Electrical', slug: 'electrical', icon: 'Zap', description: 'Wiring, MCB switches, ceiling fan fitting, lighting, and short circuit repair.' },
      { name: 'Carpentry', slug: 'carpentry', icon: 'Hammer', description: 'Custom furniture, door locks, hinges, modular kitchen repair, and woodwork.' },
      { name: 'Painting', slug: 'painting', icon: 'Paintbrush', description: 'Interior and exterior wall painting, waterproof primer, and dampness repair.' },
      { name: 'AC Repair', slug: 'ac-repair', icon: 'Wind', description: 'Split/window AC servicing, gas charging, filter cleanup, and cooling fix.' },
      { name: 'Cleaning', slug: 'cleaning', icon: 'Sparkles', description: 'Deep home cleaning, kitchen degreasing, bathroom sanitization, and sofa wash.' },
      { name: 'Appliance Repair', slug: 'appliance-repair', icon: 'Tv', description: 'Washing machine, microwave oven, refrigerator, and water purifier servicing.' }
    ];

    const categoryMap: Record<string, number> = {};
    for (const cat of categories) {
      const [res]: any = await conn.query(
        'INSERT INTO service_categories (name, slug, icon, description, is_active) VALUES (?, ?, ?, ?, true)',
        [cat.name, cat.slug, cat.icon, cat.description]
      );
      categoryMap[cat.slug] = res.insertId;
    }
    console.log(`✅ Inserted ${categories.length} service categories.`);

    // 3. Admin User
    await conn.query(
      'INSERT INTO users (username, password_hash, role, is_active) VALUES (?, ?, ?, true)',
      ['admin', adminHash, 'admin']
    );
    console.log('✅ Inserted Admin account (admin / Admin@123).');

    // 4. Customers (Including Default Profile: Aditya K)
    const customersData = [
      {
        username: 'aditya_k',
        fullName: 'Aditya K',
        phone: '+91 98450 99887',
        email: 'aditya.k@example.com',
        address: '#24, 2nd Main Road, Shirur Park',
        city: 'Hubli',
        locality: 'Vidyanagar',
        pincode: '580031'
      },
      {
        username: 'priya_sharma',
        fullName: 'Priya Sharma',
        phone: '+91 98450 12345',
        email: 'priya.sharma@example.com',
        address: '#142, Keshwapur Main Road',
        city: 'Hubli',
        locality: 'Keshwapur',
        pincode: '580023'
      },
      {
        username: 'rahul_verma',
        fullName: 'Rahul Verma',
        phone: '+91 98765 23456',
        email: 'rahul.verma@example.com',
        address: 'Flat 302, Gokul Heights',
        city: 'Hubli',
        locality: 'Gokul Road',
        pincode: '580030'
      },
      {
        username: 'ananya_iyer',
        fullName: 'Ananya Iyer',
        phone: '+91 97412 34567',
        email: 'ananya.iyer@example.com',
        address: '#89, Akshay Colony, Phase 2',
        city: 'Hubli',
        locality: 'Akshay Park',
        pincode: '580031'
      },
      {
        username: 'amit_patel',
        fullName: 'Amit Patel',
        phone: '+91 99001 45678',
        email: 'amit.patel@example.com',
        address: 'Plot 12, Navanagar Sector 7',
        city: 'Hubli',
        locality: 'Navanagar',
        pincode: '580025'
      },
      {
        username: 'sneha_reddy',
        fullName: 'Sneha Reddy',
        phone: '+91 96112 56789',
        email: 'sneha.reddy@example.com',
        address: '#45, Deshpande Nagar Club Road',
        city: 'Hubli',
        locality: 'Deshpande Nagar',
        pincode: '580029'
      }
    ];

    const customerUserIds: Record<string, number> = {};
    for (const c of customersData) {
      const [uRes]: any = await conn.query(
        'INSERT INTO users (username, password_hash, role, is_active) VALUES (?, ?, ?, true)',
        [c.username, customerHash, 'customer']
      );
      const userId = uRes.insertId;
      customerUserIds[c.username] = userId;

      await conn.query(
        `INSERT INTO customer_profiles (user_id, full_name, phone, email, address, city, locality, pincode)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [userId, c.fullName, c.phone, c.email, c.address, c.city, c.locality, c.pincode]
      );
    }
    console.log(`✅ Inserted ${customersData.length} customers in Hubli (including Aditya K).`);

    // 5. Workers in Hubli
    const workersData = [
      {
        username: 'rajesh_plumber',
        fullName: 'Rajesh Kumar',
        categorySlug: 'plumbing',
        phone: '+91 98440 11223',
        experience: 8,
        description: 'Specialist in CPVC piping, bathroom leak detection, modern sanitary fittings, and water tank valve installations across Vidyanagar and Shirur Park.',
        city: 'Hubli',
        locality: 'Vidyanagar',
        pincode: '580031',
        pricingType: 'starting',
        price: 349
      },
      {
        username: 'suresh_electrician',
        fullName: 'Suresh Gowda',
        categorySlug: 'electrical',
        phone: '+91 99800 22334',
        experience: 10,
        description: 'Licensed electrical contractor in Hubli. Expert in residential house wiring, inverter battery setup, MCB troubleshooting, and heavy geyser switches.',
        city: 'Hubli',
        locality: 'Gokul Road',
        pincode: '580030',
        pricingType: 'starting',
        price: 299
      },
      {
        username: 'ramesh_carpenter',
        fullName: 'Ramesh Acharya',
        categorySlug: 'carpentry',
        phone: '+91 97400 33445',
        experience: 12,
        description: 'Master carpenter specializing in solid teak wood work, hydraulic hinges, modular kitchen cabinet adjustments, and Godrej lock installations.',
        city: 'Hubli',
        locality: 'Keshwapur',
        pincode: '580023',
        pricingType: 'starting',
        price: 449
      },
      {
        username: 'manoj_painter',
        fullName: 'Manoj Kumar',
        categorySlug: 'painting',
        phone: '+91 96110 44556',
        experience: 7,
        description: 'Professional wall painting, Asian Paints waterproofing, dampness treatment, and smooth royal interior emulsion finishing in Hubli.',
        city: 'Hubli',
        locality: 'Shirur Park',
        pincode: '580031',
        pricingType: 'starting',
        price: 699
      },
      {
        username: 'vikram_acrepair',
        fullName: 'Vikram Singh',
        categorySlug: 'ac-repair',
        phone: '+91 98450 55667',
        experience: 6,
        description: 'Certified AC repair and service engineer for Daikin, Voltas, and LG split and window ACs. Jet pump servicing, eco gas refill, and cooling fixes.',
        city: 'Hubli',
        locality: 'Navanagar',
        pincode: '580025',
        pricingType: 'starting',
        price: 449
      },
      {
        username: 'kavita_cleaning',
        fullName: 'Kavita Murthy',
        categorySlug: 'cleaning',
        phone: '+91 97330 66778',
        experience: 5,
        description: 'Deep home cleaning specialist. Complete kitchen degreasing, bathroom descaling, machine scrubbing, and sofa sanitization in Akshay Park & Vidyanagar.',
        city: 'Hubli',
        locality: 'Akshay Park',
        pincode: '580031',
        pricingType: 'starting',
        price: 549
      },
      {
        username: 'dinesh_appliance',
        fullName: 'Dinesh Rao',
        categorySlug: 'appliance-repair',
        phone: '+91 99010 77889',
        experience: 9,
        description: 'PCB repair expert for front/top load washing machines, refrigerators, and RO water purifiers. Reliable doorstep service across Deshpande Nagar.',
        city: 'Hubli',
        locality: 'Deshpande Nagar',
        pincode: '580029',
        pricingType: 'starting',
        price: 349
      },
      {
        username: 'arun_plumber',
        fullName: 'Arun Patil',
        categorySlug: 'plumbing',
        phone: '+91 98444 88990',
        experience: 5,
        description: 'Fast response residential plumber around Unkal and Bengeri. Solves tap dripping, flush valve faults, and low water pressure issues promptly.',
        city: 'Hubli',
        locality: 'Unkal',
        pincode: '580031',
        pricingType: 'fixed',
        price: 279
      },
      {
        username: 'deepak_electrician',
        fullName: 'Deepak N',
        categorySlug: 'electrical',
        phone: '+91 99888 99001',
        experience: 4,
        description: 'Quick electrical repairs in Old Hubli. Ceiling fan installation, socket replacements, and emergency fuse repairs.',
        city: 'Hubli',
        locality: 'Old Hubli',
        pincode: '580024',
        pricingType: 'fixed',
        price: 249
      },
      {
        username: 'sunil_carpenter',
        fullName: 'Sunil Sharma',
        categorySlug: 'carpentry',
        phone: '+91 97444 11223',
        experience: 8,
        description: 'Door alignment, wardrobe sliding channel repair, mesh net fitting, and wooden study desk maintenance across Bengeri and Keshwapur.',
        city: 'Hubli',
        locality: 'Bengeri',
        pincode: '580023',
        pricingType: 'starting',
        price: 399
      }
    ];

    const workerUserIds: Record<string, number> = {};
    for (const w of workersData) {
      const [uRes]: any = await conn.query(
        'INSERT INTO users (username, password_hash, role, is_active) VALUES (?, ?, ?, true)',
        [w.username, workerHash, 'worker']
      );
      const userId = uRes.insertId;
      workerUserIds[w.username] = userId;

      const categoryId = categoryMap[w.categorySlug];
      await conn.query(
        `INSERT INTO worker_profiles (user_id, category_id, full_name, phone, experience_years, description, city, locality, pincode, pricing_type, service_price)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [userId, categoryId, w.fullName, w.phone, w.experience, w.description, w.city, w.locality, w.pincode, w.pricingType, w.price]
      );
    }
    console.log(`✅ Inserted ${workersData.length} workers in Hubli.`);

    // 6. Sample Bookings for Aditya K and other customers
    // Booking 1: Aditya K with Rajesh Kumar (Plumbing) - Accepted & ready for payment demo!
    const [b1]: any = await conn.query(
      `INSERT INTO bookings (customer_id, worker_id, service_category_id, requested_date, requested_time, service_description, service_amount, status, payment_status, customer_address)
       VALUES (?, ?, ?, '2026-12-02', '10:00 AM', 'Kitchen sink drain pipe is loose and leaking under the granite counter.', 349.00, 'accepted', 'pending', '#24, 2nd Main Road, Shirur Park, Vidyanagar, Hubli')`,
      [customerUserIds['aditya_k'], workerUserIds['rajesh_plumber'], categoryMap['plumbing']]
    );

    // Booking 2: Aditya K with Suresh Gowda (Electrical) - Completed & Paid with 5-star review!
    const [b2]: any = await conn.query(
      `INSERT INTO bookings (customer_id, worker_id, service_category_id, requested_date, requested_time, service_description, service_amount, status, payment_status, customer_address)
       VALUES (?, ?, ?, '2026-11-26', '02:30 PM', 'Master bedroom 16A AC power switch replacement and earthing check.', 299.00, 'completed', 'paid', '#24, 2nd Main Road, Shirur Park, Vidyanagar, Hubli')`,
      [customerUserIds['aditya_k'], workerUserIds['suresh_electrician'], categoryMap['electrical']]
    );
    const booking2Id = b2.insertId;

    await conn.query(
      `INSERT INTO payments (booking_id, amount, payment_method, payment_status, transaction_reference, notes)
       VALUES (?, 299.00, 'simulated_online', 'paid', 'TXN-HUBLI-20261126-001', 'Demonstration online checkout payment completed.')`,
      [booking2Id]
    );

    await conn.query(
      `INSERT INTO reviews (booking_id, customer_id, worker_id, rating, review_text)
       VALUES (?, ?, ?, 5, 'Suresh arrived promptly at our house in Shirur Park and replaced the switch cleanly. Highly recommended for electrical work in Hubli!')`,
      [booking2Id, customerUserIds['aditya_k'], workerUserIds['suresh_electrician']]
    );

    // Booking 3: Priya Sharma with Rajesh Kumar (Plumbing) - Completed
    const [b3]: any = await conn.query(
      `INSERT INTO bookings (customer_id, worker_id, service_category_id, requested_date, requested_time, service_description, service_amount, status, payment_status, customer_address)
       VALUES (?, ?, ?, '2026-11-20', '11:00 AM', 'Bathroom shower knob is stuck and dripping continuously.', 349.00, 'completed', 'paid', '#142, Keshwapur Main Road, Hubli')`,
      [customerUserIds['priya_sharma'], workerUserIds['rajesh_plumber'], categoryMap['plumbing']]
    );
    const booking3Id = b3.insertId;

    await conn.query(
      `INSERT INTO payments (booking_id, amount, payment_method, payment_status, transaction_reference, notes)
       VALUES (?, 349.00, 'offline_cash', 'paid', 'CASH-HUBLI-20261120-002', 'Paid ₹349 in cash directly to technician upon completion.')`,
      [booking3Id]
    );

    await conn.query(
      `INSERT INTO reviews (booking_id, customer_id, worker_id, rating, review_text)
       VALUES (?, ?, ?, 5, 'Rajesh solved the shower issue quickly and replaced the worn-out washer. Very courteous professional.')`,
      [booking3Id, customerUserIds['priya_sharma'], workerUserIds['rajesh_plumber']]
    );

    // Booking 4: Rahul Verma with Vikram Singh (AC Repair) - Pending request for worker testing!
    const [b4]: any = await conn.query(
      `INSERT INTO bookings (customer_id, worker_id, service_category_id, requested_date, requested_time, service_description, service_amount, status, payment_status, customer_address)
       VALUES (?, ?, ?, '2026-12-03', '04:00 PM', 'Split AC cooling is weak, requires jet wash filter cleanup and gas pressure check.', 449.00, 'pending', 'pending', 'Flat 302, Gokul Heights, Gokul Road, Hubli')`,
      [customerUserIds['rahul_verma'], workerUserIds['vikram_acrepair'], categoryMap['ac-repair']]
    );

    // Booking 5: Ananya Iyer with Kavita Murthy (Cleaning) - In Progress
    const [b5]: any = await conn.query(
      `INSERT INTO bookings (customer_id, worker_id, service_category_id, requested_date, requested_time, service_description, service_amount, status, payment_status, customer_address)
       VALUES (?, ?, ?, '2026-11-29', '09:30 AM', 'Kitchen deep cleaning and chimney degreasing.', 549.00, 'in_progress', 'pending', '#89, Akshay Colony, Phase 2, Akshay Park, Hubli')`,
      [customerUserIds['ananya_iyer'], workerUserIds['kavita_cleaning'], categoryMap['cleaning']]
    );

    console.log('✅ Inserted sample bookings, payments, and reviews for Hubli.');

    // 7. Complaints
    await conn.query(
      `INSERT INTO complaints (customer_id, worker_id, booking_id, subject, description, status, admin_notes)
       VALUES (?, ?, ?, 'Technician delayed by 30 minutes due to traffic near Unkal Lake', 'The repair was completed satisfactorily, but please notify customers in case of traffic delays.', 'resolved', 'Technician was reminded to call clients 20 minutes before arrival.')`,
      [customerUserIds['rahul_verma'], workerUserIds['suresh_electrician'], booking2Id]
    );
    console.log('✅ Inserted sample complaint.');

    // 8. Notifications
    await conn.query(
      `INSERT INTO notifications (user_id, title, message, type, link) VALUES
       (?, 'Booking Accepted', 'Your Plumbing service booking for Dec 2, 2026 has been accepted by Rajesh Kumar.', 'booking', '/customer/bookings'),
       (?, 'New Booking Request', 'You have an incoming booking request from Rahul Verma for Dec 3, 2026.', 'booking', '/worker/bookings'),
       (?, '5-Star Review Received', 'Aditya K left a 5-star review for your electrical service in Shirur Park.', 'review', '/worker/reviews')`,
      [customerUserIds['aditya_k'], workerUserIds['vikram_acrepair'], workerUserIds['suresh_electrician']]
    );
    console.log('✅ Inserted sample notifications.');

    await conn.commit();
    console.log('🎉 Hubli database seeding completed successfully!');
  } catch (err) {
    await conn.rollback();
    console.error('❌ Error during seeding:', err);
    throw err;
  } finally {
    conn.release();
    process.exit(0);
  }
}

seed();
