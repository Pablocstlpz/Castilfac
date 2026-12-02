//dataset de la empresa demo que siembra seed-demo.js
//todo es ficticio: nombres, NIF/CIF (con letra de control valida), telefonos y emails (.example)
//las medidas van en metros, como en el formulario de presupuestos

//catalogo base: categorias globales (la tabla categorias no tiene empresa_id)
export const CATEGORIAS = [
  { nombre: "Perfiles de aluminio", descripcion: "Perfiles lacados y con rotura de puente térmico", orden: 1 },
  { nombre: "Vidrio", descripcion: "Vidrios simples, laminados, templados y cámaras", orden: 2 },
  { nombre: "Herrajes y accesorios", descripcion: "Manillas, cierres, bisagras, burletes y tornillería", orden: 3 },
  { nombre: "Acero", descripcion: "Tubos y perfiles de acero para estructura y barandillas", orden: 4 },
];

//precio_base = coste de compra; pvp = precio de venta propio de la empresa (tabla precios_empresa)
export const MATERIALES = [
  { codigo: "ALU-S40", categoria: "Perfiles de aluminio", nombre: "Perfil aluminio serie 40 lacado blanco", tipo: "metros_lineales", base: 8.45, merma: 5, pvp: 11.9, proveedor: "Extrusiones del Sur" },
  { codigo: "ALU-RPT60", categoria: "Perfiles de aluminio", nombre: "Perfil aluminio rotura puente térmico serie 60", tipo: "metros_lineales", base: 14.9, merma: 8, pvp: 20.5, proveedor: "Extrusiones del Sur" },
  { codigo: "ALU-RPT70", categoria: "Perfiles de aluminio", nombre: "Perfil aluminio RPT serie 70 antracita", tipo: "metros_lineales", base: 19.8, merma: 8, pvp: 27.5, proveedor: "Extrusiones del Sur" },
  { codigo: "ALU-MAMP", categoria: "Perfiles de aluminio", nombre: "Perfil de mampara aluminio anodizado", tipo: "metros_lineales", base: 6.5, merma: 5, pvp: 9.8, proveedor: "Extrusiones del Sur" },
  { codigo: "ALU-LAMA", categoria: "Perfiles de aluminio", nombre: "Lama de persiana de aluminio térmica", tipo: "metros_cuadrados", base: 24.0, merma: 5, pvp: 33.0, proveedor: "Persianas Guadalquivir" },
  { codigo: "VID-CLI-44", categoria: "Vidrio", nombre: "Vidrio climalit 4/16/4", tipo: "metros_cuadrados", base: 38.5, merma: 12, pvp: 52.0, proveedor: "Vidrios Levante" },
  { codigo: "VID-CLI-BE", categoria: "Vidrio", nombre: "Vidrio climalit bajo emisivo 4/16/4", tipo: "metros_cuadrados", base: 46.0, merma: 12, pvp: 63.0, proveedor: "Vidrios Levante" },
  { codigo: "VID-LAM-33", categoria: "Vidrio", nombre: "Vidrio laminado de seguridad 3+3", tipo: "metros_cuadrados", base: 29.9, merma: 12, pvp: 41.0, proveedor: "Vidrios Levante" },
  { codigo: "VID-TEMP-8", categoria: "Vidrio", nombre: "Vidrio templado transparente 8 mm", tipo: "metros_cuadrados", base: 52.0, merma: 10, pvp: 72.0, proveedor: "Vidrios Levante" },
  { codigo: "HER-MAN", categoria: "Herrajes y accesorios", nombre: "Manilla de aluminio con cierre", tipo: "unidades", base: 6.2, merma: 0, pvp: 9.5, proveedor: "Herrajes Mediterráneo" },
  { codigo: "HER-MULTI", categoria: "Herrajes y accesorios", nombre: "Cierre multipunto para puerta", tipo: "unidades", base: 18.0, merma: 0, pvp: 27.0, proveedor: "Herrajes Mediterráneo" },
  { codigo: "HER-BIS", categoria: "Herrajes y accesorios", nombre: "Bisagra oculta regulable", tipo: "unidades", base: 4.5, merma: 0, pvp: 7.2, proveedor: "Herrajes Mediterráneo" },
  { codigo: "HER-BURL", categoria: "Herrajes y accesorios", nombre: "Burlete de EPDM", tipo: "metros_lineales", base: 0.85, merma: 5, pvp: 1.4, proveedor: "Herrajes Mediterráneo" },
  { codigo: "HER-TORN", categoria: "Herrajes y accesorios", nombre: "Tornillería inox y tacos", tipo: "kilogramos", base: 12.0, merma: 3, pvp: 17.0, proveedor: "Herrajes Mediterráneo" },
  { codigo: "ACE-T40", categoria: "Acero", nombre: "Tubo de acero cuadrado 40x40", tipo: "metros_lineales", base: 4.8, merma: 6, pvp: 7.2, proveedor: "Aceros Mancha" },
  { codigo: "ACE-T6040", categoria: "Acero", nombre: "Tubo de acero rectangular 60x40", tipo: "metros_lineales", base: 6.9, merma: 6, pvp: 10.2, proveedor: "Aceros Mancha" },
  { codigo: "ACE-PLET", categoria: "Acero", nombre: "Pletina de acero 40x5", tipo: "metros_lineales", base: 3.2, merma: 6, pvp: 5.1, proveedor: "Aceros Mancha" },
];

