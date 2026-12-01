//config.js: la clave del refresh token nunca puede coincidir con la del access token
import { describe, it, expect } from "vitest";
import { spawnSync } from "node:child_process";

//carga config.js en un proceso aparte con las variables indicadas
const cargarConfig = (env) => {
  const codigo =
    "const m = await import('./src/config.js');" +
    "console.log(JSON.stringify({ access: m.SECRET_KEY, refresh: m.REFRESH_SECRET_KEY }));";
  const { stdout } = spawnSync(process.execPath, ["--input-type=module", "-e", codigo], {
    env: { PATH: process.env.PATH, ...env },
    encoding: "utf8",
  });
  return JSON.parse(stdout.trim().split("\n").pop());
};

describe("secreto del refresh token", () => {
  it("usa REFRESH_SECRET_KEY cuando esta definida y es distinta", () => {
    const { refresh } = cargarConfig({ SECRET_KEY: "a", REFRESH_SECRET_KEY: "b" });
    expect(refresh).toBe("b");
  });

  it("deriva una clave distinta si REFRESH_SECRET_KEY falta", () => {
    const { access, refresh } = cargarConfig({ SECRET_KEY: "a" });
    expect(refresh).toMatch(/^[0-9a-f]{64}$/);
    expect(refresh).not.toBe(access);
  });

  it("deriva una clave distinta si REFRESH_SECRET_KEY es igual a SECRET_KEY", () => {
    const { access, refresh } = cargarConfig({ SECRET_KEY: "a", REFRESH_SECRET_KEY: "a" });
    expect(refresh).not.toBe(access);
  });
});
