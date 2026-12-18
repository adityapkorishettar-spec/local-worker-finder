import { BookingDetailView } from '@/components/bookings/booking-detail-view';

export default function CustomerBookingDetailPage() {
  return <BookingDetailView expectedRole="customer" backHref="/customer/bookings" />;
}
