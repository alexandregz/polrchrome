# polrchrome
Chrome extension for Polr URL shortener

You can download here: https://chrome.google.com/webstore/detail/polrchrome/knnkfbnafnjodpdfboaapmacapkdcnha

Includes images from https://github.com/cydrobolt/polr licensed under the GPLv2

For the Firefox extension please visit: https://github.com/hukoeth/polrff.git


# i.gal

- Empregar branch *i.gal*

- Amosa unha fiestra de alerta coa url xerada e tamén a copia no *portapapeis*

- Permite crear URL personalizada, se disponhemos dunha *API Key*

## Capturas

- Uso:

![](img/captura1.png)


- Alert coa url xerada:

![](img/captura2.png)


- Configuración:

![](img/captura3.png)

## v1.0.1
- Engadido soporte para **popup**: agora podes acurtar a **URL da pestana activa** desde o menú do icono da extensión.
- Comunicación popup ⇄ service worker vía `chrome.runtime.sendMessage`.
- Envío do resultado á pestana activa con `chrome.tabs.sendMessage` (e *fallback* a notificación).
- Engadido permiso `"tabs"` para ler a URL da pestana activa (requirido polo popup).

## v1.0.2
- Subida de versión. Engadida opción **Enable debug logs** nas opcións da extensión. Cando está activa, verás logs no *Service Worker* (chrome://extensions → Inspect) e no *content script* (Consola da páxina).
