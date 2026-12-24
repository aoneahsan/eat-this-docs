---
title: Claves de acceso para la API de Eat This
sidebar_label: Claves de acceso
description: Crea una clave et_pat_ para tu script, marca qué puede hacer y cuándo caduca, vuelve a verla en los 10 minutos tras iniciar sesión y reemplázala o quítala.
---

# Claves de acceso

Una clave de acceso permite a tu propio script o aplicación usar tus datos de Eat This como lo harías tú, y solo hace lo que marcaste
al crearla. Las claves empiezan por `et_pat_` y se crean en
[Ajustes → Otras aplicaciones → Claves de acceso](https://eatthis.aoneahsan.com/settings/other-apps).

## Crear una clave {#making-a-key}

1. Pulsa **Crear una clave**.
2. En **¿Para qué es?**, ponle el nombre del lugar donde va a estar: “Tableta de la cocina”, “Script de la compra”.
3. En **Qué puede hacer**, marca lo que puede leer y cambiar (la tabla de abajo).
4. En **Caduca a los**, elige 30, 90 o 365 días, o **Nunca** para una clave que solo lee.
5. Pulsa **Crear la clave** y cópiala. Te enviamos un correo para avisarte de que se creó una clave.

Si no iniciaste sesión en los últimos 10 minutos, Eat This te pide antes que la inicies otra vez. Con el
[inicio de sesión en dos pasos](./two-step-sign-in.md) activado, pide también un código.

Una clave es `et_pat_` seguido de 43 letras, números, `-` o `_`, y después `_` y una comprobación de 8 caracteres. Una clave con una
errata se rechaza antes de que pase nada más.

## Qué puede hacer una clave {#what-a-key-may-do}

| Marcas | Permiso | Deja que la clave |
|---|---|---|
| Favoritos: leer | `favourites:read` | liste los alimentos que guardaste |
| Favoritos: cambiar | `favourites:write` | guarde un alimento |
| Quitar un alimento guardado | `favourites:delete` | quite un alimento guardado |
| Horas de recordatorio: leer | `reminders:read` | liste tus horas de recordatorio y las lea como eventos diarios |
| Horas de recordatorio: cambiar | `reminders:write` | añada o mueva una hora, o la active o desactive |
| Quitar una hora | `reminders:delete` | quite una hora de recordatorio |
| Ajustes de comida: leer | `preferences:read` | lea tu dieta, los alimentos que dejas fuera, las unidades, la región y las horas de silencio |
| Ajustes de comida: cambiar | `preferences:write` | los cambie |
| Plan y uso: leer | `account:read` | lea tu plan, tus planes anteriores y las preguntas de cada día |
| Familia: leer | `household:read` | lea tu plan Familia y quién está en él, por el nombre que muestra cada persona |
| (no hay nada que marcar) | `catalogue:read` | lea alimentos, nutrientes y malestares. Lo tienen todas las claves |

Las dos casillas de **Quitar** están desactivadas salvo que las marques. Tu Familia solo tiene casilla de lectura: en ella hay otras personas.

## Cuándo caduca una clave {#when-a-key-runs-out}

Una clave que cambia algo caduca a los 30, 90 o 365 días, así que una clave olvidada deja de funcionar sola. Solo una clave
que únicamente lee puede ponerse en **Nunca**. En la lista, cada clave muestra cuándo caduca y cuándo se usó por última vez.

## Volver a mostrar una clave {#showing-a-key-again}

La clave aparece sola una vez, cuando la creas. Después, **Mostrar la clave** funciona solo en los 10 minutos siguientes a iniciar sesión
y, con el inicio de sesión en dos pasos activado, ese inicio tiene que haber incluido el código (un navegador recordado no cuenta). Pasados
esos 10 minutos, el botón dice **Inicia sesión otra vez para verla**. Así sabe Eat This que sigues siendo tú quien está ante la
pantalla. Los secretos de firma de los webhooks y las direcciones de calendario siguen la misma regla.

## Reemplazar una clave {#replacing-a-key}

Pulsa **Reemplazar** cuando otra persona haya podido ver una clave, o para cambiarla cada cierto tiempo. Recibes una clave nueva con el
mismo nombre y las mismas casillas. La antigua sigue funcionando 24 horas y después deja de funcionar, así que tienes un día para poner la nueva.
Si la antigua tenía fecha de caducidad, la nueva dura 90 días; una clave en **Nunca** sigue en **Nunca**. Reemplazar sigue la regla de los 10 minutos,
igual que crear una.

## Quitar una clave {#removing-a-key}

Pulsa **Quitar** y pulsa otra vez. Todo lo que use la clave deja de funcionar al instante.

## Comprobar una clave {#checking-a-key}

`GET /v1/token` te dice qué es la clave que enviaste y qué puede hacer:

```bash
curl -s https://mbznqopsynqehmpddwbr.supabase.co/functions/v1/api/v1/token \
  -H "Authorization: Bearer $EATTHIS_KEY"
```

```json
{
  "data": {
    "kind": "pat",
    "user_id": "your account id",
    "client_id": null,
    "scopes": ["catalogue:read", "favourites:read", "favourites:write"]
  }
}
```

## Mantenerla a salvo {#keeping-it-safe}

Una clave actúa en tu nombre. Guárdala en tu propio servidor o computadora, en una variable de entorno y no en código que compartas.
La API de Eat This no responde a páginas web de otros sitios, así que una clave nunca necesita estar en un navegador.
