'use strict';
const paths={
 expand:'M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6',
 collapse:'M9 3v6H3m12-6v6h6M9 21v-6H3m12 6v-6h6',
 pulse:'M2 12h4l4-9 4 18 4-9h4',
 phone:'M7 2.5h10a2 2 0 0 1 2 2v15a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-15a2 2 0 0 1 2-2M11 18h2',
 pocket:'M4 4h16v12l-8 5-8-5zM4 8h16',
 arm:'M5 5h14v14H5zM8 2v3m8-3v3M8 19v3m8-3v3M9 12h6',
 shield:'M12 2l8 3v6c0 5-3 8-8 11-5-3-8-6-8-11V5zM8.5 11.5l2.5 2.6 4.7-5',
 right:'M9 6l6 6-6 6',down:'M6 9l6 6 6-6',close:'M6 6l12 12M18 6L6 18',
 clock:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M12 7v5l3.5 2',
 bell:'M5 10a7 7 0 1 1 14 0v4l2 3H3l2-3zM10 20a2 2 0 0 0 4 0M12 2v1',
 pause:'M8 5v14m8-14v14',resume:'M6 4l13 8-13 8z',
 test:'M9 5H5v16h14V5h-4M9 3h6v4H9zM8 14l3 3 5-6',
 dot:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
 info:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M12 11v5m0-9v.6',
 reset:'M3 11a9 9 0 1 1 2 7M3 4v7h7',
 activity:'M2 12h5l3-8 4 16 3-8h5',walk:'M16 4a2 2 0 1 1-4 0 2 2 0 0 1 4 0M5 13l2-4 5-1 4 5h4M12 8l-2 6 5 3 1 5M10 14l-2 5-4 2',
 chart:'M4 20V10m8 10V4m8 16V7'
};
function icon(name){return '<svg class="icon" viewBox="0 0 24 24" fill="none" aria-hidden="true" stroke="currentColor" stroke-width="'+(name==='pause'?3:1.8)+'" stroke-linejoin="round" stroke-linecap="round"><path d="'+paths[name]+'"/></svg>';}
document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon));
