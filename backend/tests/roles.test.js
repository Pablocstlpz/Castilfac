//autorizacion por rol: lo que un operario NO puede hacer y lo que SI puede (solo sus pedidos)
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { api, crearEntorno, cerrarBD, bearer } from "./helpers/entorno.js";
import { Pedido } from "../src/models/pedido.model.js";
import { Empresa } from "../src/models/empresa.model.js";

let A, comoOperario, comoAdmin;

beforeAll(async () => {
  ({ A } = await crearEntorno());
  comoOperario = bearer(A.operario);
  comoAdmin = bearer(A.admin);
});
afterAll(cerrarBD);

describe("rutas solo para admin", () => {
  //[descripcion, metodo, ruta]: el rol se comprueba antes que los validators, por eso basta con un body vacio
  const prohibidas = [
    ["ver las finanzas", "get", () => `/api/pedidos/finanzas/empresa/${A.empresa.id}`],
    ["listar los pedidos de la empresa", "get", () => `/api/pedidos/empresa/${A.empresa.id}`],
    ["crear un pedido", "post", () => "/api/pedidos"],
    ["borrar un pedido", "delete", () => `/api/pedidos/${A.pedido.id}`],
    ["crear un cliente", "post", () => "/api/clientes"],
    ["borrar un cliente", "delete", () => `/api/clientes/${A.cliente.id}`],
    ["crear un presupuesto", "post", () => "/api/presupuestos"],
    ["listar los usuarios", "get", () => "/api/usuarios"],
    ["crear un usuario", "post", () => "/api/usuarios"],
  ];

  it.each(prohibidas)("el operario no puede %s -> 403", async (_descripcion, metodo, ruta) => {
    const res = await api()[metodo](ruta()).set(comoOperario).send({});
    expect(res.status).toBe(403);
  });
});

describe("el operario y sus pedidos", () => {
  it("puede ver un pedido que tiene asignado", async () => {
    const res = await api().get(`/api/pedidos/${A.pedido.id}`).set(comoOperario);

    expect(res.status).toBe(200);
    expect(res.body.id).toBe(A.pedido.id);
  });

  it("NO puede ver un pedido asignado a otro operario de su misma empresa -> 404", async () => {
    const res = await api().get(`/api/pedidos/${A.pedidoAjeno.id}`).set(comoOperario);
    expect(res.status).toBe(404);
  });

  it("su listado /pedidos/operario/:id solo contiene sus pedidos", async () => {
    const res = await api().get(`/api/pedidos/operario/${A.operario.id}`).set(comoOperario);

    expect(res.status).toBe(200);
    expect(res.body.map((p) => p.id)).toEqual([A.pedido.id]);
  });

  it("no puede consultar el listado ni el historial de otro operario -> 403", async () => {
    const listado = await api().get(`/api/pedidos/operario/${A.operario2.id}`).set(comoOperario);
    const historial = await api().get(`/api/pedidos/historial/operario/${A.operario2.id}`).set(comoOperario);

    expect(listado.status).toBe(403);
    expect(historial.status).toBe(403);
  });

  it("NO puede marcar como fabricado un pedido de otro operario -> 404 y el estado no cambia", async () => {
    const res = await api().put(`/api/pedidos/marcar-fabricado/${A.pedidoAjeno.id}`).set(comoOperario);

    expect(res.status).toBe(404);
    expect((await Pedido.findByPk(A.pedidoAjeno.id)).estado_fabricacion).toBe("en_fabricacion");
  });

  it("puede marcar como fabricado su propio pedido", async () => {
    const res = await api().put(`/api/pedidos/marcar-fabricado/${A.pedido.id}`).set(comoOperario);

    expect(res.status).toBe(200);
    expect((await Pedido.findByPk(A.pedido.id)).estado_fabricacion).toBe("fabricado");
  });
});

describe("el operario y los presupuestos", () => {
  it("puede ver un presupuesto vinculado a un pedido suyo", async () => {
    const res = await api().get(`/api/presupuestos/${A.presupuesto.id}`).set(comoOperario);

    expect(res.status).toBe(200);
    expect(res.body.numero_presupuesto).toBe(A.presupuesto.numero_presupuesto);
  });

  it("NO puede ver un presupuesto de su empresa que no esta vinculado a un pedido suyo -> 404", async () => {
    const res = await api().get(`/api/presupuestos/${A.presupuesto2.id}`).set(comoOperario);
    expect(res.status).toBe(404);
  });
});

describe("suscripcion vencida", () => {
  it("las rutas operativas responden 403 SUSCRIPCION_REQUERIDA cuando vence la prueba", async () => {
    await Empresa.update({ suscripcion_activa: false, fecha_vencimiento: "2020-01-01" }, { where: { id: A.empresa.id } });
    try {
      const res = await api().get(`/api/clientes/${A.empresa.id}`).set(comoAdmin);

      expect(res.status).toBe(403);
      expect(res.body.tipo).toBe("SUSCRIPCION_REQUERIDA");
    } finally {
      await Empresa.update({ suscripcion_activa: true, fecha_vencimiento: "2099-12-31" }, { where: { id: A.empresa.id } });
    }
  });
});
