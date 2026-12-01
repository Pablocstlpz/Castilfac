//escalada de privilegios: un admin de empresa no puede crear superadmins ni saltar de empresa,
//y el registro publico no puede regalarse una suscripcion
import { describe, it, expect, beforeAll, afterAll, beforeEach, vi } from "vitest";
import { api, crearEntorno, cerrarBD, bearer, PASSWORD } from "./helpers/entorno.js";
import { Usuario } from "../src/models/usuario.model.js";
import { Empresa } from "../src/models/empresa.model.js";
import { enviarEmailVerificacion } from "../src/mailer.js";

let A, B, comoAdminA;

beforeAll(async () => {
  ({ A, B } = await crearEntorno());
  comoAdminA = bearer(A.admin);
});
afterAll(cerrarBD);
beforeEach(() => vi.clearAllMocks());

const nuevoUsuario = (extra = {}) => ({
  empresa_id: A.empresa.id,
  nombre: "Nuevo Usuario",
  email: "nuevo@empresa-a.com",
  password: PASSWORD,
  rol: "operario",
  ...extra,
});

describe("POST /usuarios", () => {
  it("un admin NO puede crear un superadmin -> 403 y no se crea el usuario", async () => {
    const res = await api().post("/api/usuarios").set(comoAdminA).send(nuevoUsuario({ rol: "superadmin", email: "root@empresa-a.com" }));

    expect(res.status).toBe(403);
    expect(await Usuario.findOne({ where: { email: "root@empresa-a.com" } })).toBeNull();
  });

  it("si manda el empresa_id de B, el usuario se crea en A (se ignora el body)", async () => {
    const res = await api()
      .post("/api/usuarios")
      .set(comoAdminA)
      .send(nuevoUsuario({ empresa_id: B.empresa.id, email: "intruso@empresa-a.com" }));

    expect(res.status).toBe(200);
    const enBD = await Usuario.findOne({ where: { email: "intruso@empresa-a.com" } });
    expect(enBD.empresa_id).toBe(A.empresa.id);
  });

  it("exige contraseña fuerte (mayuscula, numero y simbolo)", async () => {
    const res = await api().post("/api/usuarios").set(comoAdminA).send(nuevoUsuario({ email: "debil@empresa-a.com", password: "solominusculas" }));

    expect(res.status).toBe(400);
    expect(await Usuario.findOne({ where: { email: "debil@empresa-a.com" } })).toBeNull();
  });
});

describe("PUT /usuarios/:id", () => {
  it("un admin NO puede ascender a un usuario a superadmin -> 403", async () => {
    const res = await api()
      .put(`/api/usuarios/${A.operario.id}`)
      .set(comoAdminA)
      .send({ empresa_id: A.empresa.id, nombre: A.operario.nombre, email: A.operario.email, rol: "superadmin" });

    expect(res.status).toBe(403);
    expect((await Usuario.findByPk(A.operario.id)).rol).toBe("operario");
  });

  it("no se puede mover un usuario a la empresa B mandando su empresa_id", async () => {
    const res = await api()
      .put(`/api/usuarios/${A.operario2.id}`)
      .set(comoAdminA)
      .send({ empresa_id: B.empresa.id, nombre: A.operario2.nombre, email: A.operario2.email, rol: "operario" });

    expect(res.status).toBe(200);
    expect((await Usuario.findByPk(A.operario2.id)).empresa_id).toBe(A.empresa.id);
  });
});

describe("registro publico", () => {
  const registro = (empresaExtra = {}) => ({
    empresa: {
      nombre_comercial: "Taller Nuevo",
      razon_social: "Taller Nuevo S.L.",
      nif: "B99999999",
      email: "info@taller-nuevo.com",
      telefono: "+34911222333",
      direccion: "Calle Mayor 1",
      codigo_postal: "28001",
      ciudad: "Madrid",
      provincia: "Madrid",
      ...empresaExtra,
    },
    admin: { nombre: "Dueño Taller", email: "duenyo@taller-nuevo.com", password: PASSWORD },
  });

  it("POST /empresas/registro ignora suscripcion_activa, email_verificado y fecha_vencimiento del body", async () => {
    const res = await api()
      .post("/api/empresas/registro")
      .send(registro({ suscripcion_activa: true, email_verificado: true, activo: true, fecha_vencimiento: "2099-12-31" }));

    expect(res.status).toBe(201);
    expect(JSON.stringify(res.body)).not.toMatch(/token_verificacion/);
    const empresa = await Empresa.findOne({ where: { nif: "B99999999" } });
    expect(empresa.suscripcion_activa).toBeFalsy();
    expect(empresa.email_verificado).toBeFalsy();
    //la prueba gratuita la fija el servidor (14 dias), no el cliente
    expect(String(empresa.fecha_vencimiento)).not.toBe("2099-12-31");
    //el admin se crea con rol admin y se envia el email de verificacion (mockeado)
    const admin = await Usuario.findOne({ where: { email: "duenyo@taller-nuevo.com" } });
    expect(admin.rol).toBe("admin");
    expect(enviarEmailVerificacion).toHaveBeenCalledTimes(1);
  });

  it("POST /usuarios/registro-inicial no sirve para colarse en una empresa ya verificada -> 403", async () => {
    const res = await api()
      .post("/api/usuarios/registro-inicial")
      .send({ empresa_id: A.empresa.id, nombre: "Intruso", email: "intruso2@empresa-a.com", password: PASSWORD });

    expect(res.status).toBe(403);
    expect(await Usuario.findOne({ where: { email: "intruso2@empresa-a.com" } })).toBeNull();
  });
});
