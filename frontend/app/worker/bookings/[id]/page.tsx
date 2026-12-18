import { BookingDetailView } from '@/components/bookings/booking-detail-view';

export default function WorkerBookingDetailPage() {
  return <BookingDetailView expectedRole="worker" backHref="/worker/bookings" />;
}
