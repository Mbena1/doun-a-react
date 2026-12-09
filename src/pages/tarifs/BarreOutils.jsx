/**
 * TARIFS › BARRE D'OUTILS
 *  - interrupteur « Au cabinet / À domicile » : les prix de toute la page s'adaptent
 *  - filtres par catégorie : Tout, Réflexologie, Massage, Kinésithérapie
 */
import Icon from '../../components/icons/Icon'
import { CATEGORIES } from '../../data/catalogue'

export default function BarreOutils({ mode, setMode, filter, setFilter }) {
  const dom = mode === 'domicile'
  return (
    <div className="toolbar">
      {/* lieu du soin (la pastille verte glisse via l'attribut data-mode) */}
      <div className="switch" id="switch" data-mode={mode} role="group" aria-label="Lieu du soin">
        <span className="pill" />
        <button className={!dom ? 'on' : undefined} data-mode="cabinet" aria-pressed={!dom} onClick={() => setMode('cabinet')}>
          <Icon id="i-door" />
          Au cabinet
        </button>
        <button className={dom ? 'on' : undefined} data-mode="domicile" aria-pressed={dom} onClick={() => setMode('domicile')}>
          <Icon id="i-home" />À domicile
        </button>
      </div>

      {/* filtres */}
      <div className="chips" id="chips">
        {CATEGORIES.map(([value, label]) => (
          <button key={value} className={filter === value ? 'chip on' : 'chip'} data-f={value} onClick={() => setFilter(value)}>
            {label}
          </button>
        ))}
      </div>
    </div>
  )
}
