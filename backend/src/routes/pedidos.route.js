import { Router } from "express";
import {
  getPedidos,
  getPedidosByEmpresa,
  getPedidosByOperario,
  getPedidosByCliente,
  deletePedido,
  updatePedido,
  marcarComoFabricado,
  getPedidosHistorialByOperario,
  getPedidoById,
  getFinanzasByEmpresa,
  createPedido,
  existePedidoDePresupuesto,
} from "../controllers/pedidos.controller.js";
import { autenticarToken, autorizarRol } from "../middlewares/auth.middleware.js";
import { checkSuscripcion } from "../middlewares/checkSuscripcion.middleware.js";

const router = Router();

//todas las rutas de pedidos requieren JWT y suscripcion vigente
//IMPORTANTE: el middleware se limita a las rutas de este router. Con router.use(...) a secas se ejecutaria
//para TODA peticion /api que llegue a este router, incluidas las de routers montados despues (stripe, suscripcion),
//y una empresa con la prueba vencida no podria ni consultar su suscripcion ni pagar
router.use("/pedidos", autenticarToken, checkSuscripcion);

//las rutas especificas van ANTES que /pedidos/:id para que express no las capture como si fueran un id
//roles que pueden gestionar pedidos a nivel de empresa (el operario solo ve y cierra los suyos)
const SOLO_ADMIN = autorizarRol(["admin", "superadmin"]);

router.get("/pedidos", autorizarRol(["superadmin"]), getPedidos); //listado global solo para superadmin
router.get("/pedidos/finanzas/empresa/:id", SOLO_ADMIN, getFinanzasByEmpresa);
router.get("/pedidos/empresa/:id", SOLO_ADMIN, getPedidosByEmpresa);
//las dos rutas de operario las usa la UI del operario; el controller limita al operario a su propio id
router.get("/pedidos/operario/:id", getPedidosByOperario);
router.get("/pedidos/cliente/:id", SOLO_ADMIN, getPedidosByCliente);
router.get("/pedidos/historial/operario/:id", getPedidosHistorialByOperario);
//el controller limita al operario a los pedidos que tiene asignados
router.get("/pedidos/:id", getPedidoById);
router.post("/pedidos", SOLO_ADMIN, createPedido);
router.get("/pedidos/presupuesto/:id", SOLO_ADMIN, existePedidoDePresupuesto);
//la usa el operario; el controller limita al operario a sus pedidos asignados
router.put("/pedidos/marcar-fabricado/:id", marcarComoFabricado);
router.put("/pedidos/:id", SOLO_ADMIN, updatePedido);
router.delete("/pedidos/:id", SOLO_ADMIN, deletePedido);

export { router as pedidosRoutes };
