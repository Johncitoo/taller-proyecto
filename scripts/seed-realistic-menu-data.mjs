const baseUrl = process.env.SEED_API_URL || 'http://localhost:3005/api/v1/';
const username = process.env.SEED_ADMIN_USERNAME;
const password = process.env.SEED_ADMIN_PASSWORD;

if (!username || !password) {
  throw new Error('Define SEED_ADMIN_USERNAME y SEED_ADMIN_PASSWORD antes de ejecutar este script.');
}

const loginResp = await fetch(`${baseUrl}auth/signin`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ username, password }),
});

if (!loginResp.ok) {
  throw new Error(`No se pudo iniciar sesion (${loginResp.status}): ${await loginResp.text()}`);
}

const { access_token } = await loginResp.json();
const headers = {
  Authorization: `Bearer ${access_token}`,
  'Content-Type': 'application/json',
};

const getJson = async (path) => {
  const resp = await fetch(`${baseUrl}${path}`, { headers });
  if (!resp.ok) throw new Error(`GET ${path} (${resp.status}): ${await resp.text()}`);
  return resp.json();
};

const postJson = async (path, body) => {
  const resp = await fetch(`${baseUrl}${path}`, {
    method: 'POST',
    headers,
    body: JSON.stringify(body),
  });
  if (!resp.ok) throw new Error(`POST ${path} (${resp.status}): ${await resp.text()}`);
  return resp.json();
};

const putJson = async (path, body) => {
  const resp = await fetch(`${baseUrl}${path}`, {
    method: 'PUT',
    headers,
    body: JSON.stringify(body),
  });
  if (!resp.ok) throw new Error(`PUT ${path} (${resp.status}): ${await resp.text()}`);
  return resp.json();
};

const ingredients = [
  ['Pechuga de pollo', 'kg'], ['Trutro de pollo', 'kg'], ['Posta negra', 'kg'], ['Carne molida', 'kg'],
  ['Pulpa de cerdo', 'kg'], ['Merluza', 'kg'], ['Jurel', 'kg'], ['Atun', 'kg'], ['Lentejas', 'kg'],
  ['Garbanzos', 'kg'], ['Porotos negros', 'kg'], ['Tofu firme', 'kg'], ['Huevo', 'unidad'], ['Quesillo', 'kg'],
  ['Leche descremada', 'l'], ['Yogurt natural', 'kg'], ['Arroz', 'kg'], ['Fideos', 'kg'], ['Papas', 'kg'],
  ['Pure de papas', 'kg'], ['Quinoa', 'kg'], ['Cuscus', 'kg'], ['Mote', 'kg'], ['Choclo', 'kg'],
  ['Harina integral', 'kg'], ['Pan rallado', 'kg'], ['Lechuga', 'kg'], ['Tomate', 'kg'], ['Pepino', 'kg'],
  ['Zanahoria', 'kg'], ['Betarraga', 'kg'], ['Repollo morado', 'kg'], ['Repollo blanco', 'kg'],
  ['Espinaca', 'kg'], ['Acelga', 'kg'], ['Brocoli', 'kg'], ['Coliflor', 'kg'], ['Zapallo italiano', 'kg'],
  ['Zapallo camote', 'kg'], ['Pimenton rojo', 'kg'], ['Pimenton verde', 'kg'], ['Cebolla', 'kg'],
  ['Cebolla morada', 'kg'], ['Ajo', 'kg'], ['Apio', 'kg'], ['Champinones', 'kg'], ['Palta', 'kg'],
  ['Rucula', 'kg'], ['Porotos verdes', 'kg'], ['Arvejas', 'kg'], ['Manzana', 'kg'], ['Pera', 'kg'],
  ['Platano', 'kg'], ['Naranja', 'kg'], ['Frutilla', 'kg'], ['Durazno', 'kg'], ['Pina', 'kg'],
  ['Berries', 'kg'], ['Limon', 'kg'], ['Aceite vegetal', 'l'], ['Aceite de oliva', 'l'], ['Sal', 'kg'],
  ['Oregano', 'kg'], ['Comino', 'kg'], ['Laurel', 'kg'], ['Cilantro', 'kg'], ['Perejil', 'kg'],
  ['Albahaca', 'kg'], ['Salsa de tomate', 'kg'], ['Caldo de verduras', 'l'], ['Maicena', 'kg'],
  ['Azucar', 'kg'], ['Canela', 'kg'], ['Gelatina', 'kg'],
];

