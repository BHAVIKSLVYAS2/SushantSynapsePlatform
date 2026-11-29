import {mantras,canonicalMantras} from './library-core.mjs';
import {pujaCollections} from './puja-collections.mjs';
import {createCanonical} from './canonical-content.mjs';
const at=mantras.findIndex(mantra=>mantra.id==='puja-ratna-abhimantran');
mantras.splice(at,0,...pujaCollections);
canonicalMantras.splice(at,0,...pujaCollections.map(mantra=>{
 const record=createCanonical(mantra);
 Object.defineProperty(mantra,'canonical',{value:record});
 return record;
}));
export {mantras,canonicalMantras,recordings,audioMantraIds} from './library-core.mjs';
