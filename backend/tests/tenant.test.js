//aislamiento multi-tenant: un admin de la empresa A no puede leer ni modificar datos de la empresa B
//los recursos ajenos responden 404 (no se revela que existen) y los de URL por empresa responden 403
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { api, crearEntorno, cerrarBD, bearer } from "./helpers/entorno.js";
import { Cliente } from "../src/models/cliente.model.js";
import { Pedido } from "../src/models/pedido.model.js";
import { Presupuesto } from "../src/models/presupuesto.model.js";
import { Usuario } from "../src/models/usuario.model.js";
import { Empresa } from "../src/models/empresa.model.js";

let A, B, comoAdminA;

beforeAll(async () => {
  ({ A, B } = await crearEntorno());
  comoAdminA = bearer(A.admin);
});
afterAll(cerrarBD);

//payloads validos (los validators se ejecutan ANTES del controller, si fueran invalidos veriamos 400 en vez de 403/404)
const datosEmpresaB = () => ({
  nombre_comercial: "Empresa B hackeada",
  razon_social: "Empresa B S.L.",
  nif: "B22222222",
  email: "info@empresa-b.com",
  telefono: "+34910000002",
  direccion: "Calle Falsa 1",
  codigo_postal: "28001",
  ciudad: "Madrid",
  provincia: "Madrid",
});

describe("clientes", () => {
  it("GET /clientes/:empresa_id de B -> 403", async () => {
    const res = await api().get(`/api/clientes/${B.empresa.id}`).set(comoAdminA);
    expect(res.status).toBe(403);
  });

  it("GET /clientes/:empresa_id de A solo devuelve clientes de A", async () => {
    const res = await api().get(`/api/clientes/${A.empresa.id}`).set(comoAdminA);

    expect(res.status).toBe(200);
    const ids = res.body.map((c) => c.id);
    expect(ids).toContain(A.cliente.id);
    expect(ids).not.toContain(B.cliente.id);
    expect(res.body.every((c) => c.empresa_id === A.empresa.id)).toBe(true);
  });

  it("GET /clientes/id/:id de B -> 404", async () => {
    const res = await api().get(`/api/clientes/id/${B.cliente.id}`).set(comoAdminA);
    expect(res.status).toBe(404);
  });

  it("PUT /clientes/:id de B -> 404 y el cliente no cambia", async () => {
    const res = await api()
      .put(`/api/clientes/${B.cliente.id}`)
      .set(comoAdminA)
      .send({ nombre_empresa_o_particular: "Robado por A" });

    expect(res.status).toBe(404);
    const enBD = await Cliente.findByPk(B.cliente.id);
    expect(enBD.nombre_empresa_o_particular).toBe("Cliente de Empresa B");
  });

  it("DELETE /clientes/:id de B -> 404 y el cliente sigue existiendo", async () => {
    const res = await api().delete(`/api/clientes/${B.cliente.id}`).set(comoAdminA);

    expect(res.status).toBe(404);
    expect(await Cliente.findByPk(B.cliente.id)).not.toBeNull();
  });
});

describe("presupuestos", () => {
  it("GET /presupuestos/:id de B -> 404", async () => {
    const res = await api().get(`/api/presupuestos/${B.presupuesto.id}`).set(comoAdminA);
    expect(res.status).toBe(404);
  });

  it("PUT /presupuestos/:id de B -> 404 y no se modifica", async () => {
    const res = await api()
      .put(`/api/presupuestos/${B.presupuesto.id}`)
      .set(comoAdminA)
      .send({ precio_final: 1 });

    expect(res.status).toBe(404);
    const enBD = await Presupuesto.findByPk(B.presupuesto.id);
    expect(Number(enBD.precio_final)).toBe(1000);
  });

  it("PATCH /presupuestos/:id/estado de B -> 404", async () => {
    const res = await api()
      .patch(`/api/presupuestos/${B.presupuesto.id}/estado`)
      .set(comoAdminA)
      .send({ estado: "rechazado" });

    expect(res.status).toBe(404);
    expect((await Presupuesto.findByPk(B.presupuesto.id)).estado).toBe("borrador");
  });

  it("GET /empresas/:id/presupuestos de B -> 403", async () => {
    const res = await api().get(`/api/empresas/${B.empresa.id}/presupuestos`).set(comoAdminA);
    expect(res.status).toBe(403);
  });

  it("POST /presupuestos con un cliente de B -> 400 (no se crea nada)", async () => {
    const antes = await Presupuesto.count();
    const res = await api()
      .post("/api/presupuestos")
      .set(comoAdminA)
      .send({ cliente_id: B.cliente.id, numero_presupuesto: "PRES-X" });

    expect(res.status).toBe(400);
    expect(await Presupuesto.count()).toBe(antes);
  });
});

