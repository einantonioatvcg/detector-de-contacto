import assert from "node:assert/strict";
import { test } from "node:test";
import { CASOS, CASOS_MASCARA } from "./casos.js";
import { detectarContacto, taparContacto } from "./index.js";

for (const [texto, esperado] of CASOS) {
  test(`detectarContacto(${JSON.stringify(texto)})`, () => {
    assert.deepEqual(detectarContacto(texto).sort(), [...esperado].sort());
  });
}

for (const [texto, esperado] of CASOS_MASCARA) {
  test(`taparContacto(${JSON.stringify(texto)})`, () => {
    assert.equal(taparContacto(texto), esperado);
  });
}

test("nada se tapa sin que detectarContacto lo marque", () => {
  for (const [texto] of [...CASOS, ...CASOS_MASCARA]) {
    if (taparContacto(texto) !== texto) assert.notDeepEqual(detectarContacto(texto), [], texto);
  }
});

test("una letra con acento cuenta como letra: «igó» no es «ig»", () => {
  assert.deepEqual(detectarContacto("se fatigó, igó"), []);
});

for (const pedazo of ["a", "1", "a.", "1 ", "a ", " ", "a@", "@a.", "1/", "(", "a arroba ", "whats ", "5S", "5-n", "55--", "55 I", "I", "5t", "5 t ", "5 t", "cinco ", "mil ", "treinta y ", "cincuenta y cinco "]) {
  test(`50,000 caracteres de ${JSON.stringify(pedazo)} salen en menos de medio segundo`, () => {
    const texto = pedazo.repeat(50_000 / pedazo.length);
    const inicio = performance.now();
    detectarContacto(texto);
    taparContacto(texto);
    assert.ok(performance.now() - inicio < 500);
  });
}

test("tapar otro dato no convierte en teléfono lo que quedó junto", () => {
  const texto = "28/08/2026é5678 2015 arroba gmail";
  assert.deepEqual(detectarContacto(texto), ["correo"]);
  assert.equal(taparContacto(texto), "28/08/2026é5678 [dato oculto]");
});

for (const texto of [
  "55 treinta 1234 56",
  "55, treinta, 12, 34, 56",
  "cobro 44215-67890 al mes",
  "cobro de 44215 a 67890",
  "55 h 1234 h 5678",
  "55 a.m. 1234 p.m. 5678",
  "55, 12, 34, 56, 78 años",
  "lada 442 número 123 y 4567",
  "cédula 55, 1234, 5678"
]) {
  test(`las excepciones no dejan pasar: ${texto}`, () => {
    assert.deepEqual(detectarContacto(texto), ["telefono"]);
  });
}

