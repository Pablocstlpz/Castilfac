//el seed de demostracion (npm run db:init) es idempotente y deja una empresa operativa
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { api, sequelize, cerrarBD } from "./helpers/entorno.js";
import { sincronizarEsquema } from "../src/data/schema.js";
import {
  sembrarDemo,
  PASSWORD_DEMO_POR_DEFECTO,
  EMAIL_ADMIN_DEMO,
  EMAIL_OPERARIO_DEMO,
} from "../scripts/seed-demo.js";

const TABLAS = ["empresas", "usuarios", "categorias", "materiales", "precios_empresa", "clientes", "presupuestos", "elementos", "elementos_materiales", "pedidos"];

const contarFilas = async () => {
  const cuentas = {};
  for (const tabla of TABLAS) {
    const [[fila]] = await sequelize.query(`SELECT COUNT(*) AS n FROM ${tabla}`);
    cuentas[tabla] = Number(fila.n);
  }
  return cuentas;
};

beforeAll(async () => {
  //esquema desde cero a traves de la funcion que usa db:init
  await sequelize.getQueryInterface().dropAllTables();
  await sincronizarEsquema();
});
afterAll(cerrarBD);

describe("sembrarDemo", () => {
  it("ejecutarlo dos veces no duplica ningun dato", async () => {
    await sembrarDemo();
    const primera = await contarFilas();
    await sembrarDemo();
    const segunda = await contarFilas();

    expect(segunda).toEqual(primera);
    expect(primera).toMatchObject({ empresas: 1, usuarios: 2, clientes: 2, presupuestos: 1, pedidos: 1, elementos: 2 });
    expect(primera.materiales).toBeGreaterThanOrEqual(5);
  });

  it("las cuentas demo pueden iniciar sesion con la contraseña por defecto", async () => {
    const admin = await api().post("/api/usuarios/login").send({ correo: EMAIL_ADMIN_DEMO, contraseña: PASSWORD_DEMO_POR_DEFECTO });
    const operario = await api().post("/api/usuarios/login").send({ correo: EMAIL_OPERARIO_DEMO, contraseña: PASSWORD_DEMO_POR_DEFECTO });

    expect(admin.status).toBe(200);
    expect(admin.body.usuario.rol).toBe("admin");
    expect(operario.status).toBe(200);
    expect(operario.body.usuario.rol).toBe("operario");
  });

  it("la empresa demo tiene datos que mostrar: clientes para el admin y un pedido para el operario", async () => {
    const { body: sesionAdmin } = await api().post("/api/usuarios/login").send({ correo: EMAIL_ADMIN_DEMO, contraseña: PASSWORD_DEMO_POR_DEFECTO });
    const { body: sesionOperario } = await api().post("/api/usuarios/login").send({ correo: EMAIL_OPERARIO_DEMO, contraseña: PASSWORD_DEMO_POR_DEFECTO });
    const empresaId = sesionAdmin.usuario.empresa_id;

    const clientes = await api().get(`/api/clientes/${empresaId}`).set("Authorization", `Bearer ${sesionAdmin.accessToken}`);
    const pedidos = await api()
      .get(`/api/pedidos/operario/${sesionOperario.usuario.id}`)
      .set("Authorization", `Bearer ${sesionOperario.accessToken}`);

    expect(clientes.status).toBe(200);
    expect(clientes.body).toHaveLength(2);
    expect(pedidos.status).toBe(200);
    expect(pedidos.body).toHaveLength(1);
  });

  it("rechaza una contraseña que no cumple la politica fuerte", async () => {
    await expect(sembrarDemo({ password: "debil" })).rejects.toThrow(/contraseña fuerte/);
  });
});
