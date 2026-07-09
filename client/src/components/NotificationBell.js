import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  IconButton,
  Badge,
  Menu,
  MenuItem,
  Box,
  Typography,
  Divider,
  Button,
  Tooltip,
} from '@mui/material';
import NotificationsIcon from '@mui/icons-material/Notifications';
import HourglassEmptyIcon from '@mui/icons-material/HourglassEmpty';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CancelIcon from '@mui/icons-material/Cancel';
import ReplayIcon from '@mui/icons-material/Replay';
import ArchiveIcon from '@mui/icons-material/Archive';
import DoneIcon from '@mui/icons-material/Done';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import moment from 'moment';
import useNotificaciones from '../hooks/useNotificaciones';

export const TIPO_ICONOS = {
  minuta_pendiente: <HourglassEmptyIcon sx={{ color: '#FB8C00' }} fontSize="small" />,
  minuta_aprobada: <CheckCircleIcon sx={{ color: '#4CAF50' }} fontSize="small" />,
  minuta_rechazada: <CancelIcon sx={{ color: '#e53935' }} fontSize="small" />,
  minuta_reenviada: <ReplayIcon sx={{ color: '#1976d2' }} fontSize="small" />,
};

export const TIPO_RUTAS = {
  minuta_pendiente: { path: '/aprobarmenu', label: 'Ir a Aprobar Minuta' },
  minuta_aprobada: { path: '/logistica-compras', label: 'Ir a Compras' },
  minuta_rechazada: { path: '/editarmenu', label: 'Ir a Corregir Minuta' },
  minuta_reenviada: { path: '/aprobarmenu', label: 'Ir a Aprobar Minuta' },
};

const NotificationBell = () => {
  const { notifications, unreadCount, markAsRead, archive } = useNotificaciones();
  const [anchorEl, setAnchorEl] = useState(null);
  const navigate = useNavigate();
  const open = Boolean(anchorEl);

  const handleOpen = (event) => setAnchorEl(event.currentTarget);
  const handleClose = () => setAnchorEl(null);

  // El estado compartido incluye archivadas; en la campanita solo mostramos las activas.
  const recientes = notifications.filter((n) => !n.archivada).slice(0, 5);

  return (
    <>
      <Tooltip title="Notificaciones">
        <IconButton onClick={handleOpen} size="large" sx={{ color: '#1C2D58' }}>
          <Badge badgeContent={unreadCount} color="error">
            <NotificationsIcon />
          </Badge>
        </IconButton>
      </Tooltip>
      <Menu
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        slotProps={{ paper: { sx: { width: 360, maxHeight: 480 } } }}
      >
        <Box sx={{ px: 2, py: 1 }}>
          <Typography variant="subtitle1" fontWeight="bold">
            Notificaciones {unreadCount > 0 && `(${unreadCount})`}
          </Typography>
        </Box>
        <Divider />
        {recientes.length === 0 ? (
          <MenuItem disabled>No tienes notificaciones.</MenuItem>
        ) : (
          recientes.map((n) => (
            <MenuItem
              key={n._id}
              disableRipple
              sx={{
                whiteSpace: 'normal',
                alignItems: 'flex-start',
                gap: 1,
                backgroundColor: n.leida ? 'transparent' : '#eef3fc',
                borderLeft: n.leida ? '4px solid transparent' : '4px solid #1976d2',
                borderRadius: 1,
                my: 0.25,
                '&:hover': {
                  backgroundColor: n.leida ? 'action.hover' : '#e3ecfa',
                },
              }}
            >
              <Box sx={{ mt: '2px' }}>
                {TIPO_ICONOS[n.tipo] || <NotificationsIcon fontSize="small" />}
              </Box>
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography variant="body2" fontWeight="bold">
                  {n.titulo}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {n.mensaje}
                </Typography>
                <Typography variant="caption" color="text.disabled">
                  {moment(n.createdAt).fromNow()}
                </Typography>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mt: 0.5 }}>
                  {TIPO_RUTAS[n.tipo] && (
                    <Button
                      size="small"
                      variant="contained"
                      startIcon={<ArrowForwardIcon />}
                      onClick={() => {
                        handleClose();
                        navigate(TIPO_RUTAS[n.tipo].path);
                      }}
                    >
                      {TIPO_RUTAS[n.tipo].label}
                    </Button>
                  )}
                  {!n.leida && (
                    <Button size="small" startIcon={<DoneIcon />} onClick={() => markAsRead(n._id)}>
                      Marcar leída
                    </Button>
                  )}
                  <Button
                    size="small"
                    color="secondary"
                    startIcon={<ArchiveIcon />}
                    onClick={() => archive(n._id)}
                  >
                    Archivar
                  </Button>
                </Box>
              </Box>
            </MenuItem>
          ))
        )}
        <Divider />
        <MenuItem
          onClick={() => {
            handleClose();
            navigate('/notificaciones');
          }}
          sx={{ justifyContent: 'center', fontWeight: 'bold', color: '#1976d2' }}
        >
          Ver todas
        </MenuItem>
      </Menu>
    </>
  );
};

export default NotificationBell;
