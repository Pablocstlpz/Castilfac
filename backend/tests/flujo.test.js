//camino feliz de extremo a extremo con la API real: cliente -> presupuesto -> pedido -> fabricado
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { api, crearEntorno, cerrarBD, bearer } from "./helpers/entorno.js";
import { Pedido } from "../src/models/pedido.model.js";

let A, comoAdmin, comoOperario;

beforeAll(async () => {
  ({ A } = await crearEntorno());
  comoAdmin = bearer(A.admin);
  comoOperario = bearer(A.operario);
});
afterAll(cerrarBD);

describe("flujo de trabajo de un taller", () => {
  it("el admin crea un cliente, le hace un presupuesto, lo convierte en pedido y el operario lo marca como fabricado", async () => {
    //1) el admin da de alta al cliente
    const cliente = await api()
      .post("/api/clientes")
      .set(comoAdmin)
      .send({ nombre_empresa_o_particular: "Ana Torres", tipo_cliente: "particular", telefono: "+34600123123" });
    expect(cliente.status).toBe(201);
    expect(cliente.body.empresa_id).toBe(A.empresa.id);

    //2) presupuesto con un elemento y su desglose de materiales
    const presupuesto = await api()
      .post("/api/presupuestos")
      .set(comoAdmin)
      .send({
        cliente_id: cliente.body.id,
        numero_presupuesto: "PRES-2026-001",
        precio_final: 850,
        elementos: [
          {
            descripcion: "Ventana corredera 120x100",
            cantidad: 2,
            medida_ancho: 120,
            medida_alto: 100,
            materiales_desglose: [
              {
                material_id: A.material.id,
                nombre_material_snapshot: "Perfil aluminio",
                cantidad_calculada: 8.8,
                precio_congelado: 10,
              },
            ],
          },
        ],
      });
    expect(presupuesto.status).toBe(201);

    //3) pedido asignado al operario
    const pedido = await api()
      .post("/api/pedidos")
      .set(comoAdmin)
      .send({
        presupuesto_id: presupuesto.body.id,
        cliente_id: cliente.body.id,
        operario_asignado_id: A.operario.id,
        importe_acordado: 850,
      });
    expect(pedido.status).toBe(201);
    expect(pedido.body.estado_fabricacion).toBe("pendiente");

    //4) el operario ve el detalle del presupuesto de SU pedido, con el desglose
    const detalle = await api().get(`/api/presupuestos/${presupuesto.body.id}`).set(comoOperario);
    expect(detalle.status).toBe(200);
    expect(detalle.body.cliente_nombre).toBe("Ana Torres");
    expect(detalle.body.elementos).toHaveLength(1);
    expect(detalle.body.elementos[0].materiales_desglose[0]).toMatchObject({
      material_id: A.material.id,
      cantidad_calculada: 8.8,
    });

    //5) el operario marca el pedido como fabricado y el admin lo ve reflejado
    const marcado = await api().put(`/api/pedidos/marcar-fabricado/${pedido.body.id}`).set(comoOperario);
    expect(marcado.status).toBe(200);

    expect((await Pedido.findByPk(pedido.body.id)).estado_fabricacion).toBe("fabricado");
    const vistaAdmin = await api().get(`/api/pedidos/${pedido.body.id}`).set(comoAdmin);
    expect(vistaAdmin.body.estado_fabricacion).toBe("fabricado");
    expect(vistaAdmin.body.cliente_nombre).toBe("Ana Torres");
  });
});
