import mongoose from 'mongoose';
import * as dotenv from 'dotenv';
const dayjs = require('dayjs');
const isoWeek = require('dayjs/plugin/isoWeek');
import bcrypt from 'bcryptjs';

import { USER, PLATO, MENUDIARIO, SUCURSAL, INGREDIENTE, INGREDIENTEXPLATO, RECETA, PROYECCION, ESTRUCTURA } from './src/common/models/models';
import { UserSchema } from './src/user/schema/user.schema';
import { PlatoSchema } from './src/plato/schema/plato.schema';
import { MenuDiarioSchema } from './src/menudiario/schema/menudiario.schema';
import { SucursalSchema } from './src/sucursal/schema/sucursal.schema';
import { IngredienteSchema } from './src/ingrediente/schema/ingrediente.schema';
import { IngredientexplatoSchema } from './src/Ingredientexplato/schema/ingredientexplato.schema';
import { RecetaSchema } from './src/receta/schema/receta.schema';
import { ProyeccionSchema } from './src/proyeccion/schema/proyeccion.schema';
import { EstructuraSchema } from './src/estructura/schema/estructura.schema';

dayjs.extend(isoWeek);

dotenv.config({ path: '.env.development' });

const uri = process.env.URI_MONGODB;
if (!uri) {
  throw new Error('URI_MONGODB not set in .env.development');
}

const getModel = <T = any>(name: string, schema: mongoose.Schema): mongoose.Model<T> => {
  return (mongoose.models[name] as mongoose.Model<T>) || mongoose.model<T>(name, schema);
};

const UserModel = getModel(USER.name, UserSchema);
const PlatoModel = getModel(PLATO.name, PlatoSchema);
const MenuModel = getModel(MENUDIARIO.name, MenuDiarioSchema);
const SucursalModel = getModel(SUCURSAL.name, SucursalSchema);
const IngredienteModel = getModel(INGREDIENTE.name, IngredienteSchema);
const IngredientexplatoModel = getModel(INGREDIENTEXPLATO.name, IngredientexplatoSchema);
const RecetaModel = getModel(RECETA.name, RecetaSchema);
const ProyeccionModel = getModel(PROYECCION.name, ProyeccionSchema);
const EstructuraModel = getModel(ESTRUCTURA.name, EstructuraSchema);

