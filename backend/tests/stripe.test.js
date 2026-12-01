//webhook de Stripe: solo se acepta con firma valida; sin red (Stripe se usa solo para verificar la firma)
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import Stripe from "stripe";
import { api, crearEntorno, cerrarBD, crearEmpresa, bearer } from "./helpers/entorno.js";
import { Empresa } from "../src/models/empresa.model.js";
import { Usuario } from "../src/models/usuario.model.js";
import { hashPassword } from "../src/utils/seguridad.js";

let A, empresaPendiente;
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

beforeAll(async () => {
  ({ A } = await crearEntorno());
  empresaPendiente = await crearEmpresa("C", { suscripcion_activa: false, fecha_vencimiento: "2020-01-01" });
});
afterAll(cerrarBD);

const eventoPago = (empresaId) =>
  JSON.stringify({
    id: "evt_test",
    object: "event",
    type: "checkout.session.completed",
    data: { object: { id: "cs_test", object: "checkout.session", metadata: { empresa_id: String(empresaId) } } },
  });

const enviarWebhook = (payload, firma) => {
  const peticion = api().post("/api/stripe/webhook").set("Content-Type", "application/json");
  if (firma) peticion.set("stripe-signature", firma);
  return peticion.send(payload);
};

describe("POST /stripe/webhook", () => {
  it("sin cabecera stripe-signature -> 400 y no activa nada", async () => {
    const res = await enviarWebhook(eventoPago(empresaPendiente.id));

    expect(res.status).toBe(400);
    expect((await Empresa.findByPk(empresaPendiente.id)).suscripcion_activa).toBeFalsy();
  });

  it("con firma invalida (secreto equivocado) -> 400 y no activa nada", async () => {
    const payload = eventoPago(empresaPendiente.id);
    const firmaFalsa = stripe.webhooks.generateTestHeaderString({ payload, secret: "whsec_del_atacante" });

    const res = await enviarWebhook(payload, firmaFalsa);

    expect(res.status).toBe(400);
    expect((await Empresa.findByPk(empresaPendiente.id)).suscripcion_activa).toBeFalsy();
  });

  it("con firma valida activa la suscripcion de la empresa del metadata", async () => {
    const payload = eventoPago(empresaPendiente.id);
    const firma = stripe.webhooks.generateTestHeaderString({ payload, secret: process.env.STRIPE_WEBHOOK_SECRET });

    const res = await enviarWebhook(payload, firma);

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ received: true });
    expect((await Empresa.findByPk(empresaPendiente.id)).suscripcion_activa).toBeTruthy();
  });
});

describe("rutas de pago autenticadas", () => {
  it("POST /stripe/crear-sesion sin token -> 401", async () => {
    const res = await api().post("/api/stripe/crear-sesion").send({});
    expect(res.status).toBe(401);
  });

  it("GET /suscripcion/check/:empresa_id de otra empresa -> 403", async () => {
    const res = await api().get(`/api/suscripcion/check/${empresaPendiente.id}`).set(bearer(A.admin));
    expect(res.status).toBe(403);
  });
});

describe("empresa con la prueba vencida (debe poder consultar su estado y pagar)", () => {
  //regresion: checkSuscripcion se aplicaba a todo /api desde el router de pedidos y bloqueaba estas rutas
  let comoAdminC;

  beforeAll(async () => {
    //el test del webhook la dejo activada un mes: la devuelvo a "prueba vencida"
    await Empresa.update({ suscripcion_activa: false, fecha_vencimiento: "2020-01-01" }, { where: { id: empresaPendiente.id } });
    const adminC = await Usuario.create({
      empresa_id: empresaPendiente.id,
      nombre: "Admin C",
      email: "admin@empresa-c.com",
      password: await hashPassword("Fixture123!"),
      rol: "admin",
    });
    comoAdminC = bearer(adminC);
  });

  it("GET /suscripcion/check/:empresa_id responde 200 con trial_expirado", async () => {
    const res = await api().get(`/api/suscripcion/check/${empresaPendiente.id}`).set(comoAdminC);

    expect(res.status).toBe(200);
    expect(res.body.trial_expirado).toBe(true);
  });

  it("POST /stripe/verificar-sesion no se bloquea por la suscripcion (responde 400 por falta de session_id)", async () => {
    const res = await api().post("/api/stripe/verificar-sesion").set(comoAdminC).send({});
    expect(res.status).toBe(400);
  });

  it("pero las rutas operativas siguen bloqueadas con SUSCRIPCION_REQUERIDA", async () => {
    const res = await api().get(`/api/clientes/${empresaPendiente.id}`).set(comoAdminC);

    expect(res.status).toBe(403);
    expect(res.body.tipo).toBe("SUSCRIPCION_REQUERIDA");
  });
});
