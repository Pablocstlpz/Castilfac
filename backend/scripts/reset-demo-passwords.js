//npm run demo:reset-passwords
//Restablece la contraseña de las cuentas demo existentes (DEMO_EMAILS) sin tocar
//ningun otro dato. Pensado para produccion, donde las cuentas demo no se pueden
//modificar desde la API. Contraseña: SEED_DEMO_PASSWORD o la de por defecto del seed.
//
//  docker compose exec backend npm run demo:reset-passwords
import { Op } from "sequelize";
import { sequelize } from "../src/data/db.js";
import { Usuario } from "../src/models/usuario.model.js";
import { DEMO_EMAILS } from "../src/config.js";
import { hashPassword } from "../src/utils/seguridad.js";
import { REGEX_PASSWORD_FUERTE } from "../src/utils/regex.js";
import { logger } from "../src/utils/logger.js";
import { PASSWORD_DEMO_POR_DEFECTO } from "./seed-demo.js";

const main = async () => {
  const password = process.env.SEED_DEMO_PASSWORD || PASSWORD_DEMO_POR_DEFECTO;
  if (!REGEX_PASSWORD_FUERTE.test(password)) {
    logger.error("demo:reset", "SEED_DEMO_PASSWORD no cumple la politica de contraseña fuerte");
    process.exitCode = 1;
    return;
  }

  try {
    await sequelize.authenticate();
    const [actualizados] = await Usuario.update(
      { password: await hashPassword(password) },
      { where: { email: { [Op.in]: DEMO_EMAILS } } },
    );
    logger.info("demo:reset", `Contraseña restablecida en ${actualizados} cuenta(s) demo: ${DEMO_EMAILS.join(", ")}`);
  } catch (error) {
    logger.error("demo:reset", error);
    process.exitCode = 1;
  } finally {
    await sequelize.close();
  }
};

main();