const dishes = [
  ['Pollo arvejado con verduras', 'PLATO DE FONDO', 'POLLO', 'PECHUGA', 'TODO', ['Pechuga de pollo', 'Arvejas', 'Zanahoria', 'Cebolla']],
  ['Carne mechada al jugo', 'PLATO DE FONDO', 'VACUNO', 'POSTA', 'TODO', ['Posta negra', 'Cebolla', 'Zanahoria', 'Laurel']],
  ['Merluza al horno con perejil', 'PLATO DE FONDO', 'PESCADO', 'FILETE', 'TODO', ['Merluza', 'Limon', 'Perejil', 'Aceite de oliva']],
  ['Guiso de lentejas casero', 'PLATO DE FONDO', 'VEGETAL', 'MIXTO', 'INVIERNO', ['Lentejas', 'Zapallo camote', 'Zanahoria', 'Arroz']],
  ['Cerdo al horno con oregano', 'PLATO DE FONDO', 'CERDO', 'PULPA', 'TODO', ['Pulpa de cerdo', 'Oregano', 'Ajo', 'Cebolla']],
  ['Pastel de papas con carne', 'PLATO DE FONDO', 'VACUNO', 'MOLIDA', 'TODO', ['Carne molida', 'Pure de papas', 'Cebolla', 'Huevo']],
  ['Jurel guisado con tomate', 'PLATO DE FONDO', 'PESCADO', 'FILETE', 'TODO', ['Jurel', 'Salsa de tomate', 'Cebolla', 'Pimenton rojo']],
  ['Pollo al curry suave', 'PLATO DE FONDO', 'POLLO', 'TRUTRO', 'TODO', ['Trutro de pollo', 'Leche descremada', 'Cebolla', 'Zanahoria']],
  ['Garbanzos con espinaca', 'PLATO DE FONDO', 'VEGETAL', 'MIXTO', 'TODO', ['Garbanzos', 'Espinaca', 'Cebolla', 'Ajo']],
  ['Albondigas de vacuno en salsa', 'PLATO DE FONDO', 'VACUNO', 'MOLIDA', 'TODO', ['Carne molida', 'Pan rallado', 'Huevo', 'Salsa de tomate']],
  ['Arroz primavera', 'GUARNICION', 'VEGETAL', 'MIXTO', 'PRIMAVERA', ['Arroz', 'Choclo', 'Zanahoria', 'Arvejas']],
  ['Pure de papas natural', 'GUARNICION', 'VEGETAL', 'MIXTO', 'TODO', ['Papas', 'Leche descremada', 'Sal']],
  ['Quinoa con verduras', 'GUARNICION', 'VEGETAL', 'MIXTO', 'TODO', ['Quinoa', 'Pimenton rojo', 'Zapallo italiano', 'Cebolla']],
  ['Fideos salteados con oregano', 'GUARNICION', 'VEGETAL', 'MIXTO', 'TODO', ['Fideos', 'Aceite vegetal', 'Oregano']],
  ['Papas doradas al horno', 'GUARNICION', 'VEGETAL', 'MIXTO', 'TODO', ['Papas', 'Aceite vegetal', 'Oregano']],
  ['Cuscus con pimentones', 'GUARNICION', 'VEGETAL', 'MIXTO', 'VERANO', ['Cuscus', 'Pimenton rojo', 'Pimenton verde']],
  ['Mote guisado con zapallo', 'GUARNICION', 'VEGETAL', 'MIXTO', 'INVIERNO', ['Mote', 'Zapallo camote', 'Cebolla']],
  ['Brocoli al vapor', 'GUARNICION', 'VEGETAL', 'MIXTO', 'TODO', ['Brocoli', 'Sal']],
  ['Coliflor gratinada liviana', 'GUARNICION', 'VEGETAL', 'MIXTO', 'TODO', ['Coliflor', 'Leche descremada', 'Maicena']],
  ['Porotos verdes salteados', 'GUARNICION', 'VEGETAL', 'MIXTO', 'TODO', ['Porotos verdes', 'Ajo', 'Aceite vegetal']],
  ['Pavo hipocalorico con verduras', 'HIPOCALORICO', 'POLLO', 'PECHUGA', 'TODO', ['Pechuga de pollo', 'Brocoli', 'Zanahoria', 'Limon']],
  ['Merluza hipocalorica al limon', 'HIPOCALORICO', 'PESCADO', 'FILETE', 'TODO', ['Merluza', 'Limon', 'Acelga']],
  ['Tortilla liviana de verduras', 'HIPOCALORICO', 'VEGETAL', 'MIXTO', 'TODO', ['Huevo', 'Espinaca', 'Zapallo italiano']],
  ['Ensalada proteica de atun', 'HIPOCALORICO', 'PESCADO', 'MIXTO', 'VERANO', ['Atun', 'Lechuga', 'Tomate', 'Pepino']],
  ['Pollo grillado con acelga', 'HIPOCALORICO', 'POLLO', 'PECHUGA', 'TODO', ['Pechuga de pollo', 'Acelga', 'Limon']],
  ['Hamburguesa de lentejas', 'VEGANA/VEGETARIANA', 'VEGETAL', 'MIXTO', 'TODO', ['Lentejas', 'Zanahoria', 'Cebolla', 'Harina integral']],
  ['Garbanzos salteados con verduras', 'VEGANA/VEGETARIANA', 'VEGETAL', 'MIXTO', 'TODO', ['Garbanzos', 'Pimenton rojo', 'Zapallo italiano']],
  ['Tofu al horno con salsa de tomate', 'VEGANA/VEGETARIANA', 'VEGETAL', 'MIXTO', 'TODO', ['Tofu firme', 'Salsa de tomate', 'Oregano']],
  ['Tortilla vegetariana de espinaca', 'VEGANA/VEGETARIANA', 'VEGETAL', 'MIXTO', 'TODO', ['Huevo', 'Espinaca', 'Quesillo']],
  ['Porotos negros con arroz integral', 'VEGANA/VEGETARIANA', 'VEGETAL', 'MIXTO', 'TODO', ['Porotos negros', 'Arroz', 'Cebolla']],
  ['Curry vegetal de garbanzos', 'VEGANA/VEGETARIANA', 'VEGETAL', 'MIXTO', 'TODO', ['Garbanzos', 'Leche descremada', 'Zanahoria']],
  ['Pastelera vegetariana de choclo', 'VEGANA/VEGETARIANA', 'VEGETAL', 'MIXTO', 'VERANO', ['Choclo', 'Albahaca', 'Cebolla']],
  ['Croquetas de quinoa y verduras', 'VEGANA/VEGETARIANA', 'VEGETAL', 'MIXTO', 'TODO', ['Quinoa', 'Zanahoria', 'Harina integral']],
  ['Salteado vegano de tofu y brocoli', 'VEGANA/VEGETARIANA', 'VEGETAL', 'MIXTO', 'TODO', ['Tofu firme', 'Brocoli', 'Ajo']],
  ['Guiso vegetariano de mote', 'VEGANA/VEGETARIANA', 'VEGETAL', 'MIXTO', 'INVIERNO', ['Mote', 'Zapallo camote', 'Espinaca']],
  ['Lechuga tomate y pepino', 'ENSALADA', 'VEGETAL', 'MIXTO', 'VERANO', ['Lechuga', 'Tomate', 'Pepino']],
  ['Repollo morado con zanahoria', 'ENSALADA', 'VEGETAL', 'MIXTO', 'TODO', ['Repollo morado', 'Zanahoria', 'Limon']],
  ['Betarraga con cilantro', 'ENSALADA', 'VEGETAL', 'MIXTO', 'TODO', ['Betarraga', 'Cilantro', 'Limon']],
  ['Tomate con cebolla morada', 'ENSALADA', 'VEGETAL', 'MIXTO', 'VERANO', ['Tomate', 'Cebolla morada', 'Cilantro']],
  ['Pepino con yogurt natural', 'ENSALADA', 'VEGETAL', 'MIXTO', 'VERANO', ['Pepino', 'Yogurt natural', 'Limon']],
  ['Brocoli con zanahoria', 'ENSALADA', 'VEGETAL', 'MIXTO', 'TODO', ['Brocoli', 'Zanahoria']],
  ['Palta con lechuga', 'ENSALADA', 'VEGETAL', 'MIXTO', 'VERANO', ['Palta', 'Lechuga', 'Limon']],
  ['Rucula con tomate', 'ENSALADA', 'VEGETAL', 'MIXTO', 'VERANO', ['Rucula', 'Tomate']],
  ['Coliflor con perejil', 'ENSALADA', 'VEGETAL', 'MIXTO', 'TODO', ['Coliflor', 'Perejil', 'Limon']],
  ['Espinaca con champinones', 'ENSALADA', 'VEGETAL', 'MIXTO', 'TODO', ['Espinaca', 'Champinones']],
  ['Repollo blanco con manzana', 'ENSALADA', 'VEGETAL', 'MIXTO', 'TODO', ['Repollo blanco', 'Manzana', 'Limon']],
  ['Porotos verdes con tomate', 'ENSALADA', 'VEGETAL', 'MIXTO', 'TODO', ['Porotos verdes', 'Tomate']],
  ['Zanahoria rallada con naranja', 'ENSALADA', 'VEGETAL', 'MIXTO', 'TODO', ['Zanahoria', 'Naranja']],
  ['Acelga con limon', 'ENSALADA', 'VEGETAL', 'MIXTO', 'TODO', ['Acelga', 'Limon']],
  ['Choclo tomate y albahaca', 'ENSALADA', 'VEGETAL', 'MIXTO', 'VERANO', ['Choclo', 'Tomate', 'Albahaca']],
  ['Sopa de verduras de temporada', 'SOPA', 'VEGETAL', 'MIXTO', 'INVIERNO', ['Caldo de verduras', 'Zanahoria', 'Apio', 'Zapallo camote']],
  ['Sopa de pollo con arroz', 'SOPA', 'POLLO', 'MIXTO', 'INVIERNO', ['Trutro de pollo', 'Arroz', 'Zanahoria', 'Apio']],
  ['Sopa minestrone liviana', 'SOPA', 'VEGETAL', 'MIXTO', 'TODO', ['Caldo de verduras', 'Fideos', 'Porotos verdes', 'Tomate']],
  ['Crema de zapallo', 'SOPA', 'VEGETAL', 'MIXTO', 'INVIERNO', ['Zapallo camote', 'Leche descremada', 'Cebolla']],
  ['Consome de ave con verduras', 'SOPA', 'POLLO', 'MIXTO', 'INVIERNO', ['Trutro de pollo', 'Caldo de verduras', 'Zanahoria', 'Apio']],
  ['Crema de verduras verdes', 'CREMAS', 'VEGETAL', 'MIXTO', 'INVIERNO', ['Brocoli', 'Espinaca', 'Leche descremada']],
  ['Manzana asada con canela', 'POSTRES', 'FRUTA', 'MIXTO', 'TODO', ['Manzana', 'Canela']],
  ['Compota de pera', 'POSTRES', 'FRUTA', 'MIXTO', 'TODO', ['Pera', 'Canela']],
  ['Gelatina con fruta', 'POSTRES', 'FRUTA', 'MIXTO', 'TODO', ['Gelatina', 'Pina']],
  ['Yogurt natural con berries', 'POSTRES', 'LACTEO', 'MIXTO', 'TODO', ['Yogurt natural', 'Berries']],
  ['Ensalada de frutas', 'POSTRES', 'FRUTA', 'MIXTO', 'VERANO', ['Platano', 'Naranja', 'Frutilla', 'Durazno']],
];

