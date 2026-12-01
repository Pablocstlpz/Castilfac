"use strict";
import { Router } from "express";
import {
  getPlantillasProducto,
  getPlantillaProductoPorIdEmpresa,
} from "../controllers/plantillasProducto.controller.js";
import { autenticarToken } from "../middlewares/auth.middleware.js";
import { checkSuscripcion } from "../middlewares/checkSuscripcion.middleware.js";

const router = Router();

//IMPORTANTE: el middleware se limita a las rutas de este router. Con router.use(...) a secas se ejecutaria
//para TODA peticion /api que llegue a este router, incluidas las de routers montados despues (stripe, suscripcion),
//y una empresa con la prueba vencida no podria ni consultar su suscripcion ni pagar
router.use("/plantillas-producto", autenticarToken, checkSuscripcion);

router.get("/plantillas-producto", getPlantillasProducto);
router.get(
  "/plantillas-producto/empresa/:id",
  getPlantillaProductoPorIdEmpresa,
);

export { router as plantillasProductosRoutes };
