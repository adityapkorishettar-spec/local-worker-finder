-- Local Worker Finder Seed Data Script
-- Populates 1 Admin, 5 Customers, 10 Workers, 7 Categories, Sample Bookings, Payments, Reviews, Complaints & Notifications

USE local_worker_finder;

-- Disable FK checks during truncate
SET FOREIGN_KEY_CHECKS = 0;
TRUNCATE TABLE notifications;
TRUNCATE TABLE complaints;
TRUNCATE TABLE reviews;
TRUNCATE TABLE payments;
TRUNCATE TABLE bookings;
TRUNCATE TABLE worker_profiles;
TRUNCATE TABLE customer_profiles;
TRUNCATE TABLE service_categories;
TRUNCATE TABLE users;
SET FOREIGN_KEY_CHECKS = 1;

-- Categories
INSERT INTO service_categories (id, name, slug, icon, description, is_active) VALUES
(1, 'Plumbing', 'plumbing', 'Wrench', 'Pipe leaks, tap replacement, drainage clogs, and sanitary installations.', true),
(2, 'Electrical', 'electrical', 'Zap', 'Wiring, MCB switches, ceiling fan fitting, lighting, and short circuit repair.', true),
(3, 'Carpentry', 'carpentry', 'Hammer', 'Custom furniture, door locks, hinges, modular kitchen repair, and woodwork.', true),
(4, 'Painting', 'painting', 'Paintbrush', 'Interior and exterior wall painting, waterproof primer, and dampness repair.', true),
(5, 'AC Repair', 'ac-repair', 'Wind', 'Split/window AC servicing, gas charging, filter cleanup, and cooling fix.', true),
(6, 'Cleaning', 'cleaning', 'Sparkles', 'Deep home cleaning, kitchen degreasing, bathroom sanitization, and sofa wash.', true),
(7, 'Appliance Repair', 'appliance-repair', 'Tv', 'Washing machine, microwave oven, refrigerator, and water purifier servicing.', true);

-- Note: To seed with bcrypt passwords, run `npm run seed` inside the backend directory.
