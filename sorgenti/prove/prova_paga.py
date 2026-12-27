# 1.3: calcoli della paga. Un simulatore scritto a parte in Python fa l'anno intero di un lavoratore inventato; l'app vede solo alcune buste e deve ritrovare gli altri mesi
from base import *
from prova_stipendio import prepara
import calendar
FESTE={(1,1),(1,6),(4,25),(5,1),(6,2),(8,15),(10,4),(11,1),(12,8),(12,25),(12,26)}
def dom(a,m):
    n=sum(1 for (mm,g) in FESTE if mm==m and datetime.date(a,m,g).weekday()==6)
    return n+(1 if m==11 else 0)
def R(x): return round(x+(1e-9 if x>=0 else -1e-9),2)
def lorda(x):
    x=max(0,x); return R(.23*min(x,28000)+.33*max(0,min(x,50000)-28000)+.43*max(0,x-50000))
def det(x,g,k):
    if k=='pens':
        b=1955 if x<=8500 else 700+1255*(28000-x)/19500 if x<=28000 else 700*(50000-x)/22000 if x<=50000 else 0
        v=b*g/365+(50 if 25000<x<=29000 else 0); return R(max(713,v) if x<=8500 else v)
    b=1955 if x<=15000 else 1910+1190*(28000-x)/13000 if x<=28000 else 1910*(50000-x)/22000 if x<=50000 else 0
    v=b*g/365+(65 if 25000<x<=35000 else 0); return R(max(690,v) if x<=15000 else v)
def ult(x,g,k): return 0 if k in('pens','collab') else R((1000 if 20000<x<=32000 else 1000*(40000-x)/8000 if 32000<x<=40000 else 0)*g/365)
def bonus(lav,x,g,k,fam=0): # quello che spetta in un anno: somma fino a 20.000 e trattamento integrativo
    if k=='pens': return 0
    y=lav*365/g; s=lav*(.071 if y<=8500 else .053 if y<=15000 else .048) if x<=20000 and k!='collab' else 0; D=det(x,g,'x'); L=lorda(x)
    t=(1200*g/365 if L>D-75*g/365 else 0) if x<=15000 else min(1200*g/365,max(0,D+fam-L)) if x<=28000 else 0
    return R(s+t)
ADD={'priv':(1,11),'noipa':(3,11),'ente':(3,11),'edile':(1,11),'agenz':(1,11),'collab':(1,11),'pens':(1,11),'domest':(13,13)}
def anno(k,G,c,mens,add,Y=2026,feste=None,dal=1,fam=0):
    """tutto l'anno come lo farebbe l'ufficio paghe: sconti in base al reddito dell'anno e ai giorni del mese"""
    feste=(k=='priv') if feste is None else feste; irp=k!='domest'; mesi=range(dal,13); gg=sum(calendar.monthrange(Y,m)[1] for m in mesi)
    base=lambda m:R(G+(R(G/26*dom(Y,m)) if feste else 0)); im=lambda l:R(l-R(l*c)); red=R(sum(im(base(m)) for m in mesi)+(mens-12)*im(G))
    D=det(red,gg,k)+ult(red,gg,k)+fam; B=bonus(red,red,gg,k,fam) ; b=[]
    for m in mesi:
        l=base(m); g=calendar.monthrange(Y,m)[1]; con=R(l*c); i=im(l); t=R(max(0,R(lorda(i*12)/12)-R(D*g/gg))) if irp else 0; a=add if ADD[k][0]<=m<=ADD[k][1] else 0; bo=R(B/len(mesi)) if k not in('domest',) else 0
        b.append(dict(m=m,lordo=l,contr=con,impo=i,irpef=t,addiz=a,bonus=bo,netto=R(l-con-t-a+bo)))
    t13=R(lorda(im(G)*12)/12) if irp else 0; dovuta=R(max(0,lorda(red)-D)); tr=R(sum(x['irpef'] for x in b)+(mens-12)*t13)
    return dict(b=b,red=red,dovuta=dovuta,cong=R(tr-dovuta+B-R(sum(x['bonus'] for x in b))) if irp else 0,net13=R(im(G)-t13),B=B,gg=gg,tratt=tr)
