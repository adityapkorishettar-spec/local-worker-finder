import { NotificationsView } from '@/components/layout/notifications-view';

export default function WorkerNotificationsPage() {
  return <NotificationsView expectedRole="worker" backHref="/worker/dashboard" />;
}
