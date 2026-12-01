"use strict";
import { PlantillaMaterial } from "../models/plantillaMaterial.model.js";
import { PlantillaProducto } from "../models/plantillaProducto.model.js";
import { assertOwnsRecurso } from "../utils/tenant.js";
import { logger } from "../utils/logger.js";

export const getPlantillasMateriales = async (req, res) => {
  try {
    const { plantilla_id } = req.params;

    //la plantilla debe ser de mi empresa (404 si es de otra, salvo superadmin)
    const plantilla = await PlantillaProducto.findByPk(plantilla_id);
    if (!assertOwnsRecurso(req, res, plantilla)) return;

    const plantillasMateriales = await PlantillaMaterial.findAll({
      where: { plantilla_id },
    });
    res.json(plantillasMateriales);
  } catch (error) {
    logger.error("getPlantillasMateriales", error);
    res.status(500).json({ error: "Error al obtener plantillas materiales" });
  }
};
