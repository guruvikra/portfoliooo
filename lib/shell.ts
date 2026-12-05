import type { Profile } from '@/data/profile';

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c] as string);

/** The static parts of the desktop: wallpaper, menu bar, empty containers, lock screen and boot screen. lib/desktop.js fills them. */
export function shellHTML(p: Profile): string {
  const photo = p.photo ? `<img src="${esc(p.photo)}" alt="">` : '';
  return `<div class="wall" aria-hidden="true"><i class="b1"></i><i class="b2"></i><i class="b3"></i><div class="grid"></div><div class="glow2"></div><div class="waves"></div><div class="bigname">${esc(p.name)}</div><div class="bigsub">${esc(p.role)} · India</div></div>

<header class="mbar" id="mbar">
  <button class="gv" data-menu="gv" aria-label="Main menu">GV</button>
  <button id="appname" data-menu="app">Desktop</button>
  <button data-menu="File">File</button><button data-menu="View">View</button><button data-menu="Go">Go</button><button data-menu="Window">Window</button><button data-menu="Help">Help</button>
  <div class="mr">
    <button class="hm mcb" data-mc aria-label="Show all windows" title="Show all windows (F3)"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="5" width="8" height="6" rx="1.5"/><rect x="13" y="5" width="8" height="6" rx="1.5"/><rect x="3" y="13" width="8" height="6" rx="1.5"/><rect x="13" y="13" width="8" height="6" rx="1.5"/></svg></button>
    <button class="hm" data-spot aria-label="Search"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg></button>
    <span aria-hidden="true"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 18.5a1.6 1.6 0 1 0 0 .01zM6.6 14.2a7.6 7.6 0 0 1 10.8 0l-1.4 1.4a5.6 5.6 0 0 0-8 0zM3.4 11a12.2 12.2 0 0 1 17.2 0l-1.4 1.4a10.2 10.2 0 0 0-14.4 0z"/></svg><svg viewBox="0 0 28 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="2" y="7" width="21" height="10" rx="3"/><rect x="4" y="9" width="15" height="6" rx="1.5" fill="currentColor" stroke="none"/><path d="M25 10.5v3" stroke-linecap="round"/></svg></span>
    <button class="mtime" id="mtime" data-cal aria-label="Date and time" aria-expanded="false"></button>
  </div>
</header>
<div class="dd" id="dd" hidden></div>
<div class="tpan" id="tpan" role="dialog" aria-label="Date and time" hidden></div>

<aside class="widgets" id="widgets" aria-label="Widgets"></aside>
<div class="icons" id="icons" aria-label="Desktop"></div>
<div class="home" id="home"></div>
<main id="desk" aria-label="Windows"></main>
<nav class="dock" id="dock" aria-label="Dock"></nav>
<div class="toasts" id="toasts" aria-live="polite"></div>

<div class="spot" id="spot" hidden><div class="sbox" role="dialog" aria-label="Search"><label class="sin"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg><input id="sin" placeholder="Search projects, skills, apps" autocomplete="off" spellcheck="false"></label><ul class="slist" id="slist"></ul></div></div>
<div class="lp" id="lp" hidden><div class="lpg" id="lpg"></div></div>

<div class="lock" id="lock"><div class="lt"><p id="ldate"></p><h1 id="lclock"></h1></div><div class="who"><div class="ava">${photo}<b>GV</b></div><b>${esc(p.name)}</b><div class="pw"><span id="pdots"></span><i>→</i></div><small>Click to log in</small></div></div>
<div class="boot" id="boot"><b class="blogo">GV</b><div class="bootbar"><i></i></div></div>`;
}
