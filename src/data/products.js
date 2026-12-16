// Catálogo de Pick Up Bag: cuerpos, telas, cierres y correas.
// Precios: hoja "Precios por pieza" de PickUpBag_presupuesto_2027.xlsx (ARS, ene-2027).
// Lo marcado con `provisorio: true` NO está en esa hoja todavía: es un precio sugerido para revisar.
// `forma` describe la silueta 3D (medidas en cm). El visor 3D arma la cartera a partir de estos números,
// así que para sumar un cuerpo nuevo alcanza con agregarlo acá.

export const PASOS = [
  { id: 'cuerpo', nombre: 'Cuerpo' },
  { id: 'tela', nombre: 'Tela y color' },
  { id: 'cierre', nombre: 'Cierre' },
  { id: 'correa', nombre: 'Correa' },
  { id: 'resumen', nombre: 'Resumen' },
]

export const RECARGO_TALLE = { S: 0, M: 4000, L: 4000 }

export const CUERPOS = [
  {
    id: 'tote', nombre: 'Tote / Shopper', linea: 'clásico', precio: 32000,
    descripcion: 'Amplia y funcional para todos los días. La L lleva notebook de 14".',
    talles: { S: { ancho: 26, alto: 20, fuelle: 10 }, M: { ancho: 32, alto: 26, fuelle: 12 }, L: { ancho: 38, alto: 30, fuelle: 14 } },
    forma: { rc: 0.4, anchoTop: 0.86, fuelleTop: 0.8, bombeo: 0.7, bocaCurva: 0.7, pies: true, pasadores: true, arrugas: 0.6, tapa: { tipo: 'recta', largo: 0.38 } },
    cierres: ['interior', 'tapa', 'cierre', 'cierre_interior', 'cierre_tapa'], correas: ['mano', 'integrada', 'bandolera', 'tejida', 'cadena_tela'],
  },
  {
    id: 'mini', nombre: 'Mini bag', linea: 'tendencia', precio: 24000, provisorio: true,
    descripcion: 'Chiquita y armada, con asa corta de mano. Para salir con lo justo.',
    talles: { S: { ancho: 16, alto: 12, fuelle: 7 }, M: { ancho: 19, alto: 14, fuelle: 8 }, L: { ancho: 22, alto: 16, fuelle: 9 } },
    forma: { rc: 0.48, anchoTop: 0.92, fuelleTop: 0.88, bombeo: 0.45, bocaCurva: 0.4 },
    cierres: ['interior', 'tapa', 'cierre', 'cierre_interior', 'cierre_tapa'], correas: ['asa', 'bandolera', 'cadena', 'cadena_tela'],
  },
  {
    id: 'pocket', nombre: 'Pocket', linea: 'tendencia', precio: 20000, provisorio: true,
    descripcion: 'Porta celular vertical para llevar cruzado. Manos libres.',
    talles: { S: { ancho: 11, alto: 17, fuelle: 3.5 }, M: { ancho: 12, alto: 19, fuelle: 4 }, L: { ancho: 13.5, alto: 21, fuelle: 4.5 } },
    forma: { rc: 0.6, anchoTop: 0.96, fuelleTop: 0.9, bombeo: 0.15, solapa: { tipo: 'curva', largo: 0.38 } },
    cierres: ['tapa', 'cierre_tapa'], correas: ['bandolera', 'tejida', 'cadena', 'cadena_tela', 'asa'],
  },
  {
    id: 'hobo', nombre: 'Hobo', linea: 'tendencia', precio: 31000, provisorio: true,
    descripcion: 'Medialuna suave que se adapta al cuerpo. Se lleva al hombro.',
    talles: { S: { ancho: 28, alto: 18, fuelle: 8 }, M: { ancho: 34, alto: 21, fuelle: 9 }, L: { ancho: 40, alto: 24, fuelle: 10 } },
    forma: { rc: 0.95, anchoTop: 0.9, fuelleTop: 0.55, bombeo: 0.9, blando: 0.6, bocaCurva: 3.2, baseCurva: 5, panza: 0.06, arrugas: 1 },
    cierres: ['interior', 'cierre', 'cierre_interior'], correas: ['hombro', 'integrada', 'bandolera', 'tejida', 'cadena_tela'],
  },
  {
    id: 'baguette', nombre: 'East-West', linea: 'tendencia', precio: 28000,
    descripcion: 'Baguette alargada y baja, minimalista. Bajo el brazo o cruzada.',
    talles: { S: { ancho: 24, alto: 12, fuelle: 5 }, M: { ancho: 28, alto: 14, fuelle: 6 }, L: { ancho: 32, alto: 16, fuelle: 7 } },
    forma: { rc: 0.7, anchoTop: 0.95, fuelleTop: 0.82, bombeo: 0.45, bocaCurva: 0.3 },
    cierres: ['interior', 'tapa', 'cierre', 'cierre_interior', 'cierre_tapa'], correas: ['hombro', 'bandolera', 'cadena', 'cadena_tela', 'asa'],
  },
  {
    id: 'shoulder', nombre: 'Cartera de hombro', linea: 'clásico', precio: 30000, provisorio: true,
    descripcion: 'Tamaño intermedio, líneas limpias y base curva con aire noventoso.',
    talles: { S: { ancho: 22, alto: 15, fuelle: 6 }, M: { ancho: 26, alto: 18, fuelle: 7 }, L: { ancho: 30, alto: 20, fuelle: 8 } },
    forma: { rc: 0.65, anchoTop: 0.9, fuelleTop: 0.8, bombeo: 0.6, baseCurva: 2.2, arrugas: 0.8, tapa: { tipo: 'recta', largo: 0.62 } },
    cierres: ['interior', 'tapa', 'cierre', 'cierre_interior', 'cierre_tapa'], correas: ['hombro', 'bandolera', 'cadena', 'cadena_tela', 'asa'],
  },
  {
    id: 'bandolera', nombre: 'Bandolera', linea: 'clásico', precio: 29000,
    descripcion: 'Chica, con solapa curva y broche píxel al frente. Para llevar cruzada.',
    talles: { S: { ancho: 18, alto: 14, fuelle: 5 }, M: { ancho: 22, alto: 16, fuelle: 6 }, L: { ancho: 26, alto: 19, fuelle: 7 } },
    forma: { rc: 0.55, anchoTop: 0.95, fuelleTop: 0.9, bombeo: 0.45, solapa: { tipo: 'curva', largo: 0.62 } },
    cierres: ['tapa', 'cierre_tapa'], correas: ['bandolera', 'tejida', 'cadena', 'cadena_tela', 'asa'],
  },
  {
    id: 'satchel', nombre: 'Satchel', linea: 'clásico', precio: 34000, provisorio: true,
    descripcion: 'Estructurada, con solapa recta y asa corta. Eleva un look de oficina.',
    talles: { S: { ancho: 22, alto: 16, fuelle: 8 }, M: { ancho: 26, alto: 19, fuelle: 10 }, L: { ancho: 30, alto: 22, fuelle: 11 } },
    forma: { rc: 0.3, anchoTop: 0.9, fuelleTop: 0.85, bombeo: 0.35, pies: true, solapa: { tipo: 'recta', largo: 0.55 } },
    cierres: ['tapa', 'cierre_tapa'], correas: ['asa', 'bandolera', 'tejida'],
  },
  {
    id: 'bucket', nombre: 'Slouchy / Bucket', linea: 'tendencia', precio: 30000,
    descripcion: 'Saquito de base ovalada y caída blanda, estética relajada.',
    talles: { S: { ancho: 18, alto: 20, fuelle: 12 }, M: { ancho: 22, alto: 24, fuelle: 14 }, L: { ancho: 26, alto: 28, fuelle: 16 } },
    forma: { rc: 0.98, anchoTop: 0.94, fuelleTop: 0.86, bombeo: 0.5, blando: 1, pies: true, pasadores: true, arrugas: 1 },
    cierres: ['interior', 'tapa', 'cierre', 'cierre_interior', 'cierre_tapa'], correas: ['mano', 'integrada', 'bandolera', 'tejida', 'cadena', 'cadena_tela'],
    restricciones: { cadena: ['S'], tejida: ['M', 'L'] },
  },
  {
    id: 'clutch', nombre: 'Clutch / Sobre', linea: 'fiesta', precio: 22000, provisorio: true,
    descripcion: 'Sobre de mano para la noche, con solapa en pico. Correa opcional.',
    talles: { S: { ancho: 22, alto: 13, fuelle: 2.5 }, M: { ancho: 26, alto: 15, fuelle: 3 }, L: { ancho: 30, alto: 17, fuelle: 3.5 } },
    forma: { rc: 0.9, anchoTop: 1, fuelleTop: 0.8, bombeo: 0.15, solapa: { tipo: 'sobre', largo: 0.78 } },
    cierres: ['tapa', 'cierre_tapa'], correas: ['ninguna', 'munequera', 'cadena', 'cadena_tela'],
  },
]