const cliente = (c) => ({ telefono: null, email: null, direccion: null, codigo_postal: null, ciudad: "Sevilla", provincia: "Sevilla", tipo_cliente: "particular", descuento_fijo: 0, notas: null, ...c });

export const CLIENTES = [
  cliente({ clave: "ruiz", nombre_empresa_o_particular: "Construcciones Hermanos Ruiz S.L.", nif_cif: "B41234567", telefono: "+34955123456", email: "compras@hermanosruiz.example", direccion: "Polígono Industrial La Red, nave 12", codigo_postal: "41500", ciudad: "Alcalá de Guadaíra", tipo_cliente: "empresa", descuento_fijo: 5, notas: "Cliente habitual. Paga a 30 días." }),
  cliente({ clave: "maria", nombre_empresa_o_particular: "María Fernández Gil", nif_cif: "12345678Z", telefono: "+34600111222", email: "maria.fernandez@example.com", direccion: "Calle Betis 23, 2ºB", codigo_postal: "41010" }),
  cliente({ clave: "giralda", nombre_empresa_o_particular: "Comunidad de Propietarios Edificio Giralda", nif_cif: "H41520982", telefono: "+34954210300", email: "administracion@edificiogiralda.example", direccion: "Avenida de la Constitución 8", codigo_postal: "41001", tipo_cliente: "empresa", notas: "Contacto: administrador de fincas. Trabajos en zonas comunes fuera de horario comercial." }),
  cliente({ clave: "alameda", nombre_empresa_o_particular: "Restaurante La Alameda S.L.", nif_cif: "B41872300", telefono: "+34954380112", email: "gerencia@laalameda.example", direccion: "Alameda de Hércules 41", codigo_postal: "41002", tipo_cliente: "empresa" }),
  cliente({ clave: "antonio", nombre_empresa_o_particular: "Antonio Morales Vega", nif_cif: "28456137P", telefono: "+34600222333", email: "antonio.morales@example.com", direccion: "Calle Feria 102, 1ºA", codigo_postal: "41003" }),
  cliente({ clave: "clinica", nombre_empresa_o_particular: "Clínica Dental Triana S.L.P.", nif_cif: "B90634155", telefono: "+34954330455", email: "info@dentaltriana.example", direccion: "Calle San Jacinto 17", codigo_postal: "41010", tipo_cliente: "vip", descuento_fijo: 8, notas: "Cliente VIP: prioridad en fabricación." }),
  cliente({ clave: "lucia", nombre_empresa_o_particular: "Lucía Navarro Prieto", nif_cif: "30876214W", telefono: "+34600333444", email: "lucia.navarro@example.com", direccion: "Calle Rioja 6", codigo_postal: "41001" }),
  cliente({ clave: "aljarafe", nombre_empresa_o_particular: "Inmobiliaria Aljarafe Hogar S.L.", nif_cif: "B41228768", telefono: "+34955770210", email: "obras@aljarafehogar.example", direccion: "Avenida de Mairena 55", codigo_postal: "41927", ciudad: "Mairena del Aljarafe", tipo_cliente: "mayorista", descuento_fijo: 12, notas: "Promotora: pedidos por fases de obra." }),
  cliente({ clave: "javier", nombre_empresa_o_particular: "Javier Ortega Lara", nif_cif: "44128930A", telefono: "+34600444555", email: "javier.ortega@example.com", direccion: "Calle Asunción 30, 4ºC", codigo_postal: "41011" }),
  cliente({ clave: "reformas", nombre_empresa_o_particular: "Reformas Integrales Bética S.C.", nif_cif: "J90871237", telefono: "+34955660880", email: "presupuestos@reformasbetica.example", direccion: "Calle Torneo 70", codigo_postal: "41002", tipo_cliente: "empresa", descuento_fijo: 5 }),
];

