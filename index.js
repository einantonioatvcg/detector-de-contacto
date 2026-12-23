const MARCA = "[dato oculto]";

// Límite de palabra que cuenta las letras con acento; el \b de JavaScript no.
const INICIO = String.raw`(?<![\p{L}\p{N}_])`;
const FIN = String.raw`(?![\p{L}\p{N}_])`;

// Un solo carácter, el último antes de la arroba. Buscar aquí el usuario completo
// («+») recorre el mismo tramo una vez por letra: 50,000 letras tardaban segundos.
// Para saber si hay correo basta uno; taparCorreos recupera el resto.
const USUARIO = "[A-Za-z0-9._%+-]";
const ES_DE_USUARIO = new RegExp(USUARIO);
const ARROBA = String.raw`(?:@|\(at\)|\[at\]|\(arroba\)|\[arroba\])`;

// Formas de correo que se detectan y también se tapan.
const CORREOS = [
  // juan@gmail.com
  new RegExp(String.raw`${USUARIO}@[A-Za-z0-9.-]+\.[A-Za-z]{2,}`, "gu"),
  // juan arroba gmail punto com
  new RegExp(
    String.raw`${USUARIO}\s+arroba\s+[A-Za-z0-9.-]+(?:\s*\.[A-Za-z]{2,}|\s+punto\s+[A-Za-z]{2,})?`,
    "giu",
  ),
  // juan @ gmail.com, juan(at)gmail.com, juan [arroba] gmail.com
  new RegExp(String.raw`${USUARIO}\s*${ARROBA}\s*[A-Za-z0-9-]+(?:\.[A-Za-z]{2,})+`, "giu"),
  // juan@gmail
  new RegExp(
    String.raw`${USUARIO}\s*${ARROBA}\s*(?:gmail|hotmail|outlook|yahoo|icloud|protonmail|live)${FIN}`,
    "giu",
  ),
];

// Un proveedor suelto («mándame algo a mi gmail») se detecta, pero no se tapa.
const PROVEEDOR = new RegExp(
  `${INICIO}(?:gmail|hotmail|outlook|yahoo|icloud|protonmail)${FIN}`,
  "iu",
);

const REDES = [
  /whats\s*app|wa\.me|telegram|t\.me|instagram|facebook|messenger|tiktok|signal|snapchat/iu,
  new RegExp(`${INICIO}(?:wasap|guasap|wsp|wa|ig|face)${FIN}`, "iu"),
];

// @usuario: de las redes, lo único que se tapa.
const USUARIO_DE_RED = /(^|\s)@[A-Za-z0-9._]{3,}/gu;

// Teléfono disfrazado: diez dígitos exactos con lo que sea en medio, como
// 55"123n45678, 55, 1234, 5678, 55 y 1234 y 5678, 55 I234 S678 o 5t5t1k2k3n4b5j6u7c8.
// Solo se dejan pasar los sueldos, los horarios y las fechas claros.
//
// Los dígitos van en el grupo 1, dentro de un «mira adelante»: así se revisa cada
// inicio posible, aunque el anterior no haya resultado teléfono. No empieza a la
// mitad de una fecha o un monto, pero sí después de «+52-».
const DIEZ_DIGITOS =
  /(?<!\p{L}|\p{N}|[0-9][/.,:_*]|(?<!\+5)[0-9]-)(?=([0-9](?:[^0-9\n]{0,20}[0-9]){9})(?![\p{L}\p{N}]))/gu;
// 55 1234 5678, 442 123 4567, 72051 67421. Los pares sueltos no: son tallas o días.
const FORMA_DE_TELEFONO =
  /^(?:[0-9]{10}|[0-9]{3,7}(?:[^0-9]+[0-9]{3,7}){1,2}|[0-9]{2,3}(?:[^0-9]+[0-9]{2,4}){0,2}[^0-9]+[0-9]{4,8})$/;