describe("pedidos", () => {
  it("GET /pedidos/:id de B -> 404", async () => {
    const res = await api().get(`/api/pedidos/${B.pedido.id}`).set(comoAdminA);
    expect(res.status).toBe(404);
  });

  it("PUT /pedidos/:id de B -> 404 y no se modifica", async () => {
    const res = await api()
      .put(`/api/pedidos/${B.pedido.id}`)
      .set(comoAdminA)
      .send({ importe_acordado: 1 });

    expect(res.status).toBe(404);
    expect(Number((await Pedido.findByPk(B.pedido.id)).importe_acordado)).toBe(1000);
  });

  it("DELETE /pedidos/:id de B -> 404 y el pedido sigue existiendo", async () => {
    const res = await api().delete(`/api/pedidos/${B.pedido.id}`).set(comoAdminA);

    expect(res.status).toBe(404);
    expect(await Pedido.findByPk(B.pedido.id)).not.toBeNull();
  });

  it("los listados por empresa de B (pedidos y finanzas) -> 403", async () => {
    const pedidos = await api().get(`/api/pedidos/empresa/${B.empresa.id}`).set(comoAdminA);
    const finanzas = await api().get(`/api/pedidos/finanzas/empresa/${B.empresa.id}`).set(comoAdminA);

    expect(pedidos.status).toBe(403);
    expect(finanzas.status).toBe(403);
  });

  it("POST /pedidos con un presupuesto de B -> 404 (no se crea el pedido)", async () => {
    const antes = await Pedido.count();
    const res = await api()
      .post("/api/pedidos")
      .set(comoAdminA)
      .send({ presupuesto_id: B.presupuesto.id, cliente_id: A.cliente.id, importe_acordado: 10 });

    expect(res.status).toBe(404);
    expect(await Pedido.count()).toBe(antes);
  });

  it("POST /pedidos asignando un operario de B -> 400", async () => {
    const res = await api()
      .post("/api/pedidos")
      .set(comoAdminA)
      .send({
        presupuesto_id: A.presupuesto.id,
        cliente_id: A.cliente.id,
        operario_asignado_id: B.operario.id,
        importe_acordado: 10,
      });

    expect(res.status).toBe(400);
  });
});

describe("usuarios", () => {
  it("GET /usuarios solo devuelve usuarios de A", async () => {
    const res = await api().get("/api/usuarios").set(comoAdminA);

    expect(res.status).toBe(200);
    expect(res.body.length).toBeGreaterThan(0);
    expect(res.body.every((u) => u.empresa_id === A.empresa.id)).toBe(true);
    expect(res.body.map((u) => u.id)).not.toContain(B.admin.id);
  });

  it("GET /usuarios/empresa/:empresa_id de B -> 403", async () => {
    const res = await api().get(`/api/usuarios/empresa/${B.empresa.id}`).set(comoAdminA);
    expect(res.status).toBe(403);
  });

  it("GET /usuarios/:id de B -> 404", async () => {
    const res = await api().get(`/api/usuarios/${B.operario.id}`).set(comoAdminA);
    expect(res.status).toBe(404);
  });

  it("PUT /usuarios/:id de B -> 404 y el usuario no cambia", async () => {
    const res = await api()
      .put(`/api/usuarios/${B.operario.id}`)
      .set(comoAdminA)
      .send({ empresa_id: A.empresa.id, nombre: "Secuestrado", email: "secuestrado@empresa-a.com", rol: "operario" });

    expect(res.status).toBe(404);
    const enBD = await Usuario.findByPk(B.operario.id);
    expect(enBD.empresa_id).toBe(B.empresa.id);
    expect(enBD.nombre).toBe("Operario B");
  });

  it("DELETE /usuarios/:id de B -> 404 y el usuario sigue existiendo", async () => {
    const res = await api().delete(`/api/usuarios/${B.operario.id}`).set(comoAdminA);

    expect(res.status).toBe(404);
    expect(await Usuario.findByPk(B.operario.id)).not.toBeNull();
  });
});

describe("empresas", () => {
  it("GET /empresas/:id de B -> 403", async () => {
    const res = await api().get(`/api/empresas/${B.empresa.id}`).set(comoAdminA);
    expect(res.status).toBe(403);
  });

  it("PUT /empresas/:id de B -> 403 y la empresa no cambia", async () => {
    const res = await api().put(`/api/empresas/${B.empresa.id}`).set(comoAdminA).send(datosEmpresaB());

    expect(res.status).toBe(403);
    expect((await Empresa.findByPk(B.empresa.id)).nombre_comercial).toBe("Empresa B");
  });

  it("GET /empresas (listado global) es solo para superadmin -> 403 para un admin", async () => {
    const res = await api().get("/api/empresas").set(comoAdminA);
    expect(res.status).toBe(403);
  });
});
