let library;

export function loadExcel(){
 return library??=new Promise((resolve,reject)=>{
  const script=document.createElement('script');
  script.src='/shared/exceljs.min.js';
  script.onload=()=>window.ExcelJS?resolve(window.ExcelJS):reject(Error('Excel support could not load. Try again.'));
  script.onerror=()=>reject(Error('Excel support could not load. Try again.'));
  document.head.append(script);
 }).catch(error=>{library=null;throw error;});
}
