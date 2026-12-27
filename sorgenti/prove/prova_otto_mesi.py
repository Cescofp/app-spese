# otto mesi simulati con scelte a caso: nessun errore, conti sempre coerenti, banca e app uguali a ogni import
from prova_stipendio import *
import random,sys
import prova_import
from elenco_schermate import SCH
def controlla(d,dove):
    r=d.ev("""(()=>{const C=conti_(),v=vista(),num=[...C.saldi.values(),...C.salv.values(),...C.fermi.values()],me=mesiVeri()[0],q=quadroMese(me,C),at=vivi(D.categorie).filter(c=>c.attiva!==false),F=fondiCategorie(C,at),male=[];
    if(num.some(x=>!Number.isInteger(x)))male.push('saldi non interi');if(Object.values(F.saldo).some(x=>!(x>=0)||!Number.isFinite(x)))male.push('fondi '+JSON.stringify(F.saldo));if([...C.fermi.values()].some(x=>x<0))male.push('fermi negativi '+[...C.fermi.values()]);
    const c=t=>cent(t.replace('−','-')),tot=c(v.tot),via=c(v.di.via),disp=c(v.di.disp);if(Math.abs(tot-via-disp)>1)male.push('disponibile '+[tot,via,disp]);if(/NaN|undefined|Infinity/.test(JSON.stringify(v,(k,x)=>typeof x==='function'?undefined:x)))male.push('NaN');
    const l=mesiVeri();for(let i=0;i+1<l.length;i++)if(aggiungi(l[i+1].al,1)!==l[i].dal)male.push('mesi staccati '+l[i].dal);
    const ids=D.movimenti.map(m=>m.id);if(new Set(ids).size!==ids.length)male.push('id doppi');const im=vivi(D.movimenti).map(m=>m.impronta).filter(Boolean);if(new Set(im).size!==im.length)male.push('impronte doppie');
    for(const r of vivi(D.ricorrenze)){const n=vivi(D.movimenti).filter(m=>m.ricorrenza===r.id&&m.scadenza).map(m=>m.scadenza);if(new Set(n).size!==n.length)male.push('scadenza pagata due volte '+r.nome+' '+n)}
    for(const f of vivi(D.finanziamenti)){const n=f.rate.filter(r=>r.movimento).map(r=>r.movimento);if(new Set(n).size!==n.length)male.push('movimento su due rate')}
    return male})()"""); verifica(dove,not r,r)
