//cuentas demo compartidas: protegidas contra edicion, borrado y recuperacion de contraseña
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { api, crearEntorno, cerrarBD, bearer, PASSWORD } from "./helpers/entorno.js";
import { Usuario } from "../src/models/usuario.model.js";
import { hashPassword } from "../src/utils/seguridad.js";
import { enviarEmailRecuperacion } from "../src/mailer.js";

let A, demo, comoAdminA;

beforeAll(async () => {
  ({ A } = await crearEntorno());
  //DEMO_EMAILS (vitest.config.js) incluye operario@demo.com
  demo = await Usuario.create({
    empresa_id: A.empresa.id,
    nombre: "Operario Demo",
    email: "operario@demo.com",
    password: await hashPassword(PASSWORD),
    rol: "operario",
  });
  comoAdminA = bearer(A.admin);
});
afterAll(cerrarBD);

describe("cuenta demo", () => {
  it("PUT /usuarios/:id -> 403 con tipo CUENTA_DEMO y no se modifica", async () => {
    const res = await api()
      .put(`/api/usuarios/${demo.id}`)
      .set(comoAdminA)
      .send({ empresa_id: A.empresa.id, nombre: "Cambiado", email: "operario@demo.com", rol: "operario" });

    expect(res.status).toBe(403);
    expect(res.body.tipo).toBe("CUENTA_DEMO");
    expect((await Usuario.findByPk(demo.id)).nombre).toBe("Operario Demo");
  });

  it("DELETE /usuarios/:id -> 403 con tipo CUENTA_DEMO y sigue existiendo", async () => {
    const res = await api().delete(`/api/usuarios/${demo.id}`).set(comoAdminA);

    expect(res.status).toBe(403);
    expect(res.body.tipo).toBe("CUENTA_DEMO");
    expect(await Usuario.findByPk(demo.id)).not.toBeNull();
  });

  it("recuperar contraseña responde igual que con cualquier email pero NO genera token ni envia correo", async () => {
    const res = await api().post("/api/usuarios/recuperar-password").send({ email: "operario@demo.com" });

    expect(res.status).toBe(200);
    expect(enviarEmailRecuperacion).not.toHaveBeenCalled();
    expect((await Usuario.findByPk(demo.id)).reset_token).toBeNull();
  });

  it("un usuario normal SI genera token de recuperacion (y se envia el correo mockeado)", async () => {
    vi.clearAllMocks();
    const res = await api().post("/api/usuarios/recuperar-password").send({ email: A.operario.email });

    expect(res.status).toBe(200);
    expect(enviarEmailRecuperacion).toHaveBeenCalledTimes(1);
    //en BD solo se guarda el hash del token, nunca el token en claro que viaja por email
    const urlEnviada = enviarEmailRecuperacion.mock.calls[0][2];
    const tokenPlano = new URL(urlEnviada).searchParams.get("token");
    const enBD = await Usuario.findByPk(A.operario.id);
    expect(enBD.reset_token).not.toBeNull();
    expect(enBD.reset_token).not.toBe(tokenPlano);
  });
});

describe("script demo:reset-passwords", () => {
  it("restablece la contraseña de las cuentas demo y no toca las demas", async () => {
    const { spawnSync } = await import("node:child_process");
    const otro = await Usuario.findByPk(A.admin.id);
    const hashOtroAntes = otro.password;

    const r = spawnSync(process.execPath, ["scripts/reset-demo-passwords.js"], {
      env: { ...process.env, SEED_DEMO_PASSWORD: "Reset1234!" },
      encoding: "utf8",
    });
    expect(r.status).toBe(0);

    const login = await api().post("/api/usuarios/login").send({ correo: "operario@demo.com", contraseña: "Reset1234!" });
    expect(login.status).toBe(200);
    expect((await Usuario.findByPk(A.admin.id)).password).toBe(hashOtroAntes);
  });
});
