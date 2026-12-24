# Lancia tutte le prove. Uso: python3 sorgenti/prove/tutte.py   (serve: pip install playwright pillow, poi playwright install chromium)
import pathlib, subprocess, sys, time
QUI = pathlib.Path(__file__).resolve().parent; male = 0
for f in sorted(QUI.glob('prova_*.py')):
    a = time.time(); r = subprocess.run([sys.executable, f.name], cwd=QUI, capture_output=True, text=True); t = r.stdout + r.stderr
    ok = t.count('\nOK ') + t.startswith('OK '); no = t.count('ERRORE '); rotta = r.returncode != 0 or 'errori: 0' not in t; male += bool(no or rotta)
    print(('✓ ' if not (no or rotta) else '✕ ') + f.stem, '-', ok, 'controlli', '-', round(time.time() - a), 's', flush=True)
    if no or rotta: print(t[-1800:])
print('TUTTO A POSTO' if not male else 'PROVE NON RIUSCITE: %d' % male); sys.exit(1 if male else 0)
