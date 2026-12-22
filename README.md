# Volea Factory

Web de demostración de un club de tenis y pádel. Diseño y desarrollo: Franco Brito.

El club, las personas, los horarios y los precios son inventados. Las fotos están generadas. La reserva es simulada.

Ver: https://francobrito2010-png.github.io/volea-demo/

- Datos de pistas y precios: `js/site.js`
- Textos en portugués: `js/pt.js`

## Pago y código (ejemplo)

`js/pago.js` simula el pago (Visa, Mastercard, Klarna, MB WAY), entrega un código y abre la puerta. No cobra, no envía y no guarda nada; no hay campos para tarjetas. `js/codigos.js` trae 24 códigos QR de prueba. En una web real, el pago lo hace un proveedor (por ejemplo Stripe) y el código lo crea un servidor conectado a la cerradura.
