// Único punto de configuración del negocio.
// Cambiar de cliente = editar este archivo + tokens de color en globals.css + logo/íconos.
// Los datos que el dueño edita (WhatsApp, dirección, alias, redes, precios, horarios)
// viven en Firebase y NUNCA se escriben acá.

// URL pública: NEXT_PUBLIC_SITE_URL si está cargada (dominio propio); si no, el dominio de
// producción que Vercel expone en el build; en local, localhost. Las imágenes al compartir
// necesitan una URL absoluta real: con localhost WhatsApp no muestra la vista previa.
function resolveSiteUrl() {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL || "";
  const vercel = process.env.NEXT_PUBLIC_VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_PROJECT_PRODUCTION_URL;
  // Si en Vercel quedó cargada la URL de desarrollo (localhost), se ignora: rompería las vistas previas.
  const isLocal = /^https?:\/\/(localhost|127\.0\.0\.1)(:|\/|$)/i.test(explicit);
  if (explicit && !(isLocal && vercel)) return explicit;
  if (vercel) return `https://${vercel}`;
  return "http://localhost:3000";
}
export const SITE_URL = resolveSiteUrl().replace(/\/+$/, "");
export const SITE_NAME = "Smash Burger El Toro";
export const SITE_SHORT_NAME = "El Toro";
export const SITE_CITY = "Chajarí";
export const SITE_PROVINCE = "Entre Ríos";
export const SITE_COUNTRY = "AR";
export const SITE_AREA_CODE = "3456"; // característica local, para normalizar teléfonos sin código de área
export const TIMEZONE = "America/Argentina/Buenos_Aires";
export const SITE_DESCRIPTION =
  "Smash burgers en Chajarí. Mirá la carta, armá tu pedido y mandalo por WhatsApp. Envío a domicilio o retiro en el local.";

// Colores de marca para manifest, themeColor y OG (la UI usa los tokens de globals.css).
export const BRAND = {
  black: "#000000",
  red: "#FB0102",
  cream: "#FDF6F0",
};

// Slug del local que publica este deploy.
export const LOCAL = process.env.NEXT_PUBLIC_LOCAL_NAME || "smash-burger";

// Carpeta raíz en Cloudinary: <ROOT>/<slug>
export const CLOUDINARY_ROOT = "CardCloude";

/* ---------------- Categorías ---------------- */

export const CATEGORIES = [
  { id: "hamburguesas", label: "Smash burgers" },
  { id: "papas", label: "Papas" },
  { id: "bebidas", label: "Bebidas" },
  { id: "otros", label: "Otros" },
];

export const CATEGORY_ALIASES = {
  hamburguesa: "hamburguesas",
  burger: "hamburguesas",
  burgers: "hamburguesas",
  smash: "hamburguesas",
  "smash burger": "hamburguesas",
  "smash burgers": "hamburguesas",
  papa: "papas",
  fritas: "papas",
  "papas fritas": "papas",
  acompanamientos: "papas",
  bebida: "bebidas",
  gaseosa: "bebidas",
  gaseosas: "bebidas",
  cerveza: "bebidas",
  cervezas: "bebidas",
  tragos: "bebidas",
};

