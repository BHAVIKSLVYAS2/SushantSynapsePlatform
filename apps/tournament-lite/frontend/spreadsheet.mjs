import {loadExcel} from '/shared/excel-workbook.mjs';

const mime='application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
const settings=[
 ['Tournament name','name','Sample Cricket Cup'],
 ['Sport','sport','Cricket'],
 ['Format','format','Group Stage + Knockout'],
 ['Entries','mode','Teams'],
 ['Venue','venue','Community Ground'],
 ['Start date','start',''],
 ['End date','end',''],
 ['Organizer name','organizer',''],
 ['Organizer contact','contact',''],
 ['Knockout qualifiers','qualifiers',2],
 ['Number of groups','groupCount',2]
];
const rules=[
 ['Best of games / boards','bestOf'],
 ['Points per game','points'],
 ['Win by','winBy'],
 ['Score cap (0 = none)','cap'],
 ['Cricket overs','overs',10],
 ['Cricket wickets','wickets',10],
 ['League win points','win'],
 ['Draw points','draw'],
 ['Loss points','loss']
];
const rosterHeadings=['Name','Players','Seed'];
const textValue=cell=>cell.value instanceof Date?cell.value.toISOString().slice(0,10):cell.text.trim();

export async function downloadSample(sports,formats){
 const {Workbook}=await loadExcel(),book=new Workbook();
 const guide=book.addWorksheet('Start here');
 guide.getColumn(1).width=105;
 guide.addRows([
  ['Tournament Lite setup'],
  ['1. Replace the sample settings and roster with your own. Keep the worksheet names and headings.'],
  ['2. Choose a sport and format from the lists below. Cricket uses Teams and Chess uses Singles.'],
  ['3. Use one roster row per participant. For Doubles, enter two player names separated by a comma.'],
  ['4. Use unique seeds from 1 to 64, or leave Seed blank. Dates may be Excel dates or YYYY-MM-DD.'],
  ['5. Leave optional rule values blank to use the defaults for your sport.'],
  ['6. Save as .xlsx and upload it to create the tournament with fixtures. Enter scores during play.'],
  ['Sports: '+sports.join(', ')],
  ['Formats: '+formats.join(', ')],
  ['Entry types: Singles, Doubles, Teams'],
  ['For groups, enter the total number of qualifiers across all groups.']
 ]);
 function table(name,headings,widths,rows){
  const sheet=book.addWorksheet(name,{views:[{state:'frozen',ySplit:1}]});
  sheet.columns=headings.map((header,i)=>({header,width:widths[i]}));
  sheet.getRow(1).font={bold:true};
  sheet.addRows(rows);
 }
 table('Tournament',['Setting','Value'],[29,40],[...settings,...rules].map(([label,,example])=>[label,example??'']));
 table('Participants',rosterHeadings,[28,52,12],[
  ['Falcons','Aarav, Diya',1],['Tigers','Kabir, Isha',2],['Wolves','Anaya, Ravi',3],['Hawks','Meera, Rohan',4]
 ]);
 const url=URL.createObjectURL(new Blob([await book.xlsx.writeBuffer()],{type:mime}));
 const link=document.createElement('a');link.href=url;link.download='tournament-lite-sample.xlsx';link.click();
 setTimeout(()=>URL.revokeObjectURL(url),1000);
}

export async function readSetup(file,sports,formats){
 if(!/\.xlsx$/i.test(file.name)||file.size>3*1024*1024)throw Error('Choose a filled .xlsx workbook under 3 MB.');
 const {Workbook}=await loadExcel(),book=new Workbook();
 try{await book.xlsx.load(await file.arrayBuffer(),{ignoreNodes:['drawing','tableParts','conditionalFormatting','dataValidations']});}
 catch{throw Error('Could not read this workbook. Save the filled sample as an .xlsx file and try again.');}
 function sheet(name,headings){
  const result=book.getWorksheet(name);
  if(!result||headings.some((heading,i)=>textValue(result.getRow(1).getCell(i+1))!==heading))throw Error('Keep the '+name+' sheet and its column headings from the sample.');
  return result;
 }
 const values=new Map();
 const labels=new Set([...settings,...rules].map(([label])=>label));
 sheet('Tournament',['Setting','Value']).eachRow((row,i)=>{
  if(i===1)return;
  const label=textValue(row.getCell(1)),value=textValue(row.getCell(2));
  if(!label&&!value)return;
  if(!labels.has(label)||values.has(label))throw Error('Tournament row '+i+' has an unknown or repeated setting.');
  values.set(label,value);
 });
 const choice=(label,allowed)=>{
  const value=values.get(label)||'';
  const found=allowed.find(option=>option.toLowerCase()===value.toLowerCase());
  if(!found)throw Error('Tournament sheet: choose '+label.toLowerCase()+' from the sample guide.');
  return found;
 };
 const details=Object.fromEntries(settings.flatMap(([label,key])=>values.get(label)?[[key,values.get(label)]]:[]));
 if(!details.name)throw Error('Enter a Tournament name on the Tournament sheet.');
 details.sport=choice('Sport',sports);
 details.format=choice('Format',formats);
 details.mode=choice('Entries',details.sport==='Cricket'?['Teams']:details.sport==='Chess'?['Singles']:['Singles','Doubles']);
 details.rules=Object.fromEntries(rules.flatMap(([label,key])=>values.get(label)?[[key,values.get(label)]]:[]));
 const participants=[],names=new Set(),seeds=new Set();
 sheet('Participants',rosterHeadings).eachRow((row,i)=>{
  if(i===1)return;
  const [name,members,seed]=rosterHeadings.map((_,index)=>textValue(row.getCell(index+1)));
  if(!name&&!members&&!seed)return;
  const problem=message=>{throw Error('Participants row '+i+': '+message);};
  if(!name||name.length>120)problem('Enter a name of up to 120 characters.');
  if(names.has(name.toLowerCase()))problem('Participant names must be unique.');
  if(members.length>500)problem('Use up to 500 characters for players.');
  if(details.mode==='Doubles'&&members.split(',').filter(member=>member.trim()).length!==2)problem('Enter exactly two comma-separated players.');
  if(seed&&(!/^\d{1,2}$/.test(seed)||+seed<1||+seed>64||seeds.has(+seed)))problem('Use a unique seed from 1 to 64, or leave it blank.');
  if(participants.length>=64)problem('A tournament supports up to 64 entries.');
  names.add(name.toLowerCase());if(seed)seeds.add(+seed);
  participants.push({name,members,seed});
 });
 if(participants.length<2)throw Error('Add at least two entries on the Participants sheet.');
 details.expected=participants.length;
 return {details,participants};
}
