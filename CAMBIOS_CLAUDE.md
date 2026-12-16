# Configurador 3D realista: qué se agregó

- `src/data/products.js`: catálogo con 10 cuerpos, 5 telas (incluye fibra natural), cierres, correas y stock de ejemplo. Los precios salen de la hoja "Precios por pieza", y los marcados `provisorio: true` faltan confirmar.
- `src/store/bagStore.js`: selección en zustand. Corrige sola cualquier combinación que no exista o no tenga stock. También calcula el precio.
- `src/three/fabrics.js`: telas PBR (PU, napa, gamuza, croco, lona, rafia), herrajes dorados y estudio de luz. En `TEXTURAS_REALES` se cargan las fotos escaneadas de las telas.
- `src/three/buildBag.js`: un único generador 3D para todos los cuerpos. La forma sale de `forma` en products.js, así que un cuerpo nuevo se suma desde los datos.
- `src/components/*`: paso a paso (cuerpo → tela → cierre → correa → resumen), visor 3D (R3F, dibuja solo cuando hace falta) y resumen de precio.
- Los `public/models/*.glb` vacíos no se usan. Cuando haya modelos de un modelador, se pueden cargar en lugar del generador.

Probar: `npm install` y después `npm run dev`.

## Segunda tanda (pedido de Flia)
- Cierres: se sacó la lengüeta que dejaba la boca abierta. Ahora están "Broche interior" (la boca queda cerrada y los laterales se pliegan), "Tapa con broche" (solapa con broche giratorio píxel) y las dos combinadas con cierre.
- Tela jean (denim en sarga, con costura ocre de contraste y cantos gastados).
- Correas: asas integradas con tachas (cosidas al cuerpo, fijas) y cadena con tela.
- Arrugas y pliegues en todos los cuerpos, más marcados en telas blandas (jean, lona, gamuza) y menos en croco o rafia. Se regulan con `forma.arrugas` en products.js.

## Tercera tanda
- Web con fondo claro y la paleta de marca (crema, camel, oliva, cacao; Crimson Text + Montserrat). Se sacó el violeta.
- Arrugas mucho más sutiles.
- Broche píxel: pestaña corta que pasa por arriba de la boca. La boca queda cerrada del todo y los laterales se pliegan hacia adentro.
- Formas más redondeadas: esquinas, base y paneles más abombados. Los vivos en las esquinas solo quedan en los cuerpos armados.

## Quinta tanda: correas colgadas y doble correa
- Las correas largas (hombro, bandolera, tejida, cadenas) se muestran con la cartera colgada de un perchero de madera: la correa sube desde las argollas con una caída leve en cada tramo (simulación con el peso de la correa).
- Se puede sumar una segunda correa: una "corta" (asas de mano, asa corta, integradas, muñequera) + una "larga". Nuevo campo `grupo` en CORREAS y `correa2` en la selección; `segundaPosible()` valida cuerpo, talle y stock. El precio de las dos se suma en el resumen.
- Se agregó el asa corta como opción en Pocket, Baguette, Shoulder y Bandolera para que esos cuerpos también puedan llevar dos correas.

## Sexta tanda: cada pieza aparece en su paso
- Pasos Cuerpo y Tela: la cartera se ve sin cierre ni broche y sin argollas. El cierre aparece en el paso Cierre; las argollas y la correa, en el paso Correa.
- Solo se dibujan las argollas laterales si la correa elegida se engancha ahí (asas de mano e integradas no las llevan; la muñequera usa una sola).
- Correa colgada: se sacó el perchero de madera; la cartera cuelga de un gancho invisible con la correa redondeada arriba, algo de profundidad y más caída en cada tramo. Vista de 3/4 en el paso Correa.
