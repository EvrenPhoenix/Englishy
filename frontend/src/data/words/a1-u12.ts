// Unit 12 · The past: the words its lessons add to the first release's word list.
// One word per line: word | part of speech | IPA | definition | example | es | fr | pt | hi | bn | ar | zh
import { words as list } from "../word-kit.ts";

export const words = [
  ...list(
    "time",
    "a1",
    `
    ago | adverb | /əˈɡəʊ/ | before now: two days ago = two days before today | I came to London three years ago. | hace (dos días) | il y a (deux jours) | (dois dias) atrás | (दो दिन) पहले | (দুই দিন) আগে | منذ (يومين) | (两天)以前
    last | adjective | /lɑːst/ | the one just before now: last night, last week, last year | What did you do last weekend? | pasado (la semana pasada) | dernier (la semaine dernière) | passado (a semana passada) | पिछला | গত | الماضي | 上一个（上周）
    after that | phrase | /ˌɑːftə ˈðæt/ | next; then | We had lunch. After that, we went to the museum. | después de eso | après ça | depois disso | उसके बाद | এরপর | بعد ذلك | 之后
    in the end | phrase | /ɪn ði ˈend/ | finally, after a lot of things happened | We waited for an hour, but in the end the bus came. | al final | à la fin | no final | अंत में | শেষ পর্যন্ত | في النهاية | 最终
  `,
  ),
  ...list(
    "travel",
    "a1",
    `
    trip | noun | /trɪp/ | a short journey to a place and back again | We went on a school trip to the museum. | viaje, excursión | voyage, excursion | viagem, passeio | यात्रा | ভ্রমণ | رحلة قصيرة | 短途旅行
    holiday | noun | /ˈhɒlədeɪ/ | a time when you don't work or go to school, and often travel | Where did you go on holiday? | vacaciones | vacances | férias | छुट्टी | ছুটি | عطلة | 假期
    abroad | adverb | /əˈbrɔːd/ | in or to another country | My sister lives and works abroad. | en el extranjero | à l’étranger | no exterior | विदेश में | বিদেশে | في الخارج | 在国外
    sightseeing | noun | /ˈsaɪtsiːɪŋ/ | visiting famous or interesting places as a tourist | We went sightseeing in Rome. | turismo (hacer turismo) | visites touristiques | passeio turístico | दर्शनीय स्थल घूमना | দর্শনীয় স্থান ঘোরা | مشاهدة المعالم | 观光
    souvenir | noun | /ˌsuːvəˈnɪə/ | a thing you buy on holiday to remember the place | I bought a small souvenir for my mum. | recuerdo | souvenir | lembrança | स्मृति-चिह्न | স্মারক | تذكار | 纪念品
    suitcase | noun | /ˈsuːtkeɪs/ | a big bag with a handle, for your clothes when you travel | My suitcase is very heavy. | maleta | valise | mala | सूटकेस | স্যুটকেস | حقيبة سفر | 行李箱
    pack | verb | /pæk/ | to put your things in a bag before you travel | I packed my suitcase the night before. | hacer la maleta | faire sa valise | fazer a mala | सामान बाँधना | ব্যাগ গোছানো | يحزم الأمتعة | 收拾行李
  `,
  ),
  ...list(
    "places",
    "a1",
    `
    beach | noun | /biːtʃ/ | the sand or small stones next to the sea | We played football on the beach. | playa | plage | praia | समुद्र तट | সমুদ্রসৈকত | شاطئ | 海滩
    sea | noun | /siː/ | the very big area of salt water on the earth | We swam in the sea every day. | mar | mer | mar | समुद्र | সমুদ্র | بحر | 海
    mountain | noun | /ˈmaʊntən/ | a very high hill | We walked up the mountain on Sunday. | montaña | montagne | montanha | पहाड़ | পাহাড় | جبل | 山
    island | noun | /ˈaɪlənd/ | a piece of land with water all around it | We stayed on a small island. | isla | île | ilha | द्वीप | দ্বীপ | جزيرة | 岛
    lake | noun | /leɪk/ | a big area of water with land all around it | There's a beautiful lake near the village. | lago | lac | lago | झील | হ্রদ | بحيرة | 湖
    hotel | noun | /həʊˈtel/ | a building where you pay to sleep, and often to eat | Our hotel was next to the beach. | hotel | hôtel | hotel | होटल | হোটেল | فندق | 酒店
  `,
  ),
  ...list(
    "free-time",
    "a1",
    `
    match | noun | /mætʃ/ | a game of sport between two people or two teams | Did you see the football match on TV? | partido | match | jogo, partida | मैच | ম্যাচ | مباراة | 比赛
    go out | phrasal verb | /ɡəʊ ˈaʊt/ | to leave your home to do something fun, for example go to a café or a party | We went out for dinner on Saturday. | salir (a divertirse) | sortir | sair | बाहर जाना | বাইরে যাওয়া | يخرج | 出去玩
    stay in | phrasal verb | /steɪ ˈɪn/ | to stay at home and not go out | I was tired, so I stayed in and watched TV. | quedarse en casa | rester à la maison | ficar em casa | घर पर रहना | বাড়িতে থাকা | يبقى في البيت | 待在家里
    shopping | noun | /ˈʃɒpɪŋ/ | buying things in shops: go shopping | On Saturday we went shopping in town. | compras | courses, shopping | compras | ख़रीदारी | কেনাকাটা | التسوق | 购物
    picnic | noun | /ˈpɪknɪk/ | a meal you take with you and eat outside, for example in a park | We had a picnic by the river. | picnic | pique-nique | piquenique | पिकनिक | পিকনিক | نزهة | 野餐
    barbecue | noun | /ˈbɑːbɪkjuː/ | a meal when you cook food on a fire outside | Our neighbours had a barbecue in their garden. | barbacoa | barbecue | churrasco | बारबेक्यू | বারবিকিউ | شواء | 烧烤
    story | noun | /ˈstɔːri/ | words that tell you about things that happened, true or not true | My grandfather tells great stories. | historia, cuento | histoire, récit | história, conto | कहानी | গল্প | قصة | 故事
  `,
  ),
  ...list(
    "basics",
    "a1",
    `
    nothing much | phrase | /ˌnʌθɪŋ ˈmʌtʃ/ | not many things; nothing important | What did you do at the weekend? — Nothing much. | nada especial | pas grand-chose | nada de mais | कुछ ख़ास नहीं | তেমন কিছু না | لا شيء مهم | 没什么特别的
    suddenly | adverb | /ˈsʌdənli/ | very quickly, when you don't expect it | Suddenly, all the lights went out. | de repente | soudain | de repente | अचानक | হঠাৎ | فجأة | 突然
    luckily | adverb | /ˈlʌkɪli/ | used to say that something good happened, by chance | I lost my bag, but luckily someone found it. | por suerte | heureusement | por sorte | क़िस्मत से | ভাগ্যক্রমে | لحسن الحظ | 幸运的是
    unfortunately | adverb | /ʌnˈfɔːtʃənətli/ | used to say that something bad or sad happened | Unfortunately, it rained all day. | desafortunadamente | malheureusement | infelizmente | दुर्भाग्य से | দুর্ভাগ্যবশত | للأسف | 不幸的是
  `,
  ),
  ...list(
    "describe",
    "a1",
    `
    good | adjective | /ɡʊd/ | nice, or the way it should be | It was a good film. | bueno | bon | bom | अच्छा | ভালো | جيد | 好的
    bad | adjective | /bæd/ | not nice, or not the way it should be | The weather was bad, so we stayed at home. | malo | mauvais | ruim | बुरा | খারাপ | سيئ | 不好的
    great | adjective | /ɡreɪt/ | very good | We had a great time at the party. | genial | génial | ótimo | बहुत बढ़िया | দারুণ | رائع | 很棒的
    amazing | adjective | /əˈmeɪzɪŋ/ | very, very good, and surprising | The view from the top was amazing. | increíble | incroyable | incrível | कमाल का | অসাধারণ | مذهل | 令人惊叹的
    wonderful | adjective | /ˈwʌndəfl/ | very good and very nice | Thank you for a wonderful evening! | maravilloso | merveilleux | maravilhoso | शानदार | চমৎকার | بديع | 美妙的
    lovely | adjective | /ˈlʌvli/ | very nice, beautiful or kind | What a lovely garden! | encantador | charmant | encantador | प्यारा | খুব সুন্দর | جميل جدًا | 美好的
    terrible | adjective | /ˈterəbl/ | very bad | The food was terrible. | terrible | terrible | terrível | भयानक | ভয়ংকর | فظيع | 糟糕的
    awful | adjective | /ˈɔːfl/ | very bad | I had an awful day at work. | horrible | affreux | horrível | बहुत ख़राब | জঘন্য | مريع | 极差的
    famous | adjective | /ˈfeɪməs/ | known by a lot of people | She's a famous singer. | famoso | célèbre | famoso | मशहूर | বিখ্যাত | مشهور | 著名的
  `,
  ),
  ...list(
    "people",
    "a1",
    `
    life | noun | /laɪf/ | the time from when you are born until you die; the way you live | My grandmother had an interesting life. | vida | vie | vida | ज़िंदगी | জীবন | حياة | 生活，一生
    get married | verb | /ɡet ˈmærid/ | to become husband and wife | My parents got married in 1995. | casarse | se marier | casar-se | शादी करना | বিয়ে করা | يتزوج | 结婚
  `,
  ),
  ...list(
    "work",
    "a1",
    `
    writer | noun | /ˈraɪtə/ | a person who writes books or stories | My favourite writer lives in Scotland. | escritor | écrivain | escritor | लेखक | লেখক | كاتب | 作家
    retire | verb | /rɪˈtaɪə/ | to stop working, usually because you are older | My grandfather retired at 65. | jubilarse | prendre sa retraite | aposentar-se | सेवानिवृत्त होना | অবসর নেওয়া | يتقاعد | 退休
  `,
  ),
  ...list(
    "verbs",
    "a1",
    `
    find | verb | /faɪnd/ | to see or get something that you were looking for (past: found) | I found my keys under the sofa. | encontrar | trouver | encontrar | ढूँढ लेना | খুঁজে পাওয়া | يجد | 找到
    give | verb | /ɡɪv/ | to let someone have something, or put it in their hand (past: gave) | My aunt gave me a book for my birthday. | dar | donner | dar | देना | দেওয়া | يعطي | 给
    think | verb | /θɪŋk/ | to have an idea or an opinion in your head (past: thought) | I think it's a good idea. | pensar | penser | pensar | सोचना | ভাবা | يفكر | 想，认为
    know | verb | /nəʊ/ | to have information in your head; to have met someone before (past: knew) | Do you know her phone number? | saber, conocer | savoir, connaître | saber, conhecer | जानना | জানা | يعرف | 知道
    tell | verb | /tel/ | to say something to someone; to give someone information (past: told) | She told me about her new job. | decir, contar | dire, raconter | dizer, contar | बताना | জানানো, বলা | يخبر | 告诉
    fly | verb | /flaɪ/ | to move through the air, or to travel by plane (past: flew) | We flew to Rome on Friday. | volar | voler, prendre l’avion | voar | उड़ना | উড়ে যাওয়া | يطير | 飞，坐飞机
    lose | verb | /luːz/ | to not have something any more, because you can't find it (past: lost) | I lost my phone on the bus. | perder | perdre | perder | खोना | হারানো | يفقد | 丢失
    forget | verb | /fəˈɡet/ | to not remember something (past: forgot) | I forgot my friend's birthday! | olvidar | oublier | esquecer | भूलना | ভুলে যাওয়া | ينسى | 忘记
    remember | verb | /rɪˈmembə/ | to have something in your mind from the past; to not forget | Do you remember your first day at school? | recordar | se souvenir de | lembrar-se | याद रखना | মনে রাখা | يتذكر | 记得
    put | verb | /pʊt/ | to move something to a place (past: put) | I put the milk in the fridge. | poner | mettre | colocar | रखना | রাখা | يضع | 放
    sit | verb | /sɪt/ | to have your bottom on a chair or on the ground; sit down = go into this position (past: sat) | We sat in the garden all afternoon. | sentarse | s’asseoir | sentar-se | बैठना | বসা | يجلس | 坐
    sound | verb | /saʊnd/ | to seem, from what you hear or read: That sounds great! | A picnic on Sunday? That sounds great! | sonar, parecer | avoir l’air | parecer | सुनने में लगना | শুনতে লাগা | يبدو | 听起来
    chat | verb | /tʃæt/ | to talk in a friendly way | We chatted for hours in the café. | charlar | bavarder | bater papo | गपशप करना | গল্প করা | يدردش | 聊天
    grow up | phrasal verb | /ɡrəʊ ˈʌp/ | to change from a child into an adult (past: grew up) | I grew up in a small village. | crecer | grandir | crescer | बड़ा होना | বড় হওয়া | ينشأ | 长大
    graduate | verb | /ˈɡrædʒueɪt/ | to finish university or college and get a degree | She graduated from university in 2019. | graduarse | obtenir son diplôme | formar-se | स्नातक होना | স্নাতক হওয়া | يتخرج | 毕业
    become | verb | /bɪˈkʌm/ | to start to be something (past: became) | He became a doctor in 2015. | llegar a ser | devenir | tornar-se | बनना | হয়ে ওঠা | يصبح | 成为
    die | verb | /daɪ/ | to stop living | Our old cat died last year, and we were very sad. | morir | mourir | morrer | मरना | মারা যাওয়া | يموت | 死，去世
    happen | verb | /ˈhæpən/ | to take place; What happened? = What was the problem? | What happened? Why are you late? | pasar, ocurrir | se passer | acontecer | होना, घटना | ঘটা | يحدث | 发生
    fall | verb | /fɔːl/ | to go down to the ground suddenly (past: fell) | I fell and hurt my knee. | caerse | tomber | cair | गिरना | পড়ে যাওয়া | يسقط | 摔倒，掉下
  `,
  ),
];
