// Unit 5 · Time and routines: the words its lessons add to the first release's word list.
// One word per line: word | part of speech | IPA | definition | example | es | fr | pt | hi | bn | ar | zh
import { words as list } from "../word-kit.ts";

export const words = [
  ...list(
    "time",
    "a1",
    `
    time | noun | /taɪm/ | what we measure in hours and minutes; what a clock shows | What time is it? | hora | heure | hora | समय | সময় | وقت | 时间
    o'clock @oclock | adverb | /əˈklɒk/ | said after a number to give an exact hour | The film starts at eight o'clock. | en punto | heure(s) pile | em ponto | बजे | টা (বাজে) | تمامًا | 点钟
    quarter | noun | /ˈkwɔːtə/ | 15 minutes; one of four equal parts | It's quarter past three. | cuarto | quart | quarto | चौथाई | চতুর্থাংশ | ربع | 一刻钟
    half | noun | /hɑːf/ | one of two equal parts; 30 minutes when you say the time | It's half past seven. | media | demi | meia | आधा | অর্ধেক | نصف | 半
    past | preposition | /pɑːst/ | after the hour, when you say the time | It's ten past four. | y | et (après l’heure) | e | बजकर | বেজে | بعد | 过
    date | noun | /deɪt/ | the day, month and year | What's the date today? | fecha | date | data | तारीख़ | তারিখ | تاريخ | 日期
    year | noun | /jɪə/ | a time of twelve months | Happy New Year! | año | année | ano | साल | বছর | سنة | 年
    born | adjective | /bɔːn/ | when your life starts: "I was born in 2001" | I was born in 2001. | nacido | né | nascido | पैदा हुआ | জন্মেছি | مولود | 出生
    always | adverb | /ˈɔːlweɪz/ | every time | I always walk to work. | siempre | toujours | sempre | हमेशा | সবসময় | دائمًا | 总是
    usually | adverb | /ˈjuːʒuəli/ | most times | We usually have dinner at seven. | normalmente | d’habitude | geralmente | आमतौर पर | সাধারণত | عادةً | 通常
    often | adverb | /ˈɒfn/ | many times | He is often late. | a menudo | souvent | muitas vezes | अक्सर | প্রায়ই | غالبًا | 经常
    sometimes | adverb | /ˈsʌmtaɪmz/ | at some times but not always | I sometimes drink coffee. | a veces | parfois | às vezes | कभी-कभी | মাঝে মাঝে | أحيانًا | 有时
    never | adverb | /ˈnevə/ | not at any time | She never eats meat. | nunca | jamais | nunca | कभी नहीं | কখনো না | أبدًا | 从不
    then | adverb | /ðen/ | after that; next | I have a shower. Then I have breakfast. | luego | ensuite | depois | फिर | তারপর | ثم | 然后
    finally | adverb | /ˈfaɪnəli/ | at the end, after other things | Finally, I go to bed. | por último | enfin | finalmente | आख़िर में | শেষে | أخيرًا | 最后
    timetable | noun | /ˈtaɪmteɪbl/ | a list of the times when buses, trains or classes happen | Look at the train timetable. | horario | horaire | horário | समय-सारणी | সময়সূচি | جدول المواعيد | 时刻表
    until | preposition | /ənˈtɪl/ | up to a time, and then not after it | The café is open until midnight. | hasta | jusqu’à | até | तक | পর্যন্ত | حتى | 直到
    every | determiner | /ˈevri/ | all of a group, one after the other | The bus comes every twenty minutes. | cada | chaque | cada | हर | প্রতি | كل | 每
    minute | noun | /ˈmɪnɪt/ | sixty seconds; an hour has sixty minutes | Wait a minute, please. | minuto | minute | minuto | मिनट | মিনিট | دقيقة | 分钟
    midnight | noun | /ˈmɪdnaɪt/ | twelve o'clock at night | We go to bed at midnight. | medianoche | minuit | meia-noite | आधी रात | মধ্যরাত | منتصف الليل | 午夜
    closed | adjective | /kləʊzd/ | not open | The bank is closed on Sundays. | cerrado | fermé | fechado | बंद | বন্ধ | مغلق | 关门的
    weather | noun | /ˈweðə/ | how hot, cold, sunny or rainy it is | What's the weather like today? | tiempo | temps | tempo | मौसम | আবহাওয়া | الطقس | 天气
    cloudy | adjective | /ˈklaʊdi/ | with a lot of clouds in the sky | It's cloudy today. | nublado | nuageux | nublado | बादलों भरा | মেঘলা | غائم | 多云的
    windy | adjective | /ˈwɪndi/ | with a lot of wind | It's very windy today. | ventoso | venteux | ventoso | तेज़ हवा वाला | ঝোড়ো | عاصف | 有风的
    warm | adjective | /wɔːm/ | a little hot, in a nice way | It's sunny and warm today. | cálido | chaud | quente | गुनगुना | উষ্ণ | دافئ | 暖和的
    cool | adjective | /kuːl/ | a little cold, in a nice way | It's cool in the evening. | fresco | frais | fresco | हल्का ठंडा | শীতল | منعش | 凉爽的
    snow | noun, verb | /snəʊ/ | soft white pieces of frozen water that fall from the sky | It's snowing! Look at the snow! | nieve | neige | neve | बर्फ़ | তুষার | ثلج | 雪
    degree | noun | /dɪˈɡriː/ | a unit for measuring temperature, like °C | It's 25 degrees today. | grado | degré | grau | डिग्री | ডিগ্রি | درجة | 度
  `,
  ),
  ...list(
    "numbers",
    "a1",
    `
    first | number | /fɜːst/ | 1st; before all the others | My birthday is on the first of May. | primero | premier | primeiro | पहला | প্রথম | أول | 第一
    second | number | /ˈsekənd/ | 2nd; after the first | Today is the second of June. | segundo | deuxième | segundo | दूसरा | দ্বিতীয় | ثاني | 第二
    third | number | /θɜːd/ | 3rd; after the second | It's my third English class. | tercero | troisième | terceiro | तीसरा | তৃতীয় | ثالث | 第三
  `,
  ),
  ...list(
    "food",
    "a1",
    `
    lunch | noun | /lʌntʃ/ | the meal you eat in the middle of the day | I have lunch at one o'clock. | almuerzo | déjeuner | almoço | दोपहर का खाना | দুপুরের খাবার | غداء | 午饭
    dinner | noun | /ˈdɪnə/ | the main meal of the day, usually in the evening | We have dinner at seven. | cena | dîner | jantar | रात का खाना | রাতের খাবার | عشاء | 晚饭
  `,
  ),
  ...list(
    "verbs",
    "a1",
    `
    live | verb | /lɪv/ | to have your home in a place | I live in Madrid. | vivir | habiter | morar | रहना | থাকা | يسكن | 住
    drive | verb | /draɪv/ | to make a car or bus go; past: drove | Does your sister drive? | conducir | conduire | dirigir | गाड़ी चलाना | গাড়ি চালানো | يقود | 开车
    finish | verb | /ˈfɪnɪʃ/ | to come to the end of something | What time do you finish work? | terminar | finir | terminar | ख़त्म करना | শেষ করা | ينهي | 结束
    start | verb | /stɑːt/ | to begin | The class starts at nine. | empezar | commencer | começar | शुरू करना | শুরু করা | يبدأ | 开始
    wake up | phrasal verb | /weɪk ʌp/ | to stop sleeping; past: woke up | I wake up at six. | despertarse | se réveiller | acordar | जागना | ঘুম থেকে ওঠা | يستيقظ | 醒来
    get up | phrasal verb | /ɡet ʌp/ | to get out of bed; past: got up | I get up at half past six. | levantarse | se lever | levantar-se | उठना | বিছানা ছাড়া | ينهض | 起床
    get dressed | phrase | /ɡet drest/ | to put your clothes on | I get dressed after my shower. | vestirse | s’habiller | vestir-se | कपड़े पहनना | জামাকাপড় পরা | يرتدي ملابسه | 穿衣服
    cook | verb | /kʊk/ | to make food hot and ready to eat | I cook dinner at seven. | cocinar | cuisiner | cozinhar | खाना पकाना | রান্না করা | يطبخ | 做饭
    leave | verb | /liːv/ | to go away from a place; past: left | The train leaves at 6:45. | salir | partir | partir | रवाना होना | ছেড়ে যাওয়া | يغادر | 离开
    arrive | verb | /əˈraɪv/ | to get to a place | We arrive in Oxford at 7:50. | llegar | arriver | chegar | पहुँचना | পৌঁছানো | يصل | 到达
    come | verb | /kʌm/ | to move to the place where the speaker is; past: came | Come here, please! | venir | venir | vir | आना | আসা | يأتي | 来
    sleep | verb | /sliːp/ | to rest with your eyes closed, usually at night; past: slept | I sleep eight hours a night. | dormir | dormir | dormir | सोना | ঘুমানো | ينام | 睡觉
    watch @watch-verb | verb | /wɒtʃ/ | to look at something for some time, like TV or a game | We watch TV in the evening. | ver | regarder | assistir | देखना | দেখা | يشاهد | 看（电视）
    play | verb | /pleɪ/ | to do a sport or a game, or make music with an instrument | I play football on Saturdays. | jugar | jouer | jogar | खेलना | খেলা | يلعب | 玩
    do | verb | /duː/ | to perform an action or a job; past: did | I do my homework after dinner. | hacer | faire | fazer | करना | করা | يفعل | 做
    hear | verb | /hɪə/ | to get sounds with your ears; past: heard | Can you hear me? | oír | entendre | ouvir | सुनना | শোনা | يسمع | 听见
    love | verb | /lʌv/ | to like something or someone very much | I love cooking. | encantar | adorer | adorar | बहुत पसंद करना | ভালোবাসা | يحب | 爱
    hate | verb | /heɪt/ | to really not like something | I hate cold weather. | odiar | détester | odiar | नफ़रत करना | ঘৃণা করা | يكره | 讨厌
  `,
  ),
];
