# tutte le pagine, con le tendine aperte, da 320 a 1280 punti, tema chiaro e scuro: niente esce, niente testo tagliato, niente segnaposto
from base import *
from prova_stipendio import prepara
GUARDA=r"""()=>{const W=innerWidth,err=[];for(const e of document.querySelectorAll('#app *')){const r=e.getBoundingClientRect(),s=getComputedStyle(e);if(!r.width||s.visibility==='hidden')continue;if(r.right>W+1.5||r.left<-1.5){if(!e.closest('.velo')||r.right>W+1.5)err.push('fuori: '+(e.textContent||e.tagName).trim().slice(0,40)+' '+Math.round(r.right))}
 if(!e.children.length&&e.scrollWidth>e.clientWidth+2&&s.overflow!=='visible'&&e.clientWidth&&e.tagName!=='INPUT')err.push('tagliato: '+e.textContent.trim().slice(0,40))}
 for(const f of document.querySelectorAll('.barra2 strong,.barra2 span')){const p=f.parentElement;if(f.scrollWidth>p.clientWidth+1)err.push('barra: '+f.textContent)}
 const t=document.querySelector('#app').innerText;for(const x of [/undefined/,/NaN/,/\bnull\b/,/\{\{/,/\[object/]){const q=x.exec(t);if(q)err.push(q[0]+' in '+t.slice(Math.max(0,q.index-40),q.index+20).replace(/\n/g,'|'))}
 for(const b of document.querySelectorAll('button')){if(getComputedStyle(b).visibility==='hidden')continue;const r=b.getBoundingClientRect();if(r.width&&r.height<38)err.push('pulsante basso: '+b.textContent.trim().slice(0,30)+' '+Math.round(r.height));if(!b.textContent.trim()&&!b.getAttribute('aria-label'))err.push('pulsante senza nome')}
 return [...new Set(err)].slice(0,8)}"""
if __name__=='__main__':
  with sync_playwright() as pw:
    b=pw.chromium.launch()
    for w,scuro in [(320,False),(360,True),(390,False),(768,False),(1280,True),(1280,False)]:
        d=Disp(b,Hub(),tel=w<900); prepara(d); d.p.set_viewport_size({'width':w,'height':800}); d.p.clock.run_for(9000); d.ev("(()=>{U.scuro=%s})()"%('true' if scuro else 'false'))
        d.ev("""(()=>{const A=D.conti[0].id;salvaMovimento({...F0(),t:'entrata',imp:'2.200',g:'stip',sq:'2026-12',dn:[{k:'s7',v:'400'}],k:A,d:'2026-12-16'},{});salvaMovimento({...F0(),t:'entrata',imp:'1.500',g:'stip',sq:'t13',k:A,d:'2026-12-20'},{});salvaMovimento({...F0(),t:'entrata',imp:'180',chi:'ripetizioni',g:'sec',dich:'si',k:A,d:'2026-12-20'},{});rinvia('bp-'+D.movimenti.find(m=>m.voce==='t13').id,'9999-12-31','');
          cambia({bustePaga:metti('bustePaga',{id:'b1',mese:'2026-12',tipo:'Mensile',accredito:'2026-12-16',lordo:225000,contributi:21353,imponibile:203647,irpef:20500,addizionali:4800,netto:183147,imponibileAnno:2493647,irpefAnno:263490,bonus:0,vari:0,esenti:0,giorni:365,ferie:0,permessi:0,tfr:0,premio:0}),impostazioni:{...D.impostazioni,paga:{...D.impostazioni.paga,estesa:true,tutto:false,dal:'2026-02-01',famOn:true,fam:75000},premio:{lordo:60000,m:'2027-09',tassa:15,usati:50000},dati730:{mediche:60000,rimb:15000,altriOn:true,altri:400000,altriT:20000,altre:10000,detrazioni:5000,deduzioni:100000}}},{},false)})()""")
        apri="U.calc={d:1,p:1,q:1,s:1,r:1,a:1,cg:1,np:1,z7:1};U.av2={pn:1,a:1,b:1,c:1,d:1,z:1};U.spOn=true;U.revOn=true;"
        tot=[]
        for s in ['home','movimenti','risparmi','analisi','tasse','strumenti','stip','reso','finanz','finnuovo','s730','cong','tfr','ferie','lavoro','dove','ridotta','github','importa','carica','avvio','investi','calendario','ricorr','conticat','imposta','prove','paga','busta','copia','aggiorna','guida']:
            d.ev("(()=>{set({screen:'%s',foglio:'',toast:'',scheda:2,catOn:'casa'});%s;const v=vista();for(const z of ['hd','hp','hq','ha','hr','cg','np','z7'])for(const x of (v[z]&&v[z].voci)||[])if(x.sotto.length)U.voce[x.$id]=1;ridisegna()})()"%(s,apri)); d.p.wait_for_timeout(90); e=d.p.evaluate(GUARDA)
            if e: tot.append((s,e))
            if s in('home','paga','busta','conticat','risparmi') and w in(320,1280): d.foto('w%d%s_%s'%(w,'s' if scuro else '',s))
        for nome,f in [('entrata',"apriNuovo({t:'entrata',g:'stip',mm:'q',tutti:true})"),('entrata mese',"apriNuovo({t:'entrata',imp:'12.345,67',g:'stip',sq:'2026-11',dn:[{k:'ext',v:'1.234,56'},{k:'t13',v:'9'}]})"),('spesa',"(()=>{apriNuovo({t:'spesa',chi:'supermercato'});set({cosaOn:true})})()"),('saldo',"set({foglio:'saldo'})")]:
            d.ev("set({screen:'home',foglio:''})"); d.p.wait_for_timeout(50); d.ev(f); d.p.wait_for_timeout(90); e=d.p.evaluate(GUARDA)
            if e: tot.append((nome,e))
        # il caricamento dal modello: anteprima con tutti i fogli aperti, errori, scelte, e la pagina finale
        from prova_modello import DATI
        d.ev("window.__f=null;leggiFile(new File([faiModello(false)],'x.xlsx')).then(async()=>{const z=D;D=datiNuovi();const A_=D;(%s);const pieno=faiModello(true);D=z;U.screen='carica';U.foglio='';await apriCarico(new File([pieno],'x.xlsx'),{value:''});window.__f=1})"%DATI); d.p.wait_for_timeout(900)
        for k in ['']+d.ev("U.ct&&U.ct.righe?[...new Set(U.ct.righe.map(r=>r.f))]:[]"):
            d.ev("set({ct:{...U.ct,ap:'%s'}})"%k); d.p.wait_for_timeout(60); e=d.p.evaluate(GUARDA)
            if e: tot.append(('carica '+k,e))
        if w in(320,1280): d.foto('w%d%s_carica'%(w,'s' if scuro else ''))
        d.ev("U.ct&&U.ct.righe&&confermaCarico()"); d.p.wait_for_timeout(120); e=d.p.evaluate(GUARDA)
        if e or 'Ho caricato' not in d.t(): tot.append(('carica fatto',e or d.t()[:300]))
        verifica('%d%s: tutte le pagine'%(w,' scuro' if scuro else ''),not tot,tot[:6]); verifica('%d errori'%w,not d.err,d.err); d.c.close()
    b.close(); print('errori:',verifica.no)