// acabado = cómo se ve en 3D (pu, napa, gamuza, croco, lona, rafia)
export const TELAS = [
  { id: 'lona', nombre: 'Lona canvas', detalle: 'Lavable, 12 oz, mate', precio: 9000, acabado: 'lona', colores: ['arena', 'oliva', 'crudo', 'cacao'] },
  { id: 'pu', nombre: 'Ecocuero PU', detalle: 'Grano fino, brillo suave', precio: 14000, acabado: 'pu', colores: ['camel', 'cacao', 'arcilla', 'negro', 'manteca', 'tomate'] },
  { id: 'gamuza', nombre: 'Gamuza / croco', detalle: 'Gamuza sintética o croco grabado', precio: 18000, colores: ['siena', 'oliva', 'aguamarina', 'cacao'], acabados: { siena: 'gamuza', oliva: 'gamuza', aguamarina: 'croco', cacao: 'croco' } },
  { id: 'napa', nombre: 'Cuero napa', detalle: 'Cuero vacuno, poro natural', precio: 38000, acabado: 'napa', colores: ['camel', 'suela', 'negro'] },
  { id: 'jean', nombre: 'Jean', detalle: 'Denim 12 oz, costura contraste', precio: 12000, provisorio: true, acabado: 'jean', colores: ['jean_medio', 'jean_oscuro', 'jean_claro'] },
  { id: 'rafia', nombre: 'Fibra natural', detalle: 'Rafia tejida a mano', precio: 16000, provisorio: true, acabado: 'rafia', colores: ['natural', 'crudo', 'cacao'] },
]

