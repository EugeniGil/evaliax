# Evaluación causal de ayudas a pymes — web del grupo

Sitio web estático (HTML + CSS + SVG, **sin dependencias ni build**) que presenta de forma
interactiva los dos artículos del grupo eSMART (UPV) sobre evaluación de políticas de apoyo
a pymes:

1. **Subvenciones a la inversión** (matching + DiD escalonado de Callaway–Sant'Anna)
   — [`subvenciones.html`](subvenciones.html) · DOI: [10.21203/rs.3.rs-9498631/v1](https://doi.org/10.21203/rs.3.rs-9498631/v1)
2. **Kit Digital** (Double ML + causal forest + SHAP/BLP + sensibilidad)
   — [`kit-digital.html`](kit-digital.html) · DOI: [10.21203/rs.3.rs-9912144/v1](https://doi.org/10.21203/rs.3.rs-9912144/v1)

## Estructura

```
index.html                  Portada: estudios, método, equipo, código y datos
subvenciones.html           Estudio 1: explicación + explorador interactivo de resultados
kit-digital.html            Estudio 2: explicación + resultados interactivos
assets/css/style.css        Estilos (variables de diseño al principio del archivo)
assets/js/charts.js         Mini-librería SVG: forest plots con IC, dosis-respuesta,
                            líneas (simulador DiD), barras de sensibilidad
assets/js/i18n.js           Conmutador de idioma ES/EN (persistente en localStorage)
assets/js/*-dict.js         Textos de cada página en español e inglés
assets/js/subvenciones.js   Datos del artículo 1 (Tablas 2–6) + lógica de la página
assets/js/kit-digital.js    Datos del artículo 2 (Tablas 2–7) + lógica de la página
papers/*.pdf                Preprints (CC BY 4.0)
```

**Todos los números de los gráficos salen de las tablas de los artículos** (la fuente exacta
se cita al pie de cada gráfico). El único gráfico con datos simulados es el simulador
didáctico de DiD, y está señalado como tal en la propia página.

## Ver en local

No requiere servidor (no hay `fetch`), pero si prefieres uno:

```powershell
python -m http.server 8000   # luego abrir http://localhost:8000
```

## Publicar en GitHub Pages

1. Crear un repositorio vacío en <https://github.com/new> (p. ej. `sme-policy-evaluation`,
   público, **sin** README ni .gitignore inicial).
2. Desde esta carpeta:

```powershell
git init                       # (si no está hecho ya)
git add .
git commit -m "Web del grupo: evaluación causal de ayudas a pymes"
git branch -M main
git remote add origin https://github.com/EugeniGil/sme-policy-evaluation.git
git push -u origin main        # se abrirá el navegador para iniciar sesión en GitHub
```

3. En GitHub: **Settings → Pages → Build and deployment → Deploy from a branch →
   `main` / `(root)` → Save**. En 1–2 minutos la web queda en
   `https://eugenigil.github.io/sme-policy-evaluation/`.

(Alternativa si prefieres GitHub CLI: `winget install GitHub.cli`, reabrir la terminal,
`gh auth login` y `gh repo create sme-policy-evaluation --public --source . --push`.)

También puede colgarse como subcarpeta del sitio personal (`EugeniGil.github.io/papers/`):
las rutas son relativas, funciona sin cambios.

## Pendiente de actualizar (TODO)

- [ ] **Enlaces al código de replicación**: ahora apuntan al perfil de GitHub
      (`https://github.com/EugeniGil`). Cuando publiques los repos, cambia los botones en
      `index.html` (sección «Código y datos») y borra el aviso `code_notice` en los
      diccionarios de `index.html`.
- [ ] Cuando los artículos se publiquen en revista, actualizar DOI y cita en:
      `index.html` (tarjetas), `subvenciones.html` / `kit-digital.html` (caja «Cómo citar»
      y botones) — buscar el DOI antiguo y reemplazar.
- [ ] Foto/avatar de los autores si se quiere (ahora iniciales).
- [ ] Si añadís un tercer paper: copiar una de las páginas de estudio como plantilla,
      añadir tarjeta en `index.html` y enlace en la barra de navegación de las tres páginas.

## Idiomas

El sitio es bilingüe ES/EN (botón en la barra de navegación; el español es el idioma por
defecto). Para editar textos: cada página tiene su diccionario (`assets/js/*-dict.js` o el
`<script>` final de `index.html`) con las claves `es:` y `en:`. Los gráficos se redibujan
automáticamente al cambiar de idioma.
