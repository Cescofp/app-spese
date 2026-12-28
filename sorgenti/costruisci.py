# Costruisce l'app: unisce moduli, schermate, stile, carattere e file degli avvisi in un solo index.html.
# Uso: python3 sorgenti/costruisci.py            (serve pycairo solo per rifare le icone)
import base64, os, re, shutil
QUI = os.path.dirname(os.path.abspath(__file__)); FUORI = os.path.dirname(QUI)
r = lambda f: open(os.path.join(QUI, f), encoding='utf-8').read()
MODULI = ['01-06-moduli', '07-simulatore', '08-lettura', '09-ricorrenze', '09b-piani', '09c-paga', '10-memoria-github', '11-motore', '11b-icone', '12-stato', '12b-quadro', '13-vista', '14-vista2', '15-vista3', '16-importa', '17-stipendio', '18-finanziamenti', '20-paga', '21-entrate', '22-casa', '23-sblocco', '24-modello', '25-unisci', '16-porta']
js = '\n'.join(r('moduli/' + m + '.js').strip() + '\n' for m in MODULI)
js=js.replace('// p: valori già letti come numeri. puro','// MODULO 7: simulatore di investimento\n// p: valori già letti come numeri. puro',1) if 'MODULO 7' not in js else js
assert '</script' not in js
v=re.search(r"VERSIONE = '([^']+)'",js).group(1)
font=base64.b64encode(open(os.path.join(QUI, 'font/wix-madefor-text-latin-wght-normal.woff2'), 'rb').read()).decode()
avvisi=r('avvisi/avvisi.yml'); assert '</script' not in avvisi
css="@font-face{font-family:'Wix Madefor Text';font-weight:400 800;font-display:block;src:url(data:font/woff2;base64,"+font+") format('woff2')}\n"+r('moduli/classi.css')+r('moduli/stile.css')
icona="data:image/svg+xml,"+"%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='14' fill='%231F4FBF'/%3E%3Cpath d='M18 46V32M32 46V18M46 46V26' stroke='white' stroke-width='7' stroke-linecap='round'/%3E%3C/svg%3E"
h='''<!DOCTYPE html>
<!-- App spese, versione %s. Un solo file: stile, schermate e codice. Non contiene dati, password o chiavi. -->
<html lang="it">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover, interactive-widget=resizes-content">
<meta name="referrer" content="no-referrer">
<meta name="robots" content="noindex">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; font-src data:; img-src 'self' data: blob:; connect-src https://api.github.com; manifest-src 'self'; worker-src 'self'; base-uri 'none'; form-action 'none'">
<title>Le mie spese</title>
<link rel="icon" href="%s">
<link rel="apple-touch-icon" href="icona-180.png">
<link rel="manifest" href="manifest.webmanifest">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="Spese">
<style>
%s</style>
</head>
<body>
<div id="app"></div>
<noscript><p style="font:18px/1.5 sans-serif;padding:24px"><strong>Da qui l'app non parte.</strong><br>Su iPhone un file HTML non si apre come app: chiedi l'indirizzo web dell'app e aprilo con Safari.<br>Su Android e PC apri il file con Chrome.</p></noscript>

<!-- SCHERMATE -->
%s
<!-- FILE DEGLI AVVISI per GitHub (passo 7 della guida) -->
<script type="text/plain" id="file-avvisi">
%s</script>

<!-- CODICE -->
<script>
'use strict';
%s</script>
</body>
</html>
'''
nb=lambda t:t.replace(' €','\u00a0€') # il simbolo resta attaccato alla cifra
out=h%(v,icona,css,nb(r('moduli/schermate.html')),avvisi,nb(js))
open(os.path.join(FUORI, 'index.html'), 'w', encoding='utf-8').write(out); print('versione', v, len(out))

for f in ['sw.js', 'manifest.webmanifest']: shutil.copy(os.path.join(QUI, 'sito', f), os.path.join(FUORI, f))
try:
    import cairo
    for n in [180, 192, 512]:
        im = cairo.ImageSurface(cairo.FORMAT_RGB24, n, n); c = cairo.Context(im); c.scale(n / 64, n / 64)
        c.set_source_rgb(0x1F / 255, 0x4F / 255, 0xBF / 255); c.paint(); c.set_source_rgb(1, 1, 1); c.set_line_width(6); c.set_line_cap(cairo.LINE_CAP_ROUND)
        for x, a, b in [(20, 44, 33), (32, 44, 20), (44, 44, 27)]: c.move_to(x, a); c.line_to(x, b)
        c.stroke(); im.write_to_png(os.path.join(FUORI, 'icona-%d.png' % n))
except ImportError: print('icone: lasciate come sono')
