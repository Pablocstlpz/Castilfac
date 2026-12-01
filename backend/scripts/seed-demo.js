//datos de demostracion de Castilfac: una empresa completa con usuarios, catalogo, clientes,
//un presupuesto y un pedido, suficiente para recorrer toda la aplicacion y hacer capturas.
//
//es IDEMPOTENTE: cada fila se busca por su clave natural (nif, email, codigo, numero...) y solo se
//crea si no existe, asi que ejecutarlo varias veces no duplica nada ni pisa cambios hechos a mano.
//usa los modelos reales y el mismo hash (bcrypt, 12 rondas) que la aplicacion.
import { sequelize } from "../src/data/db.js";
import { Empresa } from "../src/models/empresa.model.js";
import { Usuario } from "../src/models/usuario.model.js";
import { Categoria } from "../src/models/categoria.model.js";
import { Material } from "../src/models/material.model.js";
import { PrecioEmpresa } from "../src/models/precioEmpresa.model.js";
import { Cliente } from "../src/models/cliente.model.js";
import { Presupuesto } from "../src/models/presupuesto.model.js";
import { Elemento } from "../src/models/elemento.model.js";
import { ElementoMaterial } from "../src/models/elementoMaterial.model.js";
import { Pedido } from "../src/models/pedido.model.js";
import { hashPassword } from "../src/utils/seguridad.js";
import { REGEX_PASSWORD_FUERTE } from "../src/utils/regex.js";

export const PASSWORD_DEMO_POR_DEFECTO = "Demo1234!";
export const EMAIL_ADMIN_DEMO = "admin@demo.com";
export const EMAIL_OPERARIO_DEMO = "operario@demo.com";

const NIF_EMPRESA_DEMO = "B12345674";
const NUMERO_PRESUPUESTO_DEMO = "PRES-DEMO-001";
const NUMERO_PEDIDO_DEMO = "PED-DEMO-001";

//redondeo a 2 decimales para los importes en euros
const redondear = (n) => Math.round(n * 100) / 100;

