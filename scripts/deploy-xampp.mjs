/*
 * « npm run xampp » : construit le site puis le copie dans XAMPP, en une seule commande.
 *
 *   Dossier visé : C:\xampp\htdocs\dounea  (ou celui de la variable XAMPP_DIR)
 *   - tout le contenu de dist/ est copié (site, admin, api) ;
 *   - le dossier uploads/ (photos et vidéos envoyées depuis l'admin) n'est jamais effacé ;
 *   - api/config.php déjà présent dans XAMPP est gardé (vos réglages MySQL).
 * Ensuite : ouvrir http://localhost/dounea/ et http://localhost/dounea/admin/ puis Ctrl+F5.
 */
import fs from 'node:fs'
import path from 'node:path'

const SRC = path.resolve('dist')
const DEST = path.resolve(process.env.XAMPP_DIR || 'C:/xampp/htdocs/dounea')

if (!fs.existsSync(path.join(SRC, 'index.html'))) {
  console.error('dist/ est vide : lancez d’abord « npm run build ».')
  process.exit(1)
}
fs.mkdirSync(DEST, { recursive: true })

const keepConfig = fs.existsSync(path.join(DEST, 'api/config.php'))
let n = 0
fs.cpSync(SRC, DEST, {
  recursive: true,
  force: true,
  filter: (src) => {
    const rel = path.relative(SRC, src).replace(/\\/g, '/')
    if (keepConfig && rel === 'api/config.php') return false // réglages MySQL de XAMPP conservés
    if (fs.statSync(src).isFile()) n++
    return true
  },
})

const html = fs.readFileSync(path.join(DEST, 'index.html'), 'utf8')
const v = (html.match(/name="dounea-version" content="([^"]+)"/) || [])[1] || '?'
console.log(`\n✔ ${n} fichiers copiés dans ${DEST}`)
console.log(`  Version du site en place : ${v}${keepConfig ? ' — api/config.php existant conservé' : ''}`)
console.log('  Ouvrez http://localhost/dounea/admin/ puis faites Ctrl+F5.\n')
