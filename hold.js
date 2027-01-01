/* A finger that rests on a game must not wake up the system: no selection frame, no magnifier, no "copy / save picture", no ghost of a picture that is dragged away.
   Holds for the whole page, also for what is added later and what lies outside <body> (the drawn cursor does).
   Left alone: places where one types or copies, see FIELD */
(()=>{const FIELD='input,textarea,[contenteditable],.copy',field=n=>{n=n&&n.nodeType===1?n:n&&n.parentElement;return!!(n&&n.closest&&n.closest(FIELD))};
const css=document.createElement('style');css.textContent=`html,html *{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent}
html :is(img,canvas,svg,a,video){-webkit-user-drag:none}
html :is(${FIELD}),html .copy *{-webkit-user-select:text;user-select:text;-webkit-touch-callout:default}`;document.head.append(css);
for(const k of['selectstart','dragstart','contextmenu'])addEventListener(k,e=>{if(!field(e.target))e.preventDefault()},true);
/* should one come about all the same, it is taken back at once */
document.addEventListener('selectionchange',()=>{const s=getSelection();if(!s||s.isCollapsed||!s.rangeCount||field(document.activeElement)||field(s.anchorNode))return;s.removeAllRanges()})})();