// Teléfonos con letras o signos en medio, y lo que se les parece sin serlo.
for (const [texto, esperado] of [
  ['Ana López 55"123n45678', "Ana López [dato oculto]"],
  ["55a1234b5678", "[dato oculto]"],
  ["55x1234x5678", "[dato oculto]"],
  ["55 1234n5678", "[dato oculto]"],
  ["55´1234´5678", "[dato oculto]"],
  ['son 400 55"123n45678', "son 400 [dato oculto]"],
  ['+52 55"123n45678', "+52 [dato oculto]"],
  ['+52-55"123n45678', "+52-[dato oculto]"],
  // Varios signos seguidos
  ["55--n1234n5678", "[dato oculto]"],
  ["55--n1234--n5678", "[dato oculto]"],
  ["55//1234//5678", "[dato oculto]"],
  ["55**1234**5678", "[dato oculto]"],
  ["55,-1234,-5678", "[dato oculto]"],
  ["(55) 123n45678", "([dato oculto]"],
  ["55n1234n5678--2020", "[dato oculto]--2020"],
  // Letras que parecen números
  ["55 I234 S678", "[dato oculto]"],
  ["cel 55 l234 5678 gracias", "cel [dato oculto] gracias"],
  ["5S 1234 5678", "[dato oculto]"],
  ["55 123E 5678", "[dato oculto]"],
  ["55I2345678", "[dato oculto]"],
  ["55-I234-S678", "[dato oculto]"],
  ["55 - I234 - S678", "[dato oculto]"],
  ["442 I23 4567", "[dato oculto]"],
  ["55 |234 5678", "[dato oculto]"],
  ["55 12O4 56Z8", "[dato oculto]"],
  // Letras sueltas entre los números
  ["55 5345 4556", "[dato oculto]"],
  ["54 t 485 452 t 78", "[dato oculto]"],
  ["55 t 1234 5678", "[dato oculto]"],
  ["54 t485 452t 78", "[dato oculto]"],
  ["5t5t4k3k1n3b2j1u7c2", "[dato oculto]"],
  ["5 t 5 t 4 k 3 k 1 n 3 b 2 j 1 u 7 c 2", "[dato oculto]"],
  ["marca al 55t43k13n21u72 hoy", "marca al [dato oculto] hoy"],
  // Letras comunes sueltas
  ["55 y 1234 y 5678", "[dato oculto]"],
  ["55 o 1234 a 5678", "[dato oculto]"],
  ["442 x 123 x 4567", "[dato oculto]"],
  ["55 h 1234 m 5678", "[dato oculto]"],
  // Comas, diagonales y otros signos con espacios
  ["55, 1234, 5678", "[dato oculto]"],
  ["55 / 1234 / 5678", "[dato oculto]"],
  ["55 | 1234 | 5678", "[dato oculto]"],
  ["55, 1234 y 5678", "[dato oculto]"],
  ["55:1234:5678", "[dato oculto]"],
  ["55$1234$5678", "[dato oculto]"],
  ['55 " 1234 " 5678', "[dato oculto]"],
  // Partidos de cualquier forma, si empiezan con una lada de México
  ["55, 12, 34, 56, 78", "[dato oculto]"],
  ["55 y 12 y 34 y 56 y 78", "[dato oculto]"],
  ["55, 12 34, 56 78", "[dato oculto]"],
  ["33 / 12 / 34 / 56 / 78", "[dato oculto]"],
  ["442, 12, 34, 56, 7", "[dato oculto]"],
  ["99, 91, 23, 45, 67", "[dato oculto]"],
  ["5, 5, 1, 2, 3, 4, 5, 6, 7, 8", "[dato oculto]"],
  ["S5, 12, 34, 56, 78", "[dato oculto]"],
  ["55, 12, 34, 56, 78 pesos", "[dato oculto] pesos"],
  ["55:12:34:56:78", "[dato oculto]"],
  ["91, 83, 77, 51, 39", "[dato oculto]"],
  ["33, 1200, 3400", "[dato oculto]"],
  // Con palabras en medio
  ["55 de 1234 de 5678", "[dato oculto]"],
  ["55 luego 1234 luego 5678", "[dato oculto]"],
  ["lada 55 número 1234 y 5678", "lada [dato oculto]"],
  ["442 después 123 después 4567", "[dato oculto]"],
  ["55 de 12 de 34 de 56 de 78", "[dato oculto]"],
  ["55 punto 12 punto 34 punto 5678", "[dato oculto]"],
  // Números escritos con palabras
  ["cincuenta y cinco 1234 5678", "[dato oculto]"],
  ["mi cel: Cincuenta y cinco, doce, treinta y cuatro, cincuenta y seis, setenta y ocho, gracias", "mi cel: [dato oculto], gracias"],
  ["cinco cinco uno dos tres cuatro cinco seis siete ocho", "[dato oculto]"],
  ["CINCO CINCO 1234 CINCO SEIS SIETE OCHO", "[dato oculto]"],
  ["55 mil doscientos treinta y cuatro 5678", "[dato oculto]"],
  ["treinta y tres 12 veintitrés 45 67", "[dato oculto]"],
  ["cuatro cuatro dos ciento veintitrés 4567", "[dato oculto]"],
  ["55 doce 34 dieciseis 78", "[dato oculto]"],
  ["cincuenta y cinco I234 S678", "[dato oculto]"],
  // Con 33, 55, 56 u 81 al frente, los grupos cerrados no son un sueldo
  ["55, 1200, 3400", "[dato oculto]"],
  ["33 y 1500 y 2000", "[dato oculto]"],
  ["55, 1200, 3400 pesos", "[dato oculto] pesos"],
  ["55 de 1200 de 3400", "[dato oculto]"],
  ["55, 10, 20, 30, 40", "[dato oculto]"],
  // Ni un grupo suelto que parece año es una fecha
  ["81, 221, 5, 2076", "[dato oculto]"],
  ["55, 123, 4, 2026", "[dato oculto]"],
  ["442, 123, 2076", "[dato oculto]"],
  // Sueldos que no lo son: no son cantidades cerradas
  ["sueldo de 72051 a 67421", "sueldo de [dato oculto]"],
  ["sueldo de 72051 a 67421 pesos semanales", "sueldo de [dato oculto] pesos semanales"],
  ["$72051 a $67421", "$[dato oculto]"],
  ["de $72,051 a $67,421", "de $[dato oculto]"],
  ["$72051 - 67421 pesos", "$[dato oculto] pesos"],
  ["bono de 5512 o 345678", "bono de [dato oculto]"],
  ["pago 55, 1234 y 5678 pesos", "pago [dato oculto] pesos"],
  ["pago 55, 1230 y 5675 pesos", "pago [dato oculto] pesos"],
  // Más letras por números
  ["55 123A 5678", "[dato oculto]"],
  ["55 12T4 56G8", "[dato oculto]"],
  ["55 a234 567b", "[dato oculto]"],
  ["44Z 123 4567", "[dato oculto]"],
  ["S512345678", "[dato oculto]"],
  // Grupos solo de letras
  ["SS 1234 5678", "[dato oculto]"],
  ["55 IZE4 SSOO", "[dato oculto]"],
  ["BI, 1234, 5678", "[dato oculto]"],
  // Las dos cosas juntas
  ['55"I23n45678', "[dato oculto]"],
  ["55--nI234--nS678", "[dato oculto]"],
]) {
  test(`teléfono disfrazado: ${texto}`, () => {
    assert.deepEqual(detectarContacto(texto), ["telefono"]);
    assert.equal(taparContacto(texto), esperado);
  });
}

