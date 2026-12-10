self.addEventListener('push', function (event) {
  let data = {};
  try { data = event.data ? event.data.json() : {}; } catch { data = { body: event.data?.text?.() || '' }; }
  const title = data.title || 'GoalDisturber';
  const options = {
    body: data.body || '',
    data: data.data || {},
    icon: '/favicon.svg',
    badge: '/favicon.svg',
  };
  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener('notificationclick', function (event) {
  event.notification.close();
  const href = event.notification?.data?.href || '/#/dashboard';
  event.waitUntil(clients.openWindow(href));
});
