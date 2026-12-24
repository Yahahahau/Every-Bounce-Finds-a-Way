/* The songs the game plays: chillhop only. bpm, off (first beat, seconds) and w (weight of the four beats) drive the visuals; scale tunes the bounce notes.
   cue = [[from second, new off], ...] for songs whose beat shifts on the way.
   To add one: put the mp3 and a square cover in music/ and add a line. Only add music you have the right to share. */
window.SONGS=[ // every song is in A minor or its twin, C major, so the bounce notes use one scale for all of them
 {id:'jazzhop',name:'Jazz Hop',by:'Chill - Copyright Free Music',src:'music/jazzhop.mp3',art:'music/jazzhop.jpg',bpm:96,off:.248,w:[1,.8,.62,.65],scale:[0,3,5,7,10]},
 {id:'upbeat',name:'Upbeat Jazz',by:'Chill - Copyright Free Music',src:'music/upbeat.mp3',art:'music/upbeat.jpg',bpm:91,off:.512,w:[.82,.8,1,.85],scale:[0,3,5,7,10]},
 {id:'chill',name:'Chill Lofi',by:'Chill - Copyright Free Music',src:'music/chill.mp3',art:'music/chill.jpg',bpm:70,off:.225,cue:[[89,3.306],[182.5,2.996]],w:[1,.75,.32,.75],scale:[0,3,5,7,10]},
 {id:'jazzy',name:'Jazzy Lofi',by:'Chill - Copyright Free Music',src:'music/jazzy.mp3',art:'music/jazzy.jpg',bpm:81,off:.15,cue:[[22,1.06],[120,2.201],[152.5,.52]],w:[1,.75,.55,.75],scale:[0,3,5,7,10]}];
