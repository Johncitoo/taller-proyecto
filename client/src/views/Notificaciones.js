import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Box, Tabs, Tab, Typography, Button, Chip } from '@mui/material';
import ArchiveIcon from '@mui/icons-material/Archive';
import DoneIcon from '@mui/icons-material/Done';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import NotificationsIcon from '@mui/icons-material/Notifications';
import moment from 'moment';
import Header from '../components/Header';
import useNotificaciones from '../hooks/useNotificaciones';
import { TIPO_ICONOS, TIPO_RUTAS } from '../components/NotificationBell';
import './styles/Notificaciones.css';

const TABS = ['no_leidas', 'leidas', 'archivadas'];

const Notificaciones = () => {
  const { notifications, loading, markAsRead, archive } = useNotificaciones({ todas: true });
  const [tab, setTab] = useState(0);
  const navigate = useNavigate();

  const filtradas = notifications.filter((n) => {
    if (TABS[tab] === 'no_leidas') return !n.leida && !n.archivada;
    if (TABS[tab] === 'leidas') return n.leida && !n.archivada;
    return n.archivada;
  });

  const noLeidasCount = notifications.filter((n) => !n.leida && !n.archivada).length;

  return (
    <Box>
      <Header />
      <div className="notificaciones-container">
        <h1 className="title" style={{ color: '#008000' }}>Notificaciones</h1>

        <Tabs value={tab} onChange={(_, v) => setTab(v)} centered sx={{ mb: 2 }}>
          <Tab label={`No leídas (${noLeidasCount})`} />
          <Tab label="Leídas" />
          <Tab label="Archivadas" />
        </Tabs>

        {loading ? (
          <p>Cargando notificaciones...</p>
        ) : filtradas.length === 0 ? (
          <p className="notificacion-empty">No hay notificaciones en esta categoría.</p>
        ) : (
          filtradas.map((n) => (
            <Box
              key={n._id}
              className={`notificacion-card ${
                n.archivada ? 'archivada' : n.leida ? 'leida' : 'no-leida'
              }`}
            >
              <Box sx={{ mt: '2px' }}>{TIPO_ICONOS[n.tipo] || <NotificationsIcon />}</Box>
              <Box sx={{ flex: 1 }}>
                <Typography variant="subtitle1" fontWeight="bold" sx={{ color: '#000000' }}>
                  {n.titulo}
                </Typography>
                <Typography variant="body1" sx={{ mb: 0.5, color: '#000000' }}>
                  {n.mensaje}
                </Typography>
                <Typography variant="caption" sx={{ color: '#555555' }}>
                  {moment(n.createdAt).format('DD/MM/YYYY HH:mm')}
                </Typography>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mt: 1 }}>
                  {TIPO_RUTAS[n.tipo] && (
                    <Button
                      size="small"
                      variant="contained"
                      startIcon={<ArrowForwardIcon />}
                      onClick={() => navigate(TIPO_RUTAS[n.tipo].path)}
                    >
                      {TIPO_RUTAS[n.tipo].label}
                    </Button>
                  )}
                  {!n.leida && (
                    <Button
                      size="small"
                      variant="outlined"
                      startIcon={<DoneIcon />}
                      onClick={() => markAsRead(n._id)}
                    >
                      Marcar leída
                    </Button>
                  )}
                  {!n.archivada && (
                    <Button
                      size="small"
                      variant="outlined"
                      color="secondary"
                      startIcon={<ArchiveIcon />}
                      onClick={() => archive(n._id)}
                    >
                      Archivar
                    </Button>
                  )}
                  {n.archivada && <Chip size="small" label="Archivada" />}
                </Box>
              </Box>
            </Box>
          ))
        )}
      </div>
    </Box>
  );
};

export default Notificaciones;
