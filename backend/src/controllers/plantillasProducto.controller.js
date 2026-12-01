"use strict";
import { PlantillaProducto } from "../models/plantillaProducto.model.js";
import { assertEmpresaIdParam, esSuperadmin } from "../utils/tenant.js";
import { logger } from "../utils/logger.js";

//funcion para obtener las plantillas de producto (la empresa del JWT; el superadmin las ve todas)
export const getPlantillasProducto = async (req, res) => {
  try {
    const where = esSuperadmin(req) ? {} : { empresa_id: req.user.empresa_id };
    const plantillas = await PlantillaProducto.findAll({ where });
    //si no hay plantillas devuelvo array vacio con 200 para que el frontend no falle
    res.status(200).json(plantillas);
  } catch (error) {
    logger.error("getPlantillasProducto", error);
    res.status(500).json({ message: "Error al obtener las plantillas" });
  }
};

//funcion para obtener las plantillas de producto de una empresa concreta
export const getPlantillaProductoPorIdEmpresa = async (req, res) => {
  try {
    //el :id de la URL es el empresa_id, compruebo que coincida con el del JWT
    if (!assertEmpresaIdParam(req, res, "id")) return;

    const { id } = req.params;
    const plantilla = await PlantillaProducto.findAll({
      where: { empresa_id: id },
    });
    res.status(200).json(plantilla);
  } catch (error) {
    logger.error("getPlantillaProductoPorIdEmpresa", error);
    res.status(500).json({ message: "Error al obtener la plantilla" });
  }
};
