# immagini del README, con dati inventati
from prova_stipendio import *
import prova_import, mimetypes, os
from PIL import Image, ImageDraw
SITO=str(RADICE)+'/'; U='https://tuo-nome.github.io/app-spese/'; OUT=str(RADICE/'immagini')+'/'
def serve(r):
    n=r.request.url.replace(U,'').split('?')[0] or 'index.html'; f=SITO+n
    r.fulfill(status=200,path=f,content_type=mimetypes.guess_type(f)[0] or 'text/html') if os.path.exists(f) else r.fulfill(status=404,body='')
def apri(b,h=760,ora='2026-12-23T18:30:00+01:00'):
    d=Disp.__new__(Disp); d.c=b.new_context(viewport={'width':375,'height':h},locale='it-IT',timezone_id='Europe/Rome',device_scale_factor=2,service_workers='block'); d.p=d.c.new_page(); d.err=[]; d.hub=Hub(); d.p.route(U+'**',serve); d.p.clock.install(time=datetime.datetime.fromisoformat(ora)); d.p.goto(U); d.p.wait_for_timeout(400); return d
def scatta(d,n): d.p.wait_for_timeout(150); d.p.screenshot(path='/tmp/app/g-%s.png'%n)
def unisci(nomi,uscita):
    im=[Image.open('/tmp/app/g-%s.png'%n).convert('RGB') for n in nomi]; W=500; im=[i.resize((W,round(i.height*W/i.width)),Image.LANCZOS) for i in im]; H=max(i.height for i in im); o=Image.new('RGB',(40+len(im)*(W+40),H+80),(234,239,239))
    for k,i in enumerate(im):
        m=Image.new('L',(W*2,i.height*2),0); ImageDraw.Draw(m).rounded_rectangle((0,0,W*2-1,i.height*2-1),72,fill=255); o.paste(i,(40+k*(W+40),40),m.resize((W,i.height),Image.LANCZOS))
    o.quantize(256,method=Image.Quantize.MEDIANCUT,dither=Image.Dither.NONE).save(OUT+uscita); print(uscita,o.size)
with sync_playwright() as pw:
    b=pw.chromium.launch()
    d=apri(b); d.crea(); d.ev("set({screen:'strumenti'})"); scatta(d,'strumenti'); d.ev("set({screen:'aggiorna'})"); d.p.wait_for_timeout(100); assert 'Apri la mia copia' in d.t(),d.t(); scatta(d,'aggiorna'); unisci(['strumenti','aggiorna'],'aggiorna-app.png')
    d=apri(b,1080); d.crea(); scatta(d,'avvio'); d.ev("set({screen:'github'})"); scatta(d,'github'); unisci(['avvio','github'],'primo-avvio-e-github.png')
    d=apri(b,1000); prepara(d); d.p.clock.run_for(9000); d.ev("set({toast:'',prima:null})"); scatta(d,'home'); d.tocca('Dettaglio',2); d.tocca('Cibo'); d.p.locator('main').evaluate("e=>{const q=[...e.querySelectorAll('section')].find(x=>x.innerText.startsWith('Spese quotidiane'));e.scrollTop=q.offsetTop-90}"); scatta(d,'quote')
    prova_import.scrivi_csv('g',[('25/11/2026','Affitto','-400,00'),('20/11/2026','Assicurazione casa','-300,00'),('12/12/2026','Supermercato','-82,00')])
    d.ev("(()=>{const A=D.conti[0].id;cambia({movimenti:metti('movimenti',{id:'z3',data:'2026-12-03',tipo:'spesa',centesimi:1500,conto:A,versoConto:null,nome:'Farmacia',descrizione:'',categoria:'salute',nota:'',origine:'manuale',impronta:null,ricorrenza:null,collegato:null,quotaPersonale:null})},{},false)})()")
    prova_import.importa(d,'g'); d.ev("set({screen:'paga'})"); d.ev("""cambia({bustePaga:metti('bustePaga',{id:'b1',mese:'2026-11',tipo:'Mensile',accredito:'2026-11-23',lordo:225000,contributi:21353,imponibile:203647,irpef:20500,addizionali:4800,netto:178347,imponibileAnno:2290000,irpefAnno:242990,bonus:0,vari:0,esenti:0,giorni:334,ferie:0,permessi:0,tfr:0,premio:0}),impostazioni:{...D.impostazioni,paga:{...D.impostazioni.paga,estesa:true},dati730:{...D.impostazioni.dati730,mediche:60000,rimb:15000}}},{screen:'paga'},false)"""); scatta(d,'busta'); unisci(['home','quote','busta'],'novita-1.2.1.png')
    b.close()
