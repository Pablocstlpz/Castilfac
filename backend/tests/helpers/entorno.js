//fixtures compartidos: recrea el esquema y monta DOS empresas (A y B) independientes
//cada una con un admin y un operario, un cliente, un presupuesto y un pedido
import request from "supertest";
import app from "../../src/app.js";
import { sequelize } from "../../src/data/db.js";
import "../../src/models/associations.js";
import { Empresa } from "../../src/models/empresa.model.js";
import { Usuario } from "../../src/models/usuario.model.js";
import { Cliente } from "../../src/models/cliente.model.js";
import { Presupuesto } from "../../src/models/presupuesto.model.js";
import { Pedido } from "../../src/models/pedido.model.js";
import { Categoria } from "../../src/models/categoria.model.js";
import { Material } from "../../src/models/material.model.js";
import { hashPassword } from "../../src/utils/seguridad.js";
import { generarAccessToken, generarRefreshToken } from "../../src/middlewares/auth.middleware.js";

export { app, sequelize };
export const PASSWORD = "Fixture123!";

//cliente HTTP contra la app en memoria (sin abrir ningun puerto)
export const api = () => request(app);

//atajo: devuelve los tokens de un usuario firmados con las claves de la propia app
export const tokensDe = (usuario) => {
  const payload = { id: usuario.id, rol: usuario.rol, empresa_id: usuario.empresa_id };
  return { access: generarAccessToken(payload), refresh: generarRefreshToken(payload) };
};

//cabecera Authorization lista para .set(...)
export const bearer = (usuario) => ({ Authorization: `Bearer ${tokensDe(usuario).access}` });

export const crearEmpresa = (letra, extra = {}) =>
  Empresa.create({
    nombre_comercial: `Empresa ${letra}`,
    razon_social: `Empresa ${letra} S.L.`,
    nif: letra === "A" ? "B11111111" : letra === "B" ? "B22222222" : "B33333333",
    email: `info@empresa-${letra.toLowerCase()}.com`,
    telefono: `+3491000000${letra === "A" ? 1 : letra === "B" ? 2 : 3}`,
    suscripcion_activa: true,
    fecha_vencimiento: "2099-12-31",
    activo: true,
    email_verificado: true,
    ...extra,
  });

//crea cliente + presupuesto + pedido de una empresa (el pedido queda asignado a `operario`)
const crearDatosDeNegocio = async (empresa, admin, operario) => {
  const cliente = await Cliente.create({
    empresa_id: empresa.id,
    nombre_empresa_o_particular: `Cliente de ${empresa.nombre_comercial}`,
  });
  const presupuesto = await Presupuesto.create({
    empresa_id: empresa.id,
    numero_presupuesto: `PRES-${empresa.id}-1`,
    cliente_id: cliente.id,
    usuario_id: admin.id,
    precio_final: 1000,
  });
  const pedido = await Pedido.create({
    empresa_id: empresa.id,
    numero_pedido: `PED-${empresa.id}-1`,
    presupuesto_id: presupuesto.id,
    cliente_id: cliente.id,
    operario_asignado_id: operario.id,
    estado_fabricacion: "en_fabricacion",
    fecha_pedido: "2026-01-15",
    importe_acordado: 1000,
  });
  return { cliente, presupuesto, pedido };
};

//recrea TODO el esquema desde cero y devuelve los fixtures
//empresa A: admin, operario, operario2 (sin pedidos) y datos de negocio; pedido2 sin operario asignado
//empresa B: admin, operario y datos de negocio
export const crearEntorno = async () => {
  await sequelize.sync({ force: true });
  //bcrypt a 12 rondas tarda ~250 ms: calculo el hash una vez y lo reutilizo en todos los usuarios
  const password = await hashPassword(PASSWORD);
  const nuevoUsuario = (empresa, nombre, rol, email) =>
    Usuario.create({ empresa_id: empresa.id, nombre, email, password, rol });

  const empresaA = await crearEmpresa("A");
  const empresaB = await crearEmpresa("B");

  const adminA = await nuevoUsuario(empresaA, "Admin A", "admin", "admin@empresa-a.com");
  const operarioA = await nuevoUsuario(empresaA, "Operario A", "operario", "operario@empresa-a.com");
  const operario2A = await nuevoUsuario(empresaA, "Operario Dos A", "operario", "operario2@empresa-a.com");
  const adminB = await nuevoUsuario(empresaB, "Admin B", "admin", "admin@empresa-b.com");
  const operarioB = await nuevoUsuario(empresaB, "Operario B", "operario", "operario@empresa-b.com");

  const A = { empresa: empresaA, admin: adminA, operario: operarioA, operario2: operario2A };
  const B = { empresa: empresaB, admin: adminB, operario: operarioB };
  Object.assign(A, await crearDatosDeNegocio(empresaA, adminA, operarioA));
  Object.assign(B, await crearDatosDeNegocio(empresaB, adminB, operarioB));

  //segundo pedido de A asignado a OTRO operario: el operarioA no debe poder verlo ni cerrarlo
  A.presupuesto2 = await Presupuesto.create({
    empresa_id: empresaA.id,
    numero_presupuesto: `PRES-${empresaA.id}-2`,
    cliente_id: A.cliente.id,
    usuario_id: adminA.id,
  });
  A.pedidoAjeno = await Pedido.create({
    empresa_id: empresaA.id,
    numero_pedido: `PED-${empresaA.id}-2`,
    presupuesto_id: A.presupuesto2.id,
    cliente_id: A.cliente.id,
    operario_asignado_id: operario2A.id,
    estado_fabricacion: "en_fabricacion",
    fecha_pedido: "2026-01-16",
    importe_acordado: 500,
  });

  //un material de A para los presupuestos con desglose
  const categoria = await Categoria.create({ nombre: "Perfiles" });
  A.material = await Material.create({
    empresa_id: empresaA.id,
    categoria_id: categoria.id,
    nombre: "Perfil aluminio",
    tipo_unidad: "metros_lineales",
    precio_base: 10,
  });

  return { A, B };
};

//cierra el pool para que vitest no se quede esperando conexiones abiertas
export const cerrarBD = () => sequelize.close();
