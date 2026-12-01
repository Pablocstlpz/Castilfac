//autenticacion: login, tokens de acceso y de refresco, y rutas protegidas
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import jwt from "jsonwebtoken";
import { api, crearEntorno, cerrarBD, tokensDe, PASSWORD } from "./helpers/entorno.js";
import { Empresa } from "../src/models/empresa.model.js";

let A;

beforeAll(async () => {
  ({ A } = await crearEntorno());
});
afterAll(cerrarBD);

const login = (correo, contraseña) => api().post("/api/usuarios/login").send({ correo, contraseña });

describe("login", () => {
  it("con credenciales correctas devuelve access + refresh token y el usuario sin datos sensibles", async () => {
    const res = await login(A.admin.email, PASSWORD);

    expect(res.status).toBe(200);
    expect(res.body.accessToken).toEqual(expect.any(String));
    expect(res.body.refreshToken).toEqual(expect.any(String));
    expect(res.body.usuario).toMatchObject({ id: A.admin.id, rol: "admin", empresa_id: A.empresa.id });
    expect(res.body.usuario).not.toHaveProperty("password");
    expect(res.body.usuario).not.toHaveProperty("reset_token");
  });

  it("con contraseña incorrecta y con correo inexistente da el MISMO error (no revela si el email existe)", async () => {
    const malaPassword = await login(A.admin.email, "OtraClave123!");
    const noExiste = await login("no-existe@empresa-a.com", PASSWORD);

    //la API responde 404 en ambos casos (decision de diseño actual); lo importante es que son indistinguibles
    expect(malaPassword.status).toBe(404);
    expect(noExiste.status).toBe(malaPassword.status);
    expect(noExiste.body).toEqual(malaPassword.body);
  });

  it("rechaza el login si la empresa no ha verificado su email", async () => {
    await Empresa.update({ email_verificado: false }, { where: { id: A.empresa.id } });
    try {
      const res = await login(A.admin.email, PASSWORD);
      expect(res.status).toBe(403);
      expect(res.body.accessToken).toBeUndefined();
    } finally {
      await Empresa.update({ email_verificado: true }, { where: { id: A.empresa.id } });
    }
  });
});

describe("rutas protegidas y tokens", () => {
  const rutaProtegida = (headers = {}) => api().get(`/api/clientes/${A.empresa.id}`).set(headers);

  it("sin cabecera Authorization responde 401", async () => {
    const res = await rutaProtegida();
    expect(res.status).toBe(401);
  });

  it("con una cabecera que no es 'Bearer <token>' responde 401", async () => {
    const res = await rutaProtegida({ Authorization: tokensDe(A.admin).access });
    expect(res.status).toBe(401);
  });

  it("con un access token valido responde 200", async () => {
    const res = await rutaProtegida({ Authorization: `Bearer ${tokensDe(A.admin).access}` });
    expect(res.status).toBe(200);
  });

  it("NO acepta un refresh token como access token", async () => {
    const res = await rutaProtegida({ Authorization: `Bearer ${tokensDe(A.admin).refresh}` });
    expect(res.status).toBe(401);
  });

  it("rechaza un token firmado con otra clave (falsificado)", async () => {
    const payload = { id: A.admin.id, rol: "superadmin", empresa_id: A.empresa.id };
    const falso = jwt.sign(payload, "clave-del-atacante", { expiresIn: "15m" });

    const res = await rutaProtegida({ Authorization: `Bearer ${falso}` });
    expect(res.status).toBe(401);
  });

  it("rechaza un token con algoritmo 'none'", async () => {
    const cabecera = Buffer.from(JSON.stringify({ alg: "none", typ: "JWT" })).toString("base64url");
    const cuerpo = Buffer.from(
      JSON.stringify({ id: A.admin.id, rol: "superadmin", empresa_id: A.empresa.id }),
    ).toString("base64url");

    const res = await rutaProtegida({ Authorization: `Bearer ${cabecera}.${cuerpo}.` });
    expect(res.status).toBe(401);
  });

  it("rechaza un access token caducado", async () => {
    const caducado = jwt.sign(
      { id: A.admin.id, rol: "admin", empresa_id: A.empresa.id },
      process.env.SECRET_KEY,
      { expiresIn: -10 },
    );
    const res = await rutaProtegida({ Authorization: `Bearer ${caducado}` });
    expect(res.status).toBe(401);
  });
});

describe("POST /auth/refresh", () => {
  it("canjea un refresh token valido por una pareja nueva de tokens", async () => {
    const res = await api().post("/api/auth/refresh").send({ refreshToken: tokensDe(A.admin).refresh });

    expect(res.status).toBe(200);
    expect(res.body.accessToken).toEqual(expect.any(String));
    expect(res.body.refreshToken).toEqual(expect.any(String));
  });

  it("NO acepta un access token como refresh token", async () => {
    const res = await api().post("/api/auth/refresh").send({ refreshToken: tokensDe(A.admin).access });
    expect(res.status).toBe(401);
  });

  it("exige el refreshToken en el body", async () => {
    const res = await api().post("/api/auth/refresh").send({});
    expect(res.status).toBe(400);
  });
});
