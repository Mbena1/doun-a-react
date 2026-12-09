/**
 * CONTACT › FORMULAIRE DE RÉSERVATION (3 étapes + récapitulatif)
 *
 *   Étape 1  le soin et le lieu (cabinet / domicile), avec le tarif indicatif
 *   Étape 2  la date et le créneau (matin, après-midi, soir)
 *   Étape 3  nom, téléphone et, à domicile, l'adresse
 *   Étape 4  récapitulatif + boutons « WhatsApp » / « E-mail »
 *            (message de confirmation après le clic ; avertissement si la demande
 *             n'a pas pu être enregistrée dans l'espace admin)
 *
 * Si l'espace admin est installé (API PHP + MySQL) :
 *   - la demande y est enregistrée (référence affichée) et notifiée dans l'admin ;
 *   - un bon de réservation PDF est créé : lien ajouté aux messages WhatsApp / e-mail,
 *     boutons « Télécharger » et « Partager » (le partage envoie le fichier lui-même,
 *     par ex. dans WhatsApp, sur téléphone) ; copie envoyée par e-mail au client s'il en a donné un.
 *   Remarque : un lien WhatsApp ne peut pas joindre un fichier tout seul, d'où le lien vers le PDF.
 * « pick » : soin présélectionné quand on vient d'un bouton « Réserver » de la page Tarifs.
 */
import { useEffect, useRef, useState } from 'react'
import Icon, { WA_ICON_STYLE } from '../../components/icons/Icon'
import Reveal from '../../components/animation/Reveal'
import { useView } from '../../context/ViewContext'
import { useCatalog } from '../../context/CatalogContext'
import { api, ensureApi, sendBooking } from '../../services/api'
import { fp } from '../../data/catalogue'
import { useContact } from '../../context/ContactContext'
import { scrollToEl } from '../../utils/smoothScroll'

// date au format AAAA-MM-JJ (champ date)
const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
// valeurs vides du formulaire (« dn_hp » = champ piège anti-robots, invisible)
const EMPTY = { dn_hp: '', lieu: 'cabinet', soin: '', date: '', creneau: '', heure: '', nom: '', tel: '', email: '', adresse: '', ville: 'Abomey-Calavi', quartier: '', commentaire: '' }

