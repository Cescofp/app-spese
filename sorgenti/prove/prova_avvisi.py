from base import *
from prova_uso import avvia,semina
import subprocess
with sync_playwright() as pw:
    b=pw.chromium.launch()
    # browser che non cifra
    c=b.new_context(viewport={'width':390,'height':844}); p=c.new_page(); p.add_init_script("Object.defineProperty(crypto,'subtle',{value:undefined})"); p.goto(APP); p.wait_for_timeout(300); t=p.locator('#app').inner_text(); verifica('senza cifratura avvisa','Qui non posso proteggere i dati' in t,t); p.get_by_role('button',name='Continua senza password').click(); p.wait_for_timeout(300); verifica('senza password parte','Primo avvio' in p.locator('#app').inner_text()); p.reload(); p.wait_for_timeout(400); verifica('senza password riapre','Primo avvio' in p.locator('#app').inner_text(),p.locator('#app').inner_text()[:200])
    # memoria bloccata
    c=b.new_context(); p=c.new_page(); p.add_init_script("Object.defineProperty(window,'localStorage',{get(){throw new Error('no')}})"); p.goto(APP); p.wait_for_timeout(300); verifica('memoria assente avvisa','non conserva i dati' in p.locator('#app').inner_text(),p.locator('#app').inner_text())
    # gli avvisi della sera leggono i dati scritti dall'app
    d=Disp(b,Hub()); avvia(d); semina(d); d.tocca('+ Nuovo movimento'); d.scrivi('Importo in euro','62,50'); d.scrivi('Dove hai speso','pizzeria'); d.tocca('Salva',0,True); D=d.D(); D['aggiornato']='2026-12-23T17:00:00Z'; D['impostazioni']['notifiche']['importi']=True; D['sintesi']=d.ev('sintesi()'); json.dump(D,open('/tmp/app/av.json','w'))
    r=subprocess.run(['node','--input-type=module','-e',"import {calcolaAvvisi} from '/tmp/app/avvisi.mjs';import fs from 'fs';console.log(JSON.stringify(calcolaAvvisi(JSON.parse(fs.readFileSync('/tmp/app/av.json')),'2026-12-23')))"],capture_output=True,text=True); a=json.loads(r.stdout or '[]'); tx=' '.join(x['testo'] for x in a); print(tx); verifica('avvisi coerenti con la Home','+33%' in tx and '21,19 €' in tx and '+33%' not in 'x' and 'Fine offerta internet: tra 28 giorni' in tx,r.stderr)
    # con la 1.2: ricorrenze, rate e F24, senza ripetere le cose fisse nel ritmo
    D['f24']=[{'id':'t1','nome':'IMU 2027, acconto','scadenza':'2027-01-10','pagato':'','righe':[{'centesimi':25200}]}]; D['sintesi']['prossime']=[{'nome':'Affitto','data':'2026-12-25','centesimi':40000,'conto':'x','chi':'io'},{'nome':'Rata auto','data':'2026-12-24','centesimi':20000,'conto':'x','chi':'banca'}]
    def avv(D,o):
        json.dump(D,open('/tmp/app/av.json','w')); r=subprocess.run(['node','--input-type=module','-e',"import {calcolaAvvisi} from '/tmp/app/avvisi.mjs';import fs from 'fs';console.log(JSON.stringify(calcolaAvvisi(JSON.parse(fs.readFileSync('/tmp/app/av.json')),'%s')))"%o],capture_output=True,text=True); return json.loads(r.stdout or '[]')
    a=avv(D,'2026-12-23'); tx=' '.join(x['testo'] for x in a); verifica('avvisi nuovi','Da pagare tra 2 giorni: Affitto. 400,00 €.' in tx and 'Esce da sola domani: Rata auto. 200,00 €.' in tx and 'F24 IMU 2027, acconto: da pagare tra 18 giorni, entro il 10/01. 252,00 €.' in tx,tx); verifica('chiavi senza spazi',all(' ' not in x['chiave'] for x in a),a)
    D['movimenti'].append({**D['movimenti'][0],'id':'zz','tipo':'spesa','data':'2026-12-23','centesimi':90000,'categoria':'','una':True}); b2=avv(D,'2026-12-23'); verifica('una volta sola: il ritmo non cambia',[x['testo'] for x in b2]==[x['testo'] for x in a],b2)
    # testo copiato = file provato
    verifica('file avvisi identico',d.ev("document.getElementById('file-avvisi').textContent.trim()")==open(QUI.parent/'avvisi'/'avvisi.yml').read().strip())
    # la password proposta
    ps=d.ev("Array.from({length:300},proponiPassword)"); verifica('password proposte',all(len(x.split())==5 for x in ps) and len(set(ps))==300 and all(not d.ev("passwordDebole(%s)"%json.dumps(x)) for x in ps[:20]))
    # mesi dal giorno 1
    e=Disp(b,Hub(),ora='2026-12-31T22:00:00+01:00'); e.crea(); e.scrivi('Nome del conto','A1'); e.scrivi('Saldo di oggi','10'); e.tocca('Aggiungi conto'); e.tocca('Dal giorno 1 al 31'); e.tocca("Inizia a usare l'app"); verifica('mese solare','Dal 1 dicembre al 31 dicembre' in e.t(),e.t()[:200]); e.p.clock.set_fixed_time(datetime.datetime.fromisoformat('2027-01-01T09:00:00+01:00')); e.ev('sistemaMesi();ridisegna()'); e.p.wait_for_timeout(150); verifica('mese nuovo da solo','Dal 1 gennaio al 31 gennaio' in e.t(),e.t()[:200])
    # niente richieste verso altri siti
    x=Disp(b,Hub()); fuori=[]; x.p.on('request',lambda r: fuori.append(r.url) if not r.url.startswith(('file:','data:','blob:')) else None); x.p.reload(); x.p.wait_for_timeout(500); verifica('nessuna chiamata esterna',not fuori,fuori); verifica('invia dati fuori bloccato',x.ev("fetch('https://example.com').then(()=>'passa').catch(()=>'bloccato')")=='bloccato')
    x.err=[]; verifica('errori',not d.err and not e.err,(d.err,e.err)); b.close(); print('errori:',verifica.no)
