/* The songs the game plays. bpm, off (first beat, seconds) and w (weight of the four beats) drive the visuals; scale tunes the bounce notes.
   To add one: put the mp3 and a square cover in music/ and add a line. Only add music you have the right to share. */
window.SONGS=[
 {id:'paper',name:'Paper Corridors',short:'Paper',by:'Every Bounce',src:'music/paper.mp3',art:'music/paper.jpg',bpm:88,off:0,w:[1,.65,.35,.6],scale:[0,3,5,7,10]},
 {id:'slingshot',name:'Slingshot',by:'Every Bounce',src:'music/slingshot.mp3',art:'music/slingshot.jpg',bpm:104,off:0,w:[1,.65,.4,.6],scale:[0,3,5,7,10]}];