C=lambda x:int(round(x*100))
def carica(d,k,A,Y,fino,mens,**paga):
    buste=[]; ti=tr=tb=0
    for x in A['b']:
        if x['m']>fino: break
        ti+=C(x['impo']); tr+=C(x['irpef']); tb+=C(x['bonus']); mm='%d-%02d'%(Y,x['m'])
        nf=dom(Y,x['m']) if k=='priv' else 0; buste.append(dict(id='l-%s-mensile'%mm,mese=mm,tipo='Mensile',accredito=mm+'-27',lordo=C(x['lordo']),contributi=C(x['contr']),imponibile=C(x['impo']),irpef=C(x['irpef']),addizionali=C(x['addiz']),netto=C(x['netto']),bonusM=C(x['bonus']),bonus=tb,imponibileAnno=ti,irpefAnno=tr,vari=C(R(R((x['lordo'])/(26+nf)*nf))) if nf else 0,feste=nf,festeC=C(R(R(x['lordo']/(26+nf)*nf))) if nf else 0,giorni=0,ferie=0,permessi=0,tfr=0,premio=0,cat=True,esenti=0,rid=0,ridT=0,meno=0,s7=0,cong=0))
    d.p.evaluate("([b,p,m,z])=>cambia({bustePaga:b,impostazioni:{...D.impostazioni,mensilita:m,come730:'busta',mese730:7,d730:z||{},paga:{...D.impostazioni.paga,scelto:true,tutto:true,famOn:false,fam:0,dal:'',al:'',nonPag:0,feste:null,aum:null,...p}}},{screen:'tasse',bp:null},false)",[buste,{'chi':k,**paga},mens,paga.pop('z',None)])
