// Unit 3 · People and things: the words its lessons add to the first release's word list.
// One word per line: word | part of speech | IPA | definition | example | es | fr | pt | hi | bn | ar | zh
import { words as list } from "../word-kit.ts";

export const words = [
  ...list(
    "people",
    "pre-a1",
    `
    boy | noun | /bɔɪ/ | a male child | The boy is ten years old. | niño | garçon | menino | लड़का | ছেলে | ولد | 男孩
    girl | noun | /ɡɜːl/ | a female child | The girl has a red bag. | niña | fille | menina | लड़की | মেয়ে | بنت | 女孩
    person | noun | /ˈpɜːsn/ | a man, a woman or a child; plural: people | She's a nice person. | persona | personne | pessoa | व्यक्ति | ব্যক্তি | شخص | 人
    family | noun | /ˈfæməli/ | a group of people who are related, like parents and their children | I have a big family. | familia | famille | família | परिवार | পরিবার | عائلة | 家庭
    parents | noun | /ˈpeərənts/ | your mother and father | My parents live in Lima. | padres | parents | pais | माता-पिता | বাবা-মা | الوالدان | 父母
    son | noun | /sʌn/ | a person's male child | Our son is seven. | hijo | fils | filho | बेटा | ছেলে | ابن | 儿子
    daughter | noun | /ˈdɔːtə/ | a person's female child | Their daughter is a doctor. | hija | fille | filha | बेटी | মেয়ে | ابنة | 女儿
    grandmother | noun | /ˈɡrænmʌðə/ | the mother of your mother or father | My grandmother is eighty. | abuela | grand-mère | avó | दादी / नानी | দাদি / নানি | جدة | 奶奶 / 外婆
    grandfather | noun | /ˈɡrænfɑːðə/ | the father of your mother or father | My grandfather has a white cat. | abuelo | grand-père | avô | दादा / नाना | দাদা / নানা | جد | 爷爷 / 外公
  `,
  ),
  ...list(
    "time",
    "pre-a1",
    `
    Monday | noun | /ˈmʌndeɪ/ | the day after Sunday | I have English class on Monday. | lunes | lundi | segunda-feira | सोमवार | সোমবার | الاثنين | 星期一
    Tuesday | noun | /ˈtjuːzdeɪ/ | the day after Monday | See you on Tuesday! | martes | mardi | terça-feira | मंगलवार | মঙ্গলবার | الثلاثاء | 星期二
    Wednesday | noun | /ˈwenzdeɪ/ | the day after Tuesday | Today is Wednesday. | miércoles | mercredi | quarta-feira | बुधवार | বুধবার | الأربعاء | 星期三
    Thursday | noun | /ˈθɜːzdeɪ/ | the day after Wednesday | My birthday is on Thursday. | jueves | jeudi | quinta-feira | गुरुवार | বৃহস্পতিবার | الخميس | 星期四
    Friday | noun | /ˈfraɪdeɪ/ | the day after Thursday | Is it Friday today? | viernes | vendredi | sexta-feira | शुक्रवार | শুক্রবার | الجمعة | 星期五
    Saturday | noun | /ˈsætədeɪ/ | the day after Friday | On Saturday I see my friends. | sábado | samedi | sábado | शनिवार | শনিবার | السبت | 星期六
    Sunday | noun | /ˈsʌndeɪ/ | the day after Saturday | The shop is closed on Sunday. | domingo | dimanche | domingo | रविवार | রবিবার | الأحد | 星期日
    weekend | noun | /ˌwiːkˈend/ | Saturday and Sunday | Have a nice weekend! | fin de semana | week-end | fim de semana | सप्ताहांत | সপ্তাহান্ত | عطلة نهاية الأسبوع | 周末
    January | noun | /ˈdʒænjuəri/ | the first month of the year | It's cold in January. | enero | janvier | janeiro | जनवरी | জানুয়ারি | يناير | 一月
    February | noun | /ˈfebruəri/ | the second month of the year | February is a short month. | febrero | février | fevereiro | फ़रवरी | ফেব্রুয়ারি | فبراير | 二月
    March | noun | /mɑːtʃ/ | the third month of the year | My birthday is in March. | marzo | mars | março | मार्च | মার্চ | مارس | 三月
    April | noun | /ˈeɪprəl/ | the fourth month of the year | School starts again in April. | abril | avril | abril | अप्रैल | এপ্রিল | أبريل | 四月
    May | noun | /meɪ/ | the fifth month of the year | Her birthday is in May. | mayo | mai | maio | मई | মে | مايو | 五月
    June | noun | /dʒuːn/ | the sixth month of the year | It's hot in June. | junio | juin | junho | जून | জুন | يونيو | 六月
    July | noun | /dʒuˈlaɪ/ | the seventh month of the year | July is a summer month. | julio | juillet | julho | जुलाई | জুলাই | يوليو | 七月
    August | noun | /ˈɔːɡəst/ | the eighth month of the year | The school is closed in August. | agosto | août | agosto | अगस्त | আগস্ট | أغسطس | 八月
    September | noun | /sepˈtembə/ | the ninth month of the year | School starts in September. | septiembre | septembre | setembro | सितंबर | সেপ্টেম্বর | سبتمبر | 九月
    October | noun | /ɒkˈtəʊbə/ | the tenth month of the year | My sister's birthday is in October. | octubre | octobre | outubro | अक्टूबर | অক্টোবর | أكتوبر | 十月
    November | noun | /nəʊˈvembə/ | the eleventh month of the year | November is often grey and cold. | noviembre | novembre | novembro | नवंबर | নভেম্বর | نوفمبر | 十一月
    December | noun | /dɪˈsembə/ | the twelfth and last month of the year | December is the last month of the year. | diciembre | décembre | dezembro | दिसंबर | ডিসেম্বর | ديسمبر | 十二月
    month | noun | /mʌnθ/ | one of the twelve parts of a year | What month is it? | mes | mois | mês | महीना | মাস | شهر | 月
    birthday | noun | /ˈbɜːθdeɪ/ | the day you were born, every year | Happy birthday, Ana! | cumpleaños | anniversaire | aniversário | जन्मदिन | জন্মদিন | عيد ميلاد | 生日
    spring | noun | /sprɪŋ/ | the season after winter, when plants start to grow | The trees are green in spring. | primavera | printemps | primavera | बसंत | বসন্ত | الربيع | 春天
    summer | noun | /ˈsʌmə/ | the hottest season of the year | It's hot in summer. | verano | été | verão | गर्मी | গ্রীষ্ম | الصيف | 夏天
    autumn | noun | /ˈɔːtəm/ | the season after summer; US: fall | The leaves are brown in autumn. | otoño | automne | outono | पतझड़ | শরৎ | الخريف | 秋天
    winter | noun | /ˈwɪntə/ | the coldest season of the year | It's cold in winter. | invierno | hiver | inverno | सर्दी | শীত | الشتاء | 冬天
  `,
  ),
  ...list(
    "food",
    "pre-a1",
    `
    fruit | noun | /fruːt/ | apples, bananas and oranges are fruit | I eat fruit every day. | fruta | fruit | fruta | फल | ফল | فاكهة | 水果
    juice | noun | /dʒuːs/ | a drink made from fruit | An orange juice, please. | zumo | jus | suco | जूस | জুস | عصير | 果汁
  `,
  ),
  ...list(
    "clothes",
    "pre-a1",
    `
    T-shirt | noun | /ˈtiː ʃɜːt/ | a simple shirt with short sleeves and no buttons | I'm wearing a blue T-shirt. | camiseta | t-shirt | camiseta | टी-शर्ट | টি-শার্ট | تي شيرت | T恤
    dress | noun | /dres/ | a piece of clothing for a woman or a girl that covers the body and part of the legs | She's wearing a red dress. | vestido | robe | vestido | ड्रेस | জামা | فستان | 连衣裙
    skirt | noun | /skɜːt/ | a piece of clothing for a woman or a girl that hangs from the middle of the body | I have a long black skirt. | falda | jupe | saia | स्कर्ट | স্কার্ট | تنورة | 裙子
    coat | noun | /kəʊt/ | a long, warm jacket that you wear outside | Take a coat. It's cold. | abrigo | manteau | casaco | कोट | কোট | معطف | 外套
    jumper | noun | /ˈdʒʌmpə/ | a warm piece of clothing for the top of your body; US: sweater | My grandmother has a green jumper. | jersey | pull | suéter | स्वेटर | সোয়েটার | كنزة | 毛衣
    socks | noun | /sɒks/ | soft things you wear on your feet inside your shoes | I need new socks. | calcetines | chaussettes | meias | मोज़े | মোজা | جوارب | 袜子
    hat | noun | /hæt/ | a thing you wear on your head | It's sunny. Wear a hat! | sombrero | chapeau | chapéu | टोपी | টুপি | قبعة | 帽子
    trousers | noun | /ˈtraʊzəz/ | clothes that cover each leg; US: pants | My trousers are black. | pantalones | pantalon | calça | पतलून | প্যান্ট | بنطال | 裤子
    jeans | noun | /dʒiːnz/ | trousers made of strong blue cotton | I'm wearing jeans and a T-shirt. | vaqueros | jean | calça jeans | जींस | জিন্স | جينز | 牛仔裤
    hair | noun | /heə/ | the things that grow on your head | She has long black hair. | pelo | cheveux | cabelo | बाल | চুল | شعر | 头发
    ear | noun | /ɪə/ | the part of your body you hear with | My ear hurts. | oreja | oreille | orelha | कान | কান | أذن | 耳朵
    nose | noun | /nəʊz/ | the part of your face you breathe and smell with | The dog has a black nose. | nariz | nez | nariz | नाक | নাক | أنف | 鼻子
    mouth | noun | /maʊθ/ | the part of your face you eat and speak with | Open your mouth, please. | boca | bouche | boca | मुँह | মুখ | فم | 嘴
    arm | noun | /ɑːm/ | the long part of your body between your shoulder and your hand | My arm hurts. | brazo | bras | braço | बाँह | বাহু | ذراع | 胳膊
    leg | noun | /leɡ/ | one of the two long parts of your body that you walk with | A dog has four legs. | pierna | jambe | perna | टाँग | পা | ساق | 腿
    back | noun | /bæk/ | the part of your body behind you, between your head and your legs | My back hurts. | espalda | dos | costas | पीठ | পিঠ | ظهر | 背
    tooth | noun | /tuːθ/ | one of the hard white things in your mouth; plural: teeth | I brush my teeth every morning. | diente | dent | dente | दाँत | দাঁত | سن | 牙齿
  `,
  ),
  ...list(
    "verbs",
    "pre-a1",
    `
    wear | verb | /weə/ | to have clothes on your body; past: wore | I'm wearing a white shirt today. | llevar | porter | vestir | पहनना | পরা | يرتدي | 穿
  `,
  ),
  ...list(
    "health",
    "pre-a1",
    `
    hurt | verb | /hɜːt/ | to give you pain; past: hurt | My head hurts. | doler | faire mal | doer | दर्द होना | ব্যথা করা | يؤلم | 疼
  `,
  ),
  ...list(
    "basics",
    "pre-a1",
    `
    repeat | verb | /rɪˈpiːt/ | to say something again | Can you repeat that, please? | repetir | répéter | repetir | दोहराना | আবার বলা | يكرر | 重复
    slowly | adverb | /ˈsləʊli/ | not fast | Can you speak more slowly, please? | despacio | lentement | devagar | धीरे | ধীরে | ببطء | 慢慢地
    mean | verb | /miːn/ | to have as a meaning; past: meant | What does "busy" mean? | significar | vouloir dire | significar | मतलब होना | মানে হওয়া | يعني | 意思是
    say | verb | /seɪ/ | to speak words; past: said | How do you say "gracias" in English? | decir | dire | dizer | कहना | বলা | يقول | 说
  `,
  ),
  ...list(
    "countries",
    "pre-a1",
    `
    English | noun | /ˈɪŋɡlɪʃ/ | the language of the UK, the USA and many other countries | I speak a little English. | inglés | anglais | inglês | अंग्रेज़ी | ইংরেজি | الإنجليزية | 英语
  `,
  ),
];
