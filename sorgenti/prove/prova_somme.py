# ogni tendina della Home torna alla cifra scritta sopra, anche con dati inventati a caso
from base import *
from prova_stipendio import prepara,ha,vai,strum
if __name__=='__main__':
  with sync_playwright() as pw:
    b=pw.chromium.launch(); d=Disp(b,Hub()); prepara(d)
    # Home: somma delle voci = totale, per ogni zona e per ogni voce, con dati che cambiano
    SOMMA=r"""()=>{const n=t=>{const x=t.replace(/[\u00a0 €.]/g,'').replace(',','.');return Math.round(parseFloat(x.replace('−','-').replace('+',''))*100)},V=vista(),err=[],uguale=(a,b,q)=>{if(a!==b)err.push([q,a,b])};
      for(const z of ['hd','hp','hq','ha','hr']){const Z=V[z];if(!Z.voci||!Z.voci.length||(z==='hq'&&!V.conBudget)||(z==='hp'&&!Z.pieno))continue;uguale(Z.voci.reduce((t,x)=>t+n(x.v),0),n(Z.tot),z);
        for(const x of Z.voci){const s=x.sotto.filter(y=>/\d/.test(y.v));if(!s.length||z==='hr')continue;uguale(s.reduce((t,y)=>t+n(y.v),0),n(x.v),z+'/'+x.n)}}
      uguale(n(V.hd.tot),n(V.di.disp),'disponibile');uguale(n(V.hp.tot),n(V.sp.pot),'potenza');uguale(n(V.ha.tot),n(V.stip),'stipendio');return err}"""
    e=d.p.evaluate(SOMMA); verifica('Home: ogni somma torna',not e,e)
    d.ev("""globalThis.caso_=(k)=>{const r=(n)=>Math.floor(Math.random()*n),A=D.conti[0].id,cat=[...D.categorie.map(c=>c.id),''],g=['2026-12-16','2026-12-18','2026-12-20','2026-12-22'];
      const mov=Array.from({length:6},()=>({id:nuovoId('m'),data:g[r(4)],tipo:'spesa',centesimi:r(18000)+1,conto:A,versoConto:null,nome:'prova '+r(99),descrizione:'',categoria:cat[r(cat.length)],nota:'',origine:'manuale',impronta:null,ricorrenza:null,collegato:null,quotaPersonale:r(3)?null:r(500),una:r(6)?undefined:true}));
      const n={movimenti:metti('movimenti',...mov),buste:metti('buste',...D.buste.map(x=>({...x,quota:r(3)?r(40000):x.quota}))),impostazioni:{...D.impostazioni,modoQuote:r(2)?'perc':'fisse'}};
      if(!r(3))n.movimenti=metti('movimenti',...mov,{...mov[0],id:nuovoId('m'),tipo:'entrata',categoria:'',centesimi:r(60000),genere:r(2)?'sec':'una',quotaPersonale:null,una:undefined});
      if(!r(3)){const s=D.movimenti.find(m=>m.tipo==='entrata'&&genereE(m)==='stip'&&m.data>='2026-12-10');if(s)n.movimenti=n.movimenti.map(m=>m.id===s.id?{...m,genere:'stip',voce:'2026-12',dentro:[{k:'s7',c:r(50000)+1},{k:'arr',c:r(9000)+1}]}:m)}
      if(!r(4)&&D.salvadanai.length)n.salvadanai=metti('salvadanai',{...D.salvadanai[r(D.salvadanai.length)],acceso:!!r(2),via:undefined});
      cambia(n,{},false)};0"""); tutti=[]
    for i in range(60): d.ev('caso_()'); d.p.wait_for_timeout(5); tutti+=d.p.evaluate(SOMMA)
    verifica('Home: 60 casi inventati, ogni somma torna',not tutti,tutti[:6]); verifica('nessun errore',not d.err,d.err)
    b.close(); print('errori:',verifica.no)
