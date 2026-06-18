import React, { useEffect, useState } from 'react';
import './Header.css';
import { Link, useLocation, useNavigate } from "react-router-dom";
import axios from 'axios';

const Header = () => {
  const location = useLocation();
  const BACKEND_URL = process.env.REACT_APP_BACK_URL;

  const [user, setUser] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const navigate = useNavigate();
  const handleError = (error) => {
    localStorage.setItem('error', 'token_vencido');
    navigate('/login');
  };

  useEffect(() => {
    const userId = localStorage.getItem("id_user");
    const token = localStorage.getItem('token')?.trim();

    if (!token) {
      handleError(new Error('Token inválido'));
      return;
    }

    const fetchUser = async () => {
      try {
        const response = await axios.get(`${BACKEND_URL}user/${userId}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setUser(response.data);
      } catch (err) {
        handleError(err);
      }
    };

    if (userId) {
      fetchUser();
    } else {
      handleError(new Error('Usuario no encontrado'));
    }
  }, []);

  useEffect(() => {
    const token = localStorage.getItem('token')?.trim();
    if (!user?.role || !token) return;

    const fetchNotifications = async () => {
      try {
        const response = await axios.get(`${BACKEND_URL}notificacion/mias`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setNotifications(response.data);
      } catch (err) {
        console.error('Error al cargar notificaciones:', err);
      }
    };

    fetchNotifications();
  }, [user, BACKEND_URL]);

  const markNotificationAsRead = async (id) => {
    const token = localStorage.getItem('token')?.trim();
    try {
      await axios.patch(`${BACKEND_URL}notificacion/${id}/leida`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setNotifications((prev) =>
        prev.map((notification) =>
          notification._id === id ? { ...notification, leida: true } : notification
        )
      );
    } catch (err) {
      console.error('Error al marcar notificación:', err);
    }
  };

  const archiveNotification = async (id) => {
    const token = localStorage.getItem('token')?.trim();
    try {
      await axios.patch(`${BACKEND_URL}notificacion/${id}/archivar`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setNotifications((prev) =>
        prev.filter((notification) => notification._id !== id)
      );
    } catch (err) {
      console.error('Error al archivar notificación:', err);
    }
  };

  localStorage.setItem('ROL', user?.role)
  return (
    <header className="app-header">
      <div className="header-content">
        {location.pathname !== '/home' ? (
          <Link to="/home">
            <img src='/LOGO.png' className="app-logo" alt="logo" />
          </Link>
        ) : (
          <span>
            <img src='/LOGO.png' className="app-logo" alt="logo" />
          </span>
        )}
        {user && (
          <div className="profile-container">
            <div>
              <img
                src={user.profilePicture || (user.role === "admin" ? "/logo_admin.png" : "/logo_user.png")}
                alt="Perfil"
                className="profile-image"
              />
            </div>
            <div className="info-container">
              <h2 className="profile-name">{user.name}</h2>
              <p className="profile-email">{user.email}</p>
              <p className="profile-role">{user.role}</p>
              {notifications.length > 0 && (
                <div style={{ maxWidth: '320px', marginBottom: '0.75rem' }}>
                  <strong>
                    Notificaciones ({notifications.filter((n) => !n.leida).length})
                  </strong>
                  {notifications.slice(0, 5).map((notification) => (
                    <div
                      key={notification._id}
                      style={{
                        marginTop: '0.5rem',
                        padding: '0.5rem',
                        borderRadius: '6px',
                        backgroundColor: notification.leida ? '#eef2f7' : '#fff4cc',
                        color: '#1C2D58',
                        fontSize: '0.85rem',
                      }}
                    >
                      <div><strong>{notification.titulo}</strong></div>
                      <div>{notification.mensaje}</div>
                      {!notification.leida && (
                        <button
                          type="button"
                          onClick={() => markNotificationAsRead(notification._id)}
                          style={{ marginTop: '0.35rem' }}
                        >
                          Marcar leída
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => archiveNotification(notification._id)}
                        style={{ marginTop: '0.35rem', marginLeft: '0.35rem' }}
                      >
                        Archivar
                      </button>
                    </div>
                  ))}
                </div>
              )}
              <button
                className="logout-button"
                onClick={() => {
                  localStorage.clear();
                  localStorage.setItem('logout', 'cerraste sesion')
                  window.location.replace("/login");
                }}
              >
                Cerrar Sesión
              </button>
            </div>
          </div>
        )};
      </div>
    </header>
  );
};

export default Header;
