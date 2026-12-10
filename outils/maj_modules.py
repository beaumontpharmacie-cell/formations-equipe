# Depuis le 10/12/2026, la page lit directement modules/CCxx.json et modules/ordre.json : il n'y a plus rien à recopier dans index.html.
# Cet outil est gardé pour les consignes existantes : il relance le contrôle du contenu et ne modifie aucun fichier.
# Usage depuis la racine du dépôt : python3 outils/maj_modules.py
import os,subprocess,sys,glob
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..')
r=subprocess.run([sys.executable,os.path.join(R,'outils','verifier_modules.py')],capture_output=True,text=True)
if r.returncode: print('contrôle en échec :',r.stdout.strip()); sys.exit(1)
print('modules à jour :',len(glob.glob(os.path.join(R,'modules','CC*.json'))),'(lus directement par la page, rien à recopier)')