if __name__=='__main__':
  semi=[int(x) for x in sys.argv[1:]] or [1,2,3]
  with sync_playwright() as pw:
    b=pw.chromium.launch()
    for seme in semi:
        R=random.Random(seme); d=Disp(b,Hub()); prepara(d); oggi_=datetime.date(2026,12,23); saldoB=None
        d.ev("cambia({salvadanai:metti('salvadanai',{id:'s9',nome:'Vacanza',obiettivo:90000,saldo:0,saldoFermo:0,scadenza:'2027-07-31',acceso:true,dove:'conto',mensile:12000,nato:'2026-12-23'})},{},false)")
        def ora(g): d.p.clock.set_fixed_time(datetime.datetime(g.year,g.month,g.day,11,0,tzinfo=datetime.timezone.utc)); d.ev('ridisegna()'); d.p.wait_for_timeout(30)
        ultimo=datetime.date(2026,12,23)
        for mese in range(1,9):
            stip=datetime.date(2027,mese,15); stip-=datetime.timedelta(days={5:1,6:2}.get(stip.weekday(),0)); fine=stip+datetime.timedelta(days=R.randint(0,6)); ora(fine)
            # alcune spese a mano: qualcuna poi è in banca, qualcuna no
            righe=[]; g=ultimo+datetime.timedelta(days=1)
            while g<=fine:
                for _ in range(R.randint(0,2)):
                    n,c=R.choice([('Supermercato',(8,70)),('Bar',(1,9)),('Distributore',(20,60)),('Farmacia',(5,30)),('Pizzeria',(12,40)),('Cinema',(8,20))]); x=R.randint(c[0]*100,c[1]*100); righe.append((g,n,-x))
                    if R.random()<.3: d.ev("salvaMovimento({...F0(),imp:'%s',chi:'%s',k:D.conti[0].id,d:'%s'},{})"%(('%.2f'%(x/100)).replace('.',','),n,g))
                if R.random()<.03: d.ev("(()=>{const C=conti_(),S=vivi(D.salvadanai).filter(x=>(C.salv.get(x.id)||0)>=2000);if(S.length)salvaMovimento({...F0(),imp:'20',chi:'Presa da '+S[0].nome,k:D.conti[0].id,d:'%s',da:S[0].id},{})})()"%g)
                if R.random()<.04: d.ev("salvaMovimento({...F0(),imp:'7',chi:'Solo app',k:D.conti[0].id,d:'%s'},{})"%g)
                g+=datetime.timedelta(days=1)
            fissi=[('Bonifico disposto a favore di Rossi Mario affitto',25,-40000),('Spotify',25,-1000),('Enel energia',5,-R.randint(5000,9000)),('Internet casa',17,-2790),('Rata auto finauto',15,-20000)]
            for n,gg,x in fissi:
                for k in (mese-1,mese):
                    y=datetime.date(2026 if k==0 else 2027,12 if k==0 else k,gg)+datetime.timedelta(days=(gg*7+k*3+seme)%4)
                    if ultimo<y<=fine: righe.append((y,n,x))
            if mese in (1,7): righe.append((datetime.date(2027,mese,min(20,fine.day if fine.day>=16 else 16)),'Polizza auto spa',-30000)) if fine.day>=20 else None
            righe.append((stip,'Stipendio',180000)); 
            if R.random()<.4: righe.append((fine,'Concessionario',-R.randint(20000,60000)))
            righe=[r for r in righe if ultimo<r[0]<=fine]; R.shuffle(righe)
            if R.random()<.5: # paga dalla Home prima dell'import
                d.ev("(()=>{const x=ripetute().find(r=>r.prossima<=oggi()&&r.chi==='io');if(x)registraPagamento(x)})()")
            prova_import.scrivi_csv('fz',[(r[0].strftime('%d/%m/%Y'),r[1],('%.2f'%(r[2]/100)).replace('.',',')) for r in righe]); prova_import.importa(d,'fz'); d.p.wait_for_timeout(100)
            d.ev("""(()=>{const I=U.imp,r={},c=l=>l[Math.floor(Math.random()*l.length)];I.big.forEach((g,n)=>r['b'+n]=c([{v:'una'},{v:'rip',ogni:c([1,3,12]),tipo:'fissa'}]));I.rip.forEach((g,n)=>r['p'+n]=c(['si','no']));I.B.forEach(x=>{const l=I.L[x.n];if(!l)return;r['r'+x.n]=l.come==='dubbio'?c(['si','due']):c(['sempre','questa'])});U.imp={...I,r};const T=costruisci(U.imp);T.colpe.forEach(m=>r['c'+m.id]=c(['cont','dopp','att']));U.imp={...U.imp,r};window.__T=costruisci(U.imp);})()""")
            dif=d.ev('window.__T.dif'); 
            if dif: # i dubbi con risposta "due" possono aprire altre domande: rispondo a tutto
                d.ev("(()=>{const T=costruisci(U.imp),r={...U.imp.r};T.colpe.forEach(m=>r['c'+m.id]=r['c'+m.id]||'dopp');U.imp={...U.imp,r}})()"); dif=d.ev('costruisci(U.imp).dif')
            verifica('seme %d mese %d: differenza zero'%(seme,mese),dif==0,dif); d.ev('confermaImport()'); d.p.wait_for_timeout(60); controlla(d,'seme %d mese %d dopo import'%(seme,mese))
            # resoconto
            u=d.ev("(()=>{const f=fondiCategorie(conti_(),vivi(D.categorie)).ultimo;return f&&{resta:f.resta,dom:f.righe.filter(r=>r.chiedi>0).length}})()")
            if u and R.random()<.8:
                d.ev("set({screen:'reso',rs:null})"); d.p.wait_for_timeout(60); d.ev("(()=>{const v=vista().rs,n=cent(v.num)/100,m='%s',a=%s;set({rs:{modo:m,s:'%s',p:{s1:String(Math.floor(n*a*.6)),s2:String(Math.floor(n*a*.3)),s9:'0'},k:D.conti[0].id,mod:true}})})()"%(R.choice(['conto','salv','dividi']),R.random(),R.choice(['s1','s2','s9']))); d.p.wait_for_timeout(40); d.ev('vista().rs.salva()'); d.p.wait_for_timeout(40); controlla(d,'seme %d mese %d dopo resoconto'%(seme,mese))
            for s in SCH: d.ev("set({screen:'%s',foglio:'',imp:null,nf:null,nf24:null,rs:null,finId:'f1',f24Id:''})"%s); d.p.wait_for_timeout(8)
            if d.err: verifica('seme %d mese %d errori'%(seme,mese),False,d.err[:2]); break
            ultimo=fine
        print('seme',seme,'movimenti',d.ev('vivi(D.movimenti).length'),'ricorrenze',d.ev('vivi(D.ricorrenze).length'),'mesi',d.ev('mesiVeri().length'),'rate pagate',d.ev("D.finanziamenti[0].rate.filter(r=>r.pagata).length"),'salvadanai',d.ev("[...conti_().salv.values()].map(x=>x/100).join(' ')"),'| affitto',d.ev("D.ricorrenze.find(r=>r.id==='k1').prossima"),'luce',d.ev("D.ricorrenze.find(r=>r.id==='k3').prossima"))
        d.c.close()
    b.close(); print('errori:',verifica.no)
