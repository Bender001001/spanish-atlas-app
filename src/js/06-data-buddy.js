/* ================= DATA: BUDDY (Profesor Anselmo) =================
   Anselmo is the scribe-axolotl who comments on your progress. Every line is [English, Spanish]: the bubble shows the English
   line and a small Spanish line under it (see buddy() in 07-engine.js). */
const AN={
greet:[["Another day conquering the tongue of Cervantes... well, of Cantinflas, in our case.","¡Salve! Otro día conquistando la lengua de Cervantes... bueno, la de Cantinflas, en nuestro caso."],
 ["Ah, you return. The codex was gathering dust. Ink is cheap; discipline is dear.","Ah, regresas. El códice juntaba polvo. La tinta es barata; la disciplina, cara."],
 ["Good morning, squire. The words will not memorize themselves. Believe me, I have asked them politely.","Buenos días, escudero. Las palabras no se memorizan solas. Créeme, se lo pedí con amabilidad."],
 ["I once knew a man who studied only when motivated. He remains on week one to this day. Anyway, to work!","Conocí a un hombre que solo estudiaba cuando estaba motivado. Sigue en la semana uno. En fin, ¡a trabajar!"],
 ["Órale! You came back. My faith in humanity rises by about three percent.","¡Órale! Volviste. Mi fe en la humanidad sube como un tres por ciento."]],
win:[["Excellent! Had I a trumpet, I would sound it. Alas, I have only this scroll.","¡Excelente! Si tuviera una trompeta, la tocaría. Pero solo tengo este pergamino."],
 ["Correct! Somewhere in Mexico City, a taquero smiles and knows not why.","¡Correcto! En algún lugar de la Ciudad de México, un taquero sonríe sin saber por qué."],
 ["That's the way! Your tongue grows sharper than my quill.","¡Así se hace! Tu lengua se afila más que mi pluma."],
 ["Magnificent. I shall record this triumph in the annals. The annals are a sticky note, but still.","Magnífico. Anotaré este triunfo en los anales. Los anales son una notita adhesiva, pero aun así."]],
fail:[["Not quite, but fear not. Even the great scribes blotted their pages. Then they practiced.","No del todo, pero tranquilo. Hasta los grandes escribas manchaban sus páginas. Luego practicaban."],
 ["Ay... no. But a wrong answer remembered burns brighter than a right one guessed.","Ay... no. Pero una respuesta mala que se recuerda brilla más que una buena adivinada."],
 ["Hmm. The word escaped you. Words do that. Hunt it down in the repair drills.","Mmm. La palabra se te escapó. Las palabras hacen eso. Cázala en la reparación."],
 ["Wrong, but boldly wrong. I respect it. Once more.","Mal, pero con valentía. Lo respeto. Una vez más."]],
streak:[["A streak! Consistency is rarer than a unicorn and twice as useful.","¡Una racha! La constancia es más rara que un unicornio y el doble de útil."],
 ["Your streak grows. Compound interest of the mind, my friend.","Tu racha crece. Interés compuesto de la mente, amigo mío."]],
test:[["A test approaches. Breathe. You know more than you think, and I have seen what you think.","Se acerca un examen. Respira. Sabes más de lo que crees, y yo he visto lo que crees."],
 ["Exam time. Remember: hesitation is fine; silence is the only true error.","Hora del examen. Recuerda: dudar está bien; el silencio es el único error de verdad."]],
nudge:[["Psst. Five minutes of review now spares an hour of regret later. Old scribe's arithmetic.","Psst. Cinco minutos de repaso ahora te ahorran una hora de arrepentimiento. Aritmética de escriba viejo."],
 ["The cards grow restless in their deck. They miss you. I do not, but they do.","Las tarjetas se inquietan en su mazo. Te extrañan. Yo no, pero ellas sí."]],
level:[["Level up! Your title improves. Your responsibilities, tragically, also.","¡Nivel superado! Tu título mejora. Tus responsabilidades, por desgracia, también."],
 ["A new rank! I shall polish your name in the ledger accordingly.","¡Un nuevo rango! Voy a sacarle brillo a tu nombre en el libro."]]
};
const RANKS=["Peregrino","Aprendiz","Escudero","Callejero","Charlador","Cuate","Compadre","Cronista","Trovador","Erudito","Maestro","Leyenda del Barrio"];
const RANKS_EN=["Pilgrim","Apprentice","Squire","Street-smart","Chatterbox","Buddy","Pal","Chronicler","Troubadour","Scholar","Master","Neighborhood Legend"];
/* a rank is shown as the Spanish title with its English meaning: "Peregrino (Pilgrim)" */
function rankName(l){return RANKS[l-1]+" ("+RANKS_EN[l-1]+")"}
const LV=[0,150,400,800,1400,2200,3200,4500,6000,8000,10500,13500];
const ACH=[
["r1","Primeras Palabras","Complete your first review",s=>s.stats.reviews>=1],
["r50","Cincuenta Cartas","50 reviews completed",s=>s.stats.reviews>=50],
["r300","Biblioteca Viva","300 reviews completed",s=>s.stats.reviews>=300],
["r1000","El Archivista","1000 reviews completed",s=>s.stats.reviews>=1000],
["s7","Semana de Hierro","7-day streak",s=>s.bestStreak>=7],
["s30","Mes de Acero","30-day streak",s=>s.bestStreak>=30],
["g1","Gladiador","Win your first arena game",s=>s.stats.games>=1],
["g25","Campeón de la Arena","25 arena games played",s=>s.stats.games>=25],
["t1","Primera Prueba","Pass your first weekly test",s=>s.weeksDone.length>=1],
["t13","Media Campaña","Pass 13 weekly tests",s=>s.weeksDone.length>=13],
["t26","El Examen Final","All 26 weeks conquered",s=>s.weeksDone.length>=26],
["sh10","Voz de Bronce","10 shadowing sessions",s=>s.stats.shadow>=10],
["l6","Cuate Oficial","Reach level 6",s=>lvlOf(s.xp)>=6],
["l12","Leyenda","Reach level 12",s=>lvlOf(s.xp)>=12],
["cj1","Verbo Domado","Complete your first conjugation round",s=>(s.stats.conj||0)>=1],
["cj200","Políglota Verbal","200 conjugations drilled",s=>(s.stats.conj||0)>=200],
["dlg1","Oído de Barrio","Complete your first dialogue",s=>(s.stats.dlg||0)>=1],
["dlg20","Maestro del Oído","20 dialogues completed",s=>(s.stats.dlg||0)>=20],
["st1","Primera Crónica","Complete your first Story Mode chapter",s=>(s.stats.story||0)>=1],
["st6","Cronista de Óralelandia","Read all 6 Story Mode chapters",s=>(s.storyDone||[]).length>=6],
["b1","Domador de Sonidos","Defeat the Phase 1 boss (El Trabalenguas)",s=>(s.bossDone||[]).includes(1)],
["b2","Amo de la Rutina","Defeat the Phase 2 boss (El Tragón)",s=>(s.bossDone||[]).includes(2)],
["b3","Rey de la Calle","Defeat the Phase 3 boss (El Chofer Fantasma)",s=>(s.bossDone||[]).includes(3)],
["b4","Voz de la Plaza","Defeat the Phase 4 boss (La Comadre)",s=>(s.bossDone||[]).includes(4)],
["b5","Señor del Albur","Defeat the Phase 5 boss (El Rey del Albur)",s=>(s.bossDone||[]).includes(5)],
["b6","Leyenda de Óralelandia","Defeat the final boss (La Duda)",s=>(s.bossDone||[]).includes(6)]
];
/* English names for the achievements (the Spanish name stays in ACH, shown small beneath). Same ids as ACH. */
const ACH_EN={r1:"First Words",r50:"Fifty Cards",r300:"Living Library",r1000:"The Archivist",s7:"Iron Week",s30:"Steel Month",g1:"Gladiator",g25:"Arena Champion",t1:"First Test",t13:"Halfway Campaign",t26:"The Final Exam",sh10:"Bronze Voice",l6:"Official Buddy",l12:"Legend",cj1:"Tamed Verb",cj200:"Verb Polyglot",dlg1:"Neighborhood Ear",dlg20:"Master of the Ear",st1:"First Chronicle",st6:"Chronicler of Óralelandia",b1:"Sound Tamer",b2:"Master of Routine",b3:"King of the Street",b4:"Voice of the Plaza",b5:"Lord of Wordplay",b6:"Legend of Óralelandia"};
/* the English name of an achievement row [id, es, desc, fn] */
function achEn(a){return ACH_EN[a[0]]||a[1]}
