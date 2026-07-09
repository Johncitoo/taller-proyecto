import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Box,
  Typography,
} from '@mui/material';
import NotificationsActiveIcon from '@mui/icons-material/NotificationsActive';
import useNotificaciones from '../hooks/useNotificaciones';
import { TIPO_ICONOS } from './NotificationBell';

export const POPUP_FLAG = 'notif_popup_shown';

const LoginNotificationPopup = () => {
  const { notifications, loading } = useNotificaciones();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (loading) return;
    if (sessionStorage.getItem(POPUP_FLAG)) return;

    sessionStorage.setItem(POPUP_FLAG, 'true');
    if (notifications.some((n) => !n.leida && !n.archivada)) {
      setOpen(true);
    }
  }, [loading, notifications]);

  const noLeidas = notifications.filter((n) => !n.leida && !n.archivada);
  const visibles = noLeidas.slice(0, 5);
  const restantes = noLeidas.length - visibles.length;

  const handleClose = () => setOpen(false);
  const handleVerTodas = () => {
    setOpen(false);
    navigate('/notificaciones');
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="xs" fullWidth>
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <NotificationsActiveIcon sx={{ color: '#FB8C00' }} />
        Tienes {noLeidas.length} notificación{noLeidas.length === 1 ? '' : 'es'} nueva
        {noLeidas.length === 1 ? '' : 's'}
      </DialogTitle>
      <DialogContent dividers>
        {visibles.map((n) => (
          <Box key={n._id} sx={{ display: 'flex', gap: 1, mb: 1.5 }}>
            <Box sx={{ mt: '2px' }}>{TIPO_ICONOS[n.tipo]}</Box>
            <Box>
              <Typography variant="body2" fontWeight="bold">
                {n.titulo}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {n.mensaje}
              </Typography>
            </Box>
          </Box>
        ))}
        {restantes > 0 && (
          <Typography variant="body2" color="text.secondary">
            +{restantes} más
          </Typography>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={handleClose}>Entendido</Button>
        <Button variant="contained" onClick={handleVerTodas}>
          Ver todas
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default LoginNotificationPopup;
