/* The songs the game plays. bpm, off (first beat, seconds) and w (weight of the four beats) drive the visuals; scale tunes the bounce notes.
   cue = [[from second, new off], ...] for songs whose beat shifts on the way.
   To add one: put the mp3 and a square cover in music/ and add a line. Only add music you have the right to share. */
window.SONGS=[
 {id:'chill',name:'Chill Lofi',by:'Chill - Copyright Free Music',src:'music/chill.mp3',art:'music/chill.jpg',bpm:70,off:.225,cue:[[89,3.306],[182.5,2.996]],w:[1,.75,.32,.75],scale:[0,3,5,7,10]},
 {id:'jazzy',name:'Jazzy Lofi',by:'Chill - Copyright Free Music',src:'music/jazzy.mp3',art:'music/jazzy.jpg',bpm:81,off:.15,cue:[[22,1.06],[120,2.201],[152.5,.52]],w:[1,.75,.55,.75],scale:[0,3,5,7,10]}];
