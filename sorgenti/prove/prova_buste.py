# 1.3 a schermo: busta paga dalla prima all'ultima, come la usa una persona; TFR, ferie, lavoro, 730; ogni cifra ricalcolata qui
from base import *
from prova_stipendio import prepara
from prova_paga import anno,R,C,lorda,dom,vicino
import calendar
it=lambda x:('%.2f'%x).replace('.',',')
def n_(t): return float(t.replace('.','').replace(',','.').replace('€','').replace('−','-').replace('+','').replace(' ','').strip())
if __name__=='__main__':
  with sync_playwright() as pw:
    b=pw.chromium.launch(); d=Disp(b,Hub()); prepara(d); d.p.clock.run_for(9000); M=d.p.locator('main')
    B=lambda:sorted([x for x in d.D()['bustePaga'] if not x.get('via')],key=lambda x:(x['mese'],x['tipo']!='Mensile'))
    def campo(l,v): e=M.get_by_label(l,exact=True); (e if e.count() else M.get_by_label(l)).first.fill(v); d.p.wait_for_timeout(40)
    def premi(n,ex=True): M.get_by_role('button',name=n,exact=ex).first.click(); d.p.wait_for_timeout(110)
    def errore(*x):
        t=d.t()
        for y in x: verifica('si legge "%s"'%y,y in t,t[:1500])
    A=anno('priv',2300,.0919,13,40); G=[None]+A['b']
    d.barra('Stipendio'); premi('Aggiungi la prima busta'); d.p.get_by_label('Mese della busta').fill('2026-03'); d.p.wait_for_timeout(60)
    # controlli quando manca qualcosa
    premi('Salva la busta'); errore('Scrivi almeno il netto e il lordo'); d.p.clock.run_for(9000)
    x=G[3]; campo('Netto',it(x['netto']-x['bonus'])); campo('Lordo',it(x['lordo'])); campo('Contributi',it(x['contr'])); campo('IRPEF',it(x['irpef'])); campo('Regione e Comune',it(x['addiz']))
    campo('Imponibile da gennaio',it(sum(y['impo'] for y in G[1:4]))); campo('IRPEF da gennaio',it(sum(y['irpef'] for y in G[1:4]))); d.foto('b1'); premi('Salva la busta'); q=B()[0]; verifica('prima busta salvata',(q['mese'],q['lordo'],q['contributi'],q['irpef'],q['netto'],q['cat'])==('2026-03',C(x['lordo']),C(x['contr']),C(x['irpef']),C(x['netto']-x['bonus']),False),q); d.foto('b2')
    premi('Vai a Stipendio'); errore('Ultimo stipendio, marzo')
    # aprile: una domanda sola. 2026: nessuna festa di domenica ad aprile
    premi('Nuova busta',False); errore('Sul cedolino leggi questi numeri?','Sì, sono questi'); d.foto('b3'); y=G[4]; premi('Sì, sono questi'); q=B()[1]; verifica('aprile: tutti i numeri come il simulatore',q['mese']=='2026-04' and all(abs(q[a]-C(y[k]))<=2 for a,k in (('lordo','lordo'),('contributi','contr'),('irpef','irpef'),('addizionali','addiz'))) and abs(q['netto']-C(y['netto']-y['bonus']))<=3,(q,y)); verifica('totali sommati dall’app',q['cat'] and q['imponibileAnno']==sum(z['imponibile'] for z in B() if z['mese']=='2026-04')+C(sum(z['impo'] for z in G[1:4])),q)
    # maggio: straordinari, 100 euro a tassa ridotta, rimborso spese
    d.ev('apriBusta()'); d.p.wait_for_timeout(100); premi('No, qualcosa è diverso'); premi('Straordinari e turni'); premi('Soldi a tassa ridotta'); premi('Rimborsi senza tasse'); d.foto('b4')
    L=[l for l in d.ev("[...document.querySelectorAll('main .sch input')].map(e=>(e.closest('label')||{}).innerText||e.getAttribute('aria-label'))")]; print(L)
    I=M.locator('.sch input'); I.nth(0).fill('260'); I.nth(1).fill('100'); I.nth(2).fill('33,50'); d.p.wait_for_timeout(80); premi('15%',False); d.foto('b5')
    base=G[5]['lordo']; lo=R(base+260+100); co=R(lo*.0919); cr=co/lo; ir=R(100*(1-cr)); tr=R(ir*.15); im=R(lo-co-ir); irp=R(G[5]['irpef']+(im-G[5]['impo'])*.23); net=R(lo-co-irp-tr-40+33.5)
    premi('Salva la busta'); q=B()[2]; verifica('maggio: straordinari, tassa ridotta, rimborso',abs(q['lordo']-C(lo))<=2 and abs(q['netto']-C(net))<=4 and abs(q['ridT']-C(tr))<=1 and q['rid']==10000 and q['esenti']==3350 and abs(q['imponibile']-C(im))<=2,(q,lo,net,tr,im))
    r=d.p.evaluate("()=>{const K=contoAnno(2026);return previsione(K).map(x=>[x.key,x.puro,x.x.lordo])}"); y=[z for z in r if z[0]=='2026-07'][0]; verifica('gli straordinari non si ripetono nella previsione',abs(y[2]-G[7]['lordo'])<.02 and abs(y[1]-(G[7]['netto']-G[7]['bonus']))<=.6,(y,G[7]))
    # giugno: assenza di due giorni e 730
    d.ev('apriBusta()'); d.p.wait_for_timeout(100); premi('No, qualcosa è diverso'); premi('Assenza non pagata'); premi('Rimborso del 730'); I=M.locator('.sch input'); v=d.ev("[...document.querySelectorAll('main .sch')].map(e=>e.innerText)"); k=0 if 'giorni' in v[0].lower() else 1; I.nth(k).fill('2'); I.nth(1-k).fill('412'); d.p.wait_for_timeout(80); premi('Salva la busta'); q=B()[3]; lo=R(2300-2300/26*2); verifica('giugno: assenza e 730',abs(q['lordo']-C(lo))<=2 and q['s7']==41200 and q['menoG']==2 and abs(q['netto']-C(R(lo-R(lo*.0919)-(q['irpef']/100)-40+412)))<=2,(q,lo))
    d.ev("set({screen:'s730',anno730:2026})"); d.p.wait_for_timeout(80); errore('Nella busta di giugno')
    # aumento vero: cambia il lordo e dice che resta
    d.ev('apriBusta()'); d.p.wait_for_timeout(100); premi('No, qualcosa è diverso'); campo('Lordo','2.400,00'); errore('Resta così anche nei prossimi mesi?'); premi("Sì, d'ora in poi"); premi('Salva la busta'); r=d.p.evaluate("()=>previsione(contoAnno(2026)).slice(0,1).map(x=>x.x.lordo)"); verifica('aumento: il mese dopo riparte da lì',abs(r[0]-2400)<.02,r)
    # agosto: numeri a mano che non tornano, l'app avvisa ma salva quello che leggi
    d.ev('apriBusta()'); d.p.wait_for_timeout(100); premi('No, qualcosa è diverso'); campo('Netto','1.000,00'); t=d.t(); verifica('avvisa che i conti non tornano',bool(re.search(r'Mancano [\d.,]+.€ nei conti',t,re.I)),t[-1400:]); premi('Salva la busta'); verifica('salva quello che hai scritto',B()[5]['netto']==100000)
    # correggere e riaprire: niente cambia da solo
    for z in B():
        prima=dict(z); d.p.evaluate("id=>modificaBusta(D.bustePaga.find(b=>b.id===id))",z['id']); d.p.wait_for_timeout(80); premi('Salva',False); dopo=[w for w in B() if w['id']==z['id']][0]; diff={k:(prima.get(k),dopo.get(k)) for k in set(prima)|set(dopo) if k!='mod' and prima.get(k)!=dopo.get(k)}; verifica('riaprire %s e salvare non cambia niente'%z['mese'],not {k:v for k,v in diff.items() if k not in('sempre','cong','menoG')},diff)
    # tutte le buste: apri, elimina, annulla
    n=len(B()); d.ev("set({screen:'paga'})"); d.p.wait_for_timeout(80); errore('Agosto 2026','Marzo 2026'); d.foto('b6'); 
    el=M.get_by_role('button',name=re.compile('Elimina')).first; el.click(); d.p.wait_for_timeout(120); c=d.p.get_by_role('button',name=re.compile('^(Sì, elimina|Elimina)')); 
    if len(B())==n and c.count(): c.last.click(); d.p.wait_for_timeout(120)
    verifica('eliminata',len(B())==n-1,len(B())); d.p.get_by_role('button',name='Annulla').first.click(); d.p.wait_for_timeout(100); verifica('annulla la riporta',len(B())==n,len(B()))
    # stipendio sul conto: chiede la busta con il netto già scritto
    d.ev("(()=>{apriBusta({m:'2026-09',arrivati:200000})})()"); d.p.wait_for_timeout(80); errore('2.000'); d.foto('b7'); d.p.go_back(); d.p.wait_for_timeout(100)
    # TFR, solo la quota del mese: gli altri mesi li somma l'app
    d.ev("set({screen:'tfr'})"); d.p.wait_for_timeout(80); t=d.t(); print('TFR',t[:900].replace('\n',' | ')); d.foto('b8')
    d.ev("set({screen:'ferie'})"); d.p.wait_for_timeout(80); print('FERIE',d.t()[:700].replace('\n',' | ')); d.foto('b9')
    # scuola: due competenze
    d.ev("(()=>{cambia({bustePaga:D.bustePaga.map(b=>({...b,via:true})),impostazioni:{...D.impostazioni,paga:{...D.impostazioni.paga,chi:'noipa',scelto:true}}},{screen:'tasse',bp:null},false)})()"); d.p.wait_for_timeout(80); premi('Aggiungi la prima busta'); d.p.get_by_label('Mese della busta').fill('2026-03'); d.p.wait_for_timeout(60)
    for l,v in (('Totale netto','1.700,00'),('Competenze fisse','2.200,00'),('Competenze accessorie','150,00'),('Ritenute previdenziali','258,50'),('IRPEF','340,00'),('Regione e Comune','51,50'),('Imponibile AC','6.300,00'),('IRPEF AC','1.000,00')): campo(l,v)
    premi('Salva la busta'); q=B()[0]; verifica('scuola: competenze fisse e accessorie',(q['lordo'],q['fisse'],q['accessorie'],q['imponibile'])==(235000,220000,15000,209150),q); premi('Vai a Stipendio'); errore('Ultimo stipendio, marzo'); t=d.t(); verifica('scuola: niente TFR e ferie',not M.get_by_role('button',name=re.compile('^TFR')).count() and not M.get_by_role('button',name=re.compile('^Ferie')).count(),t[:900])
    verifica('nessun errore',not d.err,d.err); b.close(); print('errori:',verifica.no)