CONTO="""(a)=>{const K=contoAnno(a),l=previsione(K),o=K.o;return {R:o.R,dovuta:o.dovuta,cong:o.cong,congM:o.congM,bSp:o.bSp,tot730:o.tot730,g:o.g,taglio:o.taglio,w:o.w,daPagare:o.daPagare,norm:o.norm,l:l.map(r=>({key:r.key,netto:r.netto,puro:r.puro,cg:r.cg,s7:r.s7,f:r.x.f.length,extra:r.extra.map(e=>[e[0],e[1]])}))}}"""
def vicino(n,a,b,q=.02): verifica(n,abs(a-b)<=q,(a,b))
if __name__=='__main__':
  with sync_playwright() as pw:
    b=pw.chromium.launch(); d=Disp(b,Hub()); prepara(d); d.p.clock.run_for(9000)
    casi=[('priv',2100,.0919,13,40),('priv',2600,.0919,14,55),('priv',3900,.0969,13,90),('priv',1250,.0919,13,12),('priv',6200,.0969,13,150),('noipa',2350,.11,13,45),('ente',2050,.11,13,38),('edile',2000,.0919,12,30),('collab',1500,.1175,12,20),('pens',1900,0,13,35),('pens',1500,0,14,28),('agenz',1700,.0949,13,25)]
    for k,G,c,mens,add in casi:
        for fino in (3,9,11):
            if k=='noipa' and fino<3: continue
            A=anno(k,G,c,mens,add); carica(d,k,A,2026,fino,mens)
            if mens==14 and fino>=7:
                verifica('%s %d da %d: chiede la quattordicesima'%(k,G,fino),d.ev("contoAnno(2026).buchi.map(x=>x.t).join()")=='Quattordicesima',d.ev('contoAnno(2026).buchi'))
                i14=R(G-R(G*c)); q14=dict(id='l-14',mese='2026-07',tipo='Quattordicesima',accredito='2026-07-01',lordo=C(G),contributi=C(R(G*c)),imponibile=C(i14),irpef=C(R(lorda(i14*12)/12)),addizionali=0,netto=1,cat=True,imponibileAnno=0,irpefAnno=0,bonus=0); d.p.evaluate("q=>cambia({bustePaga:conTotali(metti('bustePaga',q))},{},false)",q14); verifica('con la quattordicesima non manca niente',d.ev('contoAnno(2026).buchi.length')==0)
            r=d.p.evaluate(CONTO,2026); n='%s %d da %d'%(k,G,fino)
            vicino(n+': reddito',r['R'],A['red'],.06); vicino(n+': imposta dovuta',r['dovuta'],A['dovuta'],.06); vicino(n+': bonus dell’anno',r['bSp'],A['B'],.06)
            q=.12*13; vicino(n+': fine anno',r['cong'],A['cong'],q)
            for x in A['b']:
                if x['m']<=fino: continue
                y=[z for z in r['l'] if z['key']=='2026-%02d'%x['m']]; ok=y and abs(y[0]['puro']-x['netto'])<=.6
                if not ok: verifica(n+': netto di %d'%x['m'],False,(y and y[0]['puro'],x['netto']))
            t=[e for z in r['l'] for e in z['extra'] if z['key'].startswith('2026') and e[0]=='Tredicesima']
            if mens>=13: vicino(n+': tredicesima',t[0][1] if t else 0,A['net13'],.06)
            else: verifica(n+': niente tredicesima',not t,t)
            m2=[z for z in r['l'] if z['cg']]; verifica(n+': mese delle tasse',(not m2 and abs(r['cong'])<.01) or m2[0]['key']==('2026-12' if k in('priv','edile','agenz','collab') else '2027-02'),(m2[:1],r['cong']))
            verifica(n+': 730 senza spese',abs(r['tot730'])<=.02,r['tot730'])
    # assunto da metà anno: giorni di detrazione giusti
    A=anno('priv',2200,.0919,13,0,dal=4); 
    carica(d,'priv',A,2026,9,13,tutto=False,dal='2026-04-01'); r=d.p.evaluate(CONTO,2026); verifica('assunto ad aprile: giorni',r['g']==275,r['g']); verifica('assunto ad aprile: imposta',abs(r['dovuta']-R(max(0,lorda(r['R'])-det(r['R'],275,'x')-ult(r['R'],275,'x'))))<.02,r)
    # familiari a carico
    A=anno('priv',2300,.0919,13,40,fam=600); carica(d,'priv',A,2026,8,13,famOn=True,fam=60000); r=d.p.evaluate(CONTO,2026); vicino('familiari: imposta',r['dovuta'],A['dovuta'],.06); vicino('familiari: fine anno',r['cong'],A['cong'],1.5)
    # colf: le tasse si pagano con il 730
    A=anno('domest',1300,.05,13,0); carica(d,'domest',A,2026,8,13); r=d.p.evaluate(CONTO,2026); red=A['red']; att=R(-max(0,lorda(red)-det(red,365,'x')-ult(red,365,'x'))+bonus(red,red,365,'x')); verifica('colf: niente fine anno',r['cong']==0,r['cong']); vicino('colf: con il 730',r['tot730'],att,.06)
    # aumento di stipendio e premio
    A=anno('priv',2300,.0919,13,40); carica(d,'priv',A,2026,6,13,aum={'lordo':250000,'m':'2026-10'}); r=d.p.evaluate(CONTO,2026); y={z['key']:z['puro'] for z in r['l']}; f=lambda G,m:R(G+R(G/26*dom(2026,m))); 
    vicino('aumento: reddito',r['R'],R(sum(R(f(2300 if m<10 else 2500,m)*(1-.0919)) for m in range(1,13))+R(2300*(1-.0919))),200*.91*2); verifica('aumento: da ottobre il netto sale',y['2026-10']-y['2026-07']>60 or y['2026-10']>y['2026-09']+60,y)
    d.ev("imposta({premio:{...D.impostazioni.premio,lordo:200000,m:'2026-09',tassa:5,usati:0}})"); r=d.p.evaluate(CONTO,2026); pr=[e for z in r['l'] for e in z['extra'] if e[0].startswith('Premio')]; i=R(2000-R(2000*.0919)); vicino('premio al 5%',pr[0][1],R(i-R(i*.05)),.02)
    d.ev("imposta({premio:{...D.impostazioni.premio,tassa:15,usati:20000}})"); r=d.p.evaluate(CONTO,2026); pr=[e for z in r['l'] for e in z['extra'] if e[0].startswith('Premio')]; vicino('premio al 15% oltre il limite',pr[0][1],R(i-R(1300*.15)-R((i-1300)*.23)),.02); d.ev("imposta({premio:{...D.impostazioni.premio,lordo:0}})")
    # 730, ogni voce
    A=anno('priv',2300,.0919,13,40); red=A['red']; base=dict(mediche=0,rimb=0,casa=0,casaP=50,mutuo=0,affitto='',scuola=0,pens=0,altre=0,detrazioni=0,deduzioni=0,altriOn=False,altri=0,altriT=0)
    def z730(**x): carica(d,'priv',A,2026,12,13,z={'2026':{**base,**x}}); return d.p.evaluate(CONTO,2026)['tot730']
    vicino('730 mediche',z730(mediche=60000,rimb=10000),R(.19*(500-129.11)),.02); vicino('730 mediche sotto la franchigia',z730(mediche=12000),0,.01); vicino('730 lavori in casa 50%',z730(casa=1000000),500,.02); vicino('730 lavori 36%',z730(casa=1000000,casaP=36),360,.02); vicino('730 mutuo oltre il limite',z730(mutuo=500000),760,.02); vicino('730 scuola',z730(scuola=80000),152,.02); vicino('730 altre spese',z730(altre=10000),19,.02)
    al=(lorda(red)-lorda(red-2000)); vicino('730 fondo pensione',z730(pens=200000),al,.02); vicino('730 fondo pensione oltre il limite',z730(pens=900000),lorda(red)-lorda(red-5300),.02)
    vicino('730 non supera le tasse pagate',z730(casa=90000000),A['dovuta'],.06); vicino('730 affitto con reddito alto',z730(affitto='libero'),150 if red<=30987.41 else 0,.02)
    s=z730(altriOn=True,altri=500000,altriT=100000); RT=red+5000; att=R(1000-(max(0,lorda(RT)-det(RT,365,'x')-ult(RT,365,'x'))-A['dovuta'])); vicino('730 secondo lavoro',s,att,.06)
    # TFR: 1/13,5 del lordo meno 0,5%
    d.ev("set({screen:'tfr'})"); t=d.ev("contoTfr(busteOrdinate())"); vicino('TFR maturato nell’anno',t['anno']/100,sum(R(x['lordo']/13.5-x['lordo']*.005) for x in A['b']),.13)
    # la previsione giudica se stessa: su buste regolari sbaglia di pochi centesimi
    s=d.ev("(()=>{const K=contoAnno(2026);return scartoPrevisione([...busteOrdinate()].reverse().map(inEuro),K.T,K.L,K.d.feste,K.d.interi)})()"); verifica('scarto su un anno regolare',s and s['mezzo']<=.1 and s['quanti']==11,s)
    # una busta saltata: l'app lo dice in tutte e tre le pagine
    A=anno('priv',2300,.0919,13,40); carica(d,'priv',A,2026,8,13); d.ev("cambia({bustePaga:conTotali(D.bustePaga.map(b=>b.mese==='2026-03'?{...b,via:true}:b))},{},false)")
    for sc in ('tasse','cong','s730'): d.ev("set({screen:'%s',stV:'ora',anno730:2026})"%sc); d.p.wait_for_timeout(80); verifica('busta saltata: avviso in '+sc,'Manca una busta: marzo' in d.t(),d.t()[:700])
    d.foto('buco'); d.tocca('Aggiungi: marzo'); verifica('apre la busta che manca',d.p.get_by_label('Mese della busta').input_value()=='2026-03')
    verifica('nessun errore',not d.err,d.err); b.close(); print('errori:',verifica.no)
