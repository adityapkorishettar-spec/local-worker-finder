import { NotificationsView } from '@/components/layout/notifications-view';

export default function CustomerNotificationsPage() {
  return <NotificationsView expectedRole="customer" backHref="/customer/dashboard" />;
}
