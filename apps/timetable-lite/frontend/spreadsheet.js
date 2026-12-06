import {DAYS, emptySetup, validateSetup, className} from './engine.js';
import {download} from './export.js';

const MIME='application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
const sheets={
 Institute:['Name','Academic year','Working days'],
 Periods:['Period','Start','End','Type'],
 Classes:['Class','Section'],
 Subjects:['Subject','Core'],
 Teachers:['Teacher','Subjects','Available days','Available periods'],
 Lessons:['Class','Section','Subject','Teacher','Lessons per week','Daily maximum','Double periods']
};
const join=values=>values.join(' | ');
const split=value=>value.split('|').map(item=>item.trim()).filter(Boolean);
const yes=value=>value?'Yes':'No';
const classKey=(name,section)=>JSON.stringify([name,section]);

let library;
function loadExcel(){
 return library??=new Promise((resolve,reject)=>{
  const script=document.createElement('script');
  script.src='/timetable-lite/exceljs.min.js';
  script.onload=()=>window.ExcelJS?resolve(window.ExcelJS):reject(Error('Excel support could not load. Try again.'));
  script.onerror=()=>reject(Error('Excel support could not load. Try again.'));
  document.head.append(script);
 }).catch(error=>{library=null;throw error;});
}

export async function exportWorkbook(setup,sample=false){
 const {Workbook}=await loadExcel(),book=new Workbook();
 const instructions=book.addWorksheet('Start here');
 for(const line of [
  'Timetable Lite • Excel setup',
  '1. Replace the example rows with your own details. Keep the sheet names and column headings.',
  '2. Use the same class, section, subject and teacher names wherever they appear.',
  '3. Separate lists with | (for example Monday | Tuesday). Use full weekday names.',
  '4. Leave teacher availability blank for all working days and teaching periods. Use None for no available days.',
  '5. Use 24-hour times (08:00), Lesson or Break, and Yes or No.',
  '6. Save as .xlsx, upload in Timetable Lite and choose Generate timetable.',
  'Use Export backup in the app to keep logos, holidays and the full saved timetable.'
 ])instructions.addRow([line]);
 instructions.getColumn(1).width=106;
 const names=(kind,ids)=>ids.map(id=>setup[kind].find(item=>item.id===id)?.name||'');
 const rows={
  Institute:[[setup.institute.name,setup.institute.year,join(setup.days)]],
  Periods:setup.periods.map(p=>[p.name,p.start,p.end,p.kind==='break'?'Break':'Lesson']),
  Classes:setup.classes.map(c=>[c.name,c.section]),
  Subjects:setup.subjects.map(s=>[s.name,yes(s.core)]),
  Teachers:setup.teachers.map(t=>[t.name,join(names('subjects',t.subjects)),join(t.days)||'None',join(names('periods',t.periods))]),
  Lessons:setup.allocations.map(a=>{
   const c=setup.classes.find(item=>item.id===a.classId);
   return [c.name,c.section,names('subjects',[a.subjectId])[0],names('teachers',[a.teacherId])[0],a.weekly,a.daily,yes(a.double)];
  })
 };
 function addSheet(name,columns,data){
  const sheet=book.addWorksheet(name,{views:[{state:'frozen',ySplit:1}]});
  sheet.columns=columns.map(header=>({header,width:Math.max(19,header.length+4)}));
  sheet.getRow(1).font={bold:true};
  sheet.addRows(data);
 }
 for(const [name,columns] of Object.entries(sheets))addSheet(name,columns,rows[name]);
 if(setup.entries.length&&!sample){
  const entries=[...setup.entries].sort((a,b)=>DAYS.indexOf(a.day)-DAYS.indexOf(b.day)||setup.periods.findIndex(p=>p.id===a.periodId)-setup.periods.findIndex(p=>p.id===b.periodId));
  addSheet('Timetable',['Day','Period','Start','End','Class','Subject','Teacher'],entries.map(entry=>{
   const {classId,subjectId,teacherId}=setup.allocations.find(a=>a.id===entry.allocationId);
   const period=setup.periods.find(p=>p.id===entry.periodId);
   return [entry.day,period.name,period.start,period.end,className(setup.classes.find(c=>c.id===classId)),names('subjects',[subjectId])[0],names('teachers',[teacherId])[0]];
  }));
 }
 download(new Blob([await book.xlsx.writeBuffer()],{type:MIME}),sample?'timetable-lite-sample.xlsx':'timetable-lite.xlsx');
}

