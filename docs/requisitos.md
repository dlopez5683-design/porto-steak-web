RF-PROD-01: El sistema permitirá crear categorías.

RF-PROD-02: El sistema permitirá registrar productos.

RF-PROD-03: Cada producto deberá pertenecer a una categoría.

RF-PROD-04: El sistema permitirá editar productos.

RF-PROD-05: El sistema permitirá desactivar productos.

RF-PROD-06: El portal público mostrará únicamente productos activos
y marcados como visibles.

RF-PROD-07: Solo OWNER y ADMIN podrán administrar productos.


RF-INV-01
El sistema permitirá registrar movimientos de inventario.

RF-INV-02
Todo movimiento deberá estar asociado a un producto.

RF-INV-03
El sistema calculará automáticamente el stock disponible.

RF-INV-04
El sistema impedirá registrar salidas superiores al stock disponible.

RF-INV-05
El sistema mantendrá un historial de movimientos.

RF-INV-06
El sistema registrará el usuario responsable de cada movimiento.

RF-INV-07
El sistema permitirá consultar productos con stock bajo.

RF-INV-08
Los movimientos deberán respetar la unidad definida para el producto.


RF-COM-01
El sistema permitirá registrar proveedores.

RF-COM-02
El sistema permitirá registrar compras asociadas a proveedores.

RF-COM-03
Una compra deberá contener uno o más productos.

RF-COM-04
El sistema calculará automáticamente subtotales y total de compra.

RF-COM-05
Una compra confirmada generará automáticamente movimientos de inventario PURCHASE.

RF-COM-06
El sistema evitará duplicar un número de factura para el mismo proveedor.

RF-COM-07
El sistema permitirá cancelar compras.

RF-COM-08
La cancelación generará movimientos PURCHASE_REVERSAL.

RF-COM-09
El sistema impedirá cancelar una compra cuando el inventario disponible no permita revertirla.

RF-COM-10
Solo OWNER y ADMIN podrán administrar compras y proveedores.

RF-VEN-01
El sistema permitirá registrar ventas.

RF-VEN-02
Una venta deberá contener al menos un producto.

RF-VEN-03
El sistema permitirá registrar información opcional del cliente.

RF-VEN-04
El sistema calculará automáticamente el subtotal y total.

RF-VEN-05
Una venta confirmada generará movimientos SALE.

RF-VEN-06
El sistema impedirá vender cantidades superiores al inventario disponible.

RF-VEN-07
El sistema permitirá anular ventas.

RF-VEN-08
Una anulación generará movimientos SALE_REVERSAL.

RF-VEN-09
El sistema mantendrá trazabilidad entre venta y movimientos de inventario.

RF-VEN-10
OWNER, ADMIN y EMPLOYEE podrán registrar ventas.

RF-VEN-11
Solo OWNER y ADMIN podrán anular ventas.

RF-VEN-12
El sistema permitirá consultar ventas por fecha, estado y usuario.

RF-PROM-01
El sistema permitirá crear promociones.

RF-PROM-02
Las promociones podrán ser porcentuales, de precio fijo o combos.

RF-PROM-03
Toda promoción tendrá fecha inicial y fecha final.

RF-PROM-04
El sistema calculará automáticamente el precio promocional porcentual.

RF-PROM-05
El sistema permitirá crear combos con múltiples productos.

RF-PROM-06
El sistema mostrará públicamente únicamente promociones vigentes, activas y visibles.

RF-PROM-07
El sistema identificará promociones programadas, activas, vencidas y deshabilitadas.

RF-PROM-08
El sistema permitirá desactivar promociones sin eliminarlas físicamente.

RF-PROM-09
El portal público podrá consultar la disponibilidad de los productos promocionados.

RF-PROM-10
Solo OWNER y ADMIN podrán administrar promociones.

RF-DASH-01
El sistema permitirá a OWNER y ADMIN consultar un dashboard gerencial.

RF-DASH-02
El dashboard mostrará las ventas del día.

RF-DASH-03
El dashboard mostrará las ventas acumuladas del mes.

RF-DASH-04
El dashboard mostrará las compras del día y del mes.

RF-DASH-05
El dashboard mostrará el ticket promedio de ventas.

RF-DASH-06
El dashboard identificará productos con stock bajo y sin stock.

RF-DASH-07
El dashboard mostrará los productos con mayores ventas del mes.

RF-DASH-08
El dashboard mostrará la evolución de ventas de los últimos siete días.

RF-DASH-09
El dashboard mostrará las promociones actualmente activas.

RF-DASH-10
El dashboard mostrará las últimas ventas y compras registradas.

RF-DASH-11
Las ventas y compras canceladas no deberán formar parte de los indicadores financieros.

RF-DASH-12
La diferencia entre ventas y compras será presentada como indicador referencial y no como utilidad neta.