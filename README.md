# Web de Sandra Mariña

Web CV con una red de puntos en 3D y un panel para editarla sin tocar código.

- Web: `/`
- Panel: `/admin/`

## Editar el contenido

1. Abre `/admin/` en la web ya alojada.
2. En **Conexión**, sigue los pasos para crear una llave de GitHub (*fine-grained token*) limitada a este repositorio, con el permiso **Contents** en *Read and write*. Pégala solo en el panel.
3. Cambia lo que quieras. La vista previa se actualiza mientras escribes.
4. Pulsa **Publicar**. El panel guarda `data/content.json` como un commit y la web se actualiza cuando el alojamiento la vuelve a desplegar.

| Apartado | Qué se cambia |
|---|---|
| Portada | Nombre, frase, botones y correo |
| Nube de puntos | Cantidad, líneas, brillo, velocidad, colores, círculos y qué elementos salen en ellos |
| Experiencias | Añadir, quitar, ordenar, ocultar y editar; plano de la sala; elementos de cada experiencia |
| Hemeroteca | Enlaces a prensa, cada uno unido a su experiencia |

Cualquiera puede abrir la página del panel, pero sin una llave con permiso no puede publicar nada.

**Ocultar no es borrar.** Lo oculto no se ve en la web, pero sigue en `data/content.json`, que es público si el repositorio o la web lo son. No escribas ahí nada confidencial.

Para volver a una versión anterior, abre el historial de `data/content.json` en GitHub, descarga la versión buena y cárgala en **Conexión > Cargar un archivo**.

## Alojarla

No hay que compilar nada: se sirve la raíz del repositorio tal cual.

- **GitHub Pages:** Settings > Pages > Deploy from a branch > `main` y `/ (root)`. Con el plan gratuito, el repositorio tiene que ser público.
- **Cloudflare Pages, Netlify o Vercel:** conecta el repositorio, sin comando de compilación.
- **Unraid:** abre la terminal de Unraid y pega este comando.

  ```
  docker run -d --name sandra-web --restart unless-stopped -p 2500:80 -p 2501:81 nginx:alpine sh -c 'command -v git >/dev/null || apk add --no-cache git; [ -d /web/.git ] || git clone --depth 1 https://github.com/mavm94/sandra-web /web; exec sh /web/unraid/arranque.sh'
  ```

  - `http://IP-DE-UNRAID:2500/admin/` es el panel. Este puerto es solo para la red local.
  - `http://IP-DE-UNRAID:2501` es la web sin el panel. Si la abres a internet, usa este puerto.

  El contenedor descarga los cambios de GitHub cada minuto. Necesita que el repositorio sea público.

## Verla en local

```
python3 -m http.server 8000
```

Abre `http://localhost:8000`. Con doble clic en `index.html` no funciona, porque el navegador no deja leer el contenido.

## Archivos

```
data/content.json   todo el contenido
index.html          la web
js/site.js          red de puntos, animación y experiencia
js/montajes.js      planos de sala (compartidos con el panel)
admin/              el panel
vendor/, fonts/     three.js (MIT) y Hanken Grotesk (OFL), incluidas
```

Si cambias el nombre del repositorio, de la cuenta o de la rama, actualiza `REPO` al principio de `admin/admin.js`.
