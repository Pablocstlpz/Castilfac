"use strict";
import { Router } from "express";
import {
  getPrecioEmpresa,
  actualizarPrecioPvp,
} from "../controllers/preciosEmpresa.controller.js";
import { autenticarToken, autorizarRol } from "../middlewares/auth.middleware.js";
import { checkSuscripcion } from "../middlewares/checkSuscripcion.middleware.js";

const router = Router();

//IMPORTANTE: el middleware se limita a las rutas de este router. Con router.use(...) a secas se ejecutaria
//para TODA peticion /api que llegue a este router, incluidas las de routers montados despues (stripe, suscripcion),
//y una empresa con la prueba vencida no podria ni consultar su suscripcion ni pagar
router.use("/precios", autenticarToken, checkSuscripcion);

// Ruta para actualizar el PVP empresa de un material con registro automático en historial
router.put("/precios/actualizar", autorizarRol(["admin", "superadmin"]), actualizarPrecioPvp);

// Ruta para obtener todos los precios de empresa por empresa_id
router.get("/precios/:id", getPrecioEmpresa);

export { router as preciosEmpresaRoutes };
