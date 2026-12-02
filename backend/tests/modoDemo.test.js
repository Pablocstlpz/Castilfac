//demo publica (MODO_DEMO=true): no se pueden crear cuentas ni pedir correos
import { describe, it, expect, beforeAll, afterAll, afterEach, vi } from "vitest";
import { api, crearEntorno, cerrarBD, PASSWORD } from "./helpers/entorno.js";
import { Empresa } from "../src/models/empresa.model.js";
import { enviarEmailRecuperacion, enviarEmailVerificacion } from "../src/mailer.js";

let A;

beforeAll(async () => {
  ({ A } = await crearEntorno());
});
afterAll(cerrarBD);
afterEach(() => {
  delete process.env.MODO_DEMO;
  vi.clearAllMocks();
});

//rutas publicas que crean cuentas o envian correo, con un cuerpo valido para cada una
const RUTAS_CERRADAS = [
  ["/api/empresas/registro", {}],
  ["/api/empresas", {}],
  ["/api/empresas/reenviar-verificacion", { email: "x@example.com" }],
  ["/api/usuarios/recuperar-password", { email: "x@example.com" }],
  ["/api/usuarios/restablecer-password", { token: "x", password: "Nueva1234!" }],
  ["/api/usuarios/registro-inicial", {}],
];

describe("modo demo", () => {
  it.each(RUTAS_CERRADAS)("POST %s -> 403 DEMO_DESACTIVADO", async (ruta, cuerpo) => {
    process.env.MODO_DEMO = "true";
    const res = await api().post(ruta).send(cuerpo);

    expect(res.status).toBe(403);
    expect(res.body.tipo).toBe("DEMO_DESACTIVADO");
  });

  it("no crea la empresa ni envia el correo de verificacion", async () => {
    process.env.MODO_DEMO = "true";
    const antes = await Empresa.count();
    //cuerpo valido: sin el bloqueo, esto crearia la empresa y enviaria el correo
    await api()
      .post("/api/empresas/registro")
      .send({
        empresa: {
          nombre_comercial: "Taller Demo",
          razon_social: "Taller Demo S.L.",
          nif: "B99999999",
          email: "info@taller-demo.com",
          telefono: "+34911222333",
          direccion: "Calle Mayor 1",
          codigo_postal: "28001",
          ciudad: "Madrid",
          provincia: "Madrid",
        },
        admin: { nombre: "Dueño", email: "duenyo@taller-demo.com", password: PASSWORD },
      });

    expect(await Empresa.count()).toBe(antes);
    expect(enviarEmailVerificacion).not.toHaveBeenCalled();
  });

  it("no envia el correo de recuperacion aunque el email exista", async () => {
    process.env.MODO_DEMO = "true";
    await api().post("/api/usuarios/recuperar-password").send({ email: A.operario.email });

    expect(enviarEmailRecuperacion).not.toHaveBeenCalled();
  });

  it("el login sigue funcionando", async () => {
    process.env.MODO_DEMO = "true";
    const res = await api()
      .post("/api/usuarios/login")
      .send({ correo: A.operario.email, contraseña: PASSWORD });

    expect(res.status).toBe(200);
  });

  it("sin MODO_DEMO la recuperacion funciona como siempre", async () => {
    const res = await api().post("/api/usuarios/recuperar-password").send({ email: A.operario.email });

    expect(res.status).toBe(200);
    expect(enviarEmailRecuperacion).toHaveBeenCalledTimes(1);
  });
});