export const COLORES = {
  camel: { nombre: 'Camel', hex: '#B88A5A' }, arcilla: { nombre: 'Arcilla', hex: '#C9A08E' }, oliva: { nombre: 'Oliva', hex: '#6B7348' },
  arena: { nombre: 'Arena', hex: '#DCC9A8' }, cacao: { nombre: 'Cacao', hex: '#3B2A20' }, negro: { nombre: 'Negro', hex: '#1E1B1A' },
  crudo: { nombre: 'Crudo', hex: '#EFE6D4' }, suela: { nombre: 'Suela', hex: '#8A5A32' }, tomate: { nombre: 'Rojo tomate', hex: '#C8432F' },
  manteca: { nombre: 'Amarillo manteca', hex: '#E9D08A' }, aguamarina: { nombre: 'Aguamarina', hex: '#3E9C96' }, siena: { nombre: 'Siena tostado', hex: '#B8643E' },
  natural: { nombre: 'Natural', hex: '#D8C08E' },
  jean_claro: { nombre: 'Jean claro', hex: '#7E9CC4' }, jean_medio: { nombre: 'Jean medio', hex: '#4F6E9C' }, jean_oscuro: { nombre: 'Jean oscuro', hex: '#26385A' },
}

// Todos dejan la cartera cerrada. "tapa" en un cuerpo que ya tiene solapa cuesta menos (precioConSolapa).
export const CIERRES = [
  { id: 'interior', nombre: 'Broche píxel', detalle: 'Pestaña con broche imantado: la boca queda cerrada y se forman los pliegues laterales', precio: 5000 },
  { id: 'tapa', nombre: 'Tapa con broche', detalle: 'Solapa con broche giratorio píxel', precio: 8000, precioConSolapa: 5000, provisorio: true },
  { id: 'cierre', nombre: 'Cierre metálico', detalle: 'Dientes n.º 5, tirador píxel', precio: 6500 },
  { id: 'cierre_interior', nombre: 'Cierre + broche píxel', detalle: 'Cierre en la boca y pestaña con broche píxel', precio: 9500 },
  { id: 'cierre_tapa', nombre: 'Cierre + tapa con broche', detalle: 'Cierre en la boca y solapa con broche giratorio', precio: 12500, precioConSolapa: 9500, provisorio: true },
]