//elementos reutilizables (descripcion, tipo_producto = categoria del selector del formulario, medidas en metros)
const ventanaCorredera = (ancho, alto, cantidad, perfil = "ALU-RPT60", vidrio = "VID-CLI-44") => ({
  descripcion: `Ventana corredera 2 hojas ${ancho * 100}x${alto * 100} cm`,
  tipo_producto: "Perfiles de aluminio",
  medida_ancho: ancho, medida_alto: alto, cantidad,
  tiempo_estimado_minutos: 180,
  notas_fabricacion: "Revisar escuadra del hueco antes de montar.",
  materiales: [perfil, vidrio, "HER-MAN", "HER-BURL"],
});
const balconera = (ancho, alto, cantidad, perfil = "ALU-S40") => ({
  descripcion: `Puerta balconera abatible ${ancho * 100}x${alto * 100} cm`,
  tipo_producto: "Perfiles de aluminio",
  medida_ancho: ancho, medida_alto: alto, cantidad,
  tiempo_estimado_minutos: 150,
  notas_fabricacion: "Apertura hacia el interior. Vidrio laminado de seguridad.",
  materiales: [perfil, "VID-LAM-33", "HER-MAN", "HER-BIS", "HER-TORN"],
});
const puertaEntrada = (ancho, alto) => ({
  descripcion: `Puerta de entrada de aluminio ${ancho * 100}x${alto * 100} cm`,
  tipo_producto: "Perfiles de aluminio",
  medida_ancho: ancho, medida_alto: alto, cantidad: 1,
  tiempo_estimado_minutos: 300,
  notas_fabricacion: "Cierre multipunto y vidrio laminado en la parte superior.",
  materiales: ["ALU-RPT70", "VID-LAM-33", "HER-MULTI", "HER-BIS", "HER-BURL"],
});
const mampara = (ancho, alto, cantidad = 1) => ({
  descripcion: `Mampara de ducha fija ${ancho * 100}x${alto * 100} cm`,
  tipo_producto: "Vidrio",
  medida_ancho: ancho, medida_alto: alto, cantidad,
  tiempo_estimado_minutos: 90,
  notas_fabricacion: "Vidrio templado. Cantos pulidos.",
  materiales: ["VID-TEMP-8", "ALU-MAMP", "HER-TORN"],
});
const persiana = (ancho, alto, cantidad) => ({
  descripcion: `Persiana de aluminio térmica ${ancho * 100}x${alto * 100} cm`,
  tipo_producto: "Perfiles de aluminio",
  medida_ancho: ancho, medida_alto: alto, cantidad,
  tiempo_estimado_minutos: 60,
  notas_fabricacion: null,
  materiales: ["ALU-LAMA", "HER-TORN"],
});
const barandilla = (largo, alto) => ({
  descripcion: `Barandilla de acero y vidrio ${largo * 100} cm de largo`,
  tipo_producto: "Acero",
  medida_ancho: largo, medida_alto: alto, cantidad: 1,
  tiempo_estimado_minutos: 240,
  notas_fabricacion: "Soldar en taller y galvanizar antes de pintar.",
  materiales: ["ACE-T6040", "ACE-PLET", "VID-LAM-33", "HER-TORN"],
});
const cerramiento = (ancho, alto) => ({
  descripcion: `Cerramiento de terraza ${ancho * 100}x${alto * 100} cm`,
  tipo_producto: "Perfiles de aluminio",
  medida_ancho: ancho, medida_alto: alto, cantidad: 1,
  tiempo_estimado_minutos: 420,
  notas_fabricacion: "Estructura auxiliar de acero anclada al forjado.",
  materiales: ["ALU-RPT60", "VID-CLI-BE", "ACE-T40", "HER-MAN", "HER-BURL"],
});

