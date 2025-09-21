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

## v1.0.4
- Evita o 404 probando automaticamente **/api?** e **/api/v2/action/shorten** (GET/POST).
- Se en Options introduces a URL xa con `/api` ou `/api/v2`, úsase tal cal (non se duplica `/api`).
