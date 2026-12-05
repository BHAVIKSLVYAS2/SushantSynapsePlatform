import {additions,learning as existingLearning} from './collection-data.mjs';
import {expandedMantras,expandedLearning} from './expanded-mantras.mjs';
import {readingMantras,duplicateReferences} from './reading-mantras.mjs';
import {gayatriMantras} from './gayatri-mantras.mjs';
import {rudraMantras} from './rudra-mantras.mjs';
import {fullRudram} from './rudram-full.mjs';
import {ratnaAbhimantran} from './ratna-abhimantran.mjs';
import {createCanonical} from './canonical-content.mjs';
import {enrichMahamrityunjaya} from './mahamrityunjaya-connected.mjs';
const learning={...existingLearning,...expandedLearning};
// Traditional devotional texts; meanings and syllable aids are original editorial summaries.
export const mantras=[
 {id:'gayatri',name:'Gayatri Mantra',text:'ॐ भूर्भुवः स्वः । तत्सवितुर्वरेण्यं भर्गो देवस्य धीमहि । धियो यो नः प्रचोदयात् ॥',transliteration:'Om bhūr bhuvaḥ svaḥ · tat savitur vareṇyaṁ · bhargo devasya dhīmahi · dhiyo yo naḥ pracodayāt',meaning:'We meditate upon the radiant light of the divine Savitṛ. May that light inspire and guide our understanding.',pronunciation:'Om | bhoor | bhu-vah | svah · tat | sa-vi-tur | va-ren-yam · bhar-go | de-va-sya | dhee-ma-hi · dhi-yo | yo | nah | pra-cho-da-yaat',source:'Ṛgveda 3.62.10; Om and the three vyāhṛtis are the customary recitation preface.'},
 {id:'shiva',name:'Shiva Panchakshara',text:'ॐ नमः शिवाय',transliteration:'Om namaḥ śivāya',meaning:'Salutations to Shiva, the auspicious one.',pronunciation:'Om · na-mah · shi-vaa-ya',source:'Traditional Shaiva invocation. The five-syllable namaḥ śivāya is commonly prefaced with Om.'},
 {id:'ganesha',name:'Ganesha Mantra',text:'ॐ गं गणपतये नमः',transliteration:'Om gaṁ gaṇapataye namaḥ',meaning:'Salutations to Ganapati. This invocation traditionally begins a practice with reverence to Ganesha.',pronunciation:'Om · gam (nasal) · ga-na-pa-ta-ye · na-mah',source:'Traditional Ganapati invocation.'},
 {id:'vasudeva',name:'Vasudeva Mantra',text:'ॐ नमो भगवते वासुदेवाय',transliteration:'Om namo bhagavate vāsudevāya',meaning:'I bow to the divine Vasudeva, traditionally identified with Vishnu or Krishna.',pronunciation:'Om · na-mo · bha-ga-va-te · vaa-su-de-vaa-ya',source:'Traditional Vaishnava twelve-syllable mantra.'}
];
mantras.push(...additions,...expandedMantras);
const hindi={gayatri:'हम दिव्य सविता के वरणीय प्रकाश का ध्यान करते हैं। वह प्रकाश हमारी बुद्धि को प्रेरित और प्रकाशित करे।',shiva:'कल्याणस्वरूप भगवान शिव को नमस्कार।',ganesha:'भगवान गणपति को नमस्कार। परंपरा में गणेश जी का स्मरण किसी शुभ कार्य या साधना के आरंभ में किया जाता है।',vasudeva:'भगवान वासुदेव को नमस्कार। वैष्णव परंपरा में वासुदेव नाम विष्णु या कृष्ण के लिए प्रयुक्त होता है।'};
const audioBatches={
 b033:['reading-ramayana','reading-bhagavata','reading-mahabharata','reading-gita-four','reading-bhagavata-four'],
 b001:['gayatri-brahma','gayatri-brihaspati','gayatri-budha','gayatri-chandra','gayatri-durga','gayatri-ganapati','gayatri-ganesha','gayatri-gopala','gayatri-hanuman','gayatri-ketu','gayatri-krishna','gayatri-mangala','gayatri-narasimha','gayatri-parashurama','gayatri-rahu','gayatri-rama','gayatri-rudra','gayatri-shani','gayatri-shiva','gayatri-shukra','gayatri-surya-aditya','gayatri-vishnu','gayatri','reading-surya-gayatri'],
 b004:['shiva','ganesha','vasudeva','narayana','navagraha-surya','navagraha-chandra','navagraha-mangala','navagraha-budha','navagraha-brihaspati','navagraha-shukra','navagraha-shani','navagraha-rahu','navagraha-ketu','nama-saraswati','nama-lakshmi','nama-durga','nama-hanuman','nama-rama','nama-krishna','rudra-invocation'],
 b002:['gayatri-lakshmi','gayatri-saraswati','gayatri-kali','gayatri-gauri','gayatri-sita','gayatri-radha','gayatri-annapurna','gayatri-tulsi','gayatri-shakti','gayatri-skanda','gayatri-guru','gayatri-dakshinamurti','gayatri-dattatreya','gayatri-hayagriva','gayatri-garuda','gayatri-nandi','gayatri-sudarshana','gayatri-agni','gayatri-indra','gayatri-varuna','gayatri-vayu','gayatri-yama','gayatri-prithvi','gayatri-akasha'],
 b032:['saha-navavatu','purnamadah','reading-hanuman-manojavam','reading-ganapati-atharvashirsha','reading-guru','mahamrityunjaya','reading-narasimha','reading-mahalakshmi','reading-navagraha','reading-rama-raksha'],
 b003:['gayatri-bhairavi','gayatri-bhuvaneshwari','gayatri-chhinnamasta','gayatri-dhumavati','gayatri-tara','gayatri-tvarita','gayatri-matangi','gayatri-batuka-bhairava','gayatri-mahishamardini','gayatri-jayadurga','gayatri-panduranga','gayatri-dhanvantari'],
};
export const recordings=Object.freeze(Object.fromEntries(
 Object.entries(audioBatches).flatMap(([batch,ids])=>ids.map(id=>[id,{asset:'/japseva/audio/'+batch+'/'+id+'.wav',creator:'Suno'}]))
));
export const audioMantraIds=Object.freeze(Object.keys(recordings));
for(const m of mantras){m.meaningHi=hindi[m.id]??learning[m.id].meaningHi;m.meaningGu=learning[m.id].meaningGu;m.names={en:m.name,hi:learning[m.id].hi,gu:learning[m.id].gu};m.meanings={en:m.meaning,hi:m.meaningHi,gu:m.meaningGu};m.aids={en:m.pronunciation,hi:learning[m.id].aidHi,gu:learning[m.id].aidGu};}

mantras.push(...readingMantras);
mantras.push(...gayatriMantras);
mantras.push(...rudraMantras);
mantras.push(fullRudram);
mantras.push(ratnaAbhimantran);
for(const m of mantras)if(recordings[m.id]){m.audio=recordings[m.id].asset;m.recording=recordings[m.id];}
for(const ref of duplicateReferences)mantras.find(m=>m.id===ref.id).sourceReferences=[ref.source];
export const canonicalMantras=mantras.map(m=>{const record=createCanonical(m);if(m.id==='mahamrityunjaya')enrichMahamrityunjaya(record);Object.defineProperty(m,'canonical',{value:record});return record;});