const existingIngredients = await getJson('ingrediente');
const ingredientByName = new Map(existingIngredients.map((i) => [i.nombreIngrediente.toLowerCase(), i]));
let createdIngredients = 0;

for (const [nombreIngrediente, unidadmedida] of ingredients) {
  const key = nombreIngrediente.toLowerCase();
  if (!ingredientByName.has(key)) {
    const created = await postJson('ingrediente', { nombreIngrediente, unidadmedida });
    ingredientByName.set(key, created);
    createdIngredients += 1;
  }
}

const existingDishes = await getJson('plato');
const dishByName = new Map(existingDishes.map((p) => [p.nombre.toLowerCase(), p]));
let createdDishes = 0;
let updatedDishes = 0;

for (const [nombre, categoria, familia, tipo_corte, temporada] of dishes) {
  const key = nombre.toLowerCase();
  const payload = { nombre, categoria, familia, tipo_corte, temporada, descontinuado: false };

  if (!dishByName.has(key)) {
    const created = await postJson('plato', payload);
    dishByName.set(key, created);
    createdDishes += 1;
  } else {
    const existing = dishByName.get(key);
    if (
      existing.descontinuado ||
      existing.categoria !== categoria ||
      existing.familia !== familia ||
      existing.tipo_corte !== tipo_corte ||
      existing.temporada !== temporada
    ) {
      const updated = await putJson(`plato/${existing._id}`, payload);
      dishByName.set(key, updated);
      updatedDishes += 1;
    }
  }
}

