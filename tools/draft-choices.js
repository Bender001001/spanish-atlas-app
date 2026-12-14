#!/usr/bin/env node
/* Regenerates docs/draft-choices-L02-L10.json (DRAFT options for L02 to L10, NOT enabled in curriculum/). Run: timeout 60 node tools/draft-choices.js */
const fs=require("fs"),path=require("path");process.chdir(path.join(__dirname,".."));
const C={
L02:[["Sofía.","Sara.","Sonia."],["Yes.","No.","Maybe."],["Your name.","Your age.","Your job."]],
L03:[["Veracruz.","Vallarta.","Verónica."],["A woman.","A man.","Both of them."],["Formal.","Informal.","Neither."]],
L04:[["7, 12, 15.","7, 15, 12.","6, 12, 50."],["35.","33.","25."],["5530891234.","5530891243.","5503891234."]],
L05:[["You're welcome / with pleasure.","Thank you very much.","See you later."],["To be understood again; they didn't understand.","To say goodbye.","To order food."],["To repeat what was said.","To speak louder.","To write it down."]],
L06:[["Onion.","Cheese.","Chili."],["No.","Yes.","Maybe."],["40 pesos.","14 pesos.","50 pesos."]],
L07:[["Three.","Two.","Four."],["Ana.","Anita.","Carla."],["12.","2.","20."]],
L08:[["3:15.","3:45.","4:15."],["Friday at nine.","Thursday at nine.","Friday at five."],["Tuesday.","Monday.","Wednesday."]],
L09:[["The boss, every day.","A friend, on weekends.","A client, once a week."],["Downtown.","Near the beach.","In the suburbs."],["A little.","A lot.","None."]],
L10:[["Left.","Right.","Straight ahead."],["Straight ahead.","Turn left.","Turn right."],["Over there.","Right here.","Upstairs."]]};
const out={_note:"DRAFT ONLY. Not wired into curriculum/. To enable a lesson, copy each list into that lesson's listening[i].choices (3 options, exactly one equal to the answer text), then run npm test.",lessons:{}};
for(const id in C){const L=JSON.parse(fs.readFileSync("curriculum/"+id+".json","utf8"));
 out.lessons[id]=C[id].map((ch,i)=>{if(ch[0]!==L.listening[i].answer)throw new Error(id+i);return{index:i,answer:L.listening[i].answer,choices:ch}})}
fs.writeFileSync("docs/draft-choices-L02-L10.json",JSON.stringify(out,null,2)+"\n");
