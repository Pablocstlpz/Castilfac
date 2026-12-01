// Clave de traduccion de cada estado de fabricacion de un pedido
const CLAVES_ESTADO_FABRICACION: Record<string, string> = {
  pendiente: 'orders.statusPending',
  en_fabricacion: 'orders.statusInProduction',
  fabricado: 'orders.statusManufactured',
  entregado: 'orders.statusDelivered',
  instalado: 'orders.statusInstalled',
  finalizado: 'orders.statusCompleted',
  cancelado: 'orders.statusCancelled',
};

// Devuelve la clave i18n del estado, o el propio valor si no se conoce
export const claveEstadoFabricacion = (estado: string): string =>
  CLAVES_ESTADO_FABRICACION[estado] ?? estado;
