//importar la app no debe tener efectos secundarios y debe responder en memoria (sin puerto, sin listen)
import { describe, it, expect, afterAll } from "vitest";
import { api, cerrarBD } from "./helpers/entorno.js";

afterAll(cerrarBD);

describe("app Express", () => {
  it("GET / responde con el mensaje de la API", async () => {
    const res = await api().get("/");
    expect(res.status).toBe(200);
    expect(res.body.message).toMatch(/API/);
  });

  it("una ruta inexistente responde 404 en JSON", async () => {
    const res = await api().get("/no-existe");
    expect(res.status).toBe(404);
    expect(res.headers["content-type"]).toMatch(/json/);
  });

});
