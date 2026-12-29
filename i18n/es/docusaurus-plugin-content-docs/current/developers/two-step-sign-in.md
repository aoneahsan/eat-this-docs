---
title: Inicio de sesión en dos pasos
description: Activa el inicio de sesión en dos pasos de Eat This, guarda diez códigos de recuperación, recuerda tu navegador 30 días y vuelve a entrar si pierdes el teléfono.
---

# Inicio de sesión en dos pasos

Con el inicio de sesión en dos pasos activado, Eat This pide Google y después un código de seis dígitos de una aplicación de tu teléfono, así
que quien tenga tu contraseña de Google sigue sin poder entrar. Es opcional, está en todos los planes y se tarda unos dos minutos en
configurarlo en [Ajustes → Seguridad](https://eatthis.aoneahsan.com/settings/security).

## Configurarlo {#setting-it-up}

1. Pulsa **Configurar el inicio de sesión en dos pasos**.
2. Escanea el código QR con una aplicación de autenticación: Google Authenticator, Microsoft Authenticator, 2FAS o cualquiera que
   muestre códigos de seis dígitos. ¿No puedes escanearlo? Escribe la clave de configuración.
3. Escribe los seis dígitos que muestra la aplicación.
4. Guarda los diez códigos de recuperación: **Copiar los diez** o **Descargar como archivo**, marca **Guardé estos códigos en un lugar
   seguro** y pulsa **Terminar**. Es la única vez que aparecen.

A partir de ahí, las claves, los secretos de webhook y las direcciones de calendario piden un código, además de un inicio de sesión reciente,
antes de volver a mostrarse ([la regla de los 10 minutos](./access-keys.md#showing-a-key-again)).

Cinco códigos incorrectos seguidos detienen los códigos durante diez minutos. Si los códigos siguen fallando, comprueba que la hora de tu
teléfono se ajusta automáticamente.

## Códigos de recuperación {#recovery-codes}

Cada código sirve una vez, en lugar de los seis dígitos. Ajustes → Seguridad muestra cuántos de los diez te quedan y avisa
cuando quedan tres o menos. **Crear códigos de recuperación nuevos** pide un código de tu aplicación y después reemplaza todo el grupo:
los anteriores dejan de funcionar al instante. Guárdalos en un lugar que no sea tu teléfono. Te enviamos un correo cada vez que se usa uno.

## Recordar un navegador {#remembering-a-browser}

Después de un código, marca **Recordar este navegador 30 días** y ese navegador inicia sesión solo con Google hasta la fecha
que se muestra. Márcalo solo en tu propio teléfono o computadora. Los 30 días cuentan desde ese inicio de sesión, y las visitas no los alargan.
Mostrar una clave o un secreto, cambiar el inicio de sesión en dos pasos y las pantallas de administración siguen pidiendo un código.

Ajustes → Seguridad muestra todos los navegadores recordados, señala el que estás usando y te deja **Olvidar** uno u **Olvidar
todos los navegadores**. Al cerrar sesión se olvida el navegador en el que la cierras. Al desactivar el inicio de sesión en dos pasos se olvidan todos.

## Un teléfono nuevo o perdido {#a-new-phone-or-a-lost-one}

- **Todavía tienes el teléfono anterior:** Ajustes → Seguridad → **Configurar un teléfono nuevo**, escribe un código del anterior y
  escanea el código nuevo con el teléfono nuevo. Tus códigos de recuperación siguen siendo los mismos.
- **El teléfono se perdió o se restableció:** inicia sesión con Google, elige **Usar un código de recuperación** y escribe uno de los diez.
  Ya entraste, y el inicio de sesión en dos pasos sigue activado. Pulsa **Configurar el teléfono nuevo** de inmediato; tienes diez minutos para escanear
  el código nuevo antes de necesitar otro código de recuperación.

## Desactivarlo {#turning-it-off}

Ajustes → Seguridad → **Desactivar el inicio de sesión en dos pasos**, y escribe un código de tu aplicación. A partir de ahí, para iniciar sesión solo hace falta Google.
Las cuentas del equipo que gestionan las pantallas de administración de Eat This no pueden desactivarlo: sin él, esas pantallas siguen cerradas.

## Si perdiste el teléfono y los códigos {#lost-both-the-phone-and-the-codes}

Escribe a [aoneahsan@gmail.com](mailto:aoneahsan@gmail.com) desde la dirección de correo que usa tu cuenta de Eat This. Antes de
cambiar nada, el equipo de ayuda comprueba que eres tú con al menos dos de estas cosas:

- escribiste desde la dirección de correo de la propia cuenta;
- dijiste tu plan y el mes en que empezó;
- nombraste dos alimentos que tienes guardados.

Entonces el equipo de ayuda desactiva el inicio de sesión en dos pasos de tu cuenta, lo que también borra tus códigos de recuperación y los
navegadores recordados, y te enviamos un correo para avisarte. Inicia sesión con Google y configúralo otra vez.

Lo que el equipo de ayuda **no** puede hacer: ver tus códigos de recuperación (de cada uno guardamos solo una copia que no se puede leer), ver completa una clave, un secreto o
una dirección de calendario (ve los nombres y los primeros caracteres) ni saltarse las comprobaciones de arriba. Cada restablecimiento queda
registrado con la solicitud de ayuda de la que vino.

## Inicios de sesión recientes {#recent-sign-ins}

Ajustes → Seguridad muestra también las diez últimas veces que se inició sesión en tu cuenta, y cómo: Google, Google y un código, un
navegador recordado o un código de recuperación. ¿Hay alguna que no reconoces? Pulsa **Cerrar sesión en los demás** y activa
el inicio de sesión en dos pasos.
