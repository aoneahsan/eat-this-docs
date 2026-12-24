---
title: Poner en marcha una copia de marca blanca
description: Los cuatro pasos desde que envías tu dominio, nombre, logotipo y colores hasta una copia de Eat This con licencia, y cómo comprueba su licencia al arrancar.
---

# Puesta en marcha

1. **Nos envías** tu dominio, tu nombre, tu logotipo y tus colores. Te los pedimos por correo después de tu pedido.
2. **Construimos** Eat This con tus colores, con tu nombre en la cabecera y en el título de la aplicación.
3. **Lo desplegamos** en nuestro alojamiento y conectamos tu dominio.
4. **Añadimos tu archivo de licencia** en `/.well-known/eatthis-white-label-license.json`, con su certificado al lado.
   Así cualquiera puede comprobar tu copia en la [página de verificación](https://eatthis.aoneahsan.com/es/verify-license).

Tu copia comprueba su licencia una vez cada vez que arranca. Si la licencia está revocada, o la copia funciona en un dominio que la
licencia no cubre, muestra “Esta licencia no está activa” en lugar de la aplicación. No se elimina nada de lo que guardaron tus usuarios.
Si no se puede conectar con el servicio de licencias, la copia sigue funcionando y vuelve a comprobarlo la próxima vez.
