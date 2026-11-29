'use strict';
const {fail}=require('../../../server/http');
const {text}=require('./validation');
function decodeFile(b,{photoOnly=false}={}){
 const name=text(b.name,'File name',120,true).replace(/[^\p{L}\p{N} ._-]/gu,'_');
 if(typeof b.content!=='string'||b.content.length>2800000||!/^([A-Za-z0-9+/]{4})*([A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(b.content))fail(400,'Invalid file encoding');
 const content=Buffer.from(b.content,'base64');if(content.length<12||content.length>2*1024*1024)fail(400,'File must be between 12 bytes and 2 MB');
 let mime;
 if(content.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]))){mime='image/png';if(content.length<24||content.toString('ascii',12,16)!=='IHDR'||content.readUInt32BE(16)*content.readUInt32BE(20)>16000000)fail(400,'Image dimensions too large or invalid');}
 else if(content[0]===255&&content[1]===216&&content[2]===255){mime='image/jpeg';let position=2,dimensions=false;while(position+4<content.length){if(content[position]!==255)break;while(content[position]===255)position++;const marker=content[position++];if(marker===217||marker===218)break;if(marker===1||marker>=208&&marker<=215)continue;const length=content.readUInt16BE(position);if(length<2||position+length>content.length)break;if([192,193,194,195,197,198,199,201,202,203,205,206,207].includes(marker)){if(length<8)break;const height=content.readUInt16BE(position+3),width=content.readUInt16BE(position+5);if(!width||!height||width*height>16000000)fail(400,'Image dimensions too large or invalid');dimensions=true;break;}position+=length;}if(!dimensions)fail(400,'Invalid JPEG dimensions');}
 else if(!photoOnly&&content.subarray(0,5).toString()==='%PDF-')mime='application/pdf';
 else fail(400,'Choose PNG or JPEG'+(photoOnly?'':' or PDF'));
 if(b.mime!==mime)fail(400,'File type does not match content');return {name,mime,content};
}
module.exports={decodeFile};
