/* Service worker extension for Web Push notifications (imported by Workbox) */

self.addEventListener('push', function (event) {
  var payload = {
    title: 'Sérénité & Élan',
    body: 'C’est le moment de votre tâche.',
    tag: 'serenite-push',
    url: '/',
  };

  if (event.data) {
    try {
      var parsed = event.data.json();
      if (parsed && typeof parsed === 'object') {
        if (typeof parsed.title === 'string' && parsed.title.trim()) {
          payload.title = parsed.title.slice(0, 120);
        }
        if (typeof parsed.body === 'string' && parsed.body.trim()) {
          payload.body = parsed.body.slice(0, 240);
        }
        if (typeof parsed.tag === 'string' && parsed.tag.trim()) {
          payload.tag = parsed.tag.slice(0, 120);
        }
        if (
          typeof parsed.url === 'string' &&
          parsed.url.startsWith('/') &&
          !parsed.url.startsWith('//')
        ) {
          payload.url = parsed.url;
        }
      }
    } catch (_err) {
      var text = event.data.text();
      if (text) {
        payload.body = text.slice(0, 240);
      }
    }
  }

  event.waitUntil(
    self.registration.showNotification(payload.title, {
      body: payload.body,
      icon: '/pwa-192x192.png',
      badge: '/pwa-192x192.png',
      lang: 'fr',
      tag: payload.tag,
      renotify: true,
      vibrate: [200, 100, 200],
      data: { url: payload.url },
    })
  );
});

self.addEventListener('notificationclick', function (event) {
  event.notification.close();

  var rawUrl =
    event.notification &&
    event.notification.data &&
    typeof event.notification.data.url === 'string'
      ? event.notification.data.url
      : '/';
  var targetPath =
    rawUrl.startsWith('/') && !rawUrl.startsWith('//') ? rawUrl : '/';
  var targetUrl = new URL(targetPath, self.location.origin).href;

  event.waitUntil(
    self.clients
      .matchAll({ type: 'window', includeUncontrolled: true })
      .then(function (clientList) {
        for (var i = 0; i < clientList.length; i++) {
          var client = clientList[i];
          if (client.url.startsWith(self.location.origin) && 'focus' in client) {
            return client.focus();
          }
        }
        if (self.clients.openWindow) {
          return self.clients.openWindow(targetUrl);
        }
        return undefined;
      })
  );
});
