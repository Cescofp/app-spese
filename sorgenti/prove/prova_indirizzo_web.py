# indirizzo web, come su GitHub Pages: installazione, versione nuova, altri file della cartella, uso senza internet
from base import *
import threading,http.server,shutil,tempfile
def prova(sw=None):
    casa=pathlib.Path(tempfile.mkdtemp()); s=casa/'app-spese'; s.mkdir()
    for f in ['index.html','sw.js','manifest.webmanifest','icona-180.png','icona-192.png','icona-512.png']: shutil.copy(RADICE/f,s/f)
    if sw: (s/'sw.js').write_text(sw)
    (s/'altro.html').write_text('<!DOCTYPE html><title>altro</title><h1>Altra pagina della cartella</h1>')
    class H(http.server.SimpleHTTPRequestHandler):
        def __init__(s_,*a,**k): super().__init__(*a,directory=str(casa),**k)
        def log_message(s_,*a): pass
    H.extensions_map['.webmanifest']='application/manifest+json'
    h=http.server.ThreadingHTTPServer(('127.0.0.1',0),H); U='http://localhost:%d/app-spese/'%h.server_address[1]; threading.Thread(target=h.serve_forever,daemon=True).start()
    with sync_playwright() as pw:
        b=pw.chromium.launch(); c=b.new_context(viewport={'width':390,'height':844}); p=c.new_page(); err=[]
        p.on('console',lambda m:m.type in('error','warning') and err.append(m.text[:200])); p.on('pageerror',lambda e:err.append(str(e)))
        p.goto(U); p.wait_for_timeout(1500); cdp=c.new_cdp_session(p)
        verifica('si installa sul telefono',cdp.send('Page.getAppManifest')['errors']==[] and cdp.send('Page.getInstallabilityErrors')['installabilityErrors']==[])
        verifica('icone',p.evaluate("Promise.all(['icona-180.png','icona-192.png','icona-512.png'].map(async u=>{const i=new Image();i.src=u;await i.decode();return i.naturalWidth}))")==[180,192,512])
        verifica('prima apertura','Crea la password' in p.locator('#app').inner_text())
        p.goto(U+'altro.html'); p.wait_for_timeout(500); verifica('gli altri file si aprono','Altra pagina' in p.content())
        t=(s/'index.html').read_text(encoding='utf-8'); (s/'index.html').write_text(t.replace('<title>Le mie spese</title>','<title>Le mie spese nuova</title>'),encoding='utf-8'); p.goto(U); p.wait_for_timeout(800); verifica('con internet arriva la versione nuova',p.title()=='Le mie spese nuova')
        p.goto(U+'altro.html'); p.wait_for_timeout(500); h.shutdown(); h.server_close()
        p.goto(U); p.wait_for_timeout(1200); verifica("senza internet si apre l'app e non un altro file",p.title()=='Le mie spese nuova' and 'Crea la password' in p.content(),p.title())
        e=[x for x in err if 'Failed to load' not in x]; verifica('nessun errore',not e,e); b.close()
    shutil.rmtree(casa,ignore_errors=True)
if __name__=='__main__': prova(); print('errori:',verifica.no)
