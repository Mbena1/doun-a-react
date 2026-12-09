/**
 * BIBLIOTHÈQUE D'ICÔNES (sprite SVG)
 * Toutes les icônes du site, dessinées au trait selon la charte (trait fin, arrondi, monochrome).
 * Chargée une seule fois dans App.jsx ; on affiche une icône avec <Icon id="i-lotus" />.
 */
export default function IconSprite() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
  <symbol id="i-lotus" viewBox="0 0 24 24"><path d="M12 20c-2-2-3-4.6-3-7.5S10.3 6.8 12 5c1.7 1.8 3 4.6 3 7.5S14 18 12 20z"/><path d="M12 20c-3.6 0-7-2.4-8.2-6 2.6-.3 5.1.8 6.5 2.6"/><path d="M12 20c3.6 0 7-2.4 8.2-6-2.6-.3-5.1.8-6.5 2.6"/><path d="M8 15.2c-1-2.3-.9-4.8.1-7 .9.5 1.7 1.2 2.3 2"/><path d="M16 15.2c1-2.3.9-4.8-.1-7-.9.5-1.7 1.2-2.3 2"/></symbol>
  <symbol id="i-leaf" viewBox="0 0 24 24"><path d="M5 19c0-8 5-13 14-14 0 9-5 14-13 14z"/><path d="M5 19 13 11"/></symbol>
  <symbol id="i-drop" viewBox="0 0 24 24"><path d="M12 3.5s6 6.3 6 10.5a6 6 0 0 1-12 0c0-4.2 6-10.5 6-10.5z"/><path d="M9.5 14.5a2.6 2.6 0 0 0 2.5 2.5"/></symbol>
  <symbol id="i-foot" viewBox="0 0 24 24"><path d="M8.5 21c-2 0-3-1.6-3-3.6 0-2.6 1.5-4 1.5-6.4 0-2 1-3.5 3-3.5s3 1.6 3 3.8c0 3-1.8 4.7-1.8 6.8 0 1.6-.8 2.9-2.7 2.9z"/><circle cx="12.6" cy="4.2" r="1.1"/><circle cx="15.3" cy="5.3" r=".9"/><circle cx="17.2" cy="7.1" r=".8"/><circle cx="18.4" cy="9.3" r=".7"/></symbol>
  <symbol id="i-cup" viewBox="0 0 24 24"><path d="M7 9h10l-1.2 8.2a2 2 0 0 1-2 1.8h-3.6a2 2 0 0 1-2-1.8z"/><path d="M6 9h12"/><path d="M9.5 5.5c0-1 1.1-1.8 2.5-1.8s2.5.8 2.5 1.8V9h-5z"/></symbol>
  <symbol id="i-body" viewBox="0 0 24 24"><circle cx="12" cy="4.5" r="1.8"/><path d="M5 9.5c2.4.8 4.6 1.1 7 1.1s4.6-.3 7-1.1"/><path d="M12 10.6V15l-3 5.5"/><path d="M12 15l3 5.5"/></symbol>
  <symbol id="i-hand" viewBox="0 0 24 24"><path d="M7 12.5V6.8a1.4 1.4 0 0 1 2.8 0V11"/><path d="M9.8 10.6V5.2a1.4 1.4 0 0 1 2.8 0v5.4"/><path d="M12.6 10.6V6.4a1.4 1.4 0 0 1 2.8 0v5"/><path d="M15.4 11.2V8.6a1.4 1.4 0 0 1 2.8 0v5.2c0 4-2.6 6.7-6.3 6.7-2.8 0-4.3-1.2-5.6-3.4L4.4 13.7a1.4 1.4 0 0 1 2.3-1.5L7 12.5"/></symbol>
  <symbol id="i-pin" viewBox="0 0 24 24"><path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/></symbol>
  <symbol id="i-phone" viewBox="0 0 24 24"><path d="M6.6 3.5h2.6l1.4 4-1.9 1.3a11 11 0 0 0 6.5 6.5l1.3-1.9 4 1.4v2.6a2 2 0 0 1-2.2 2A16.5 16.5 0 0 1 4.6 5.7a2 2 0 0 1 2-2.2z"/></symbol>
  <symbol id="i-mail" viewBox="0 0 24 24"><rect x="3.5" y="5.5" width="17" height="13" rx="2.5"/><path d="m4.5 7 7.5 6 7.5-6"/></symbol>
  <symbol id="i-arrow" viewBox="0 0 24 24"><path d="M5 12h14"/><path d="m13 6 6 6-6 6"/></symbol>
  <symbol id="i-back" viewBox="0 0 24 24"><path d="M19 12H5"/><path d="m11 6-6 6 6 6"/></symbol>
  <symbol id="i-clock" viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></symbol>
  <symbol id="i-home" viewBox="0 0 24 24"><path d="M4 11 12 4.5l8 6.5"/><path d="M6 9.5V19.5h12V9.5"/><path d="M10 19.5v-5h4v5"/></symbol>
  <symbol id="i-door" viewBox="0 0 24 24"><path d="M4 20h16"/><path d="M6.5 20V5.5a1.5 1.5 0 0 1 1.5-1.5h8a1.5 1.5 0 0 1 1.5 1.5V20"/><circle cx="14.5" cy="12.5" r=".6"/></symbol>
  <symbol id="i-check" viewBox="0 0 24 24"><path d="m5 12.5 4.5 4.5L19 7.5"/></symbol>
  <symbol id="i-chat" viewBox="0 0 24 24"><path d="M5 17.5V7a2.5 2.5 0 0 1 2.5-2.5h9A2.5 2.5 0 0 1 19 7v6.5a2.5 2.5 0 0 1-2.5 2.5H9z"/><path d="M9 9.5h6M9 12.5h4"/></symbol>
  <symbol id="i-heart" viewBox="0 0 24 24"><path d="M12 19.5s-7.5-4.4-7.5-10A4.2 4.2 0 0 1 12 7a4.2 4.2 0 0 1 7.5 2.5c0 5.6-7.5 10-7.5 10z"/></symbol>
  <symbol id="i-award" viewBox="0 0 24 24"><circle cx="12" cy="9.5" r="5"/><path d="m9 14-1.5 6.5L12 18l4.5 2.5L15 14"/></symbol>
  <symbol id="i-user" viewBox="0 0 24 24"><circle cx="12" cy="8.5" r="3.5"/><path d="M5 20c.8-3.8 3.6-6 7-6s6.2 2.2 7 6"/></symbol>
  <symbol id="i-calendar" viewBox="0 0 24 24"><rect x="4" y="5.5" width="16" height="14.5" rx="2.5"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/></symbol>
  <symbol id="i-info" viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"/><path d="M12 11v5"/><circle cx="12" cy="8" r=".5"/></symbol>
  <symbol id="i-clip" viewBox="0 0 24 24"><rect x="5.5" y="5" width="13" height="16" rx="2.5"/><path d="M9 5V3.5h6V5M9 11h6M9 14.5h4"/></symbol>
  <symbol id="i-orbit" viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><ellipse cx="12" cy="12" rx="9" ry="4.2"/><ellipse cx="12" cy="12" rx="4.2" ry="9"/></symbol>
  <symbol id="i-route" viewBox="0 0 24 24"><circle cx="6" cy="18" r="2"/><circle cx="18" cy="6" r="2"/><path d="M8 18h7.5a3 3 0 0 0 0-6h-7a3 3 0 0 1 0-6H16"/></symbol>
  <symbol id="i-table" viewBox="0 0 24 24"><path d="M3.5 10.5h17v2.5h-17z"/><path d="M6 13v6M18 13v6M7 7.5a1.6 1.6 0 1 0 0-.01"/></symbol>
  <symbol id="i-shield" viewBox="0 0 24 24"><path d="M12 3.5 19 6v5.5c0 4.5-3 7.6-7 9-4-1.4-7-4.5-7-9V6z"/><path d="m9 12 2.2 2.2L15.5 10"/></symbol>
  <symbol id="i-sun" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4"/></symbol>
  <symbol id="i-tag" viewBox="0 0 24 24"><path d="M3.5 12.2V4.5a1 1 0 0 1 1-1h7.7l8.3 8.3a1.5 1.5 0 0 1 0 2.1l-6.4 6.4a1.5 1.5 0 0 1-2.1 0z"/><circle cx="8" cy="8" r="1.4"/></symbol>
  <symbol id="i-wa" viewBox="0 0 32 32"><path d="M16 3.2A12.7 12.7 0 0 0 5.1 22.4L3.3 28.8l6.6-1.7A12.7 12.7 0 1 0 16 3.2zm0 23.2a10.5 10.5 0 0 1-5.4-1.5l-.4-.2-3.9 1 1-3.8-.2-.4A10.5 10.5 0 1 1 16 26.4zm5.8-7.9c-.3-.2-1.9-.9-2.2-1s-.5-.2-.7.2-.8 1-1 1.2-.4.2-.7.1a8.6 8.6 0 0 1-4.3-3.7c-.3-.6.3-.5.9-1.7a.6.6 0 0 0 0-.5l-1-2.4c-.3-.6-.5-.5-.7-.5h-.6a1.2 1.2 0 0 0-.9.4 3.7 3.7 0 0 0-1.1 2.7 6.5 6.5 0 0 0 1.3 3.4 14.6 14.6 0 0 0 5.6 5c2.1.9 2.9 1 4 .8a3.3 3.3 0 0 0 2.2-1.5 2.7 2.7 0 0 0 .2-1.5c-.1-.2-.3-.3-.6-.4z"/></symbol>
  <symbol id="s-fb" viewBox="0 0 24 24"><path d="M13.5 21v-7.6h2.6l.4-3h-3V8.5c0-.9.3-1.5 1.5-1.5h1.6V4.3a21 21 0 0 0-2.3-.1c-2.3 0-3.9 1.4-3.9 4v2.2H7.8v3h2.6V21z"/></symbol>
  <symbol id="s-ig" viewBox="0 0 24 24"><path d="M12 7.3a4.7 4.7 0 1 0 0 9.4 4.7 4.7 0 0 0 0-9.4zm0 7.7a3 3 0 1 1 0-6 3 3 0 0 1 0 6zm6-7.9a1.1 1.1 0 1 1-2.2 0 1.1 1.1 0 0 1 2.2 0zM12 4.6c2.4 0 2.7 0 3.6.1 2.4.1 3.6 1.3 3.7 3.7v7.2c-.1 2.4-1.3 3.6-3.7 3.7H8.4c-2.4-.1-3.6-1.3-3.7-3.7V8.4c.1-2.4 1.3-3.6 3.7-3.7H12zM12 3H8.3C5 3.2 3.2 5 3 8.3v7.4C3.2 19 5 20.8 8.3 21h7.4c3.3-.2 5.1-2 5.3-5.3V8.3C20.8 5 19 3.2 15.7 3z"/></symbol>
  <symbol id="s-tt" viewBox="0 0 24 24"><path d="M16.6 3h-3v12.1a2.6 2.6 0 1 1-2.6-2.6c.3 0 .5 0 .8.1V9.5h-.8a5.7 5.7 0 1 0 5.7 5.6V9a7.3 7.3 0 0 0 4.2 1.3V7.3A4.3 4.3 0 0 1 16.6 3z"/></symbol>
  <symbol id="i-pdf" viewBox="0 0 24 24"><path d="M6.5 3.5h7l4 4v13h-11z"/><path d="M13.5 3.5v4h4M12 11v6M9.5 14.5 12 17l2.5-2.5"/></symbol>
  <symbol id="i-share" viewBox="0 0 24 24"><circle cx="17.5" cy="5.5" r="2.5"/><circle cx="6.5" cy="12" r="2.5"/><circle cx="17.5" cy="18.5" r="2.5"/><path d="m8.7 10.7 6.6-3.9M8.7 13.3l6.6 3.9"/></symbol>
  <symbol id="i-lock" viewBox="0 0 24 24"><rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8.5 10.5V7.8a3.5 3.5 0 0 1 7 0v2.7"/><circle cx="12" cy="15.5" r="1.2"/></symbol>
  <symbol id="s-in" viewBox="0 0 24 24"><path d="M6.9 8.8H3.8V20h3.1zM5.4 3.7a1.8 1.8 0 1 0 0 3.6 1.8 1.8 0 0 0 0-3.6zM20.2 13.6c0-3-1.6-5-4.3-5a3.7 3.7 0 0 0-3.3 1.8V8.8H9.6V20h3.1v-5.8c0-1.6.6-2.7 2-2.7s1.9 1 1.9 2.7V20h3.6z"/></symbol>
    </svg>
  )
}
