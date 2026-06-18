import React, { useEffect, useState } from 'react';
import axios from 'axios';
import Header from '../components/Header';
import TablaMinutaAprobacion from '../components/TablaMinuta';
import './styles/menuhistorico.css';

const BACKEND_URL = process.env.REACT_APP_BACK_URL;

const LogisticaCompras = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [minutasAgrupadas, setMinutasAgrupadas] = useState({});
  const [semanas, setSemanas] = useState([]);
  const [sucursalesDict, setSucursalesDict] = useState({});
  const [seleccion, setSeleccion] = useState(null);
  const token = localStorage.getItem('token');

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setError(null);

      try {
        const [sucursalesResponse, minutasResponse] = await Promise.all([
          axios.get(`${BACKEND_URL}sucursal`, {
            headers: { Authorization: `Bearer ${token}` },
          }),
          axios.get(`${BACKEND_URL}menudiario`, {
            headers: { Authorization: `Bearer ${token}` },
          }),
        ]);

        const dict = {};
        sucursalesResponse.data.forEach((sucursal) => {
          dict[sucursal._id] = sucursal.nombresucursal;
        });
        setSucursalesDict(dict);

        const aprobadas = minutasResponse.data.filter(
          (menu) => menu.aprobado === true && menu.estado === 'aprobado',
        );
        const grouped = aprobadas.reduce((acc, minuta) => {
          const key = `${minuta.year}-${minuta.semana}-${minuta.id_sucursal}`;
          if (!acc[key]) acc[key] = [];
          acc[key].push(minuta);
          return acc;
        }, {});

        const semanasDisponibles = Object.keys(grouped)
          .map((key) => {
            const [year, semana, sucursalId] = key.split('-');
            return { year: Number(year), semana: Number(semana), sucursalId, key };
          })
          .sort((a, b) => b.year - a.year || b.semana - a.semana);

        setMinutasAgrupadas(grouped);
        setSemanas(semanasDisponibles);
        setSeleccion(semanasDisponibles[0] || null);
      } catch (err) {
        console.error('Error al cargar minutas aprobadas:', err);
        setError('No se pudieron cargar las minutas aprobadas para compra.');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [token]);

  const formatMinutasForTable = (minutas) => {
    if (!minutas) return [];

    return minutas.map((minuta) => ({
      ...minuta,
      listaplatos: minuta.listaplatos.map((item) => ({
        ...item,
        platoId: item.platoId._id,
      })),
    }));
  };

  return (
    <div>
      <Header />
      <div className="minuta-lista-container">
        <h1>Minutas aprobadas listas para compra</h1>
        <p>Selecciona una semana aprobada para revisar los platos y preparar la compra de ingredientes.</p>

        {loading && <p>Cargando minutas aprobadas...</p>}
        {error && <p>{error}</p>}

        {!loading && !error && semanas.length === 0 && (
          <p>No hay minutas aprobadas pendientes para logística.</p>
        )}

        {semanas.length > 0 && (
          <div className="weeks-container">
            <div className="filtered-weeks">
              {semanas.map((item) => (
                <button
                  key={item.key}
                  onClick={() => setSeleccion(item)}
                  className="week-button"
                >
                  Semana {item.semana} - {sucursalesDict[item.sucursalId] || 'Sin Sucursal'} - {item.year}
                </button>
              ))}
            </div>
          </div>
        )}

        {seleccion && (
          <div className="tabla-minuta-container">
            <TablaMinutaAprobacion
              semana={{
                _id: {
                  semana: seleccion.semana,
                  año: seleccion.year,
                  sucursalId: seleccion.sucursalId,
                },
                menus: formatMinutasForTable(minutasAgrupadas[seleccion.key]),
              }}
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default LogisticaCompras;
