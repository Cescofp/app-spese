# larghezze su telefono (320, 360, 390) e PC, chiaro e scuro, con tutte le schermate nuove piene
from prova_stipendio import *
import prova_import
LARGO="(()=>{const m=document.querySelector('main'),z=document.querySelector('.foglio')||m;const f=[...z.querySelectorAll('*')].filter(e=>{const b=e.getBoundingClientRect();return b.width&&b.right>innerWidth+1}).slice(0,2).map(e=>e.outerHTML.slice(0,200));const t=[...z.querySelectorAll('button,strong,span')].filter(e=>e.scrollWidth>e.clientWidth+2&&e.clientWidth>0&&getComputedStyle(e).display!=='inline'&&!e.closest('.barra2')).slice(0,2).map(e=>e.outerHTML.slice(0,160));return z.scrollWidth>z.clientWidth+1||document.querySelector('header').scrollWidth>innerWidth||f.length||t.length?[z.scrollWidth,z.clientWidth,f,t]:null})()"
SCH=['home','movimenti','risparmi','analisi','tasse','strumenti','stip','reso','finanz','finnuovo','fin','s730','paga','busta','cong','tfr','ferie','lavoro','dove','ridotta','github','importa','carica','avvio','investi','calendario','ricorr','conticat','imposta','prove','copia','aggiorna','guida']
def riempi(d):
    d.ev("cambia({f24:metti('f24',{id:'t1',nome:'IMU 2027, tutto insieme',scadenza:'2027-01-08',pagato:'',movimento:'',salvadanaio:'',righe:[{s:'EL',c:'3918',e:'H501',x:'tutto',n:'1',r:'',a:'2027',centesimi:150400},{s:'ER',c:'4001',e:'',x:'',n:'',r:'0101',a:'2026',centesimi:130000}]}),impostazioni:{...D.impostazioni,cosaTasse:['imu','irpef','ced','dat']}},{},false)")
def giro(d,nome):
    for s in SCH:
        d.ev("set({screen:'%s',foglio:'',scheda:2,passo:4,gU:1,finId:'f1',f24Id:'t1',vediP:true,tutteR:true,nf:null,nf24:null,rs:null,imp:null,toast:''})"%s); d.p.wait_for_timeout(45); r=d.ev(LARGO)
        if r: verifica('%s %s'%(nome,s),False,r)
    for q in ["{screen:'ricorr',foglio:'ricor',rcF:{id:'k5',n:'Assicurazione auto',i:'300,00',d:'2027-01-20',f:'',m:6,chi:'io',ge:'assic',k:D.conti[0].id,c:'auto',v:false}}","{screen:'fin',foglio:'rata',rtF:{id:'r12',i:'210,00',d:'2026-12-15'}}","{screen:'fin',foglio:'rateexcel',exF:null}","{screen:'home',foglio:'saldo'}","{screen:'home',foglio:'simile',simX:ripetute()[0],simY:D.movimenti[0].id}","{screen:'home',foglio:'nuovo',f:{...F0(),t:'entrata',k:D.conti[0].id}}","{screen:'risparmi',foglio:'',sf:{id:'s1',n:'Fondo di emergenza',o:'3.000,00',a:'1.200,00',d:'2027-12-31',m:'',on:true,dove:'conto',sp:true,k:''}}"]:
        d.ev("set(%s)"%q); d.p.wait_for_timeout(60); r=d.ev(LARGO)
        if r: verifica('%s %s'%(nome,q[:50]),False,r)
    d.ev("set({foglio:'',sf:null})")
with sync_playwright() as pw:
    b=pw.chromium.launch(); t=Disp(b,Hub()); prepara(t); riempi(t)
    for w in (320,360,390,430): t.p.set_viewport_size({'width':w,'height':780}); t.p.wait_for_timeout(60); giro(t,'telefono %d'%w)
    prova_import.scrivi_csv('nov',[('25/11/2026','Affitto','-400,00'),('20/11/2026','Assicurazione casa con un nome lungo lungo','-1300,00'),('05/12/2026','Musica','-11,00'),('12/12/2026','Supermercato','-82,00')])
    t.p.set_viewport_size({'width':320,'height':780}); prova_import.importa(t,'nov')
    for k in (2,3,4,5):
        t.ev("imp_({fase:%d})"%k); t.p.wait_for_timeout(80); r=t.ev(LARGO)
        if r: verifica('telefono 320 import passo %d'%k,False,r)
    print('telefono controllato')
    # foto telefono scuro e 320
    t.p.set_viewport_size({'width':390,'height':1500}); t.ev("memoria.scrivi('tema','scuro');set({scuro:true,screen:'home',imp:null,foglio:''})"); t.p.wait_for_timeout(100); t.foto('s1')
    for n,s in [('s2','stip'),('s3','fin'),('s4','tasse'),('s5','conticat')]: t.ev("set({screen:'%s',finId:'f1',f24Id:'t1',scheda:2,vediP:false,tutteR:false})"%s); t.p.wait_for_timeout(100); t.foto(n)
    p=Disp(b,Hub(),tel=False); prepara(p); riempi(p); giro(p,'PC')
    p.p.set_viewport_size({'width':1280,'height':1500}); 
    for n,s in [('c1','home'),('c2','stip'),('c3','fin'),('c4','tasse'),('c5','movimenti'),('c6','reso'),('c7','strumenti')]: p.ev("set({screen:'%s',finId:'f1',f24Id:'t1',scheda:2,vediP:false,tutteR:false,rs:null,nf24:null})"%s); p.p.wait_for_timeout(120); p.foto(n)
    p.p.set_viewport_size({'width':900,'height':900}); p.p.wait_for_timeout(100); giro(p,'PC stretto')
    verifica('nessun errore',not t.err and not p.err,(t.err,p.err)); b.close(); print('errori:',verifica.no)
