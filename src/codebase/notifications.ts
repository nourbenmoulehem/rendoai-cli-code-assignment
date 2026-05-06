export type NotificationChannel = "email" | "sms" | "push";
export type NotificationEvent =
  | "reservation_created"
  | "reservation_confirmed"
  | "reservation_cancelled"
  | "ticket_opened"
  | "ticket_resolved"
  | "payment_received";

export interface Notification {
  id: string;
  userId: string;
  channel: NotificationChannel;
  event: NotificationEvent;
  message: string;
  sentAt?: Date;
  failed?: boolean;
}

export interface UserNotificationPrefs {
  userId: string;
  channels: NotificationChannel[];
  muteUntil?: Date;
}

const notifications: Notification[] = [];
const preferences: UserNotificationPrefs[] = [];

export function sendNotification(
  userId: string,
  event: NotificationEvent,
  message: string
): Notification[] {
  const prefs = preferences.find((p) => p.userId === userId);

  const isMuted = prefs?.muteUntil && prefs.muteUntil > new Date();
  if (isMuted) return [];

  const channels: NotificationChannel[] = prefs?.channels ?? ["email"];
  const sent: Notification[] = [];

  for (const channel of channels) {
    const notification: Notification = {
      id: `ntf_${Date.now()}_${channel}`,
      userId,
      channel,
      event,
      message,
    };

    try {
      deliverNotification(notification);
      notification.sentAt = new Date();
    } catch {
      notification.failed = true;
    }

    notifications.push(notification);
    sent.push(notification);
  }

  return sent;
}

function deliverNotification(notification: Notification): void {
  // delivery logic depends on channel (email provider, SMS gateway, push service)
  if (notification.channel === "email") {
    // send via email provider
  } else if (notification.channel === "sms") {
    // send via SMS gateway
  } else if (notification.channel === "push") {
    // send via push service
  }
}

export function setNotificationPrefs(
  userId: string,
  channels: NotificationChannel[],
  muteUntil?: Date
): UserNotificationPrefs {
  const existing = preferences.find((p) => p.userId === userId);
  if (existing) {
    existing.channels = channels;
    existing.muteUntil = muteUntil;
    return existing;
  }
  const prefs: UserNotificationPrefs = { userId, channels, muteUntil };
  preferences.push(prefs);
  return prefs;
}

export function getNotificationHistory(userId: string): Notification[] {
  return notifications.filter((n) => n.userId === userId);
}

export function getFailedNotifications(): Notification[] {
  return notifications.filter((n) => n.failed === true);
}
