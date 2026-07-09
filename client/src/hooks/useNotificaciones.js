import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACK_URL;

const getToken = () => localStorage.getItem('token')?.trim();

// Estado compartido de notificaciones para toda la app. Una sola instancia
// alimenta la campanita, el popup y la página, de modo que marcar leída o
// archivar en cualquiera de ellos se refleja al instante en las demás
// (por ejemplo, el contador de la campanita baja al leer desde /notificaciones).
const NotificacionesContext = createContext(null);

export function NotificacionesProvider({ children }) {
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
      // Traemos el historial completo (incluye archivadas). Cada consumidor
      // filtra lo que necesita: la campanita/popup muestran las activas, la
      // página muestra todo separado por pestañas.
      const response = await axios.get(`${BACKEND_URL}notificacion/mias`, {
        headers: { Authorization: `Bearer ${token}` },
        params: { todas: 'true' },
      });
      setNotifications(response.data);
    } catch (err) {
      console.error('Error al cargar notificaciones:', err);
    } finally {
      setLoading(false);
    }
  }, []);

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
        prev.map((n) => (n._id === id ? { ...n, archivada: true, leida: true } : n)),
      );
    } catch (err) {
      console.error('Error al archivar notificación:', err);
    }
  };

  const value = { notifications, loading, markAsRead, archive, refetch: fetchNotifications };

  return (
    <NotificacionesContext.Provider value={value}>
      {children}
    </NotificacionesContext.Provider>
  );
}

export default function useNotificaciones() {
  const ctx = useContext(NotificacionesContext);

  // Fallback defensivo por si algún componente se usa fuera del provider.
  if (!ctx) {
    return {
      notifications: [],
      unreadCount: 0,
      loading: false,
      markAsRead: () => {},
      archive: () => {},
      refetch: () => {},
    };
  }

  const unreadCount = ctx.notifications.filter((n) => !n.leida && !n.archivada).length;
  return { ...ctx, unreadCount };
}
