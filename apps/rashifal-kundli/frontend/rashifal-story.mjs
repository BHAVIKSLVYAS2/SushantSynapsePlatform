import {bodyName,signName} from './locale.mjs';
import {transitReadingBasis} from './planet-reading.mjs';
// Authored interpretations of existing calculated states. No random/date-based prose.
const copy={
 en:{takeaway:'One thing to try',timing:'A change in rhythm',
 headlines:[['Take the first step, without taking on everything','A clear intention beats a hurried yes'],['Choose your words as carefully as your purchases','Keep the conversation warm and the budget cool'],['Send the message you have been putting off','Open the conversation; leave the answer room'],['Make a little room for home','Sort the small things before they become a big discussion'],['Give a promising idea some breathing room','Enjoy the spark without chasing every possibility'],['Less juggling, more finishing','Clear one loose end before picking up another'],['A good question can bring you closer','Talk it through before calling it settled'],['The small print deserves the spotlight','A pause now can make the next step clearer'],['A fresh perspective is worth a conversation','Let curiosity lead, then check the practical details'],['Make your next step visible','Be clear about the work, careful about the promise'],['Reconnect with a purpose','A friendly yes still needs a realistic plan'],['Leave some space in the diary','Put down one commitment before picking up another']],
 support:n=>`${n} brings an encouraging theme to this reading. If there’s something you’ve been meaning to move forward, try one manageable step—you don’t need a perfect plan to begin.`,
 resistance:n=>`${n} brings a mix of encouragement and caution here. Before saying yes, check that pending reply or missing detail. A little patience can make the next step easier.`,
 both:(s,b)=>`${s} brings encouragement, while ${b} adds a note of caution. You can make a start; just talk through the details before committing to a purchase or a shared plan.`,
 variable:n=>`${n} has both encouraging and cautious indications at different points in this period. Take things a step at a time and leave room to adjust as the situation becomes clearer.`,
 quiet:"No one planet stands out as clearly supportive here. That doesn’t make this a bad phase. Focus on what you can do today and let the situation guide your pace.",
 uncertain:"The Moon is close to a change, so this reading needs a little breathing room. Ask about anything that’s unclear and give yourself time before a firm decision.",
 broad:"The Moon moves through several house themes in this period. Some days may feel different from others; you don’t have to carry one mood through the whole stretch.",
 mixed:(a,b)=>`${a} Alongside that, ${b.charAt(0).toLowerCase()+b.slice(1)}`,
 actions:['Name one thing you want to move forward, then make a request you can actually follow through on.','Before replying or buying, check whether it serves a real need or just the mood of the moment.','Draft that pending message. Read it once from the other person’s side before sending.','Set aside a short window for the home matter you keep saying you will get to.','Give one idea twenty focused minutes before deciding it needs a bigger commitment.','Finish one small task completely; let that be enough before opening another tab.','Ask one clear question about a shared plan, then listen without preparing your reply.','Read the part of the agreement you were tempted to skim. Ask about what is still unclear.','Ask someone experienced one specific question instead of collecting more general opinions.','Send a short update: what is done, what remains and what you can realistically promise.','Reconnect with one person without turning the whole conversation into a favour.','Leave one gap in the schedule and check the small expenses that usually slip past.'],
 cautious:'Keep the step small enough to revise if the response or circumstances change.'},
 hi:{takeaway:'एक छोटा प्रयोग',timing:'लय में बदलाव',
 headlines:[['पहला कदम बढ़ाएँ, सब कुछ एक साथ नहीं','जल्दी की हाँ से बेहतर है साफ इरादा'],['शब्द और खर्च, दोनों सोचकर चुनें','बात में गर्मजोशी, बजट में ठंडा दिमाग'],['जिस संदेश को टाल रहे हैं, उसे लिखें','बात शुरू करें, जवाब के लिए जगह रखें'],['घर के लिए थोड़ी जगह बनाएँ','छोटी बात को बड़ी चर्चा बनने से पहले सुलझाएँ'],['अच्छे विचार को थोड़ा समय दें','उत्साह रखें, हर संभावना के पीछे न दौड़ें'],['एक काम पूरा करें, फिर अगले पर ध्यान दें','नई जिम्मेदारी से पहले अधूरे काम निपटाएँ'],['एक अच्छा सवाल करीब ला सकता है','फैसला करने से पहले खुलकर बात करें'],['छोटी शर्तों पर भी ध्यान दें','थोड़ा ठहरना अगला कदम साफ कर सकता है'],['नया नजरिया बातचीत के लायक है','जिज्ञासा रखें, फिर व्यवस्था जाँचें'],['अपना अगला कदम स्पष्ट करें','काम साफ रखें, वादा सोचकर करें'],['किसी अपने से मकसद के साथ जुड़ें','अपनापन अपनी जगह, योजना वास्तविक रखें'],['दिनचर्या में थोड़ी खाली जगह रखें','नई जिम्मेदारी से पहले एक पुरानी समेटें']],
 support:n=>`${n} के गोचर से कुछ अच्छे संकेत मिलते हैं। कोई जरूरी काम आगे बढ़ाना हो तो छोटा-सा कदम उठाकर देखें। शुरुआत के लिए हर तैयारी का बिल्कुल सही होना जरूरी नहीं।`,
 resistance:n=>`${n} के गोचर में अच्छे संकेतों के साथ थोड़ा संभलकर चलने की बात भी है। हामी भरने से पहले रुका हुआ जवाब या अधूरी जानकारी जाँच लें। थोड़ा धैर्य अगला कदम आसान कर सकता है।`,
 both:(s,b)=>`${s} के गोचर से हौसला मिलता है, जबकि ${b} के संकेत थोड़ी सावधानी की याद दिलाते हैं। शुरुआत करें, बस खरीदारी या साझा योजना पक्की करने से पहले पूरी बात समझ लें।`,
 variable:n=>`इस अवधि में ${n} के गोचर के संकेत बदलते हैं—कहीं बात आसानी से बढ़ती है, तो कहीं ठहरकर देखना बेहतर है। एक-एक कदम लें और जरूरत हो तो अपनी योजना बदलने की जगह रखें।`,
 quiet:'इस राशिफल में किसी एक ग्रह से स्पष्ट अनुकूल संकेत नहीं मिलते। इसे खराब समय न मानें। जो काम हाथ में है, उसे अपनी परिस्थितियों और उपलब्ध समय के अनुसार आगे बढ़ाएँ।',
 uncertain:'फिलहाल अपनी परिस्थितियों पर ध्यान दें। जहाँ जानकारी अधूरी हो, वहाँ अनुमान लगाने के बजाय पूछ लें और जरूरत हो तो फैसले के लिए थोड़ा समय लें।',
 broad:"इस अवधि में चंद्रमा कई भावों से गुजरता है। अलग दिनों में ध्यान अलग बातों पर जा सकता है; पूरे समय एक जैसा महसूस करना जरूरी नहीं।",mixed:(a,b)=>`${a} साथ ही, ${b}`,
 actions:['एक बात चुनें जिसे आगे बढ़ाना है, फिर ऐसा अनुरोध करें जिसे आप निभा सकें।','जवाब या खरीदारी से पहले देखें: जरूरत है या बस अभी का मन?','लंबित संदेश लिखें। भेजने से पहले एक बार सामने वाले के नजरिए से पढ़ें।','घर की उस बात के लिए थोड़ा समय निकालें जिसे बार-बार टाल रहे हैं।','किसी एक विचार को बीस मिनट दें, फिर बड़े वादे का निर्णय लें।','अपने कामों की सूची में सबसे जरूरी काम चुनें। उसे पूरा करने के बाद देखें कि नई जिम्मेदारी के लिए कितना समय बचता है।','किसी साझा फैसले पर साथ बैठकर बात करें। पहले एक-दूसरे की बात अपने शब्दों में दोहराएँ, फिर अपना पक्ष रखें।','समझौते का वह हिस्सा पढ़ें जिसे जल्दी में छोड़ने वाले थे। अस्पष्ट बात पूछें।','और राय जुटाने के बजाय किसी अनुभवी से एक ठोस सवाल पूछें।','छोटी जानकारी दें: क्या पूरा हुआ, क्या बाकी है और कितना वादा निभा सकते हैं।','किसी एक व्यक्ति का हाल पूछें, पूरी बातचीत को काम की माँग न बनाएँ।','समय-सारणी में एक खाली जगह रखें और छोटे अनदेखे खर्च जाँचें।'],cautious:'जहाँ बात पूरी तरह साफ न हो, वहाँ तुरंत अंतिम जवाब देने के बजाय थोड़ा समय माँग लें।'},
 gu:{takeaway:'એક નાનો પ્રયોગ',timing:'લયમાં ફેરફાર',
 headlines:[['પહેલું પગલું લો, બધું એકસાથે નહીં','ઉતાવળી હા કરતાં સ્પષ્ટ ઇરાદો સારો'],['શબ્દ અને ખર્ચ, બંને વિચારીને પસંદ કરો','વાતમાં ઉષ્મા, બજેટમાં ઠંડું મન'],['જે સંદેશ ટાળો છો તે લખો','વાત શરૂ કરો, જવાબ માટે જગ્યા રાખો'],['ઘર માટે થોડી જગ્યા બનાવો','નાની વાત મોટી ચર્ચા બને તે પહેલાં ઉકેલો'],['સારા વિચારને થોડો સમય આપો','ઉત્સાહ રાખો, દરેક શક્યતા પાછળ ન દોડો'],['ઓછું ગૂંચવો, એક કામ પૂરું કરો','નવું શરૂ કરતાં પહેલાં જૂનું સમેટો'],['એક સારો સવાલ નજીક લાવી શકે','નક્કી માનતાં પહેલાં વાત પૂરી કરો'],['નાના અક્ષરોને પણ ધ્યાન આપો','થોડું થોભવાથી આગળનું પગલું સ્પષ્ટ થઈ શકે'],['નવો દૃષ્ટિકોણ વાત કરવા જેવો છે','જિજ્ઞાસા રાખો, પછી વ્યવસ્થા તપાસો'],['આગળનું પગલું સ્પષ્ટ કરો','કામ સ્પષ્ટ રાખો, વચન વિચારીને આપો'],['કોઈ પોતાના સાથે હેતુપૂર્વક જોડાઓ','ઉષ્માભરી હા સાથે વાસ્તવિક યોજના પણ રાખો'],['સમયપત્રકમાં થોડી ખાલી જગ્યા રાખો','નવી જવાબદારી પહેલાં એક જૂની સમેટો']],
 support:n=>`${n}ના ગોચરમાં કેટલાક સારા સંકેત મળે છે. કોઈ જરૂરી કામ આગળ વધારવું હોય તો નાનું પગલું લઈને જુઓ. શરૂઆત માટે બધી તૈયારી એકદમ બરાબર થાય તેની રાહ જોવી જરૂરી નથી.`,
 resistance:n=>`${n}ના ગોચરમાં સારા સંકેતો સાથે થોડી સાવચેતીની વાત પણ છે. હા પાડતાં પહેલાં બાકી જવાબ કે ખૂટતી માહિતી તપાસી લો. થોડી ધીરજ આગળનું પગલું સરળ બનાવી શકે.`,
 both:(s,b)=>`${s}ના ગોચરથી હિંમત મળે છે, જ્યારે ${b}ના સંકેત થોડી સાવચેતી યાદ અપાવે છે. શરૂઆત કરો, બસ ખરીદી કે સહિયારી યોજના પાકી કરતાં પહેલાં બધી વાત સમજી લો.`,
 variable:n=>`આ સમયગાળામાં ${n}ના ગોચરના સંકેતો બદલાય છે—ક્યારેક કામ સરળતાથી આગળ વધે, તો ક્યારેક થોભીને જોવું સારું. એક-એક પગલું લો અને જરૂર પડે તો યોજના બદલવાની જગ્યા રાખો.`,
 quiet:"અહીં કોઈ એક ગ્રહના સ્પષ્ટ સારા સંકેત અલગ તરી આવતા નથી. તેનો અર્થ ખરાબ સમય એવો નથી. હાથમાંનું કામ તમારી પરિસ્થિતિ અને સમય પ્રમાણે આગળ વધારો.",
 uncertain:"ચંદ્ર રાશિ બદલવાની નજીક છે, એટલે અહીં એક જ વાત પાકી માનવી યોગ્ય નથી. ખૂટતી માહિતી પૂછી લો અને નિર્ણય લેતાં પહેલાં પોતાને થોડો સમય આપો.",
 broad:"આ સમયગાળામાં ચંદ્ર અનેક ભાવોમાંથી પસાર થાય છે. જુદા દિવસે જુદી વાત પર ધ્યાન જઈ શકે; આખો સમય એકસરખું લાગવું જરૂરી નથી.",mixed:(a,b)=>`${a} સાથે સાથે, ${b}`,
 actions:['એક વાત પસંદ કરો જેને આગળ વધારવી છે, પછી નિભાવી શકો તેવી વિનંતી કરો.','જવાબ કે ખરીદી પહેલાં જુઓ: જરૂર છે કે માત્ર અત્યારનો મૂડ?','બાકી સંદેશ લખો. મોકલતાં પહેલાં સામેવાળાના દૃષ્ટિકોણથી વાંચો.','ઘરની જે વાત વારંવાર ટાળો છો તેના માટે થોડો સમય રાખો.','એક વિચારને વીસ મિનિટ આપો, પછી મોટા વચનનો નિર્ણય લો.','એક નાનું કામ પૂરું કરો; બીજું ખોલતાં પહેલાં તેને પૂરું માનો.','સહિયારી યોજના પર સ્પષ્ટ સવાલ પૂછો અને જવાબ તૈયાર કર્યા વિના સાંભળો.','કરારનો જે ભાગ ઉતાવળે છોડવાના હતા તે વાંચો. અસ્પષ્ટ વાત પૂછો.','વધુ મંતવ્યો ભેગાં કરવાને બદલે અનુભવી વ્યક્તિને એક ચોક્કસ સવાલ પૂછો.','ટૂંકી જાણ કરો: શું પૂરું થયું, શું બાકી છે અને કેટલું વચન નિભાવી શકો છો.','એક વ્યક્તિના ખબરઅંતર પૂછો, આખી વાતચીતને કામની માગ ન બનાવો.','સમયપત્રકમાં એક ખાલી જગ્યા રાખો અને નાના છુપાતા ખર્ચ તપાસો.'],cautious:'પગલું એટલું નાનું રાખો કે જવાબ કે પરિસ્થિતિ બદલાય તો બદલી શકો.'}
};
export function composeRashifalStory({base,grahas,mood,language,timing=null}){
 const t=copy[language],eligible=grahas.filter(g=>!['Moon','Rahu','Ketu'].includes(g.body)&&!g.counts.uncertain&&!g.counts['rule-unresolved']);
 // Sample fractions rank editorial prominence, never strength, duration or probability.
 const ranked=key=>eligible.filter(g=>g.counts[key]>0).sort((a,b)=>b.counts[key]/b.sampleCount-a.counts[key]/a.sampleCount||a.body.localeCompare(b.body));
 const support=ranked('supportive')[0],block=ranked('obstructed')[0];
 const pattern=mood==='uncertain'?'uncertain':support&&block?(support.body===block.body?'variable':'both'):support?'support':block?'resistance':'quiet';
 const cautious=['both','variable','resistance','uncertain'].includes(pattern)||mood!=='supportive';
 const name=g=>bodyName(g.body,language),bridge=pattern==='both'?t.both(name(support),name(block)):pattern==='variable'?t.variable(name(support)):pattern==='support'?t.support(name(support)):pattern==='resistance'?t.resistance(name(block)):t[pattern];
 const rows=base.paragraphs,summary=base.mode==='mixed'?t.mixed(rows[0],rows[1]):base.mode==='broad'?t.broad:base.summary;
 const precise=base.mode==='single',house=base.houses[0];
 const headline=precise?t.headlines[house-1][cautious?1:0]:base.headline;
 const takeaway=precise?t.actions[house-1]+(cautious?' '+t.cautious:''):base.rhythm;
 const planetaryBasis=transitReadingBasis(grahas,language,['Moon',...(pattern==='uncertain'?[]:[support?.body,block?.body])]);
 return {...base,modelId:'coherent-transit-reading-4',headline,summary,paragraphs:[summary,bridge],planetaryBasis,rhythm:takeaway,takeawayLabel:t.takeaway,timing:timing?{title:t.timing,text:timing}:null,
  narrative:{pattern,supportBody:pattern==='uncertain'?null:support?.body??null,obstructedBody:pattern==='uncertain'?null:block?.body??null}};
}

