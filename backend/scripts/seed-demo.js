//datos de demostracion de Castilfac: una empresa completa con usuarios, catalogo, clientes,
//presupuestos en todos los estados y pedidos en distintas fases de fabricacion y cobro.
//el dataset esta en datos-demo.js; aqui solo esta la logica que lo inserta.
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
import { CATEGORIAS, MATERIALES, CLIENTES, PRESUPUESTOS } from "./datos-demo.js";

export const PASSWORD_DEMO_POR_DEFECTO = "Demo1234!";
export const EMAIL_ADMIN_DEMO = "admin@demo.com";
export const EMAIL_OPERARIO_DEMO = "operario@demo.com";

const NIF_EMPRESA_DEMO = "B12345674";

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

//devuelve un mapa clave -> cliente
const asegurarClientes = async (t, empresa) => {
  const clientes = {};
  for (const c of CLIENTES) {
    const { clave, ...datos } = c;
    const [cliente] = await Cliente.findOrCreate({
      where: { empresa_id: empresa.id, nombre_empresa_o_particular: datos.nombre_empresa_o_particular },
      defaults: datos,
      transaction: t,
    });
    clientes[clave] = cliente;
  }
  return clientes;
};

//fechas de envio y respuesta segun el estado del presupuesto
const fechasDeEstado = (estado) => {
  const enviado = ["enviado", "aprobado", "rechazado", "caducado"].includes(estado);
  const respondido = ["aprobado", "rechazado"].includes(estado);
  return { fecha_envio: enviado ? new Date() : null, fecha_respuesta: respondido ? new Date() : null };
};

//presupuesto con sus elementos y desglose de materiales (precios congelados = PVP de la empresa)
const asegurarPresupuesto = async (t, empresa, cliente, admin, catalogo, def) => {
  const existente = await Presupuesto.findOne({
    where: { empresa_id: empresa.id, numero_presupuesto: def.numero },
    transaction: t,
  });
  if (existente) return existente;

  //calculo cantidades y costes de cada linea antes de insertar
  const lineas = def.elementos.map((el) => {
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
  const minutos = def.elementos.reduce((suma, el) => suma + el.tiempo_estimado_minutos * el.cantidad, 0);
  const costeManoObra = redondear((minutos / 60) * PRECIO_HORA_TALLER);
  const otrosCostes = 60;
  const porcentajeBeneficio = 20;
  const descuento = cliente.descuento_fijo ? Number(cliente.descuento_fijo) : 0;
  const precioSinDescuento = redondear((costeMateriales + costeManoObra + otrosCostes) * (1 + porcentajeBeneficio / 100));
  const precioFinal = redondear(precioSinDescuento * (1 - descuento / 100));

  const presupuesto = await Presupuesto.create(
    {
      empresa_id: empresa.id,
      numero_presupuesto: def.numero,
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
      estado: def.estado,
      valido_hasta: fechaISO(def.validez),
      ...fechasDeEstado(def.estado),
      notas_cliente: def.notas_cliente,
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

//pedido de un presupuesto aprobado, con su estado de fabricacion, cobro y operario
const asegurarPedido = async (t, empresa, presupuesto, cliente, operario, def) => {
  const importe = Number(presupuesto.precio_final);
  const entregado = ["entregado", "instalado", "finalizado"].includes(def.estado);
  const [pedido] = await Pedido.findOrCreate({
    where: { empresa_id: empresa.id, numero_pedido: def.numero },
    defaults: {
      presupuesto_id: presupuesto.id,
      cliente_id: cliente.id,
      estado_fabricacion: def.estado,
      fecha_pedido: fechaISO(def.dias),
      fecha_inicio_estimada: fechaISO(def.dias + 2),
      fecha_entrega_estimada: fechaISO(def.entrega),
      fecha_entrega_real: entregado ? fechaISO(def.entrega) : null,
      fecha_instalacion: def.estado === "finalizado" ? fechaISO(def.entrega) : null,
      importe_acordado: importe,
      importe_pagado: redondear(importe * def.pagado),
      operario_asignado_id: def.operario ? operario.id : null,
      notas_operario: def.notas,
    },
    transaction: t,
  });
  return pedido;
};

//punto de entrada: devuelve un resumen de lo creado/encontrado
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

    const presupuestos = [];
    const pedidos = [];
    for (const def of PRESUPUESTOS) {
      const cliente = clientes[def.cliente];
      const presupuesto = await asegurarPresupuesto(t, empresa, cliente, admin, catalogo, def);
      presupuestos.push(presupuesto.numero_presupuesto);
      if (def.pedido) {
        const pedido = await asegurarPedido(t, empresa, presupuesto, cliente, operario, def.pedido);
        pedidos.push(pedido.numero_pedido);
      }
    }
    return {
      empresa: empresa.nombre_comercial,
      empresa_id: empresa.id,
      usuarios: [admin.email, operario.email],
      materiales: Object.keys(catalogo).length,
      clientes: Object.keys(clientes).length,
      presupuestos,
      pedidos,
    };
  });
};