// largo en cm (el más corto de la regulación) y estilo para el 3D
// grupo: se puede sumar una correa 'corta' (de mano) y una 'larga' (hombro / cruzada) a la vez
export const CORREAS = [
  { id: 'mano', nombre: '2 asas de mano', detalle: '45 cm, caída 14 cm', precio: 6000, estilo: 'asas', grupo: 'corta' },
  { id: 'asa', nombre: 'Asa corta', detalle: '30 cm, rolliza con alma', precio: 5000, provisorio: true, estilo: 'rolliza', largo: 30, grupo: 'corta' },
  { id: 'hombro', nombre: 'Corta de hombro', detalle: '55 cm, plana', precio: 7000, provisorio: true, estilo: 'plana', largo: 55, grupo: 'larga' },
  { id: 'bandolera', nombre: 'Bandolera regulable', detalle: '90 a 120 cm', precio: 9000, estilo: 'plana', largo: 90, grupo: 'larga' },
  { id: 'tejida', nombre: 'Ancha tejida', detalle: '4 cm, 80 a 115 cm', precio: 11000, estilo: 'tejida', largo: 80, grupo: 'larga' },
  { id: 'cadena', nombre: 'Cadena dorada', detalle: 'Eslabón 10 mm, 110 cm, con hombrera', precio: 14000, estilo: 'cadena', largo: 110, grupo: 'larga' },
  { id: 'cadena_tela', nombre: 'Cadena con tela', detalle: 'Cadena entrelazada con una tira de tu tela', precio: 16000, provisorio: true, estilo: 'cadena_tela', largo: 100, grupo: 'larga' },
  { id: 'integrada', nombre: 'Asas integradas con tachas', detalle: 'Cosidas al cuerpo de abajo hacia arriba, caída 24 cm (fijas)', precio: 12000, provisorio: true, estilo: 'integrada', grupo: 'corta' },
  { id: 'munequera', nombre: 'Muñequera', detalle: 'Lazo de 20 cm', precio: 4000, provisorio: true, estilo: 'munequera', largo: 20, grupo: 'corta' },
  { id: 'ninguna', nombre: 'Sin correa', detalle: 'Se lleva en la mano', precio: 0, estilo: 'ninguna' },
]

// STOCK DE EJEMPLO (reemplazar por el real). Clave: tela:color -> unidades (cuerpos completos que se pueden cortar).
// Lo que tenga 0 se muestra "sin stock" y no se puede elegir.
export const STOCK_TELAS = {
  'lona:arena': 25, 'lona:oliva': 12, 'lona:crudo': 0, 'lona:cacao': 9,
  'pu:camel': 18, 'pu:cacao': 11, 'pu:arcilla': 5, 'pu:negro': 22, 'pu:manteca': 7, 'pu:tomate': 4,
  'gamuza:siena': 6, 'gamuza:oliva': 3, 'gamuza:aguamarina': 5, 'gamuza:cacao': 8,
  'napa:camel': 4, 'napa:suela': 2, 'napa:negro': 6,
  'jean:jean_claro': 9, 'jean:jean_medio': 14, 'jean:jean_oscuro': 6,
  'rafia:natural': 10, 'rafia:crudo': 6, 'rafia:cacao': 0,
}
export const STOCK_PIEZAS = { interior: 40, tapa: 30, cierre: 35, cierre_interior: 30, cierre_tapa: 25, cadena_tela: 8, integrada: 10, mano: 20, asa: 15, hombro: 15, bandolera: 30, tejida: 12, cadena: 8, munequera: 10, ninguna: 999 }