const dailyCopy={
 en:{
  basis:(time,sign,house)=>`At ${time} IST, the Moon is in ${sign}, house ${house} from your Moon sign.`,
  shift:(time,action,anchor,sign)=>`The ${time} IST reading places the Moon in ${sign}, a different sign from the ${anchor} observation. ${action}`
 },
 hi:{
  basis:(time,sign,house)=>`${time} बजे (IST) की गणना में चंद्रमा ${sign} राशि में है, आपकी चंद्र राशि से भाव ${house} में।`,
  shift:(time,action,anchor,sign)=>`${time} बजे की गणना में चंद्रमा ${sign} राशि में है। ${anchor} बजे की गणना में राशि अलग है। ${action}`
 },
 gu:{
  basis:(time,sign,house)=>`${time} વાગ્યાની (IST) ગણતરીમાં ચંદ્ર ${sign} રાશિમાં છે, તમારી ચંદ્ર રાશિથી ભાવ ${house}માં.`,
  shift:(time,action,anchor,sign)=>`${time} વાગ્યાની ગણતરીમાં ચંદ્ર ${sign} રાશિમાં છે. ${anchor} વાગ્યાની ગણતરીમાં રાશિ જુદી છે. ${action}`
 }
};

const followUp={
 en:['Put the first step on your calendar and ask for any help you need.','Review one recurring expense and decide what to keep.','Follow up on the one message that needs a clear answer.','Agree who will handle one household task and when.','Share one draft and ask for feedback on a specific point.','Review what is still open and move one task to a realistic date.','Write down what each person agreed to do next.','Confirm the due date and who is responsible for a shared payment.','Try one suggestion you received and see what you learn.','Check with the person waiting on your work and agree on the next handoff.','Confirm a time or next step with the person you contacted.','Protect a short break and move one flexible task out of it.'],
 hi:['पहला कदम कैलेंडर में लिखें और ज़रूरत हो तो मदद माँगें।','एक नियमित खर्च देखें और तय करें कि उसे जारी रखना है या नहीं।','जिस संदेश का जवाब ज़रूरी है, उस पर दोबारा बात करें।','घर के एक काम पर तय करें कि उसे कौन और कब करेगा।','अपना मसौदा साझा करें और किसी एक बात पर राय माँगें।','बचे काम देखें और एक काम के लिए सही तारीख तय करें।','लिख लें कि आगे किसे क्या करना है।','साझा भुगतान की तारीख और ज़िम्मेदारी पक्की करें।','मिली हुई एक सलाह आज़माएँ और देखें कि उससे क्या सीखते हैं।','जिसे आपके काम का इंतज़ार है, उससे अगला कदम तय करें।','जिससे बात की थी, उसके साथ समय या अगला कदम पक्का करें।','थोड़ा आराम तय करें और उस समय से एक लचीला काम हटा दें।'],
 gu:['પહેલું પગલું કેલેન્ડરમાં લખો અને જરૂર હોય તો મદદ માગો.','એક નિયમિત ખર્ચ તપાસો અને તેને ચાલુ રાખવો કે નહીં તે નક્કી કરો.','જે સંદેશનો જવાબ જરૂરી છે તેના વિશે ફરી પૂછો.','ઘરનું એક કામ કોણ અને ક્યારે કરશે તે નક્કી કરો.','મુસદ્દો મોકલો અને એક ચોક્કસ મુદ્દા પર અભિપ્રાય માગો.','બાકી કામ જુઓ અને એક કામ માટે યોગ્ય તારીખ નક્કી કરો.','આગળ કોણ શું કરશે તે લખી લો.','સહિયારી ચુકવણીની તારીખ અને જવાબદારી નક્કી કરો.','મળેલી એક સલાહ અજમાવો અને જુઓ કે શું શીખવા મળે છે.','જે તમારા કામની રાહ જુએ છે તેની સાથે આગળનું પગલું નક્કી કરો.','જેની સાથે વાત કરી હતી તેની સાથે સમય અથવા આગળનું પગલું નક્કી કરો.','થોડો આરામ નક્કી કરો અને એ સમયમાંથી એક લવચીક કામ હટાવો.']
};
const reviewActions={
 en:['Check what moved forward, then write down the next step.','Check what was paid and what is still outstanding.','Check whether the arrangement worked for everyone involved.','Keep the break that helped and shorten one task that can wait.'],
 hi:['देखें क्या आगे बढ़ा, फिर अगला कदम लिखें।','लिख लें कि कितना भुगतान हुआ और कितना बाकी है।','देखें कि तय व्यवस्था सभी के लिए काम आई या नहीं।','जिस विराम से फ़ायदा हुआ उसे रखें और टल सकने वाला काम छोटा करें।'],
 gu:['શું આગળ વધ્યું તે જુઓ અને આગળનું પગલું નોંધો.','કેટલી ચુકવણી થઈ અને કેટલું બાકી છે તે નોંધો.','નક્કી કરેલી વ્યવસ્થા બધાને કામ આવી કે નહીં તે તપાસો.','જે વિરામથી ફાયદો થયો તે રાખો અને થોભી શકે એવું એક કામ ટૂંકું કરો.']
};
const reviewTopic=[0,1,2,2,0,0,2,1,0,0,2,3];
const continuation={
 en:{
  title:planet=>`What changes with ${planet}`,
  sign:(planet,before,after)=>`At noon, ${planet} is in ${after}. The previous noon placed it in ${before}.`,
  status:(planet,before,after)=>`${planet}’s noon transit reading goes from ${before} to ${after}.`,
  states:{supportive:'supportive',obstructed:'obstructed','outside-favorable':'neutral'}
 },
 hi:{
  title:planet=>`${planet} के गोचर में क्या बदला`,
  sign:(planet,before,after)=>`दोपहर की गणना में ${planet} ${after} राशि में है। पिछले दिन दोपहर यह ${before} राशि में था।`,
  status:(planet,before,after)=>`दोपहर की गणना में ${planet} का गोचर पहले ${before} था, अब ${after} है।`,
  states:{supportive:'अनुकूल',obstructed:'बाधित','outside-favorable':'सामान्य'}
 },
 gu:{
  title:planet=>`${planet}ના ગોચરમાં શું બદલાયું`,
  sign:(planet,before,after)=>`બપોરની ગણતરીમાં ${planet} ${after} રાશિમાં છે. આગલા દિવસે બપોરે તે ${before} રાશિમાં હતો.`,
  status:(planet,before,after)=>`બપોરની ગણતરીમાં ${planet}નો ગોચર પહેલાં ${before} હતો, હવે ${after} છે.`,
  states:{supportive:'અનુકૂળ',obstructed:'અવરોધિત','outside-favorable':'સામાન્ય'}
 }
};
export function composeDailyFocus(moon,language,previous=[],grahas=[],earlier=[]){
 const t=copy[language],text=dailyCopy[language];
 const stable=moon.observations?.filter(sample=>!sample.nearBoundary&&t.actions[sample.relativeHouse-1])||[];
 // Anchor the editorial focus to a real observation, including when noon is near a boundary.
 const anchor=stable.find(sample=>sample.localTime==='12:00')||stable[Math.floor(stable.length/2)];
 if(!anchor)return null;
 const house=anchor.relativeHouse;
 const other=stable.find(sample=>sample.relativeHouse!==house);
 const priorMoon=previous.find(row=>row.body==='Moon'&&!row.nearBoundary);
 const continuing=anchor.localTime==='12:00'&&priorMoon?.relativeHouse===house;
 const reviewing=continuing&&earlier.some(row=>row.body==='Moon'&&!row.nearBoundary&&row.relativeHouse===house);
 const phrases=continuation[language];
 let change=null;
 if(continuing){
  for(const body of ['Mercury','Venus','Mars','Jupiter','Saturn','Sun']){
   const now=grahas.find(g=>g.body===body)?.observations.find(o=>o.localTime==='12:00'&&!o.nearBoundary);
   const prior=previous.find(o=>o.body===body&&!o.nearBoundary);
   if(!now||!prior)continue;
   const planet=bodyName(body,language);
   if(now.rashi!==prior.rashi){
    change={planet,comparison:phrases.sign(planet,signName(prior.rashi,language),signName(now.rashi,language))};
    break;
   }
   const before=phrases.states[prior.status],after=phrases.states[now.status];
   if(!change&&before&&after&&before!==after)change={planet,comparison:phrases.status(planet,before,after)};
  }
 }
 return {
  headline:change?phrases.title(change.planet):t.headlines[house-1][continuing?1:0],
  action:reviewing?reviewActions[language][reviewTopic[house-1]]:(continuing?followUp[language]:t.actions)[house-1],
  comparison:change?.comparison||null,
  basis:text.basis(anchor.localTime,signName(anchor.rashi,language),house),
  shift:other?text.shift(other.localTime,t.actions[other.relativeHouse-1],anchor.localTime,signName(other.rashi,language)):null,
  house,sampledAt:anchor.utcInstant
 };
}