const run = async () => {
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });

  const userCount = await UserModel.countDocuments();
  if (userCount === 0) {
    const hash = await bcrypt.hash('clave123', 10);
    await UserModel.create({
      name: 'Admin Demo',
      username: 'admin',
      email: 'admin@demo.com',
      password: hash,
      role: 'admin',
    });
    console.log('Seeded users');
  }

  if (await SucursalModel.countDocuments() === 0) {
    await SucursalModel.insertMany([
      { nombresucursal: 'Sucursal Centro', direccion: 'Av Central 123' },
      { nombresucursal: 'Sucursal Norte', direccion: 'Calle Norte 456' },
      { nombresucursal: 'Sucursal Sur', direccion: 'Ruta Sur 789' },
    ]);
    console.log('Seeded sucursales');
  }

  if (await IngredienteModel.countDocuments() === 0) {
    await IngredienteModel.insertMany([
      { nombreIngrediente: 'Arroz', unidadmedida: 'kg' },
      { nombreIngrediente: 'Pollo', unidadmedida: 'kg' },
      { nombreIngrediente: 'Tomate', unidadmedida: 'kg' },
      { nombreIngrediente: 'Lechuga', unidadmedida: 'kg' },
      { nombreIngrediente: 'Sal', unidadmedida: 'g' },
    ]);
    console.log('Seeded ingredientes');
  }

  if (await PlatoModel.countDocuments() === 0) {
    await PlatoModel.insertMany([
      {
        nombre: 'Pollo al horno',
        categoria: 'PLATO DE FONDO',
        descontinuado: false,
        familia: 'POLLO',
        tipo_corte: 'PECHUGA',
        temporada: 'TODO',
      },
      {
        nombre: 'Ensalada mixta',
        categoria: 'ENSALADA',
        descontinuado: false,
        familia: 'VEGETAL',
        tipo_corte: 'MIXTO',
        temporada: 'VERANO',
      },
      {
        nombre: 'Arroz primavera',
        categoria: 'GUARNICION',
        descontinuado: false,
        familia: 'VEGETAL',
        tipo_corte: 'MIXTO',
        temporada: 'PRIMAVERA',
      },
    ]);
    console.log('Seeded platos');
  }

  const sucursales = await SucursalModel.find().limit(3);
  const ingredientes = await IngredienteModel.find().limit(5);
  const platos = await PlatoModel.find().limit(3);

  if (await IngredientexplatoModel.countDocuments() === 0) {
    const payload = [] as any[];
    platos.forEach((plato, index) => {
      const ing1 = ingredientes[index % ingredientes.length];
      const ing2 = ingredientes[(index + 1) % ingredientes.length];
      payload.push(
        {
          id_plato: plato._id,
          id_ingrediente: ing1._id,
          porcion_neta: 120,
          peso_bruto: 150,
          rendimiento: 0.8,
        },
        {
          id_plato: plato._id,
          id_ingrediente: ing2._id,
          porcion_neta: 80,
          peso_bruto: 100,
          rendimiento: 0.75,
        },
      );
    });
    await IngredientexplatoModel.insertMany(payload);
    console.log('Seeded ingredientesxplato');
  }

  if (await RecetaModel.countDocuments() === 0) {
    await RecetaModel.insertMany([
      {
        nombreReceta: 'Receta Pollo',
        id_plato: platos[0]._id,
        preparacion: 'Sazonar y hornear por 35 minutos.',
      },
      {
        nombreReceta: 'Receta Ensalada',
        id_plato: platos[1]._id,
        preparacion: 'Lavar, cortar y mezclar ingredientes.',
      },
      {
        nombreReceta: 'Receta Arroz',
        id_plato: platos[2]._id,
        preparacion: 'Cocer arroz y mezclar con verduras.',
      },
    ]);
    console.log('Seeded recetas');
  }

  if (await MenuModel.countDocuments() === 0) {
    const baseDate = dayjs().startOf('week').add(1, 'day');
    const menusPayload = sucursales.map((sucursal, idx) => {
      const fecha = baseDate.add(idx, 'day').toDate();
      return {
        nombre: `Menu Semana ${dayjs(fecha).isoWeek()}`,
        fecha,
        semana: dayjs(fecha).isoWeek(),
        year: dayjs(fecha).year(),
        id_sucursal: sucursal._id,
        listaplatos: [
          { platoId: platos[0]._id, fila: 'FONDO 1' },
          { platoId: platos[2]._id, fila: 'GUARNICION 1' },
          { platoId: platos[1]._id, fila: 'SALAD BAR 1' },
        ],
        aprobado: false,
        mensaje: 'sin mensaje',
      };
    });

    await MenuModel.insertMany(menusPayload);
    console.log('Seeded menusdiarios');
  }

  if (await ProyeccionModel.countDocuments() === 0) {
    const fecha = dayjs().toDate();
    await ProyeccionModel.create({
      fecha,
      nombreSucursal: sucursales[0]?.nombresucursal || 'Sucursal Centro',
      lista: platos.map((plato) => ({
        fecha: dayjs(fecha).format('DD-MM-YYYY'),
        platoid: plato._id,
        Nombreplato: plato.nombre,
        cantidad: '50',
      })),
    });
    console.log('Seeded proyeccion');
  }

  if (await EstructuraModel.countDocuments() === 0) {
    const semana = String(dayjs().isoWeek());
    const dias = ['LUNES', 'MARTES', 'MIERCOLES', 'JUEVES', 'VIERNES'];
    const estructuraPayload = [] as any[];
    dias.forEach((dia) => {
      estructuraPayload.push(
        {
          dia,
          semana,
          categoria: 'PLATO DE FONDO',
          familia: 'POLLO',
          corteqlo: 'PECHUGA',
        },
        {
          dia,
          semana,
          categoria: 'GUARNICION',
          familia: 'VEGETAL',
          corteqlo: 'MIXTO',
        },
      );
    });
    await EstructuraModel.insertMany(estructuraPayload);
    console.log('Seeded estructura');
  }

  await mongoose.disconnect();
  console.log('Seed completed');
};

run().catch(async (err) => {
  console.error(err);
  await mongoose.disconnect();
  process.exit(1);
});
