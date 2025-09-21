# polrchrome — Manifest V3 (v1.0.0)

Extensión para Chrome/Chromium que acurta ligazóns usando **Polr**. Esta versión foi migrada a **Manifest V3**.

## Novidades da v1.0.0
- Migración completa de MV2 → MV3.
- `background` pasa a *service worker* con `fetch` en lugar de `XMLHttpRequest`.
- Mantéñense os menús contextuais (click dereito sobre ligazóns).
- Copiado ao portapapeis via `navigator.clipboard` (con *fallback*).
- Engadido `options_ui` para configurar a URL de Polr e a API key.
- `host_permissions: "<all_urls>"` para permitir chamadas á túa instancia de Polr.
- Uso de `chrome.scripting.executeScript` para solicitar o *custom ending* na propia páxina.

## Instalación (modo desenvolvedor)
1. Abre `chrome://extensions`.
2. Activa **Developer mode** (canto superior dereito).
3. Preme **Load unpacked** e selecciona o cartafol descomprimido `polrchrome-i.gal_mv3/`.
   - Alternativa: descomprime o ZIP desta versión e selecciona o cartafol resultante.

## Configuración
1. En `chrome://extensions`, preme en **Details** → **Extension options** (ou **Options**).
2. Cubre:
   - **Polr URL** (ex.: `https://acurtador.exemplo.tld` sen barra final).
   - **API key** válida para a túa instancia de Polr.
3. Garda os cambios.

## Uso
- Fai **click dereito** sobre calquera ligazón:
  - **Generate private short URL** → crea ligazón oculta (secret).
  - **Generate public short URL** → crea ligazón pública.
  - As variantes **with custom ending** preguntarán polo *ending* (se o proporcionas).
- Ao xerar a curta, a extensión intenta **copiala ao portapapeis** e amosa unha alerta coa URL.

## Permisos e privacidade
- **contextMenus**: para engadir as opcións do menú contextual.
- **storage**: gardar `polrurl` e `polrapikey` nas opcións.
- **notifications**: mensaxes en caso de erro ou *fallback*.
- **clipboardWrite**: copiar a URL curta.
- **scripting** e **host_permissions (`<all_urls>`)**: executar un *prompt* mínimo na pestana activa para o *custom ending* e permitir as chamadas á API de Polr.

## Coñecidos / Limitacións
- Algúns sitios poden bloquear o acceso ao portapapeis; a extensión fai *fallback* pero podería requirirse interacción do usuario.
- O *service worker* non pode abrir *alerts*. Para iso envíase unha mensaxe ao *content script* que mostra a alerta na páxina.
- Se a túa instancia de Polr devolve formatos distintos, a extensión tenta extraer `shortlink`, `result` ou `short_url` do JSON; se non, usa o texto cru.

## Licenza
Respecta a licenza orixinal do proxecto e a da túa instancia de Polr.