const existingRelations = await getJson('ingredientexplato');
const relationKeys = new Set(
  existingRelations.map((r) => `${String(r.id_plato?._id || r.id_plato)}:${String(r.id_ingrediente?._id || r.id_ingrediente)}`),
);
let createdRelations = 0;

for (const [nombre,,,,, dishIngredients] of dishes) {
  const plato = dishByName.get(nombre.toLowerCase());

  for (const ingredientName of dishIngredients) {
    const ingrediente = ingredientByName.get(ingredientName.toLowerCase());
    if (!ingrediente) throw new Error(`Ingrediente faltante: ${ingredientName}`);

    const key = `${plato._id}:${ingrediente._id}`;
    if (!relationKeys.has(key)) {
      await postJson('ingredientexplato', {
        id_plato: plato._id,
        id_ingrediente: ingrediente._id,
        porcion_neta: 0.12,
        peso_bruto: 0.15,
        rendimiento: 0.8,
      });
      relationKeys.add(key);
      createdRelations += 1;
    }
  }
}

const finalDishes = await getJson('plato');
const activeByCategory = finalDishes
  .filter((p) => p.descontinuado === false)
  .reduce((acc, p) => {
    acc[p.categoria] = (acc[p.categoria] || 0) + 1;
    return acc;
  }, {});

console.log(JSON.stringify({
  createdIngredients,
  createdDishes,
  updatedDishes,
  createdRelations,
  activeByCategory,
}, null, 2));
