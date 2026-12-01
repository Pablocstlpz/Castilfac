"use strict";

import express from "express";
import {
  getPresupuestos,
  getPresupuestoById,
  updatePresupuesto,
  createPresupuesto,
  patchEstadoPresupuesto,
} from "../controllers/presupuestos.controller.js";
import { autenticarToken, autorizarRol } from "../middlewares/auth.middleware.js";
import { checkSuscripcion } from "../middlewares/checkSuscripcion.middleware.js";

const router = express.Router();

//todas las rutas de presupuestos requieren JWT y suscripcion vigente
//IMPORTANTE: el middleware se limita a las rutas de este router. Con router.use(...) a secas se ejecutaria
//para TODA peticion /api que llegue a este router, incluidas las de routers montados despues (stripe, suscripcion),
//y una empresa con la prueba vencida no podria ni consultar su suscripcion ni pagar
router.use(["/presupuestos", "/empresas/:id/presupuestos"], autenticarToken, checkSuscripcion);

//el operario solo necesita ver el detalle de un presupuesto de un pedido que tenga asignado (el controller lo limita)
const SOLO_ADMIN = autorizarRol(["admin", "superadmin"]);

router.get("/empresas/:id/presupuestos", SOLO_ADMIN, getPresupuestos);
router.get("/presupuestos/:id", getPresupuestoById);
router.put("/presupuestos/:id", SOLO_ADMIN, updatePresupuesto);
router.patch("/presupuestos/:id/estado", SOLO_ADMIN, patchEstadoPresupuesto);
router.post("/presupuestos", SOLO_ADMIN, createPresupuesto);

export { router as presupuestosRoutes };