export function slugText(raw) {
  return String(raw ?? "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .trim();
}

/** Normaliza lo que escribe el dueño. Desconocido cae en "otros". */
export function categoryOf(raw) {
  const s = slugText(raw);
  if (CATEGORIES.some((c) => c.id === s)) return s;
  return CATEGORY_ALIASES[s] || "otros";
}

export function categoryLabel(id) {
  return CATEGORIES.find((c) => c.id === id)?.label || "Otros";
}

/* ---------------- Personalización del rubro ---------------- */

// Carnes (medallones): cualquier producto con `medallones` cargado (1 a 3) es la base.
// Las hamburguesas sin dato arrancan en 1. El precio cargado (`valor`) es el de la base y cada
// opción con más carnes se ofrece SOLO si el dueño le cargó precio propio en `precios`.
export const MIN_MEATS = 1;
export const MAX_MEATS = 4;
export const MAX_BASE_MEATS = MAX_MEATS - 1;
export const MEAT_LABELS = { 1: "Simple", 2: "Doble", 3: "Triple", 4: "Cuádruple" };
// Claves de `precios` en la base. Con texto y no números para que Firebase no lo convierta en array.
export const MEAT_PRICE_KEYS = { 2: "doble", 3: "triple", 4: "cuadruple" };

export function includesFries(product) {
  return product?.categoria === "hamburguesas";
}

/* ---------------- Ingredientes ---------------- */

// El orden de los grupos es el orden en que se muestran. Dentro de cada grupo, alfabético.
export const INGREDIENT_GROUPS = [
  { id: "pan", label: "Pan" },
  { id: "carne", label: "Carne" },
  { id: "aderezos", label: "Aderezos y agregados" },
];

export const INGREDIENT_CATALOG = {
  pan: ["Pan brioche", "Pan brioche especial"],
  carne: ["Carne 100% tapa de asado"],
  aderezos: [
    "Bacon",
    "BBQ",
    "Cebolla",
    "Cebolla crispy",
    "Cebolla morada",
    "Cheddar",
    "El mix de 1000 granos",
    "Huevo",
    "Lechuga",
    "Lechuga repollada",
    "Mayonesa de chimichurri",
    "Mostaza",
    "Panceta",
    "Panceta crocante",
    "Pepinillos",
    "Salsa especial",
    "Salsa Staker",
    "Tomate",
  ],
};

const MAX_INGREDIENT_NAME = 40;
const MAX_INGREDIENTS_PER_GROUP = 30;
const ingredientCollator = new Intl.Collator("es", { sensitivity: "base" });

export function ingredientKey(name) {
  return slugText(name).replace(/\s+/g, " ");
}

/** Lista sin repetidos (ignora mayúsculas y acentos) y en orden alfabético. */
export function sortIngredientNames(list) {
  const seen = new Map();
  for (const item of Array.isArray(list) ? list : Object.values(list || {})) {
    const name = String(item ?? "").trim().replace(/\s+/g, " ").slice(0, MAX_INGREDIENT_NAME);
    const key = ingredientKey(name);
    if (key && !seen.has(key)) seen.set(key, name);
  }
  return [...seen.values()].sort(ingredientCollator.compare);
}

export function cleanIngredients(raw) {
  const out = {};
  for (const { id } of INGREDIENT_GROUPS) out[id] = sortIngredientNames(raw?.[id]).slice(0, MAX_INGREDIENTS_PER_GROUP);
  return out;
}

export function hasIngredients(raw) {
  const clean = cleanIngredients(raw);
  return INGREDIENT_GROUPS.some(({ id }) => clean[id].length > 0);
}

/** Texto para la carta: pan, carne y después aderezos en orden alfabético. */
export function ingredientsText(raw) {
  const clean = cleanIngredients(raw);
  const names = INGREDIENT_GROUPS.flatMap(({ id }) => clean[id]);
  return names.length ? `${names.join(", ")}.` : "";
}

/* ---------------- Agregados ---------------- */

// Lista que el dueño edita en el panel (datos.agregados): nombre y precio de cada uno.
// Se ofrecen en las hamburguesas. Cada agregado se identifica por su nombre normalizado,
// así un carrito guardado sigue funcionando si el dueño reordena la lista.
export const MAX_AGREGADOS = 20;
export const MAX_AGREGADO_QTY = 5;
const MAX_AGREGADO_NAME = 40;

// Los de la carta impresa. Se usan mientras el dueño no haya guardado su propia lista
// (datos.agregados sin cargar). Si los quita todos se guarda `false` y no se ofrece ninguno.
export const DEFAULT_AGREGADOS = [
  { nombre: "Bacon extreme", precio: 1000 },
  { nombre: "Huevo", precio: 1000 },
  { nombre: "Crispy", precio: 1000 },
  { nombre: "Barbacoa", precio: 1000 },
  { nombre: "Salsa chimichurri", precio: 1000 },
  { nombre: "Salsa Staker", precio: 1000 },
  { nombre: "Blend de carne de 100 g", precio: 3500 },
  { nombre: "Otro cono de papas", precio: 4000 },
];

/** [{ key, nombre, precio }] sin repetidos ni nombres vacíos, en el orden que cargó el dueño. */
export function cleanAgregados(raw) {
  const list = Array.isArray(raw) ? raw : Object.values(raw && typeof raw === "object" ? raw : {});
  const seen = new Set();
  const out = [];
  for (const a of list) {
    const nombre = String(a?.nombre ?? "").trim().replace(/\s+/g, " ").slice(0, MAX_AGREGADO_NAME);
    const key = ingredientKey(nombre);
    if (!key || seen.has(key)) continue;
    const precio = Math.round(Number(a?.precio));
    seen.add(key);
    out.push({ key, nombre, precio: Number.isFinite(precio) && precio >= 0 ? precio : 0 });
    if (out.length >= MAX_AGREGADOS) break;
  }
  return out;
}

/** Lista vigente del local: la guardada, ninguna (false) o la de la carta impresa si nunca se cargó. */
export function localAgregados(raw) {
  if (raw === false) return [];
  if (raw === null || raw === undefined) return cleanAgregados(DEFAULT_AGREGADOS);
  return cleanAgregados(raw);
}

export function acceptsAgregados(product) {
  return product?.categoria === "hamburguesas";
}

/**
 * Cruza lo elegido ({ key: cantidad }) con la lista actual del local.
 * Lo que el dueño borró desaparece y los precios son siempre los vigentes.
 */
export function pickAgregados(selection, agregados) {
  if (!selection || typeof selection !== "object") return [];
  return cleanAgregados(agregados)
    .map((a) => ({ ...a, qty: Math.min(MAX_AGREGADO_QTY, Math.max(0, Math.round(Number(selection[a.key]) || 0))) }))
    .filter((a) => a.qty > 0);
}

export function agregadosPrice(picked) {
  return picked.reduce((sum, a) => sum + a.precio * a.qty, 0);
}

export function agregadoText(a) {
  return `${a.qty > 1 ? `${a.qty} x ` : ""}${a.nombre}`;
}

/* ---------------- Zonas de envío ---------------- */

// Cada zona lee su costo del campo indicado en datos (lo carga el dueño en el panel).
export const SHIPPING_ZONES = [
  { id: "ciudad", label: "Dentro de Chajarí", field: "costoEnvio" },
  { id: "fuera", label: "Fuera de la ciudad (Ruta)", field: "costoEnvioFuera" },
];

export function shippingZone(id) {
  return SHIPPING_ZONES.find((z) => z.id === id) || SHIPPING_ZONES[0];
}

/** Costo de la zona: número, o null si todavía está a confirmar. */
export function shippingCost(datos, zoneId) {
  const costo = datos?.[shippingZone(zoneId).field];
  if (costo === null || costo === undefined || costo === "") return null;
  const n = Number(costo);
  return Number.isFinite(n) && n >= 0 ? n : null;
}

/* ---------------- Medios de pago ---------------- */

export const PAYMENT_METHODS = [
  { id: "efectivo", label: "Efectivo" },
  { id: "transferencia", label: "Transferencia" },
  { id: "tarjeta", label: "Tarjeta" },
];

export function paymentLabel(id) {
  return PAYMENT_METHODS.find((m) => m.id === id)?.label || "Efectivo";
}

/* ---------------- Opciones del local ---------------- */

/** Lo que no está guardado queda activo: los locales existentes no necesitan cambios en la base. */
export function cleanOptions(raw) {
  const r = raw && typeof raw === "object" ? raw : {};
  return { envio: r.envio !== false, transferencia: r.transferencia !== false, tarjeta: r.tarjeta !== false };
}

/** Efectivo siempre está disponible, así el pedido nunca queda sin forma de pago. */
export function paymentMethods(datos) {
  const options = cleanOptions(datos?.opciones);
  return PAYMENT_METHODS.filter((m) => m.id === "efectivo" || options[m.id]);
}

/** Corrige lo elegido si el local apagó esa opción (el navegador puede tener guardada una anterior). */
export function allowedBuyer(buyer, datos) {
  const options = cleanOptions(datos?.opciones);
  return {
    ...buyer,
    entrega: options.envio ? buyer.entrega : "retiro",
    pago: paymentMethods(datos).some((m) => m.id === buyer.pago) ? buyer.pago : "efectivo",
  };
}

function validMeats(n) {
  return Number.isInteger(n) && n >= MIN_MEATS && n <= MAX_MEATS;
}

export function isCustomizable(product) {
  if (!product || product.categoria === "bebidas") return false;
  return product.categoria === "hamburguesas" || validMeats(Number(product.medallones));
}

export function baseMeats(product) {
  const n = Number(product?.medallones);
  return validMeats(n) ? n : MIN_MEATS;
}

export function meatLabel(n) {
  return MEAT_LABELS[n] || `${n} medallones`;
}

/* ---------------- Precios ---------------- */

export function hasOffer(p) {
  const v = Number(p?.valor);
  const o = Number(p?.valorOferta);
  return Boolean(p?.oferta) && o > 0 && o < v;
}

export function unitPrice(p) {
  return hasOffer(p) ? Number(p.valorOferta) : Number(p?.valor) || 0;
}

function ownMeatPrice(product, n) {
  const own = Number(product?.precios?.[MEAT_PRICE_KEYS[n]]);
  return Number.isFinite(own) && own > 0 ? own : 0;
}

/** Cantidades de carne que se ofrecen: la base y las que tienen precio cargado. */
export function meatOptions(product) {
  if (!isCustomizable(product)) return [];
  const base = baseMeats(product);
  const out = [base];
  for (let n = base + 1; n <= MAX_MEATS; n++) if (ownMeatPrice(product, n)) out.push(n);
  return out;
}

/** Lo elegido si se sigue ofreciendo; si no (carrito viejo, precio borrado), la base. */
export function pickMeats(product, n) {
  const v = Math.round(Number(n));
  return meatOptions(product).includes(v) ? v : baseMeats(product);
}

/** Precio unitario de una línea con sus opciones. */
export function linePrice(product, options = {}) {
  const price = unitPrice(product);
  if (!isCustomizable(product)) return price;
  const meats = pickMeats(product, options.meats ?? baseMeats(product));
  if (meats === baseMeats(product)) return price;
  // Con oferta, el precio propio mantiene el mismo descuento en pesos que el precio base.
  return Math.max(0, ownMeatPrice(product, meats) - (Number(product.valor) - price));
}

const ARS = new Intl.NumberFormat("es-AR", {
  style: "currency",
  currency: "ARS",
  maximumFractionDigits: 0,
  minimumFractionDigits: 0,
});

export function formatPrice(n) {
  return ARS.format(Math.round(Number(n) || 0));
}

/** null/"" = "A confirmar", 0 = "Gratis". */
export function envioLabel(costo) {
  if (costo === null || costo === undefined || costo === "") return "A confirmar";
  const n = Number(costo);
  if (!Number.isFinite(n)) return "A confirmar";
  return n === 0 ? "Gratis" : formatPrice(n);
}

/* ---------------- WhatsApp y links ---------------- */

/**
 * Normaliza un teléfono argentino al formato de wa.me: 54 9 <área> <número>.
 * Acepta "03456 15-123456", "+54 9 3456 123456", "3456123456", "15123456", etc.
 */
export function waNumber(raw) {
  let d = String(raw ?? "").replace(/\D/g, "");
  if (!d) return "";
  if (d.startsWith("00")) d = d.slice(2);
  if (d.startsWith("54")) {
    d = d.slice(2);
    if (d.startsWith("9")) d = d.slice(1);
  }
  if (d.startsWith("0")) d = d.slice(1);
  // número local sin característica
  if (d.length === 8 && d.startsWith("15")) d = d.slice(2);
  if (d.length <= 7) d = SITE_AREA_CODE + d;
  // área + 15 + número (12 dígitos): sacar el 15
  if (d.length === 12) {
    for (const i of [4, 3, 2]) {
      if (d.slice(i, i + 2) === "15") {
        d = d.slice(0, i) + d.slice(i + 2);
        break;
      }
    }
  }
  return `549${d}`;
}

export function whatsappOrderUrl(phone, text) {
  return `https://wa.me/${waNumber(phone)}?text=${encodeURIComponent(text)}`;
}

export function whatsappShareUrl(text) {
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}

export function productPath(id) {
  return `/producto/${encodeURIComponent(id)}`;
}

export function productUrl(id) {
  return `${SITE_URL}${productPath(id)}`;
}

function handleFrom(raw, hosts) {
  let s = String(raw ?? "").trim();
  if (!s) return "";
  if (/^https?:\/\//i.test(s)) {
    try {
      const u = new URL(s);
      if (hosts.some((h) => u.hostname.endsWith(h))) return u.pathname.split("/").filter(Boolean)[0] || "";
      return "";
    } catch {
      return "";
    }
  }
  s = s.replace(/^@/, "").split(/[/?#\s]/)[0];
  return s;
}

export function instagramUrl(raw) {
  const h = handleFrom(raw, ["instagram.com"]);
  return h ? `https://www.instagram.com/${encodeURIComponent(h)}/` : "";
}

export function facebookUrl(raw) {
  const h = handleFrom(raw, ["facebook.com", "fb.com"]);
  return h ? `https://www.facebook.com/${encodeURIComponent(h)}` : "";
}

/** Agrega ciudad y provincia si faltan. */
export function fullAddress(dir) {
  const s = String(dir ?? "").trim();
  if (!s) return "";
  return slugText(s).includes(slugText(SITE_CITY)) ? s : `${s}, ${SITE_CITY}, ${SITE_PROVINCE}`;
}

export function mapsUrl(dir) {
  const a = fullAddress(dir);
  return a ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(a)}` : "";
}
