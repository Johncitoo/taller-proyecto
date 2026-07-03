import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACK_URL;

const getToken = () => localStorage.getItem('token')?.trim();

export default function useNotificaciones({ todas = false } = {}) {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchNotifications = useCallback(async () => {
    const token = getToken();
    if (!token) {
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const response = await axios.get(`${BACKEND_URL}notificacion/mias`, {
        headers: { Authorization: `Bearer ${token}` },
        params: todas ? { todas: 'true' } : undefined,
      });
      setNotifications(response.data);
    } catch (err) {
      console.error('Error al cargar notificaciones:', err);
    } finally {
      setLoading(false);
    }
  }, [todas]);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  const markAsRead = async (id) => {
    const token = getToken();
    try {
      await axios.patch(`${BACKEND_URL}notificacion/${id}/leida`, {}, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setNotifications((prev) =>
        prev.map((n) => (n._id === id ? { ...n, leida: true } : n)),
      );
    } catch (err) {
      console.error('Error al marcar notificación:', err);
    }
  };

  const archive = async (id) => {
    const token = getToken();
    try {
      await axios.patch(`${BACKEND_URL}notificacion/${id}/archivar`, {}, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setNotifications((prev) =>
        todas
          ? prev.map((n) => (n._id === id ? { ...n, archivada: true, leida: true } : n))
          : prev.filter((n) => n._id !== id),
      );
    } catch (err) {
      console.error('Error al archivar notificación:', err);
    }
  };

  const unreadCount = notifications.filter((n) => !n.leida).length;

  return {
    notifications,
    unreadCount,
    loading,
    markAsRead,
    archive,
    refetch: fetchNotifications,
  };
}
