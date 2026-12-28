# dalla 1.2, dalla 1.2.1 e dalla 1.3 alla versione nuova, e un dispositivo che resta indietro: niente si perde da nessuna delle due parti
from base import *
import base as BB
from prova_stipendio import prepara,ha,vai,strum
from prova_passaggio import apri,entra,collega,sync,senza
NU=APP
num=lambda d:[x.replace('€','').strip().replace(',00','') for x in d.ev("(()=>{const s=U.screen;U.screen='home';const v=vista();U.screen=s;return [v.sp.pot,v.di.disp,v.restano||v.hq.num]})()")]
LISTE=['conti','movimenti','categorie','aree','buste','regole','mesi','salvadanai','ricorrenze','finanziamenti','bustePaga','f24','resoconti','rinvii']
def busta(m,**k): return {**dict(id='l-%s-mensile'%m,mese=m,tipo='Mensile',accredito=m+'-13',lordo=225000,contributi=21353,imponibile=203647,irpef=20500,addizionali=4800,netto=178347,imponibileAnno=2290000,irpefAnno=231000,giorni=334,ferie=12,permessi=4,tfr=0,premio=0),**k}
def giro(b,ver):
    VE=dallo_zip(ver); n0=verifica.no; print('-----',ver)
    h=Hub(); BB.APP=VE; t=Disp(b,h); prepara(t)
    t.p.evaluate("(B=>cambia({bustePaga:metti('bustePaga',...B),f24:metti('f24',{id:'f1',scadenza:'2026-12-16',nome:'Acconto',righe:[{codice:'4001',anno:'2026',debito:12000}],pagato:false}),impostazioni:{...D.impostazioni,dati730:{mediche:60000,altre:0,detrazioni:0,deduzioni:0},mancano:{mesi:1,extra:1}}},{},false))",[busta('2026-10',imponibileAnno=2086353,irpefAnno=210500,giorni=304),busta('2026-11')]); collega(t); sync(t); p=Disp(b,h,tel=False); p.crea(); collega(p); sync(p)
    verifica('PC sulla '+ver,p.ev('VERSIONE')==ver); prima=t.D(); n=num(t); t.ev('fila'); t.p.wait_for_timeout(300)
    apri(t,NU); entra(t); dopo=t.D(); verifica('versione nuova',t.ev('VERSIONE')=='1.3.1' and dopo['formato']==2)
    for l in LISTE: verifica('uguale: %s (%d)'%(l,len(prima.get(l,[]))),senza(prima.get(l,[]))==senza(dopo[l]),(prima.get(l),dopo[l]))
    im=prima['impostazioni']; dm=dopo['impostazioni']; verifica('impostazioni: niente si perde',all(k in dm and (dm[k]==v or isinstance(v,dict) and all(dm[k].get(a)==w or a=='estesa' for a,w in v.items())) for k,v in im.items() if k!='mod'),[(k,v,dm.get(k)) for k,v in im.items() if k!='mod' and dm.get(k)!=v])
    verifica('stessi numeri',num(t)==n,(n,num(t))); t.ev("set({screen:'tasse'})"); t.p.wait_for_timeout(150); x=t.t(); verifica('le buste vecchie si vedono','{{' not in x and 'novembre' in x.lower() and '1.783' in x,x[:900])
    t.ev("set({screen:'cong'})"); t.p.wait_for_timeout(150); verifica('stima di fine anno con buste vecchie',bool(re.search(r'\d+,\d\d',t.t())),t.t()[:600]); t.ev("set({screen:'s730'})"); t.p.wait_for_timeout(150); verifica('730 vecchio ancora lì','600' in t.t() or '600' in str(t.p.evaluate("[...document.querySelectorAll('main input')].map(e=>e.value)")),t.t()[:900])
    # cose nuove scritte dalla 1.3: entrate di vario tipo, spesa presa da un salvadanaio, impostazioni della paga
    t.ev("set({screen:'home'})"); t.ev("""(()=>{const A=D.conti[0].id;salvaMovimento({...F0(),t:'entrata',imp:'1500',g:'stip',sq:'t13',k:A,d:'2026-12-20'},{});salvaMovimento({...F0(),t:'entrata',imp:'50',chi:'nonna',g:'reg',k:A,d:'2026-12-21'},{});salvaMovimento({...F0(),t:'entrata',imp:'120',chi:'ripetizioni',g:'sec',dich:'si',k:A,d:'2026-12-21'},{});
      cambia({categorie:metti('categorie',{...D.categorie.find(c=>c.id==='cibo'),cosa:'spesa grande'}),bustePaga:metti('bustePaga',{...D.bustePaga[1],rid:80000,ridA:15,s7:1000}),impostazioni:{...D.impostazioni,d730:{2026:{mediche:70000}},paga:{...D.impostazioni.paga,scelto:'noipa',tfr:300000},premio:{...D.impostazioni.premio,lordo:60000,m:'2027-09'}}},{},false)})()""")
    s=t.ev("(D.salvadanai.filter(x=>!x.via&&(conti_().salv.get(x.id)||0)>=5000)[0]||{}).id"); verifica('c’è un salvadanaio da usare',bool(s),t.ev("[...conti_().salv]"))
    t.p.evaluate("(s=>salvaMovimento({...F0(),t:'spesa',imp:'50',chi:'gita',c:'svago',k:D.conti[0].id,d:'2026-12-22',da:s},{}))",s); nt=num(t); sync(t); p.ev('sincronizza()'); p.p.wait_for_timeout(500)
    att=lambda d:sorted(m['id'] for m in d.D()['movimenti'] if not m.get('via')); verifica('la '+ver+' riceve tutto',att(p)==att(t) and p.ev('S.stato')=='attivo',p.ev('S')); verifica('nuovi campi nel file',any(m.get('da')==s for m in h.dati()['movimenti']) and h.dati()['bustePaga'][1].get('rid')==80000,h.dati()['bustePaga'])
    print('numeri nuova',nt,'numeri',ver,num(p)); verifica('disponibile uguale sulla '+ver,num(p)[1]==nt[1],(num(p),nt)); verifica('nessun errore sulla '+ver,not p.err,p.err)
    for sc in ['home','movimenti','analisi','risparmi','tasse','paga','ricorr','finanz','conticat']: p.p.evaluate("(s=>set({screen:s}))",sc); p.p.wait_for_timeout(40)
    verifica('la '+ver+' apre tutte le pagine con i dati nuovi',not p.err,p.err); p.ev("set({screen:'home'})")
    p.p.clock.run_for(60000) # gli orologi dei due dispositivi finti non sono uguali
    p.ev("""(()=>{const m=D.movimenti.find(x=>x.voce==='t13'||x.nome==='Tredicesima');if(m)salvaMovimento({t:'entrata',imp:'1510',chi:m.nome,c:'',k:m.conto,z:'',d:m.data,nota:'dal PC',q:'',id:m.id,det:true,g:VOCE,sq:'t13',una:false},{});const q=D.movimenti.find(x=>x.nome==='gita');salvaMovimento({t:'spesa',imp:'50',chi:'gita al mare',c:'svago',da:q.da||'',k:q.conto,z:'',d:q.data,nota:'',q:'',id:q.id,det:true,una:!!q.una},{});imposta({avvisoMese:20});cambia({categorie:metti('categorie',{...D.categorie.find(c=>c.id==='cibo'),essenziale:false}),bustePaga:metti('bustePaga',{...D.bustePaga[1],ferie:11})},{},false)})()""".replace('VOCE',"'una'" if ver=='1.2' else "'stip'")); sync(p); t.ev('sincronizza()'); t.p.wait_for_timeout(500); D=t.D()
    m=[x for x in D['movimenti'] if x.get('voce')=='t13']; q=[x for x in D['movimenti'] if x['nome']=='gita al mare']; I=D['impostazioni']; c=[x for x in D['categorie'] if x['id']=='cibo'][0]; bp=[x for x in D['bustePaga'] if x['mese']=='2026-11'][0]
    verifica('modifica dalla '+ver+': la tredicesima resta tredicesima',len(m)==1 and m[0]['centesimi']==151000 and m[0]['nota']=='dal PC',m); verifica('modifica dalla '+ver+': il salvadanaio resta scritto',len(q)==1 and q[0].get('da')==s,q)
    verifica('modifica dalla '+ver+': impostazioni nuove intatte',I['avvisoMese']==20 and I['paga']['scelto']=='noipa' and I['paga']['tfr']==300000 and I['d730']=={'2026':{'mediche':70000}},I); verifica('modifica dalla '+ver+': busta',bp['ferie']==11 and bp['rid']==80000 and bp['ridA']==15 and bp['s7']==1000,bp); verifica('modifica dalla '+ver+': categoria',c['cosa']=='spesa grande' and c['essenziale'] is False,c); verifica('nessun conflitto',t.ev('CONFL.length')==0 and p.ev('CONFL.length')==0)
    p.ev('fila'); p.p.wait_for_timeout(300); apri(p,NU); entra(p); p.p.wait_for_timeout(500); verifica('PC aggiornato, dati uguali',senza(p.D()['movimenti'])==senza(t.D()['movimenti']) and num(p)==num(t),(num(p),num(t)))
    # copia scaricata dalla versione vecchia e ricaricata nella nuova
    r=t.p.evaluate("(c=>{try{const x=completa(c);return [x.formato,x.movimenti.length,x.bustePaga.length]}catch(e){return String(e)}})",prima); verifica('copia della '+ver+' accettata',r==[2,len(prima['movimenti']),2],r)
    verifica('nessun errore',not t.err and not p.err,(t.err,p.err)); print(ver,'errori',verifica.no-n0)
if __name__=='__main__':
  with sync_playwright() as pw:
    b=pw.chromium.launch(); [giro(b,v) for v in ('1.2','1.2.1','1.3')]; b.close(); print('errori:',verifica.no)