//presupuestos en todos los estados; los aprobados llevan su pedido
//pagado = parte del importe ya cobrada (0 a 1); operario = si el pedido esta asignado al operario demo
//dias = dias desde hoy (negativo = en el pasado)
export const PRESUPUESTOS = [
  {
    numero: "PRES-DEMO-001", cliente: "ruiz", estado: "aprobado", validez: 30,
    elementos: [ventanaCorredera(1.5, 1.2, 3), balconera(0.9, 2.1, 1)],
    notas_cliente: "Incluye montaje y retirada de los marcos antiguos.",
    pedido: { numero: "PED-DEMO-001", estado: "en_fabricacion", dias: -3, entrega: 10, pagado: 0.3, operario: true, notas: "Revisar medidas del hueco antes de cortar el perfil." },
  },
  {
    numero: "PRES-DEMO-002", cliente: "clinica", estado: "aprobado", validez: 30,
    elementos: [mampara(1.2, 2.0, 2), puertaEntrada(1.0, 2.2)],
    notas_cliente: "Instalación en sábado para no interrumpir la consulta.",
    pedido: { numero: "PED-DEMO-002", estado: "en_fabricacion", dias: -6, entrega: 5, pagado: 0.5, operario: true, notas: "Cliente VIP: priorizar. Cantos del templado pulidos." },
  },
  {
    numero: "PRES-DEMO-003", cliente: "giralda", estado: "aprobado", validez: 30,
    elementos: [barandilla(6.0, 1.1), ventanaCorredera(1.2, 1.0, 4, "ALU-S40", "VID-CLI-44")],
    notas_cliente: "Barandilla de la escalera común y ventanas del rellano.",
    pedido: { numero: "PED-DEMO-003", estado: "finalizado", dias: -40, entrega: -12, pagado: 1, operario: true, notas: "Entregado e instalado sin incidencias." },
  },
  {
    numero: "PRES-DEMO-004", cliente: "maria", estado: "aprobado", validez: 30,
    elementos: [ventanaCorredera(1.4, 1.2, 2, "ALU-RPT70", "VID-CLI-BE"), persiana(1.4, 1.2, 2)],
    notas_cliente: null,
    pedido: { numero: "PED-DEMO-004", estado: "fabricado", dias: -15, entrega: 2, pagado: 0.5, operario: true, notas: "Pendiente de concertar día de instalación." },
  },
  {
    numero: "PRES-DEMO-005", cliente: "alameda", estado: "aprobado", validez: 30,
    elementos: [cerramiento(4.0, 2.5)],
    notas_cliente: "Cerramiento de la terraza del comedor.",
    pedido: { numero: "PED-DEMO-005", estado: "pendiente", dias: -1, entrega: 20, pagado: 0, operario: false, notas: null },
  },
  { numero: "PRES-DEMO-006", cliente: "antonio", estado: "enviado", validez: 15, elementos: [ventanaCorredera(1.2, 1.2, 3), persiana(1.2, 1.2, 3)], notas_cliente: "Precio válido durante 15 días." },
  { numero: "PRES-DEMO-007", cliente: "reformas", estado: "borrador", validez: 30, elementos: [balconera(0.8, 2.1, 2), mampara(1.0, 2.0, 1)], notas_cliente: null },
  { numero: "PRES-DEMO-008", cliente: "lucia", estado: "rechazado", validez: 30, elementos: [puertaEntrada(0.9, 2.1)], notas_cliente: null },
  { numero: "PRES-DEMO-009", cliente: "aljarafe", estado: "caducado", validez: -10, elementos: [ventanaCorredera(1.5, 1.2, 8), balconera(0.9, 2.1, 4)], notas_cliente: "Primera fase de la promoción (8 viviendas)." },
];
