# 1.3: contrasto di ogni testo in ogni pagina, chiaro e scuro; caratteri mai sotto i 12 punti; bersagli da toccare almeno 44 punti sul telefono
from base import *
from prova_stipendio import prepara
G=r"""()=>{const rgb=s=>{const m=s.match(/[\d.]+/g);return m?m.map(Number):[0,0,0,0]},lum=c=>{const f=c.slice(0,3).map(v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4});return .2126*f[0]+.7152*f[1]+.0722*f[2]},err=new Set();
for(const e of document.querySelectorAll('#app *')){if(!e.childNodes.length||![...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim()))continue;const s=getComputedStyle(e),r=e.getBoundingClientRect();if(!r.width||s.visibility==='hidden'||r.width<2||e.closest('[aria-hidden=true]')&&false)continue;
let b=e,bg=null;while(b&&b!==document.documentElement){const c=rgb(getComputedStyle(b).backgroundColor);if(c.length<4||c[3]>.95){bg=c;break}b=b.parentElement}bg=bg||rgb(getComputedStyle(document.body).backgroundColor);
const c=rgb(s.color),a=lum(c),z=lum(bg),k=(Math.max(a,z)+.05)/(Math.min(a,z)+.05),px=parseFloat(s.fontSize),forte=+s.fontWeight>=700,grande=px>=24||(px>=18.6&&forte);
if(k<(grande?3:4.5)-.02&&!e.disabled)err.add('contrasto '+k.toFixed(2)+': '+e.textContent.trim().slice(0,34));if(px<12)err.add('piccolo '+px+': '+e.textContent.trim().slice(0,30))}
if(innerWidth<900)for(const b of document.querySelectorAll('#app button,#app input:not([type=file])')){const r=b.getBoundingClientRect();if(!r.width||getComputedStyle(b).visibility==='hidden')continue;if(r.height<43.5&&!b.classList.contains('link'))err.add('basso '+Math.round(r.height)+': '+(b.textContent.trim()||b.getAttribute('aria-label')||b.type).slice(0,30))}
return [...err].slice(0,9)}"""
P=['home','movimenti','risparmi','analisi','calendario','tasse','tasse2','strumenti','stip','reso','finanz','finnuovo','fin','s730','cong','tfr','ferie','lavoro','dove','ridotta','paga','busta','github','importa','carica','avvio','investi','ricorr','conticat1','conticat','conticat3','imposta','prove','copia','aggiorna','guida']
if __name__=='__main__':
  with sync_playwright() as pw:
    b=pw.chromium.launch()
    for w,sc in ((390,False),(390,True),(1280,False),(1280,True)):
        d=Disp(b,Hub(),tel=w<900); prepara(d); d.p.set_viewport_size({'width':w,'height':900}); d.p.clock.run_for(9000)
        d.ev("(()=>{U.scuro=%s;cambia({bustePaga:metti('bustePaga',...['09','10','11'].map((m,k)=>({id:'b'+m,mese:'2026-'+m,tipo:'Mensile',accredito:'2026-'+m+'-27',lordo:225000+k*9000,contributi:21353,imponibile:203647+k*9000,irpef:20500+k*2000,addizionali:4800,netto:178347+k*7000,imponibileAnno:1800000+(k+1)*203647,irpefAnno:190000+(k+1)*20500,bonus:0,vari:k*9000,esenti:k?0:30000,s7:k?0:30000,giorni:365,ferie:0,permessi:0,tfr:0,premio:0})))},{},false)})()"%('true' if sc else 'false')); tot=[]
        for s in P:
            n=re.sub(r'\d$','',s) if s not in('s730',) else s; k=s[-1] if s!='s730' and s[-1].isdigit() else '2'
            d.ev("(()=>{set({screen:'%s',foglio:'',toast:'',scheda:%s,finId:'f1',stV:'%s',catOn:'casa'});U.calc={p:1,cg:1,z7:1,hq:1};ridisegna()})()"%(n,k,'poi' if s=='tasse2' else 'ora'));
            if s=='busta': d.ev("apriBusta();U.bp.f='cambia';U.bp.co=['stra','rid'];ridisegna()")
            d.p.wait_for_timeout(70); e=d.p.evaluate(G)
            if e: tot.append((s,e))
        for f in ("apriNuovo({imp:'12',chi:'bar'})","apriNuovo({t:'entrata',g:'stip'})","apriNuovo({t:'giroconto'})","set({foglio:'mese'})","set({foglio:'saldo'})"):
            d.ev("set({screen:'home',foglio:''})"); d.ev(f); d.p.wait_for_timeout(70); e=d.p.evaluate(G)
            if e: tot.append((f,e))
        verifica('%d %s'%(w,'scuro' if sc else 'chiaro'),not tot,tot)
    b.close(); print('errori:',verifica.no)