// Una palabra entre dos números, o dos letras con espacio («10 de 20»).
const PALABRA = /\p{L}{3}| .*\p{L}{2}|\p{L}{2}.* /u;
// Las ladas de México, de los metadatos de libphonenumber (Google, diciembre de 2026).
// Con una al inicio, los diez dígitos son teléfono aunque vengan partidos en pares o
// con palabras en medio: «55, 12, 34, 56, 78», «55 de 1234 de 5678».
const LADA =
  /^(?:33|55|56|81|2(?:2\d|3[1-35-8]|4[13-9]|7[1-689]|8[1-578]|9[467])|3(?:1[1-79]|[2458][1-9]|7[1-8]|9[1-5])|4(?:1[1-57-9]|[267][1-9]|3[1-8]|[45]\d|8[1-35-9]|9[2-689])|5(?:88|9[1-79])|6(?:1[2-68]|[2-4][1-9]|5[1-36-9]|6[0-57-9]|7[1-7]|8[67]|9[4-8])|7(?:[1346][1-9]|[27]\d|5[13-9]|8[1-69]|9[17])|8(?:2[13-689]|3[1-6]|4[124-6]|6[1246-9]|7[0-378]|9[12479])|9(?:1[346-9]|2[1-4]|3[2-46-8]|5[1348]|[69]\d|7[12]|8[1-8]))/;
const LADA_DE_DOS = /^(?:33|55|56|81)/;
// 55 1234 5678, con la lada completa en el primer grupo.
const GRUPOS_CON_LADA = /^(?:33|55|56|81) \d{4} \d{4}$/;
// Palabras que sirven para unir números. Cualquier otra solo se acepta si los grupos
// son exactamente los de un teléfono con lada de dos.
const CONECTOR =
  /^(?:\p{L}|del?|al|en|con|por|m[aá]s|luego|despu[eé]s|sigue|seguido|punto|gui[oó]n|coma|espacio|diagonal|n[uú]mero)$/iu;
// Listas de números que no son teléfono, salvo que empiecen con 33, 55, 56 u 81.
const ANTES_DE_UNA_LISTA =
  /(?:tallas?|medidas?|edad(?:es)?|a[nñ]os|d[ií]as?|n[uú]meros?)(?: de)?:?[ \d,yo-]*$/iu;