//fecha local en formato YYYY-MM-DD (las columnas DATEONLY lo aceptan tal cual)
const fechaISO = (diasDesdeHoy = 0) => {
  const d = new Date();
  d.setDate(d.getDate() + diasDesdeHoy);
  const mes = String(d.getMonth() + 1).padStart(2, "0");
  const dia = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${mes}-${dia}`;
};

//catalogo base: categorias globales (la tabla categorias no tiene empresa_id)
const CATEGORIAS = [
  { nombre: "Perfiles de aluminio", descripcion: "Perfiles lacados y con rotura de puente térmico", orden: 1 },
  { nombre: "Vidrio", descripcion: "Vidrios simples, laminados y cámaras", orden: 2 },
  { nombre: "Herrajes y accesorios", descripcion: "Manillas, cierres, burletes y tornillería", orden: 3 },
  { nombre: "Acero", descripcion: "Tubos y perfiles de acero para estructura", orden: 4 },
];

//materiales de la empresa demo: precio_base (coste) y merma recomendada
//pvp = precio de venta propio de la empresa (tabla precios_empresa)
const MATERIALES = [
  { codigo: "ALU-S40", categoria: "Perfiles de aluminio", nombre: "Perfil aluminio serie 40 lacado blanco", tipo: "metros_lineales", base: 8.45, merma: 5, pvp: 11.9, proveedor: "Extrusiones del Sur" },
  { codigo: "ALU-RPT60", categoria: "Perfiles de aluminio", nombre: "Perfil aluminio rotura puente térmico serie 60", tipo: "metros_lineales", base: 14.9, merma: 8, pvp: 20.5, proveedor: "Extrusiones del Sur" },
  { codigo: "VID-CLI-44", categoria: "Vidrio", nombre: "Vidrio climalit 4/16/4", tipo: "metros_cuadrados", base: 38.5, merma: 12, pvp: 52.0, proveedor: "Vidrios Levante" },
  { codigo: "VID-LAM-33", categoria: "Vidrio", nombre: "Vidrio laminado de seguridad 3+3", tipo: "metros_cuadrados", base: 29.9, merma: 12, pvp: 41.0, proveedor: "Vidrios Levante" },
  { codigo: "HER-MAN", categoria: "Herrajes y accesorios", nombre: "Manilla de aluminio con cierre", tipo: "unidades", base: 6.2, merma: 0, pvp: 9.5, proveedor: "Herrajes Mediterráneo" },
  { codigo: "HER-TORN", categoria: "Herrajes y accesorios", nombre: "Tornillería inox y tacos", tipo: "kilogramos", base: 12.0, merma: 3, pvp: 17.0, proveedor: "Herrajes Mediterráneo" },
  { codigo: "ACE-T40", categoria: "Acero", nombre: "Tubo de acero cuadrado 40x40", tipo: "metros_lineales", base: 4.8, merma: 6, pvp: 7.2, proveedor: "Aceros Mancha" },
];

const CLIENTES = [
  {
    nombre_empresa_o_particular: "Construcciones Hermanos Ruiz S.L.",
    nif_cif: "B41234567",
    telefono: "+34955123456",
    email: "compras@hermanosruiz.example",
    direccion: "Polígono Industrial La Red, nave 12",
    codigo_postal: "41500",
    ciudad: "Alcalá de Guadaíra",
    provincia: "Sevilla",
    tipo_cliente: "empresa",
    descuento_fijo: 5,
    notas: "Cliente habitual. Paga a 30 días.",
  },
  {
    nombre_empresa_o_particular: "María Fernández Gil",
    nif_cif: "12345678Z",
    telefono: "+34600111222",
    email: "maria.fernandez@example.com",
    direccion: "Calle Betis 23, 2ºB",
    codigo_postal: "41010",
    ciudad: "Sevilla",
    provincia: "Sevilla",
    tipo_cliente: "particular",
    descuento_fijo: 0,
    notas: null,
  },
];

//elementos del presupuesto demo. Medidas en metros, como en el formulario de presupuestos.
//tipo_producto es el nombre de una categoria (es lo que ofrece el selector del formulario)
const ELEMENTOS = [
  {
    descripcion: "Ventana corredera 2 hojas 150x120 cm",
    tipo_producto: "Perfiles de aluminio",
    medida_ancho: 1.5,
    medida_alto: 1.2,
    cantidad: 3,
    tiempo_estimado_minutos: 180,
    notas_fabricacion: "Lacado blanco RAL 9016. Vidrio climalit.",
    materiales: ["ALU-RPT60", "VID-CLI-44", "HER-MAN"],
  },
  {
    descripcion: "Puerta balconera abatible 90x210 cm",
    tipo_producto: "Perfiles de aluminio",
    medida_ancho: 0.9,
    medida_alto: 2.1,
    cantidad: 1,
    tiempo_estimado_minutos: 150,
    notas_fabricacion: "Apertura hacia el interior. Vidrio laminado de seguridad.",
    materiales: ["ALU-S40", "VID-LAM-33", "HER-MAN", "HER-TORN"],
  },
];

//precio/hora del taller con el que se calcula la mano de obra (mismo valor por defecto que el formulario)
const PRECIO_HORA_TALLER = 30;

//cantidad de material de una linea, con la misma formula que el formulario de presupuestos
const cantidadMaterial = (tipoUnidad, el, merma) => {
  const factor = 1 + merma / 100;
  if (tipoUnidad === "metros_cuadrados") return el.medida_ancho * el.medida_alto * el.cantidad * factor;
  if (tipoUnidad === "metros_lineales") return (el.medida_ancho * 2 + el.medida_alto * 2) * el.cantidad * factor;
  return el.cantidad * factor;
};

//crea la empresa demo con la suscripcion siempre activa y el email ya verificado
const asegurarEmpresa = async (t) => {
  const [empresa] = await Empresa.findOrCreate({
    where: { nif: NIF_EMPRESA_DEMO },
    defaults: {
      nombre_comercial: "Aluminios y Cristales Demo",
      razon_social: "Aluminios y Cristales Demo S.L.",
      email: "info@aluminiosdemo.example",
      telefono: "+34954000000",
      direccion: "Calle Industria 14",
      codigo_postal: "41007",
      ciudad: "Sevilla",
      provincia: "Sevilla",
      suscripcion_activa: true,
      fecha_vencimiento: "2099-12-31",
      activo: true,
      email_verificado: true,
    },
    transaction: t,
  });
  return empresa;
};

const asegurarUsuario = async (t, empresa, { nombre, email, rol }, passwordHash) => {
  const [usuario] = await Usuario.findOrCreate({
    where: { email },
    defaults: { empresa_id: empresa.id, nombre, rol, password: passwordHash, activo: true },
    transaction: t,
  });
  return usuario;
};

//categorias y materiales; devuelve un mapa codigo -> { material, pvp, merma }
const asegurarCatalogo = async (t, empresa, admin) => {
  const categorias = {};
  for (const c of CATEGORIAS) {
    const [categoria] = await Categoria.findOrCreate({ where: { nombre: c.nombre }, defaults: c, transaction: t });
    categorias[c.nombre] = categoria;
  }

  const catalogo = {};
  for (const m of MATERIALES) {
    const [material] = await Material.findOrCreate({
      where: { empresa_id: empresa.id, codigo_interno: m.codigo },
      defaults: {
        categoria_id: categorias[m.categoria].id,
        nombre: m.nombre,
        tipo_unidad: m.tipo,
        precio_base: m.base,
        porcentaje_merma_recomendado: m.merma,
        proveedor: m.proveedor,
        activo: true,
      },
      transaction: t,
    });
    await PrecioEmpresa.findOrCreate({
      where: { empresa_id: empresa.id, material_id: material.id },
      defaults: { precio_venta: m.pvp, porcentaje_merma: m.merma, usuario_id: admin.id },
      transaction: t,
    });
    catalogo[m.codigo] = { material, pvp: m.pvp, merma: m.merma };
  }
  return catalogo;
};

const asegurarClientes = async (t, empresa) => {
  const clientes = [];
  for (const c of CLIENTES) {
    const [cliente] = await Cliente.findOrCreate({
      where: { empresa_id: empresa.id, nombre_empresa_o_particular: c.nombre_empresa_o_particular },
      defaults: c,
      transaction: t,
    });
    clientes.push(cliente);
  }
  return clientes;
};

//presupuesto aprobado con sus elementos y desglose de materiales (precios congelados = PVP de la empresa)
const asegurarPresupuesto = async (t, empresa, cliente, admin, catalogo) => {
  const existente = await Presupuesto.findOne({
    where: { empresa_id: empresa.id, numero_presupuesto: NUMERO_PRESUPUESTO_DEMO },
    transaction: t,
  });
  if (existente) return existente;

  //calculo cantidades y costes de cada linea antes de insertar
  const lineas = ELEMENTOS.map((el) => {
    const materiales = el.materiales.map((codigo) => {
      const { material, pvp, merma } = catalogo[codigo];
      const cantidad = redondear(cantidadMaterial(material.tipo_unidad, el, merma));
      return {
        material_id: material.id,
        nombre_material_snapshot: material.nombre,
        cantidad_calculada: cantidad,
        precio_congelado: pvp,
        coste_total: redondear(cantidad * pvp),
      };
    });
    const coste_linea = redondear(materiales.reduce((suma, m) => suma + m.coste_total, 0));
    return { ...el, materiales, coste_linea };
  });

  const costeMateriales = redondear(lineas.reduce((suma, l) => suma + l.coste_linea, 0));
  const minutos = ELEMENTOS.reduce((suma, el) => suma + el.tiempo_estimado_minutos * el.cantidad, 0);
  const costeManoObra = redondear((minutos / 60) * PRECIO_HORA_TALLER);
  const otrosCostes = 60;
  const porcentajeBeneficio = 20;
  const descuento = cliente.descuento_fijo ? Number(cliente.descuento_fijo) : 0;
  const precioSinDescuento = redondear((costeMateriales + costeManoObra + otrosCostes) * (1 + porcentajeBeneficio / 100));
  const precioFinal = redondear(precioSinDescuento * (1 - descuento / 100));

  const presupuesto = await Presupuesto.create(
    {
      empresa_id: empresa.id,
      numero_presupuesto: NUMERO_PRESUPUESTO_DEMO,
      cliente_id: cliente.id,
      usuario_id: admin.id,
      version: 1,
      coste_materiales: costeMateriales,
      coste_mano_obra: costeManoObra,
      otros_costes: otrosCostes,
      porcentaje_beneficio: porcentajeBeneficio,
      precio_sin_descuento: precioSinDescuento,
      descuento_aplicado: descuento,
      motivo_descuento: descuento ? "Descuento de cliente habitual" : null,
      precio_final: precioFinal,
      estado: "aprobado",
      valido_hasta: fechaISO(30),
      notas_cliente: "Incluye montaje y retirada de los marcos antiguos.",
      notas_internas: "Presupuesto de ejemplo generado por db:init.",
    },
    { transaction: t },
  );

  for (const [orden, linea] of lineas.entries()) {
    const elemento = await Elemento.create(
      {
        presupuesto_id: presupuesto.id,
        orden,
        tipo_producto: linea.tipo_producto,
        descripcion: linea.descripcion,
        medida_ancho: linea.medida_ancho,
        medida_alto: linea.medida_alto,
        cantidad: linea.cantidad,
        tiempo_estimado_minutos: linea.tiempo_estimado_minutos,
        notas_fabricacion: linea.notas_fabricacion,
        coste_linea: linea.coste_linea,
      },
      { transaction: t },
    );
    for (const m of linea.materiales) {
      await ElementoMaterial.create({ elemento_id: elemento.id, ...m }, { transaction: t });
    }
  }
  return presupuesto;
};

//pedido en fabricacion asignado al operario (es el que ve en su panel)
const asegurarPedido = async (t, empresa, presupuesto, cliente, operario) => {
  const [pedido] = await Pedido.findOrCreate({
    where: { empresa_id: empresa.id, numero_pedido: NUMERO_PEDIDO_DEMO },
    defaults: {
      presupuesto_id: presupuesto.id,
      cliente_id: cliente.id,
      estado_fabricacion: "en_fabricacion",
      fecha_pedido: fechaISO(-3),
      fecha_inicio_estimada: fechaISO(-1),
      fecha_entrega_estimada: fechaISO(10),
      importe_acordado: presupuesto.precio_final,
      importe_pagado: redondear(Number(presupuesto.precio_final) * 0.3),
      operario_asignado_id: operario.id,
      notas_operario: "Revisar medidas del hueco antes de cortar el perfil.",
    },
    transaction: t,
  });
  return pedido;
};

//punto de entrada: devuelve un resumen con los ids creados/encontrados
export const sembrarDemo = async ({ password = PASSWORD_DEMO_POR_DEFECTO } = {}) => {
  if (!REGEX_PASSWORD_FUERTE.test(password)) {
    throw new Error(
      "SEED_DEMO_PASSWORD no cumple la politica de contraseña fuerte (8+ caracteres, mayuscula, numero y simbolo)",
    );
  }
  const passwordHash = await hashPassword(password);

  return sequelize.transaction(async (t) => {
    const empresa = await asegurarEmpresa(t);
    const admin = await asegurarUsuario(t, empresa, { nombre: "Admin Demo", email: EMAIL_ADMIN_DEMO, rol: "admin" }, passwordHash);
    const operario = await asegurarUsuario(t, empresa, { nombre: "Operario Demo", email: EMAIL_OPERARIO_DEMO, rol: "operario" }, passwordHash);
    const catalogo = await asegurarCatalogo(t, empresa, admin);
    const clientes = await asegurarClientes(t, empresa);
    const clienteEmpresa = clientes[0];
    const presupuesto = await asegurarPresupuesto(t, empresa, clienteEmpresa, admin, catalogo);
    const pedido = await asegurarPedido(t, empresa, presupuesto, clienteEmpresa, operario);
    return {
      empresa: empresa.nombre_comercial,
      empresa_id: empresa.id,
      usuarios: [admin.email, operario.email],
      materiales: Object.keys(catalogo).length,
      clientes: clientes.length,
      presupuesto: presupuesto.numero_presupuesto,
      pedido: pedido.numero_pedido,
    };
  });
};
