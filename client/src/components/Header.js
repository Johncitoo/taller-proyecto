import React, { useEffect, useState } from 'react';
import './Header.css';
import { Link, useLocation, useNavigate } from "react-router-dom";
import axios from 'axios';
import NotificationBell from './NotificationBell';
import { POPUP_FLAG } from './LoginNotificationPopup';

const Header = () => {
  const location = useLocation();
  const BACKEND_URL = process.env.REACT_APP_BACK_URL;

  const [user, setUser] = useState(null);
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
          <>
            <NotificationBell />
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
                <button
                  className="logout-button"
                  onClick={() => {
                    sessionStorage.removeItem(POPUP_FLAG);
                    localStorage.clear();
                    localStorage.setItem('logout', 'cerraste sesion')
                    window.location.replace("/login");
                  }}
                >
                  Cerrar Sesión
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </header>
  );
};

export default Header;
