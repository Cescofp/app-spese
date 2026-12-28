# 1.3: preme ogni pulsante di ogni pagina e di ogni foglio: niente errori, niente pulsanti muti, niente testi rotti
# uso: prova_pulsanti.py [parte] (0, 1)
from base import *
from prova_stipendio import prepara
import re
P=['home','movimenti','risparmi','analisi','tasse','strumenti','stip','reso','finanz','finnuovo','s730','cong','tfr','ferie','lavoro','dove','ridotta','fin','github','importa','carica','avvio','investi','calendario','ricorr','conticat','imposta','prove','paga','busta','copia','aggiorna','guida']
AP="U.calc={d:1,p:1,q:1,s:1,r:1,a:1,cg:1,np:1,z7:1};U.av2={pn:1,a:1,b:1,c:1,d:1,z:1};U.spOn=true;U.revOn=true;"
BUSTA="cambia({bustePaga:metti('bustePaga',{id:'b1',mese:'2026-11',tipo:'Mensile',accredito:'2026-12-10',lordo:225000,contributi:21353,imponibile:203647,irpef:20500,addizionali:4800,netto:178347,imponibileAnno:2293647,irpefAnno:243490,bonus:0,vari:0,esenti:0,giorni:334,ferie:0,permessi:0,tfr:0,premio:0}),impostazioni:{...D.impostazioni,paga:{...D.impostazioni.paga,estesa:true}}},{},false)"
tot=0; muti=[]; err=[]; rotti=[]
P=[(x,2,'') for x in P]+[('conticat',1,''),('conticat',3,''),('tasse',2,"U.stV='poi'"),('home',2,"U.foglio='nuovo';U.f={...F0(),imp:'12',chi:'bar'}"),('home',2,"U.foglio='nuovo';U.f={...F0(),t:'entrata',g:'stip'}"),('home',2,"U.foglio='nuovo';U.f={...F0(),t:'giroconto'}"),('home',2,"U.foglio='mese'"),('home',2,"U.foglio='saldo'"),('ricorr',2,"U.foglio='ricor';U.rcF=U.rcF||null"),('risparmi',2,"U.sf={id:'s1',n:'Fondo',o:'3000',a:'1200',d:'2027-12-31',m:'',on:true,dove:'conto',sp:true,k:''}"),('fin',2,"U.foglio='rata';U.rtF={id:'r12',i:'210,00',d:'2026-12-15'}"),('busta',2,"apriBusta()"),('busta',2,"apriBusta();U.bp.f='cambia';U.bp.co=['stra','rid','fest','pre','s7','arr','ese','bon','ass']")]
quali=P[int(sys.argv[1])::2] if len(sys.argv)>1 else P
with sync_playwright() as pw:
    b=pw.chromium.launch(); d=Disp(b,Hub()); prepara(d); d.ev("window.Q_='main button'"); d.ev(BUSTA); d.p.set_default_timeout(1500); S0=d.ev("JSON.stringify(D)")
    for s,SC,ex in quali:
        def vai(): d.ev("(()=>{D=JSON.parse(%s);U.nf24=null;U.bozze={};set({screen:'%s',foglio:'',toast:'',scheda:%d,finId:'f1',catOn:'casa'});%s;ridisegna()})()"%(json.dumps(S0),s,SC,AP+ex+';')); d.p.wait_for_timeout(25)
        d.ev("window.Q_='%s'"%('.foglio button' if 'foglio' in ex else 'main button')); vai(); n=d.ev("document.querySelectorAll(Q_).length")
        for i in range(n):
            vai(); e=d.ev("(()=>{const b=document.querySelectorAll(Q_)[%d];return b?{t:(b.getAttribute('aria-label')||b.textContent).trim().slice(0,45),x:b.disabled,p:b.getAttribute('aria-pressed')}:null})()"%i)
            if not e or e['x']: continue
            a=d.ev("document.body.innerHTML.length+JSON.stringify(U).length+'|'+JSON.stringify(D)+document.querySelector('#app').innerHTML"); d.err.clear()
            d.ev("document.querySelectorAll(Q_)[%d].click()"%i); d.p.wait_for_timeout(20); tot+=1
            z=d.ev("document.body.innerHTML.length+JSON.stringify(U).length+'|'+JSON.stringify(D)+document.querySelector('#app').innerHTML")
            if d.err: err.append((s,e['t'],d.err[0][:120]))
            if a==z and e['p']!='true': muti.append((s,e['t']))
            t=d.ev("document.querySelector('#app').innerText"); m=re.search(r'undefined|NaN|\[object',t)
            if m: rotti.append((s,e['t'],t[max(0,m.start()-30):m.end()+10]))
print('premuti',tot,'\nerrori',err,'\nmuti',muti,'\nrotti',rotti)

print('OK' if not(err or rotti) else 'ERRORE','giro dei pulsanti'); print('errori: %d'%len(err+rotti))
