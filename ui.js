// Shared UI helpers (icons, stat cards, launcher tiles)
const IC={
 box:'M3 7l9-4 9 4v10l-9 4-9-4z M3 7l9 4 9-4 M12 11v10',
 truck:'M2 6h11v9H2z M13 9h5l3 3v3h-8z M6 18h.01 M17 18h.01',
 receipt:'M6 3h12v18l-3-2-3 2-3-2-3 2z M9 8h6 M9 12h6',
 wallet:'M3 7h18v12H3z M3 7l3-3h12 M16 13h2',
 cash:'M2 7h20v10H2z M12 9.5a2.5 2.5 0 100 5 2.5 2.5 0 000-5',
 chart:'M3 20h18 M6 16v-5 M11 16V7 M16 16v-8',
 people:'M9 11a3 3 0 100-6 3 3 0 000 6z M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6 M17 11a2.5 2.5 0 100-5 M21 19c0-2.5-1.7-4.5-4-5',
 user:'M12 12a4 4 0 100-8 4 4 0 000 8z M4 21c0-4 3.6-7 8-7s8 3 8 7',
 gear:'M4 7h16 M4 12h16 M4 17h16 M9 5v4 M15 10v4 M8 15v4',
 cart:'M3 4h3l2 11h11l2-8H7 M10 20h.01 M17 20h.01',
 down:'M3 7l6 6 4-4 8 8 M15 17h6v-6'
};
const svg=n=>`<svg viewBox="0 0 24 24"><path d="${IC[n]}"/></svg>`;
const hc=(i,l,v)=>`<div class="hcard"><span class="ico">${svg(i)}</span><small>${l}</small><b>${v}</b></div>`;
const tiles=a=>`<div class="tiles">${a.map(([v,l,i,c])=>`<button class="tile ${c}" onclick="show('${v}')"><span class="ic">${svg(i)}</span><b>${l}</b></button>`).join('')}</div>`;
