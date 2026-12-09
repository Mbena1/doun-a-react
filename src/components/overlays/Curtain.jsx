/**
 * RIDEAU DE TRANSITION
 * Double rideau (doré puis vert, avec le lotus) qui passe entre deux pages.
 *   state : '' (caché) | 'on' (le rideau monte) | 'off' (le rideau repart)
 */
export default function Curtain({ state }) {
  return (
    <div className={'curtain' + (state ? ' ' + state : '')} id="curtain" aria-hidden="true">
      <i />
      <i>
        <svg viewBox="0 0 24 24">
          <use href="#i-lotus" />
        </svg>
      </i>
    </div>
  )
}
