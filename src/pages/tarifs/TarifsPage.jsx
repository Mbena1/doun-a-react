/**
 * PAGE TARIFS & PRESTATIONS (#tarifs)
 *
 *   PageHero        « Votre soin, au cabinet ou chez vous. »
 *   BarreOutils     cabinet / domicile + filtres
 *   LigneTarif ×8   prestations à la carte
 *   CartePack ×4    packs (toujours avec réflexologie plantaire)
 *   Notes           prix en FCFA, tarifs à domicile, table de massage
 *   CtaSection      « Commencez par un bilan. »
 *
 * « Réserver » ouvre la page Contact avec le soin et le lieu déjà choisis (onBook).
 */
import Icon, { WA_ICON_STYLE } from '../../components/icons/Icon'
import Reveal from '../../components/animation/Reveal'
import PageHero from '../../components/sections/PageHero'
import CtaSection from '../../components/sections/CtaSection'
import BarreOutils from './BarreOutils'
import LigneTarif from './LigneTarif'
import CartePack from './CartePack'
import { useCatalog } from '../../context/CatalogContext'
import { useContact } from '../../context/ContactContext'

const NOTES = [
  { ic: 'i-info', title: 'Prix en FCFA.', text: 'Fourchette selon la séance.' },
  { ic: 'i-route', title: 'À domicile :', text: 'tarifs indicatifs, variables selon la distance.' },
  { ic: 'i-table', title: 'Table de massage fournie :', text: 'supplément de 5.000 FCFA (*).' },
]

export default function TarifsPage({ mode, setMode, filter, setFilter, onBook }) {
  const contact = useContact() // WhatsApp réglé dans l'admin
  const { presta, packs } = useCatalog()

  return (
    <>
      <PageHero
        media="hero-tarifs"
        label="Tarifs & Prestations"
        title={<>Votre soin, <em>au cabinet ou chez vous.</em></>}
        lead="Choisissez le lieu, les prix s'adaptent. Tous les prix sont en FCFA."
      />

      <section className="band" style={{ paddingTop: 40 }}>
        <div className="wrap">
          <BarreOutils mode={mode} setMode={setMode} filter={filter} setFilter={setFilter} />

          {/* ---------- prestations à la carte ---------- */}
          <div style={{ marginTop: 40 }}>
            <Reveal as="span" className="label">Les prestations</Reveal>
            <Reveal as="h2" className="h2" split>À la carte.</Reveal>
          </div>
          <div className="plist" id="plist">
            {presta.map((p) => (
              <LigneTarif key={p.id} p={p} mode={mode} hidden={filter !== 'all' && p.cat !== filter} onBook={onBook} />
            ))}
          </div>

          {/* ---------- packs ---------- */}
          <div style={{ marginTop: 'clamp(80px,9vw,130px)' }} className="sec-hd">
            <div>
              <Reveal as="span" className="label">Les packs</Reveal>
              <Reveal as="h2" className="h2" split>
                Toujours avec <em>réflexologie plantaire.</em>
              </Reveal>
            </div>
          </div>
          <div className="pkgrid" id="pkgrid">
            {packs.map((p, i) => (
              <CartePack key={p.id} p={p} index={i} mode={mode} onBook={onBook} />
            ))}
          </div>

          {/* ---------- notes ---------- */}
          <div className="notes">
            {NOTES.map((n, i) => (
              <Reveal className="note" key={n.ic} d={i ? `.${i}s` : undefined}>
                <Icon id={n.ic} />
                <span>
                  <b>{n.title}</b> {n.text}
                </span>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <CtaSection
        media="cta-tarifs"
        label="Un doute sur le soin ?"
        title={<>Commencez par <em>un bilan.</em></>}
        lead="Nous évaluons votre situation avant de vous proposer le soin le plus adapté."
      >
        <a className="btn mag" href="#contact" data-pick="bilan">
          Réserver un bilan <Icon id="i-arrow" className="ico arrow" />
        </a>
        <a className="btn ghost mag" data-wa="" href={contact.waHref} target="_blank" rel="noopener">
          <Icon id="i-wa" style={WA_ICON_STYLE} /> Poser une question
        </a>
      </CtaSection>
    </>
  )
}
