// Firebase Messaging Service Worker
// This file MUST be in the /public root to be served at /firebase-messaging-sw.js

importScripts('https://www.gstatic.com/firebasejs/10.14.1/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.14.1/firebase-messaging-compat.js');

firebase.initializeApp({
  apiKey: "AIzaSyBNyk-FYE5_X5qsdYUxCQ967r4AtPs6yH0",
  authDomain: "studio-3396564828-27477.firebaseapp.com",
  projectId: "studio-3396564828-27477",
  storageBucket: "studio-3396564828-27477.firebasestorage.app",
  messagingSenderId: "460343512121",
  appId: "1:460343512121:web:63fa177bcdecda319b51e8"
});

const messaging = firebase.messaging();

// Handle background messages
messaging.onBackgroundMessage((payload) => {
  const { title, body, icon } = payload.notification || {};
  self.registration.showNotification(title || 'Sentinel AI', {
    body: body || 'New update from Sentinel.',
    icon: icon || '/window.svg',
    badge: '/window.svg',
    data: payload.data,
  });
});
