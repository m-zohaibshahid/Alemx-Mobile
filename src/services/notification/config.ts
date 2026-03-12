const NotificationConfig = {
  notification: '/notification/',
  read: '/notification/read',
  readAll: '/notification/read-all',
  remove: '/notification/remove',
  removeAll: '/notification/remove-all',
  registerToken: '/notification/device/register',
} as const;

export default NotificationConfig;
