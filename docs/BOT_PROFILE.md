# Perfil de Bixie dentro de un servidor de Discord

Bixie puede tener una identidad distinta en cada servidor. Puedes cambiar su apodo, avatar, banner y biografía sin modificar el perfil global de la aplicación ni los perfiles de otros servidores.

## Desde el dashboard web

1. Abre [el dashboard de Bixie](https://bixie.go.altare.global/dashboard) e inicia sesión con Discord.
2. Selecciona un servidor donde Bixie ya esté instalada y que puedas administrar.
3. Entra en **Servidor → Perfil de Bixie**.
4. Edita el apodo o la biografía y selecciona los archivos del avatar y del banner.
5. Revisa las vistas previas y pulsa **Guardar perfil de Bixie**.

El dashboard acepta PNG, JPG, GIF y WebP. El tamaño combinado del avatar y del banner no puede superar 6 MiB por guardado.

## Desde Discord

Usa los comandos dentro del servidor:

| Comando | Acción |
| --- | --- |
| `/botprofile panel` | Muestra el estado del perfil y un acceso al editor web. |
| `/botprofile edit` | Cambia uno o varios campos del perfil. |
| `/botprofile reset` | Quita las personalizaciones de este servidor y vuelve a la identidad global. |

En `/botprofile edit`, los campos son opcionales:

- `nickname`: apodo de hasta 32 caracteres.
- `bio`: biografía de hasta 190 caracteres.
- `avatar`: archivo PNG, JPG, GIF o WebP.
- `banner`: archivo PNG, JPG, GIF o WebP.

Ejemplos: ejecuta `/botprofile edit` y adjunta un archivo en el campo **banner**, o adjunta un GIF en **avatar** para cambiar solo esa imagen. Cada imagen adjunta desde el comando puede ocupar hasta 8 MiB.

## Qué cambia y qué no

- El banner se aplica al perfil de miembro de Bixie dentro del servidor seleccionado.
- Los cambios no se copian a los demás servidores.
- El perfil global de Bixie y las variables `BIXIE_PROFILE_AVATAR_URL` / `BIXIE_PROFILE_BANNER_URL` son independientes.
- La ficha del directorio Bixie Servers también es independiente: su portada no es el banner del perfil de miembro de Discord.
- La configuración de Matator es otra plataforma. El ejemplo de Matator que usa `PATCH /me` modifica el perfil de Matator, no el de Discord.

Discord permite modificar el miembro actual de una aplicación por servidor mediante su endpoint **Modify Current Member**. Bixie lo utiliza desde Discord.js para actualizar el apodo, avatar, banner y biografía del miembro actual.

## Permisos y restablecimiento

El comando requiere **Gestionar servidor** o **Administrador**. Para cambiar el apodo, Bixie también debe tener permiso para cambiar su propio apodo. El dashboard aplica sus comprobaciones de sesión y permisos antes de cada operación.

**Restablecer perfil** elimina las personalizaciones de apodo, biografía, avatar y banner del servidor seleccionado. No cambia el perfil global ni borra ajustes de otros servidores.

## Vista previa de imágenes animadas

Si Discord devuelve un recurso de perfil animado, el dashboard usa la variante GIF para que la vista previa conserve la animación. Las imágenes estáticas se muestran como PNG. La aceptación final del archivo depende de las validaciones de Discord.

Referencias técnicas:
- [Discord API — Modify Current Member](https://discord.com/developers/docs/resources/guild#modify-current-member)
- [Discord.js — GuildMemberManager.editMe](https://discord.js.org/docs/packages/discord.js/14.25.0/GuildMemberManager%3AClass)