/* ---------- formulaire de réservation (3 étapes + récapitulatif) ---------- */
export default function FormulaireReservation({ pick, clearPick }) {
  const { active } = useView()
  const { presta, packs, byId } = useCatalog() // soins proposés (défaut ou admin)
  const formRef = useRef(null)
  const contact = useContact() // WhatsApp et e-mail réglés dans l'admin
  const openedAt = useRef(0) // heure d'ouverture du formulaire (anti-robots : un humain met plusieurs secondes)
  useEffect(() => { openedAt.current = Date.now() }, [])
  const [f, setF] = useState(EMPTY)
  const [step, setStepState] = useState(1)
  const [err, setErr] = useState('')
  // saved : la demande est enregistrée dans l'admin ; sent : bouton cliqué ('wa' ou 'mail')
  const [done, setDone] = useState({ rows: [], wa: '#', mail: '#', ref: null, pdf: null, mailed: false, saved: false })
  const [sent, setSent] = useState('')
  const pdfFile = useRef(null) // bon PDF préchargé (pour le bouton « Partager »)
  const canShare = typeof navigator !== 'undefined' && !!navigator.canShare
  const [sending, setSending] = useState(false)
  const set = (k) => (e) => setF((o) => ({ ...o, [k]: e.target.value }))
  const dom = f.lieu === 'domicile'
  const p = byId(f.soin)

  // soin présélectionné depuis « Réserver » (tarifs) ou « Réserver un bilan »
  useEffect(() => {
    if (active && pick) {
      setF((o) => ({ ...o, soin: pick.id, ...(pick.lieu ? { lieu: pick.lieu } : {}) }))
      clearPick()
    }
  }, [active, pick, clearPick])

  // bon PDF : préchargé dès l'étape 4, pour que « Partager » réagisse tout de suite au toucher
  useEffect(() => {
    pdfFile.current = null
    if (!done.pdf || !canShare) return
    fetch(done.pdf)
      .then((r) => (r.ok ? r.blob() : null))
      .then((b) => { if (b) pdfFile.current = new File([b], 'bon-reservation-dounea.pdf', { type: 'application/pdf' }) })
      .catch(() => {})
  }, [done.pdf, canShare])

  // « Partager le PDF » : feuille de partage du téléphone (WhatsApp, e-mail, SMS…) avec le fichier joint
  const sharePdf = async () => {
    const file = pdfFile.current
    if (file && navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({ files: [file], title: 'Bon de réservation Dounéa', text: 'Mon bon de réservation Dounéa' })
      } catch {
        /* partage annulé */
      }
    } else window.open(done.pdf + '&dl=1', '_blank')
  }

  // change d'étape et efface l'erreur affichée
  const setStep = (n) => {
    setStepState(n)
    setErr('')
    // si le haut du formulaire est sorti de l'écran, on y remonte
    const form = formRef.current
    if (form.getBoundingClientRect().top < 0) scrollToEl(form)
  }

  // vérifie l'étape en cours ; renvoie un message d'erreur ou ''
  const check = () => {
    const v = (k) => (f[k] || '').trim()
    if (step === 1) {
      if (!f.soin) return 'Choisissez une prestation.'
      if (dom && !p.dom) return 'Ce soin est proposé au cabinet uniquement : choisissez « Au cabinet » ou un autre soin.'
    }
    if (step === 2) {
      if (!v('date')) return 'Indiquez une date.'
      if (v('date') < iso(new Date())) return 'Choisissez une date à venir.'
      if (!f.creneau) return 'Choisissez un créneau.'
    }
    if (step === 3) {
      if (v('nom').length < 2) return 'Indiquez votre nom et prénom.'
      if (v('tel').replace(/\D/g, '').length < 8) return 'Indiquez un numéro de téléphone valide.'
      if (v('email') && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v('email'))) return 'Indiquez une adresse e-mail valide (ou laissez le champ vide).'
      if (dom && (!v('adresse') || !v('ville') || !v('quartier'))) return "Indiquez l'adresse, la ville et le quartier d'intervention."
    }
    return ''
  }

  // « Continuer » : étape suivante ; à l'étape 3, prépare (et envoie à l'admin) la demande
  const onSubmit = async (e) => {
    e.preventDefault()
    const m = check()
    if (m) {
      setErr(m)
      return
    }
    if (step < 3) {
      setStep(step + 1)
      return
    }
    if (sending) return
    // envoi à l'espace admin : chaque demande y est enregistrée dès que l'API répond
    // (nouvel essai ici si elle n'avait pas répondu au chargement de la page)
    let ref = null, pdf = null, mailed = false
    setSending(true)
    if (await ensureApi()) {
      try {
        const payload = { dn_hp: f.dn_hp, t: Date.now() - openedAt.current }
        ;['lieu', 'soin', 'date', 'creneau', 'heure', 'nom', 'tel', 'email', 'adresse', 'ville', 'quartier', 'commentaire'].forEach((k) => (payload[k] = (f[k] || '').trim()))
        ;({ ref, pdf, mailed } = (await sendBooking(payload)) || {})
        ref = ref || null
        // même navigateur : l'admin ouvert dans un autre onglet affiche la demande à l'instant
        if (ref && 'BroadcastChannel' in window) new BroadcastChannel('dounea').postMessage({ type: 'reservation' })
      } catch (x) {
        setErr((x.message || 'Envoi impossible.') + ' Vous pouvez aussi nous écrire sur WhatsApp.')
        setSending(false)
        return
      }
    }
    setSending(false)
    const v = (k) => (f[k] || '').trim()
    const date = new Date(v('date') + 'T12:00').toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
    const rows = [
      ['Soin', p.n + ' (' + p.d + ')'],
      ['Lieu', dom ? 'À domicile' : 'Au cabinet'],
      ['Date', date],
      ['Créneau', f.creneau + (v('heure') ? ' · ' + v('heure') : '')],
      ['Nom', v('nom')],
      ['Téléphone', v('tel')],
    ]
    if (v('email')) rows.push(['E-mail', v('email')])
    if (dom) rows.push(['Adresse', `${v('adresse')}, ${v('quartier')}, ${v('ville')}`])
    rows.push(['Tarif indicatif', fp(dom ? p.dom : p.cab) + ' FCFA'])
    if (v('commentaire')) rows.push(['Commentaire', v('commentaire')])
    // message envoyé à Dounéa (WhatsApp, SMS ou e-mail), avec le lien du bon PDF s'il existe
    let txt =
      `Bonjour DOUNÉA, je souhaite réserver une séance${dom ? ' à domicile' : ' au cabinet'}.\n\n` +
      rows.map((r) => `• ${r[0]} : ${r[1]}`).join('\n') +
      (pdf ? `\n\nMon bon de réservation (PDF) : ${pdf}` : '') +
      `\n\nPourriez-vous me confirmer la disponibilité ? Merci !`
    if (ref) txt = txt.replace('je souhaite réserver', "je viens d'envoyer une demande sur le site pour réserver")
    setDone({
      rows,
      ref,
      pdf,
      mailed,
      saved: !!ref,
      wa: contact.waLink(txt),
      mail: `mailto:${contact.mail}?subject=${encodeURIComponent('Demande de réservation — ' + p.n)}&body=${encodeURIComponent(txt)}`,
    })
    setSent('')
    setStep(4)
  }

  // « Nouvelle demande »
  const restart = () => {
    setF(EMPTY)
    setStep(1)
  }

  // tarif indicatif affiché sous le choix du soin
  let prix = null
  if (p) {
    const arr = dom ? p.dom : p.cab
    prix = arr ? (
      <>
        Tarif indicatif {dom ? 'à domicile' : 'au cabinet'} : <b style={{ color: 'var(--vert)', fontWeight: 500 }}>{fp(arr)} FCFA</b>
        {dom ? ' · selon la distance' : ''}
      </>
    ) : (
      <b style={{ color: '#a33a1e', fontWeight: 500 }}>Ce soin est proposé au cabinet uniquement.</b>
    )
  }
  const stepCls = (n) => (n === 4 ? 'step done' : 'step') + (step === n ? ' on' : '')

  return (
    <Reveal as="form" className="form" id="form" noValidate onSubmit={onSubmit} ref={formRef}>
      {/* champ piège anti-robots (doit rester vide) */}
      {/* nom neutre + autocomplete désactivé : le remplissage automatique du navigateur ne doit pas le toucher */}
      <input type="text" name="dn_hp" tabIndex={-1} autoComplete="off" data-lpignore="true" aria-hidden="true" value={f.dn_hp} onChange={set('dn_hp')} style={{ position: 'absolute', left: -9999, width: 1, height: 1, opacity: 0 }} />
      <div className="steps">
        {[1, 2, 3].map((i) => <i key={i} className={i <= Math.min(step, 3) ? 'on' : undefined} />)}
      </div>
      {/* ===== ÉTAPE 1 : le soin et le lieu ===== */}
      <div className={stepCls(1)} data-step="1">
        <h3>Quel soin vous ferait du bien ?</h3>
        <p className="sub">Étape 1 sur 3 · Le soin et le lieu</p>
        <span className="fl">Lieu du soin <em>*</em></span>
        <div className="opts two">
          <div className="opt"><input type="radio" name="lieu" id="l-cab" value="cabinet" checked={!dom} onChange={set('lieu')} /><label htmlFor="l-cab"><Icon id="i-door" />Au cabinet</label></div>
          <div className="opt"><input type="radio" name="lieu" id="l-dom" value="domicile" checked={dom} onChange={set('lieu')} /><label htmlFor="l-dom"><Icon id="i-home" />À domicile</label></div>
        </div>
        <label className="fl" htmlFor="f-soin">Prestation souhaitée <em>*</em></label>
        <select className="inp" id="f-soin" name="soin" value={f.soin} onChange={set('soin')}>
          <option value="">Choisir un soin…</option>
          <optgroup label="Prestations">
            {presta.map((x) => <option key={x.id} value={x.id}>{x.n} · {x.d}</option>)}
          </optgroup>
          <optgroup label="Packs">
            {packs.map((x) => <option key={x.id} value={x.id}>{x.n + ' ' + x.p} · {x.d}</option>)}
          </optgroup>
        </select>
        <p className="sub" id="f-prix" style={{ margin: '12px 0 0' }}>{prix}</p>
      </div>
      {/* ===== ÉTAPE 2 : date et créneau ===== */}
      <div className={stepCls(2)} data-step="2">
        <h3 id="s2t">{dom ? 'Quand pouvons-nous venir ?' : 'Quand souhaitez-vous venir ?'}</h3>
        <p className="sub">Étape 2 sur 3 · Date et créneau</p>
        <label className="fl" htmlFor="f-date">Date souhaitée <em>*</em></label>
        <input className="inp" type="date" id="f-date" name="date" min={iso(new Date())} value={f.date} onChange={set('date')} />
        <span className="fl">Créneau <em>*</em></span>
        <div className="opts three">
          {['Matin', 'Après-midi', 'Soir'].map((c, i) => (
            <div className="opt" key={c}>
              <input type="radio" name="creneau" id={'c' + (i + 1)} value={c} checked={f.creneau === c} onChange={set('creneau')} />
              <label htmlFor={'c' + (i + 1)}>{c}</label>
            </div>
          ))}
        </div>
        <label className="fl" htmlFor="f-heure">Heure précise (facultatif)</label>
        <input className="inp" type="time" id="f-heure" name="heure" value={f.heure} onChange={set('heure')} />
      </div>
      {/* ===== ÉTAPE 3 : coordonnées (adresse seulement à domicile) ===== */}
      <div className={stepCls(3)} data-step="3">
        <h3>Vos coordonnées</h3>
        <p className="sub">Étape 3 sur 3 · Pour vous recontacter</p>
        <div className="g2">
          <div><label className="fl" htmlFor="f-nom">Nom et prénom <em>*</em></label><input className="inp" id="f-nom" name="nom" autoComplete="name" value={f.nom} onChange={set('nom')} /></div>
          <div><label className="fl" htmlFor="f-tel">Téléphone <em>*</em></label><input className="inp" id="f-tel" name="tel" type="tel" autoComplete="tel" placeholder="01 00 00 00 00" value={f.tel} onChange={set('tel')} /></div>
        </div>
        {/* e-mail facultatif : le client y reçoit son bon de réservation PDF */}
        <label className="fl" htmlFor="f-email">E-mail (facultatif){api.url ? ' · pour recevoir votre bon de réservation en PDF' : ''}</label>
        <input className="inp" id="f-email" name="email" type="email" autoComplete="email" placeholder="vous@exemple.com" value={f.email} onChange={set('email')} />
        <div id="domFields" style={dom ? undefined : { display: 'none' }}>
          <label className="fl" htmlFor="f-adr">Adresse d'intervention <em>*</em></label>
          <input className="inp" id="f-adr" name="adresse" autoComplete="street-address" value={f.adresse} onChange={set('adresse')} />
          <div className="g2">
            <div><label className="fl" htmlFor="f-ville">Ville <em>*</em></label><input className="inp" id="f-ville" name="ville" value={f.ville} onChange={set('ville')} /></div>
            <div><label className="fl" htmlFor="f-quartier">Quartier <em>*</em></label><input className="inp" id="f-quartier" name="quartier" value={f.quartier} onChange={set('quartier')} /></div>
          </div>
        </div>
        <label className="fl" htmlFor="f-com">Commentaire (facultatif)</label>
        <textarea className="inp" id="f-com" name="commentaire" placeholder="Accès, préférences… Inutile de détailler des informations médicales." value={f.commentaire} onChange={set('commentaire')} />
      </div>
      {/* ===== ÉTAPE 4 : récapitulatif et envoi ===== */}
      <div className={stepCls(4)} data-step="4">
        <div className={done.saved ? 'ok' : 'ok warn'}>
          <svg className="ico" viewBox="0 0 24 24">{done.saved ? <path d="m5 12.5 4.5 4.5L19 7.5" /> : <path d="M12 7v6M12 16.5v.5" />}</svg>
        </div>
        <h3 id="doneT">{done.saved ? 'Demande envoyée !' : 'Demande non enregistrée'}</h3>
        <p className="sub" id="doneS" style={{ marginBottom: 0 }}>
          {done.saved
            ? `Dounéa a bien reçu votre demande, vérifie la disponibilité et vous recontacte pour confirmer.${done.mailed ? ' Votre bon de réservation PDF vous est envoyé par e-mail.' : ''} Pour aller plus vite, envoyez-la aussi sur WhatsApp.`
            : "Votre demande n'a pas pu être enregistrée sur le site (connexion au serveur impossible). Pour qu'elle nous parvienne, envoyez-la sur WhatsApp ou par e-mail ci-dessous."}
        </p>
        <ul className="recap" id="recap">
          {done.rows.map((r) => <li key={r[0]}><span>{r[0]}</span><b>{r[1]}</b></li>)}
        </ul>
        <div className="btns">
          <a className="btn vert" id="sendWa" href={done.wa} target="_blank" rel="noopener" onClick={() => setSent('wa')}><Icon id="i-wa" style={WA_ICON_STYLE} /> Envoyer sur WhatsApp</a>
          <a className="btn line" id="sendMail" href={done.mail} onClick={() => setSent('mail')}>Par e-mail</a>
        </div>
        {/* confirmation après le clic sur WhatsApp ou e-mail */}
        {sent && (
          <div className="sent-ok" role="status">
            <Icon id="i-check" />
            <div>
              <b>{sent === 'wa' ? 'WhatsApp est ouvert avec votre demande.' : 'Votre messagerie est ouverte avec votre demande.'}</b>
              <span>
                {sent === 'wa'
                  ? 'Appuyez sur « Envoyer » dans WhatsApp. Dounéa vous répond rapidement pour confirmer votre rendez-vous.'
                  : 'Cliquez sur « Envoyer » dans votre messagerie. Dounéa vous répond rapidement pour confirmer votre rendez-vous.'}
              </span>
            </div>
          </div>
        )}
        {/* bon de réservation PDF (seulement si l'espace admin est installé) */}
        {done.pdf && (
          <div className="bon-pdf">
            <Icon id="i-pdf" />
            <div>
              <b>Votre bon de réservation (PDF)</b>
              <span>Le lien est déjà dans votre message. Vous pouvez aussi le garder ou l'envoyer vous-même.</span>
            </div>
            <div className="bon-pdf-btns">
              <a className="btn line" href={done.pdf + '&dl=1'} download="bon-reservation-dounea.pdf">Télécharger</a>
              {canShare && <button type="button" className="btn line" onClick={sharePdf}><Icon id="i-share" /> Partager</button>}
            </div>
          </div>
        )}
        <p className="fine"><Icon id="i-info" /><span>Ceci est une demande de réservation, pas une confirmation. Par e-mail : {contact.mail}.</span></p>
        <button type="button" className="back" id="restart" onClick={restart}><Icon id="i-back" /> Nouvelle demande</button>
      </div>
      <p className="err" id="err" role="alert">{err}</p>
      {/* ===== boutons Retour / Continuer ===== */}
      <div className="nav-f" id="navf" style={step === 4 ? { display: 'none' } : undefined}>
        <button type="button" className="back" id="prev" style={{ visibility: step > 1 && step < 4 ? 'visible' : 'hidden' }} onClick={() => setStep(Math.max(1, step - 1))}>
          <Icon id="i-back" /> Retour
        </button>
        <button type="submit" className="btn vert" id="next" disabled={sending}>
          {sending ? 'Envoi en cours… ' : step === 3 ? (api.url ? 'Envoyer ma demande ' : 'Préparer ma demande ') : 'Continuer '}
          <Icon id="i-arrow" className="ico arrow" />
        </button>
      </div>
      <p className="fine" id="finep" style={step === 4 ? { display: 'none' } : undefined}>
        <Icon id="i-shield" /><span>Vos informations servent uniquement à organiser votre rendez-vous.</span>
      </p>
    </Reveal>
  )
}