const DESPUES_DE_UNA_LISTA = /^ *(?:personas|a[nñ]os|vacantes|lugares|piezas|cajas|d[ií]as|horas|kg|cm)(?!\p{L})/iu;
const DESPUES_DE_EDADES = /^ *a[nñ]os(?!\p{L})/iu;
// «cédula 8765432, 120 horas»: el número de una cédula y el que sigue.
const ANTES_DE_UN_FOLIO = /(?:c[eé]dula|folio|registro|matr[ií]cula)(?: \p{L}+){0,2}:? *$/iu;
const NUMERO_DE_FOLIO = /^[0-9]{6,9}(?![0-9])/;
// Medidas con su letra: «T36.5 S94 G98» y «R: 18 T: 36.5».
const MEDIDAS_CON_LETRA = /^(?:[A-Z][0-9]{2,3}(?:\.[0-9])?[ ,;]*)+$/;
const ETIQUETA = /\p{L}{1,3} ?[:=] ?$/u;
// Entre calles y código postal: «Calle 60 #194 x 79 y 107, 97000».
const ANTES_DE_UNA_DIRECCION = /(?:calle|avenida|av\.|col\.|#)[^\n]*$/iu;

// Signos que no son de fechas, montos, horarios o listas, o varios seguidos.
const SIGNO_RARO = /[^\s0-9/,_*.:;()+$%#-]|[^\s0-9$%]{2,}/u;
// Letras sueltas comunes entre números: «500 o 1000», «10 x 20», «8 h», «200g».
const LETRA_COMUN = /^(?=.* )[ ,;]*[aeouyxhmgkl][ ,;.]*$/iu;

// Letras que se usan como números. Cuentan en un trozo que ya trae números
// («I234»), con una letra ajena pegada a cada lado, cuando mucho.
const LETRAS_NUMERO = {
  O: 0, o: 0, I: 1, i: 1, l: 1, "|": 1, Z: 2, z: 2, E: 3, e: 3, A: 4, a: 4,
  S: 5, s: 5, G: 6, b: 6, T: 7, t: 7, B: 8, g: 9, q: 9,
};
const TROZO_CON_LETRAS =
  /(?<!\p{L}{2}|[0-9OoIil|ZzEeAaSsGbTtBgq])[0-9OoIil|ZzEeAaSsGbTtBgq]+(?!\p{L}{2}|[0-9OoIil|ZzEeAaSsGbTtBgq])/gu;
// O en un grupo solo de letras («SS 1234 5678») que no sea una palabra.
const TROZO_DE_LETRAS = /(?<![\p{L}\p{N}])(?!(?:El|ES|SE|SI|OS)(?!\p{L}))(?:[OIlZESB]{2,4}|ss)(?![\p{L}\p{N}])/gu;

// Números escritos con palabras: «cincuenta y cinco», «mil doscientos treinta».
const VALORES = {
  cero: 0, uno: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9,
  diez: 10, once: 11, doce: 12, trece: 13, catorce: 14, quince: 15, dieciseis: 16,
  diecisiete: 17, dieciocho: 18, diecinueve: 19, veinte: 20, veintiuno: 21, veintidos: 22,
  veintitres: 23, veinticuatro: 24, veinticinco: 25, veintiseis: 26, veintisiete: 27,
  veintiocho: 28, veintinueve: 29, treinta: 30, cuarenta: 40, cincuenta: 50, sesenta: 60,
  setenta: 70, ochenta: 80, noventa: 90, cien: 100, ciento: 100, doscientos: 200,
  trescientos: 300, cuatrocientos: 400, quinientos: 500, seiscientos: 600, setecientos: 700,
  ochocientos: 800, novecientos: 900,
};
const UNIDAD = "(?:uno|dos|tres|cuatro|cinco|seis|siete|ocho|nueve)";
const MENOR_DE_100 =
  `(?:(?:treinta|cuarenta|cincuenta|sesenta|setenta|ochenta|noventa)(?: ?[yi] ?${UNIDAD})?|` +
  "diez|once|doce|trece|catorce|quince|diecis[eé]is|diecisiete|dieciocho|diecinueve|veinte|" +
  "veintiuno|veintid[oó]s|veintitr[eé]s|veinticuatro|veinticinco|veintis[eé]is|veintisiete|" +
  `veintiocho|veintinueve|${UNIDAD}|cero)`;
const MENOR_DE_1000 =
  "(?:(?:(?:dos|tres|cuatro|seis|sete|ocho|nove)cient[oa]s|quinient[oa]s|ciento|cien)" +
  `(?: ${MENOR_DE_100})?|${MENOR_DE_100})`;
const NUMERO_EN_PALABRAS = new RegExp(
  `(?<![\\p{L}\\p{N}])(?:(?:${MENOR_DE_1000} )?mil(?: ${MENOR_DE_1000})?|${MENOR_DE_1000})(?![\\p{L}\\p{N}])`,
  "giu",
);

// Señas de que se habla de dinero o de cantidades, antes y después del número. No
// bastan solas: el monto también tiene que ser cerrado (ver sonMontos).
const ANTES_DE_UN_MONTO =
  /(?:\$|(?<!\p{L})(?:cobr\p{L}+|tarifas?|pag\p{L}+|sueldos?|salarios?|gan[ae]\p{L}*|bonos?|comisi[oó]n(?:es)?|producci[oó]n|metas?)(?: \p{L}+){0,3}:?)[ \d.,$]*$/iu;
const DESPUES_DE_UN_MONTO =
  /^[ \d.,$oya-]*(?:pesos|mxn|m\.n|usd|d[oó]lares|mil(?!\p{L})|semanal|mensual|quincenal|diari[oa]s|al (?:mes|d[ií]a)|(?:por|a la|\/) ?(?:hora|d[ií]a|semana|quincena|mes|turno|pieza|unidad)|c\/u|piezas|pzas?(?!\p{L})|unidades)/iu;
const RANGO_DE_MONTOS = /^[0-9]{4,6}(?:\.[0-9]{2})?(?: ?- ?[0-9]{4,6}(?:\.[0-9]{2})?)+$/;
// Con coma de miles: «10,350», y «12,480 y 11,975», que la llevan todos.
const CON_MILES = /(?<![0-9])[0-9]{1,3},[0-9]{3}(?![0-9])/;
const TODOS_CON_MILES = /^(?:[^0-9]*[0-9]{1,3},[0-9]{3}(?:\.[0-9]{2})?(?![0-9]))+[^0-9]*$/;
// «8:00 a.m.», y las horas de una tarifa: «8 h $850, 12 h $1,150».
const HORA_CON_AM = /(?:^|[^0-9])(?:1[0-2]|0?[1-9])(?::[0-5][0-9])? ?[ap]\.? ?m(?:\.|(?!\p{L}))/iu;
const HORAS_DE_TARIFA = /(?<![0-9])(?:[1-9]|1[0-9]|2[0-4]|36|48) ?h(?:rs?|oras?)?(?!\p{L})/giu;
// Horas: «10:30», y rangos con punto o espacio, «8.00-14.00».
const HORA = /^(?:[01]?[0-9]|2[0-4]):[0-5][0-9]$/;
const RANGO_DE_HORAS =
  /^(?=.*-)(?:[01]?[0-9]|2[0-4])[. ](?:00|15|30|45)(?:(?: ?- ?| )(?:[01]?[0-9]|2[0-4])[. ](?:00|15|30|45))+$/;

const FECHA_ISO = /(19|20)[0-9]{2}-(0[1-9]|1[0-2])-(0[1-9]|[12][0-9]|3[01])/g;

const soloDigitos = (texto) => texto.replace(/[^0-9]/g, "");
const esAnio = (grupo) => /^(19|20)[0-9]{2}$/.test(grupo);
// Un año del que alguien hablaría: 2076 no.
const esAnioCreible = (grupo) => /^(19[3-9]|20[0-4])[0-9]$/.test(grupo);
const todosSonAnios = (racha) => racha.split(/[^0-9]+/).filter(Boolean).every(esAnio);
const coincide = (patron, texto) => texto.search(patron) !== -1;

// «55/1234/5678» sí; fechas, montos, folios y listas de días o años no.
function tieneFormaDeTelefono(bloque) {
  const grupos = bloque.split(/[/,_*]/);
  const total = soloDigitos(bloque).length;
  return (
    grupos.length >= 3 &&
    grupos.length <= 4 &&
    grupos[0].length >= 2 &&
    grupos[0].length <= 3 &&
    grupos.at(-1).length === 4 &&
    grupos.slice(1, -1).every((g) => g.length >= 2 && g.length <= 4) &&
    total >= 10 &&
    total <= 12 &&
    !grupos.every(esAnio)
  );
}

const entorno = (texto, inicio, fin) => [
  texto.slice(Math.max(0, inicio - 40), inicio),
  texto.slice(fin, fin + 40),
];
// «72,051» es un solo número.
const unirMiles = (m) => m.replace(/(?<![0-9])([0-9]{1,3}),([0-9]{3})(?![0-9])/g, "$1$2");

// Un sueldo es una cantidad cerrada: «10000 a 20000» sí, «72051 a 67421» no, aunque
// diga «pesos». Cerrada es que termine en 00 o 50. Si alrededor se habla de dinero, y no
// hay un 55 entre ellos, basta con que sea múltiplo de 5 («$120, $135 y $1,480»), o de 25
// si pasa de cuatro cifras: «44215 a 67890» son también las dos mitades de un teléfono.
function sonMontos(m, antes, despues, conPalabras = false) {
  const grupos = unirMiles(m)
    .replace(/\.[0-9]{2}(?![0-9])/g, "")
    .split(/[^0-9]+/);
  const montos = grupos.filter((g) => g.length >= 3);
  const deDinero =
    montos.length === grupos.length &&
    (TODOS_CON_MILES.test(m) ||
      m.includes("$") ||
      ANTES_DE_UN_MONTO.test(antes) ||
      DESPUES_DE_UN_MONTO.test(despues));
  const esCerrado = (g) => {
    if (!deDinero) return /[05]0$/.test(g);
    return g.length > 4 && !CON_MILES.test(m) ? /(?:00|25|50|75)$/.test(g) : /[05]$/.test(g);
  };
  return (
    montos.length > 0 &&
    montos.every((g) => g.length <= 6 && esCerrado(g)) &&
    (conPalabras || grupos.every((g) => /[05]$/.test(g)))
  );
}

// Una racha de números, espacios, puntos y guiones que es un sueldo o un horario
// («10000 - 12000», «8.00-14.00 15.00-19.00»), o un folio al final de una frase y el
// número con que empieza la siguiente («cédula 12345678. 20 años»): ningún teléfono de
// México empieza con 0 ni con 1.
function noEsTelefono(racha, texto, inicio) {
  const r = racha.replace(/^[(+] ?/, "");
  const [antes, despues] = entorno(texto, inicio, inicio + racha.length);
  if (/^[0-9]{6,9}\. +[0-9]{1,4}$/.test(r)) return /^[01]/.test(r) || ANTES_DE_UN_FOLIO.test(antes);
  return RANGO_DE_HORAS.test(r) || (RANGO_DE_MONTOS.test(r) && sonMontos(r, antes, despues));
}

// Cambia letra por número sin mover ninguna posición del texto.
const letrasANumeros = (texto) => {
  const cambiar = (trozo) => trozo.replace(/[^0-9]/g, (letra) => LETRAS_NUMERO[letra]);
  return texto
    .replace(TROZO_CON_LETRAS, (trozo) => (/[0-9]/.test(trozo) ? cambiar(trozo) : trozo))
    .replace(TROZO_DE_LETRAS, cambiar);
};

// «cincuenta y cinco» → «55». Devuelve null si no conviene leerlo como un número.
function valorDeLasPalabras(palabras, antes) {
  const partes = palabras
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/(nta) ?[yi] ?(?=[a-z])/g, "$1 ")
    .replace(/entas\b/g, "entos")
    .split(" ");
  const mil = partes.indexOf("mil");
  const sumar = (lista) => lista.reduce((suma, parte) => suma + VALORES[parte.replace(/tas$/, "tos")], 0);
  if (mil === -1) return String(sumar(partes));

  const miles = sumar(partes.slice(0, mil));
  const resto = sumar(partes.slice(mil + 1));
  // «55 mil doscientos treinta y cuatro» y «cincuenta y cinco mil doscientos treinta y
  // cuatro» son un 55 y un 1234, a menos que la cantidad sea cerrada («8 mil quinientos»).
  if (mil === 0) return resto === 0 || (/[0-9] ?$/.test(antes) && resto % 50 === 0) ? null : String(1000 + resto);
  if ([33, 55, 56, 81].includes(miles) && resto % 50 !== 0) return `${miles} ${1000 + resto}`;
  return String(miles * 1000 + resto);
}

// Cambia las palabras por números y dice de qué tramo del texto salió cada carácter.
function palabrasANumeros(texto) {
  let salida = "";
  const origen = [];
  let desde = 0;
  const copiar = (hasta) => {
    for (; desde < hasta; desde++) {
      salida += texto[desde];
      origen.push([desde, desde + 1]);
    }
  };
  for (const { 0: palabras, index } of texto.matchAll(NUMERO_EN_PALABRAS)) {
    const valor = valorDeLasPalabras(palabras, texto.slice(Math.max(0, index - 2), index));
    if (valor === null) continue;
    copiar(index);
    desde = index + palabras.length;
    for (const digito of valor) {
      salida += digito;
      origen.push([index, desde]);
    }
  }
  copiar(texto.length);
  return { salida, origen };
}

// «10:30 a 14:30» son horas; «55:12:34:56:78», no.
function sonHoras(m) {
  const conDosPuntos = m.match(/[0-9]+(?::[0-9]+)+/g) ?? [];
  return conDosPuntos.length > 0 && conDosPuntos.every((h) => HORA.test(h));
}

const soloConectan = (separadores) =>
  separadores.flatMap((s) => s.match(/\p{L}+/gu) ?? []).every((p) => CONECTOR.test(p));

// Diez dígitos que empiezan con lada, partidos de cualquier forma. No lo son las
// listas de días u horas (nada pasa de 31), aunque lleven un precio («del 22 al 26 de 9
// a 18 por 980»), las tallas en orden ni los múltiplos de 5.
function tieneLada(m, separadores, antes, despues) {
  const digitos = soloDigitos(m);
  if (!LADA.test(digitos)) return false;

  const grupos = m.split(/[^0-9]+/);
  if (!soloConectan(separadores) && !GRUPOS_CON_LADA.test(grupos.join(" "))) {
    return false;
  }

  // «de 8 a 14, 680 o 1200»: el 8 y el 14 no son la lada 814.
  if (grupos[0].length === 1 && grupos[1].length > 1) return false;

  const numeros = grupos.map(Number);
  // De talla en talla se avanza poco: «33, 34, 35», no «33, 71, 809».
  const enOrden = (signo) =>
    numeros.every((n, i) => {
      const paso = (n - numeros[i - 1]) * signo;
      return i === 0 || (paso > 0 && paso <= 10);
    });
  return !(
    (numeros.some((n) => n > 9) && numeros.every((n) => n <= 31)) ||
    (!LADA_DE_DOS.test(digitos) &&
      numeros.every((n) => n <= 31 || (n >= 100 && n % 10 === 0))) ||
    (numeros.length > 3 && (enOrden(1) || enOrden(-1))) ||
    (!LADA_DE_DOS.test(digitos) && numeros.every((n) => n % 5 === 0)) ||
    (DESPUES_DE_EDADES.test(despues) && numeros.every((n) => n >= 18 && n <= 110)) ||
    (!LADA_DE_DOS.test(digitos) &&
      (ANTES_DE_UNA_LISTA.test(antes) || DESPUES_DE_UNA_LISTA.test(despues)))
  );
}

// Horarios con «a.m.», tarifas por horas, cédulas y medidas con su letra.
function esOtraCosa(m, original, separadores, antes, despues) {
  if (HORA_CON_AM.test(m)) return true;
  const sinHoras = m.replace(HORAS_DE_TARIFA, " ");
  const montos = sinHoras.replace(/^[^0-9]+|[^0-9]+$/g, "");
  if (sinHoras !== m && sonMontos(montos, "$", despues)) return true;
  if (NUMERO_DE_FOLIO.test(m) && ANTES_DE_UN_FOLIO.test(antes)) return true;
  if (original !== m) return MEDIDAS_CON_LETRA.test(original);
  return (
    separadores.filter((s) => ETIQUETA.test(s)).length >= 2 &&
    m.split(/[^0-9]+/).every((g) => Number(g) <= 300)
  );
}

// `m` trae ya los números; `original`, lo que la persona escribió.
function esDisfraz(m, original, antes, despues) {
  const separadores = m.split(/[0-9]+/).filter(Boolean);
  if (separadores.length === 0 && original === m) return false; // ya los ve la regla de siempre
  if (separadores.some((s) => / \(|%.|.%/.test(s))) return false;
  const conPalabras = separadores.some((s) => PALABRA.test(s));
  // Un 55 suelto al frente de cantidades cerradas es una lada, no un sueldo, a menos
  // que lleven «$»: «55, 1200, 3400» sí; «$55, $1200 y $3400», no.
  const grupos = m.split(/[^0-9]+/);
  const conLadaDeDos = /^(?:33|55|56|81)$/.test(grupos[0]);
  const pareceLada =
    conLadaDeDos && soloConectan(separadores) && !m.includes("$") && !/\$ ?$/.test(antes);
  if (!pareceLada && sonMontos(m, antes, despues, conPalabras)) return false;

  if (esOtraCosa(m, original, separadores, antes, despues)) return false;

  const conLetras = original !== m;
  const esCodigo = /[-_/=.]$/.test(antes) || /^[-_/=.][\p{L}\p{N}]/u.test(despues);
  if (conLetras) {
    if (esCodigo || soloDigitos(original).length < (separadores.length ? 3 : 6)) return false;
  }

  const conForma = FORMA_DE_TELEFONO.test(m) || FORMA_DE_TELEFONO.test(unirMiles(m));
  const raros = separadores.filter((s) => SIGNO_RARO.test(s) && !LETRA_COMUN.test(s));
  if (!conLetras && !conPalabras) {
    if (conForma && raros.length > 0) return true;
    // Sin forma de teléfono pide dos letras metidas que no sean la x de unas
    // medidas, y no ser un pedazo de un código o de una liga.
    const letras = raros.filter((s) => /\p{L}/u.test(s) && !/^x$/i.test(s));
    if (!esCodigo && letras.length >= 2) return true;
  }

  const deCuatro = grupos.filter((g) => g.length === 4);
  const esFecha =
    deCuatro.length > 0 &&
    deCuatro.every(esAnioCreible) &&
    // Con lada al frente, un solo año no basta: tiene que haber una fecha.
    (!conLadaDeDos || deCuatro.length > 1 || /[0-9]{1,2}([/.-])[0-9]{1,2}\1[0-9]{4}/.test(m));
  const esDireccion =
    (/[0-9][^0-9]+[0-9]+[^0-9]+[0-9]{5}$/.test(m) || /#| x /i.test(m)) &&
    !LADA_DE_DOS.test(m) &&
    ANTES_DE_UNA_DIRECCION.test(antes);
  if (esFecha || esDireccion || sonHoras(m)) return false;
  if (conForma && !conPalabras) return true;
  return !esCodigo && !(conLetras && conPalabras) && tieneLada(m, separadores, antes, despues);
}

function telefonosDisfrazados(texto) {
  const hallados = [];
  const buscar = (version, previa, origen) => {
    if (version === previa) return;
    for (const { 1: m, index } of version.matchAll(DIEZ_DIGITOS)) {
      const ultimo = index + m.length - 1;
      const inicio = origen ? origen[index][0] : index;
      const fin = origen ? origen[ultimo][1] : ultimo + 1;
      const original = texto.slice(inicio, fin);
      if (previa !== null && original === m) continue;
      const sinLetras = previa === null ? m : previa.slice(index, ultimo + 1);
      if (esDisfraz(m, sinLetras, ...entorno(texto, inicio, fin))) hallados.push(original);
    }
  };

  buscar(texto, null);
  buscar(letrasANumeros(texto), texto);
  const { salida, origen } = palabrasANumeros(texto);
  if (salida !== texto) {
    buscar(salida, null, origen);
    buscar(letrasANumeros(salida), salida, origen);
  }
  return hallados;
}

// Copia del texto para buscar en ella: sin dígitos raros, caracteres invisibles,
// guiones largos ni separadores que escondan un teléfono.
function normalizar(texto) {
  const limpio = texto
    .normalize("NFKC")
    .replace(/\u200b|\u200c|\u200d|\u2060|\ufeff|\ufe0f|\u20e3/g, "")
    .replace(/[\u2010-\u2015\u2212]/g, "-");
  let salida = limpio;
  for (const [bloque] of limpio.matchAll(/(?<![0-9])[0-9]+(?:[/,_*][0-9]+)+/g)) {
    if (tieneFormaDeTelefono(bloque)) salida = salida.replaceAll(bloque, soloDigitos(bloque));
  }
  return salida;
}

// Tapa cada correo desde el inicio del usuario, sin pasar del correo anterior.
function taparCorreos(texto, patron) {
  let salida = "";
  let fin = 0;
  for (const m of texto.matchAll(patron)) {
    let inicio = m.index;
    while (inicio > fin && ES_DE_USUARIO.test(texto[inicio - 1])) inicio--;
    salida += texto.slice(fin, inicio) + MARCA;
    fin = m.index + m[0].length;
  }
  return salida + texto.slice(fin);
}

/**
 * Dice qué datos de contacto trae un texto: "correo", "telefono", "red_social".
 * Sin nada que marcar, o sin texto, devuelve [].
 */
export function detectarContacto(texto) {
  if (texto == null) return [];
  const t = normalizar(texto);
  const tipos = [];

  if (CORREOS.some((p) => coincide(p, t)) || coincide(PROVEEDOR, t)) tipos.push("correo");

  const rachas = [...t.matchAll(/[0-9][0-9 ().+-]{8,}[0-9]/g)];
  if (
    rachas.some(
      ({ 0: r, index }) =>
        soloDigitos(r).length >= 10 && !todosSonAnios(r) && !noEsTelefono(r, t, index),
    ) ||
    telefonosDisfrazados(t).length > 0
  ) {
    tipos.push("telefono");
  }

  if (REDES.some((p) => coincide(p, t)) || coincide(USUARIO_DE_RED, t)) tipos.push("red_social");

  return tipos;
}

/**
 * Cambia correos, teléfonos y @usuarios por «[dato oculto]». Si no hay nada que
 * tapar, devuelve el texto original sin tocar.
 */
export function taparContacto(texto) {
  if (texto == null) return null;
  // Nada se tapa sin que detectarContacto lo marque.
  if (detectarContacto(texto).length === 0) return texto;
  const base = normalizar(texto);
  let salida = base;

  for (const patron of CORREOS) salida = taparCorreos(salida, patron);
  salida = salida.replace(USUARIO_DE_RED, `$1${MARCA}`);

  const sinRachas = salida;
  for (const { 0: racha, index } of sinRachas.matchAll(/(?:[+(]\s?)?[0-9][0-9 ().+-]{8,}[0-9]/g)) {
    // Las fechas ISO no cuentan: dos seguidas suman 16 dígitos.
    const digitos = soloDigitos(racha.replace(FECHA_ISO, "")).length;
    if (digitos >= 10 && !todosSonAnios(racha) && !noEsTelefono(racha, sinRachas, index)) {
      salida = salida.replaceAll(racha, MARCA);
    }
  }

  for (const telefono of telefonosDisfrazados(base)) {
    salida = salida.replaceAll(telefono, MARCA);
  }

  return salida === base ? texto : salida;
}
