'use client';

import { useEffect, useState } from 'react';
import { messaging } from '@/lib/firebase';
import { getToken, onMessage, MessagePayload } from 'firebase/messaging';

const VAPID_KEY = process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY!;

export function usePushNotifications() {
    const [token, setToken] = useState<string | null>(null);
    const [permission, setPermission] = useState<NotificationPermission>(
        typeof window !== 'undefined' ? Notification.permission : 'default'
    );
    const [lastMessage, setLastMessage] = useState<MessagePayload | null>(null);

    const requestPermission = async () => {
        const result = await Notification.requestPermission();
        setPermission(result);

        if (result === 'granted') {
            try {
                const msg = await messaging;
                if (!msg) return;
                if (!VAPID_KEY) return;
                const fcmToken = await getToken(msg, { vapidKey: VAPID_KEY });
                setToken(fcmToken);
            } catch {
                // FCM not available (domain not authorized or API not enabled) — silently skip
            }
        }
    };

    useEffect(() => {
        // Auto-get token if already granted
        if (typeof window !== 'undefined' && Notification.permission === 'granted') {
            // eslint-disable-next-line react-hooks/set-state-in-effect
            requestPermission();
        }

        // Listen for foreground messages
        let unsubscribe: (() => void) | null = null;
        messaging.then(msg => {
            if (!msg) return;
            unsubscribe = onMessage(msg, (payload) => {
                setLastMessage(payload);
                const { title, body } = payload.notification || {};
                if (title) {
                    new Notification(title, { body, icon: '/window.svg' });
                }
            });
        }).catch(() => { /* FCM not available */ });

        return () => { if (unsubscribe) unsubscribe(); };
    }, []);

    return { token, permission, lastMessage, requestPermission };
}
