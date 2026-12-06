export const emptySupport={title:'Sushant Synapse',upiId:'',paymentUrl:'',isActive:false};
export const treats=[{name:'Chai',amount:20,icon:'🫖',line:'A small sip of encouragement'},{name:'Coffee',amount:49,icon:'☕',line:'Fuel the next idea'},{name:'Pani puri',amount:99,icon:'🥣',line:'A snack for the next build'},{name:'Pizza',amount:249,icon:'🍕',line:'Keep the ideas coming'}];
export function validateSupport(input){
 if(!input||typeof input!=='object'||Array.isArray(input))throw Error('Invalid support settings');
 const result={};for(const [key,max] of [['title',100],['upiId',321],['paymentUrl',1000]]){if(typeof input[key]!=='string'||input[key].length>max)throw Error('Invalid '+key);result[key]=input[key].trim();}
 if(!result.title||/[\u0000-\u001f\u007f<>]/.test(result.title))throw Error('Enter a recipient name (maximum 100 characters)');
 if(result.upiId&&!/^[A-Za-z0-9._-]{2,256}@[A-Za-z]{2,64}$/.test(result.upiId))throw Error('Enter a valid UPI ID');
 if(result.paymentUrl){let url;try{url=new URL(result.paymentUrl);}catch{throw Error('Enter an HTTPS payment link');}if(url.protocol!=='https:'||url.username||url.password||/[\s\\]/.test(result.paymentUrl)||!url.hostname.includes('.')||url.hostname.endsWith('.'))throw Error('Enter a public HTTPS payment link without credentials');}
 if(typeof input.isActive!=='boolean')throw Error('Invalid enabled state');result.isActive=input.isActive;
 if(result.isActive&&!result.upiId&&!result.paymentUrl)throw Error('Add a verified UPI ID or HTTPS payment link before enabling support');
 return result;
}
export function customContribution(amount){
 if(typeof amount!=='number'||amount<=0||!/^\d+(\.\d{1,2})?$/.test(String(amount))||!Number.isSafeInteger(Math.round(amount*100)))throw Error('Enter a positive amount with up to two decimal places.');
 return {name:'Other amount',amount};
}
export function paymentTarget(config,treat){
 const valid=validateSupport(config);if(!valid.isActive)return '';if(!valid.upiId)return valid.paymentUrl;
 const custom=treat?.name==='Other amount';
 if(custom)customContribution(treat.amount);
 else if(!treats.some(t=>t.amount===treat?.amount&&t.name===treat.name))throw Error('Invalid contribution');
 return 'upi://pay?'+new URLSearchParams({pa:valid.upiId,pn:valid.title,am:String(treat.amount),cu:'INR',tn:custom?'Support Sushant Synapse':'Support with '+treat.name});
}
