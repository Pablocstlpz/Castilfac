"use strict";
import { HistorialPrecioBase } from "../models/historialPrecioBase.model.js";
import { Material } from "../models/material.model.js";
import { esSuperadmin } from "../utils/tenant.js";
import { logger } from "../utils/logger.js";

export const obtenerHistorialPreciosBase = async (req, res) => {
    try {
        //el superadmin ve todo; el resto solo el historial de los materiales de su empresa (join con materiales)
        const opciones = esSuperadmin(req)
            ? {}
            : {
                include: [
                    {
                        model: Material,
                        attributes: [],
                        required: true,
                        where: { empresa_id: req.user.empresa_id },
                    },
                ],
            };
        const historialPreciosBase = await HistorialPrecioBase.findAll(opciones);
        //validar que el resultado no sea nulo o vacío
        if (!historialPreciosBase || historialPreciosBase.length === 0) {
            //devuelvo un mensaje de error al usuario si no hay historial de precios base
            return res.status(404).json({ error: "No se encontraron historial de precios base" });
        }
        //si hay datos, envio el resultado como JSON
        return res.status(200).json(historialPreciosBase);
    } catch (error) {
        //muestro el error por consola, ya que el error me lo dira en la terminal en la que tengo desplegado el backend
        logger.error("obtenerHistorialPreciosBase", error);
        //devuelvo un mensaje de error al usuario si hay algun error
        return res.status(500).json({ error: "Error al obtener historial de precios base" });
    }
};