export async function importWorkbook(file){
 if(!/\.xlsx$/i.test(file.name)||file.size>3*1024*1024)throw Error('Choose an Excel .xlsx file under 3 MB.');
 const {Workbook}=await loadExcel(),book=new Workbook();
 try{await book.xlsx.load(await file.arrayBuffer(),{ignoreNodes:['drawing','tableParts','conditionalFormatting','dataValidations']});}
 catch{throw Error('Excel could not be read. Save the sample workbook as an .xlsx file and try again.');}
 const setup=emptySetup();
 function read(sheetName,limit,convert){
  const sheet=book.getWorksheet(sheetName),columns=sheets[sheetName];
  if(!sheet||columns.some((heading,i)=>sheet.getRow(1).getCell(i+1).text.trim()!==heading)){
   throw Error('Keep the '+sheetName+' sheet and its column headings from the sample.');
  }
  const rows=[];
  sheet.eachRow((row,number)=>{
   if(number===1)return;
   const cells=columns.map((_,i)=>row.getCell(i+1));
   if(!cells.some(cell=>cell.text.trim()))return;
   if(rows.length>=limit)throw Error(sheetName+' accepts up to '+limit+' rows.');
   try{rows.push(convert(cells.map(cell=>cell.text.trim()),number,cells));}
   catch(error){throw Error(sheetName+' row '+number+' — '+error.message);}
  });
  return rows;
 }
 function required(value,label){
  if(!value)throw Error('Enter '+label+'.');
  return value;
 }
 function flag(value){
  if(!/^(yes|no)?$/i.test(value))throw Error('Use Yes or No.');
  return /^yes$/i.test(value);
 }
 function time(cell,value){
  if(cell.value instanceof Date)return cell.value.toISOString().slice(11,16);
  if(typeof cell.value==='number'&&cell.value>=0&&cell.value<1){
   const minutes=Math.round(cell.value*1440);
   return String(Math.floor(minutes/60)).padStart(2,'0')+':'+String(minutes%60).padStart(2,'0');
  }
  return value.replace(/^(\d):/,'0$1:');
 }
 function index(rows,key,label){
  const map=new Map();
  for(const row of rows){
   const value=key(row);
   if(map.has(value))throw Error('Use unique '+label+' in the workbook.');
   map.set(value,row.id);
  }
  return (value,display=value)=>{
   if(!map.has(value))throw Error('Check the '+label+' for “'+display+'”.');
   return map.get(value);
  };
 }
 const [institute]=read('Institute',1,([name,year,days])=>({name:required(name,'an institute name'),year:required(year,'an academic year'),days:split(days)}));
 if(!institute)throw Error('Fill in the Institute sheet.');
 setup.institute={name:institute.name,year:institute.year,logo:''};
 setup.days=institute.days;
 setup.periods=read('Periods',24,([name,start,end,kind],n,cells)=>{
  if(!/^(lesson|break)$/i.test(kind))throw Error('Use Lesson or Break for Type.');
  return {id:'p'+n,name:required(name,'a period name'),start:time(cells[1],start),end:time(cells[2],end),kind:kind.toLowerCase()};
 });
 setup.classes=read('Classes',40,([name,section],n)=>({id:'c'+n,name:required(name,'a class name'),section}));
 setup.subjects=read('Subjects',100,([name,core],n)=>({id:'s'+n,name:required(name,'a subject name'),core:flag(core)}));
 const period=index(setup.periods.filter(p=>p.kind==='lesson'),p=>p.name,'teaching period names');
 const subject=index(setup.subjects,s=>s.name,'subject names');
 const cls=index(setup.classes,c=>classKey(c.name,c.section),'class and section combinations');
 setup.teachers=read('Teachers',100,([name,subjects,days,periods],n)=>({
  id:'t'+n,name:required(name,'a teacher name'),subjects:split(subjects).map(name=>subject(name)),days:days.toLowerCase()==='none'?[]:days?split(days):setup.days,periods:split(periods).map(name=>period(name))
 }));
 const teacher=index(setup.teachers,t=>t.name,'teacher names');
 setup.allocations=read('Lessons',500,([name,section,sub,t,weekly,daily,double],n)=>({
  id:'a'+n,classId:cls(classKey(name,section),[name,section].filter(Boolean).join(' ')),subjectId:subject(sub),teacherId:teacher(t),weekly:Number(weekly),daily:daily?Number(daily):1,double:flag(double)
 }));
 const issues=validateSetup(setup);
 if(issues.length)throw Error(issues.join(' '));
 return setup;
}
