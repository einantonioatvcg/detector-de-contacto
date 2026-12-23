# detector-de-contacto

Encuentra correos, teléfonos y redes sociales en texto libre en español, aunque vengan disfrazados: `55/1234/5678`, `55"123n45678`, `55, 1234, 5678`, `55 I234 S678`, `5t5t1k2k3n4b5j6u7c8`, `juan arroba gmail punto com`, `juan(at)gmail.com`, dígitos en emoji. No confunde sueldos, horarios ni fechas con teléfonos.

Sin dependencias. Funciona en el navegador y en Node.

## Uso

Copia `index.js` e `index.d.ts` a tu proyecto, o instálalo:

```sh
npm install github:einantonioatvcg/detector-de-contacto
```

```js
import { detectarContacto, taparContacto } from "detector-de-contacto";

detectarContacto("mi cel es 55 1234 5678"); // ["telefono"]
detectarContacto("del 28/08/2026 al 31/08/2026"); // []
taparContacto("mi cel es 55 1234 5678"); // "mi cel es [dato oculto]"
```

## En un formulario

Para rechazar datos de contacto en un campo de texto libre, con zod:

```js
const comentario = z
  .string()
  .max(2000)
  .refine(
    (texto) => detectarContacto(texto).length === 0,
    "No incluyas correos, teléfonos ni redes sociales.",
  );
```

- **Valida también en el servidor.** La validación del navegador se puede saltar.
- **Pon un límite de largo**, como en cualquier campo. La función aguanta textos largos: 50,000 caracteres tardan, en el peor caso, unas tres décimas de segundo.
- **`red_social` es la regla más amplia:** marca con solo mencionar «Facebook» o «WhatsApp». Si eso te estorba, revisa solo `"correo"` y `"telefono"`.

## Qué cuenta como teléfono

Diez dígitos, con casi cualquier cosa en medio: signos, letras sueltas, comas con espacio o letras que hacen de número. Si empiezan con una lada de México, también partidos en pares, con palabras en medio o escritos con palabras: `55, 12, 34, 56, 78`, `55 de 1234 de 5678`, `cincuenta y cinco 1234 5678`. Solo se dejan pasar:

- **Sueldos y cantidades cerradas:** `10000 a 20000`, `$8,500 a $12,350`, `400, 500 o 1000 piezas`. En cambio, `72051 a 67421 pesos` se marca, porque nadie paga eso. Cerrada quiere decir que termina en 00 o 50; si alrededor se habla de dinero o de piezas, basta con que sea múltiplo de 5, o de 25 si pasa de cuatro cifras.
- **Horarios y tarifas por hora:** `10:30 a 14:30`, `8:00 a.m. a 8:00 p.m.`, `8 a 17, 9 a 18 o 10 a 19`, `8 h $850, 12 h $1,150`.
- **Cédulas y folios,** cuando la palabra va antes: `cédula 8765432, 120 horas`.
- **Fechas y años.**
- **Tallas, edades, días y direcciones,** cuando se reconocen por el orden de los números o por la palabra que los acompaña.

Las ladas vienen de los metadatos de [libphonenumber](https://github.com/google/libphonenumber), de Google, con licencia Apache 2.0.

## Qué se le escapa

- Con ladas de tres dígitos, los grupos que parecen un año: `47, 88, 31, 2016`. Con 33, 55, 56 u 81 al frente sí se marcan.
- Con ladas de tres dígitos, los grupos que parecen cantidades cerradas: `450, 500, 1000`.
- Un número con palabras que se lee también como una cantidad: `cincuenta y cinco mil setecientos cincuenta`.
- Menos de 10 dígitos.

Y marca de más algunas listas que suman 10 dígitos, como `375, 768 y 1280`, y folios como `S512345678`.

`taparContacto` tapa menos de lo que se detecta: «mándame algo a mi gmail» se marca, pero no se tapa.

## Pruebas

```sh
npm test
```

## Licencia

[MIT](LICENSE). Úsalo, cópialo y cámbialo como quieras.