for (const texto of [
  "Ganancias de $4,000 a $10,000 semanales",
  "de 10,000a15,000 pesos",
  "$10,000a$15,000",
  "400, 500, 800 o hasta 1,000 piezas por semana",
  "Medio tiempo (4 horas diarias), $10 por unidad",
  "de 10:00a14:00 y de 16:00a20:00",
  "caja de 30x40x50, pantalla 1080x1920",
  'monitor de 27" y 1440p',
  "del 10/11/26y11/11/26",
  "el 28/08/2026y5678",
  "del 2026-08-28y552020",
  "400, 500 o 1000 piezas",
  "entre 100 y 200 o 3000 pesos",
  "de 20 a 3000 y 4000",
  "100-200pzs/$3000",
  "$10,000-$15,000 y $10,000--$150,000",
  "música de los 80s 90s 2000",
  "Galaxy S20 A52 2020",
  "tallas 32B 34B 36B 38B",
  "tallas 2S 3S 4S 5S 6S",
  "garrafas de 1l 2l 3l 4l 5l",
  "los 12345678 y solo 551234",
  // Dinero
  "sueldo de 10000 a 20000",
  "de 10000 a 20000 pesos",
  "$10,000 a $20,000",
  "10,500 a 12,350 semanales",
  "de $10,500.00 a $12,350.00",
  "$18,750 a $21,375",
  "Pagamos 120, 135 y 1480",
  "Producción 420, 580 o 1250 piezas",
  "sueldo de 10000 - 12000 semanales",
  "Sueldo: 10500-12300 pesos",
  "$10500 - 12300",
  "bonos de $350, 420 y 1280",
  "bonos de 350, 420 y 1280 pesos",
  "350, 420, 1280 o 1510 pesos",
  "pagan 120 o 135 o 1480 semanales",
  "$350, $420 y $1280",
  "ganas 10,350 y 12480",
  // Horas
  "de 8.00-14.00 y 15.00-19.00",
  "10.00 - 14.00 - 16.00 - 20.00",
  "10:30 a 14:30 y 1645 a 2015",
  "lunes 10:00 a 14:00, martes 16:00 a 20:00",
  "de 9 a 14 y de 16 a 19, 6 días",
  "horario 8 a 17, 9 a 18 o 10 a 19",
  "turnos 22 a 6, 14 a 22 y 23 a 7",
  // Tallas, días, edades y grupos
  "tallas 28, 30, 32, 34 y 36",
  "tallas 32, 34, 28, 30 y 36",
  "33, 34, 35, 36 y 37",
  "tallas 34, 32, 28, 30, 40 y 38",
  "equipos de 46, 19, 47, 32 y 43 personas",
  "33 personas en 1200 metros y 3500 cajas",
  "Calle 60 #194 x 79 y 107, 97000 Mérida",
  "Av. 41 #1652 x 92 y 33, 48881 Mérida",
  "38, 36, 34, 32 y 30",
  "días 22, 24, 28, 30 y 31",
  "grupos de 25, 30, 20, 15 y 40 personas",
  "edades: 25, 38, 42, 31 y 29",
  "55 personas en 1200 metros y 3500 cajas",
  "11, 23, 45, 67 y 89",
  "cédula 12345678. 20 años de experiencia",
  "Turno de 8:00 a.m. a 8:00 p.m. $1,150",
  "Turnos: 8:00 a.m. a 8:00 p.m. o 8:00 p.m. a 8:00 a.m.",
  "8 a.m. a 4 p.m. $900, 8 a.m. a 8 p.m. $1,200",
  "a las 8:00 a.m., 2:00 p.m., 8:00 p.m. y 2:00 a.m.",
  "7 a.m. 98, 2 p.m. 145, 9 p.m. 132",
  "Tarifas: 8 h $850, 12 h $1,150",
  "Mis tarifas: 8 h $900, 12 h $1,200, 24 h $2,000",
  "8 h: 850, 12 h: 1150, 24 h: 1900",
  "8h/$900, 12h/$1200",
  "8h:900 12h:1200",
  "8 h $900 y 12 h $1,200",
  "cédula 8765432, 120 horas de curso",
  "Cédula 6641234 y 120 horas de práctica",
  "cédula 9876543. 2015 a 2020 en el hospital",
  "personas de 56, 68, 74, 82 y 95 años",
  "T36.5 S94 G98",
  "P: 72 R: 18 T: 36.5 G: 110",
  "Mis tarifas son 680, 780 y 1280",
  "Tarifa por turno: 680, 780 y 1280",
  "Gasté 328 de gasas, 145 de jabón y 1289 de comida",
  "de 8 a 14 por 680 más 1200",
  "Son 12,480 y 11,975 en dos partes",
  "+10000 - 12000 al mes",
  "Del 22 al 26 de 9 a 18 por 980",
  "del 22 al 24 a 980 y del 26 a 780",
  // Fechas y años
  "31/10/2026 al 15/11/2026",
  "del 31/10/26 al 15/11/26",
  "33 vacantes en 2026 y 2027",
  "tengo 55, 12/08/2026",
  "33, 2019 y 2020",
  // Cantidades con palabras
  "sueldo de diez mil a veinte mil pesos",
  "de diez mil quinientos a doce mil trescientos cincuenta",
  "de ocho mil a 9 mil y 10 mil",
  "8 mil a 9 mil semanales",
  "uno o dos turnos de ocho horas, de lunes a viernes, con tres descansos",
  "somos cinco personas, dos supervisores y 33 cajas de 1200 piezas",
  "$55, $1200 y $3400",
  "turno 12, 28/08/2026",
  "el 15, 2024 y 2025",
  "SE 12345678",
  "El 12345678",
  "la versión 745b819 (2026)",
  "10ene2026-15feb2026",
  "Calle 5 de Mayo 120, Int. 4B, CP 06000",
  "400 500 o 1000 piezas",
  "de 100 a 200 y 3000",
  "entre 20 y 3000 o 4000",
  "medidas 100 x 200 x 3000",
  "10x20x30x40x50",
  "10 h 12 h 14 h 16 h 18 h",
  "200g 300g 4000",
  "pesas de 10 g 20 g 30 g 40 g 50",
  "tallas 32B 34B 36B 38B 40B",
  "id 9b1d4b4d-3b7d-4b1d-9b2d-2b0d7b3dcb6d",
  "https://ejemplo.com/p/5a4b67c8901d2",
  "RFC LOAA850101AB1, CURP LOAA850101MDFPNN09",
]) {
  test(`no es teléfono: ${texto}`, () => {
    assert.deepEqual(detectarContacto(texto), []);
    assert.equal(taparContacto(texto), texto);
  });
}

test("un anuncio completo: solo se tapa el teléfono", () => {
  const anuncio = (telefono) => `TRABAJO DESDE CASA: EMPAQUE DE PRODUCTOS

¡Esta oportunidad es para ti!

Ana López ${telefono}

Medio tiempo (4 horas diarias).
Pago por pieza terminada ($10 por unidad).
Ganancias aproximadas de $4,000 a $10,000 semanales (según productividad).
Producción estimada: 400, 500, 800 o hasta 1,000 piezas por semana.`;
  assert.deepEqual(detectarContacto(anuncio('55"123n45678')), ["telefono"]);
  assert.equal(taparContacto(anuncio('55"123n45678')), anuncio("[dato oculto]"));
});
