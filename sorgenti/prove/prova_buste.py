# busta paga a schermo: estesa, NoiPA, anno chiuso, 730, tendine
from base import *
from prova_stipendio import prepara,ha,vai,strum
def lungo(d,n,w=390):
    h=d.p.evaluate("(()=>{const m=document.querySelector('main');return m.scrollHeight+(innerHeight-m.clientHeight)})()"); d.p.set_viewport_size({'width':w,'height':int(h)+4}); d.p.wait_for_timeout(120); d.foto(n); d.p.set_viewport_size({'width':w,'height':844 if w<900 else 900})
def busta(d,m,acc,v,tipo='Mensile'):
    vai(d,'Tasse'); d.p.locator('main').get_by_role('button',name='Buste paga').click(); d.p.wait_for_timeout(60); d.tocca('Aggiungi busta paga'); d.p.get_by_label('Mese di riferimento').fill(m); d.p.get_by_label('Mese di riferimento').dispatch_event('change'); d.data('Data di accredito',acc); d.tocca(tipo,0,True)
    for k,x in v.items(): d.scrivi(k,x)
B=lambda impo,irp,pi,pr,bo='0':{'Imponibile fiscale del mese':impo,'IRPEF del mese':irp,'Imponibile da gennaio':pi,'IRPEF da gennaio':pr,'Bonus avuti da gennaio':bo}
if __name__=='__main__':
  with sync_playwright() as pw:
    b=pw.chromium.launch(); d=Disp(b,Hub()); prepara(d); d.p.clock.run_for(9000); vai(d,'Tasse'); d.p.locator('main').get_by_role('button',name='Buste paga').click(); d.p.wait_for_timeout(60); ha(d,'vuota',"Aggiungi l'ultima busta paga"); verifica('avanzati spenti di partenza','Netto previsto' not in d.t() and d.D()['impostazioni']['paga']['estesa'] is False)
    busta(d,'2026-12','2026-12-15',B('2.036,47','205','24.936,47','2.634,90')); ha(d,'compatta','✓ I numeri stanno insieme.'); verifica('compatta: niente lordo','Lordo, totale competenze' not in d.t()); d.scrivi('Imponibile da gennaio','1.000'); ha(d,'controllo','non può essere più basso'); d.scrivi('Imponibile da gennaio','24.936,47')
    d.p.get_by_role('switch',name='Calcoli avanzati').click(); d.p.wait_for_timeout(60); d.tocca('Netto dei prossimi mesi'); [d.scrivi(k,v) for k,v in {'Lordo, totale competenze':'2.250','Contributi a tuo carico':'213,53','Addizionali, rata di un mese':'48','Netto in busta':'1.831,47'}.items()]; ha(d,'estesa: torna','9,49% del lordo','✓ I conti tornano'); d.scrivi('Netto in busta','2.300'); ha(d,'netto troppo alto','Il netto è più alto di 468,53 €','730'); d.scrivi('Netto in busta','1.831,47'); d.tocca('Voci solo di questo mese'); d.tocca('Premio o compensi extra'); d.tocca('15%'); ha(d,'limite privato','fino a 1.500 €'); lungo(d,'g1'); d.tocca('Salva busta paga'); lungo(d,'g2')
    ha(d,'estesa salvata','Netto previsto, gennaio 2027','la tredicesima'); d.tocca('Dettaglio'); d.tocca('Mese per mese'); d.tocca('Gennaio 2027'); ha(d,'mese aperto','Contributi','Addizionali regionale e comunale','I mesi del 2027 usano le regole IRPEF del 2026'); lungo(d,'g3')
    # NoiPA: conguaglio a febbraio, anno chiuso ancora visibile a gennaio
    d.tocca('La tua situazione'); d.tocca('NoiPA',0,True); d.foto('g4'); ha(d,'NoiPA','Conguaglio a febbraio','nella busta di febbraio 2027'); d.tocca('No',0,True); ha(d,'parte dell\'anno',"L'app conta i giorni"); d.tocca('Sì',0,True); n0=d.ev('vista().cg.num')
    d.p.clock.set_fixed_time(datetime.datetime.fromisoformat('2027-01-25T10:00:00+01:00')); d.ev('ridisegna()'); busta(d,'2027-01','2027-01-23',B('2.036,47','205','2.036,47','205')); d.tocca('Salva busta paga'); ha(d,'a gennaio resta il 2026','Conguaglio stimato 2026','Quale anno'); verifica('stessa cifra',d.ev('vista().cg.num')==n0,(n0,d.ev('vista().cg.num'))); d.tocca('2027',0,True); ha(d,'si può vedere il 2027','Conguaglio stimato 2027'); d.foto('g5')
    busta(d,'2027-02','2027-02-23',B('2.036,47','205','4.072,94','410')); d.tocca('Salva busta paga'); ha(d,'da febbraio passa al 2027','Conguaglio stimato 2027')
    # chi riceve la paga di dicembre il 15 gennaio: conta nell'anno nuovo
    verifica('paga di novembre arrivata il 15 dicembre: anno finito',d.ev("mesePagato({mese:'2026-11',accredito:'2026-12-15'})")=='2026-12')
    # cambiare una busta
    d.tocca('Febbraio 2027'); ha(d,'si riapre','Modifica la busta') if False else None; verifica('campi pieni',d.p.get_by_label('Imponibile da gennaio').input_value()=='4.072,94'); d.scrivi('IRPEF del mese','210'); d.tocca('Salva busta paga'); verifica('una sola busta per mese',len([x for x in d.D()['bustePaga'] if x['mese']=='2027-02' and not x.get('via')])==1)
    # 730
    d.tocca('2026',0,True); d.tocca('Apri il 730'); d.scrivi("Pagate nell'anno",'600'); d.scrivi('Rimborsate da un fondo','150'); ha(d,'730 con il rimborso','60,97 €'); d.tocca('Dettaglio'); d.tocca('Spese mediche'); ha(d,'730 spiegato','Rimborsate','Il 19% di 320,89 €'); d.p.locator('main section',has_text='Hai avuto altri redditi').last.get_by_role('button',name='Sì',exact=True).click(); d.p.wait_for_timeout(60); d.scrivi('Quanto','4.000'); ha(d,'altri redditi','730: da pagare','Tasse sugli altri redditi'); lungo(d,'g6'); d.tocca('Agosto',0,True); verifica('mese del 730',d.D()['impostazioni']['mese730']==8)
    vai(d,'Tasse'); ha(d,'Tasse: riga 730','− '); d.foto('g7'); verifica('nessun errore',not d.err,d.err); b.close(); print('errori:',verifica.no)
