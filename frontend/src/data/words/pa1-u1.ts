// Unit 1 · First steps: the words its lessons add to the first release's word list.
// One word per line: word | part of speech | IPA | definition | example | es | fr | pt | hi | bn | ar | zh
import { words as list } from "../word-kit.ts";

export const words = [
  ...list(
    "basics",
    "pre-a1",
    `
    letter | noun | /ˈletə/ | one of the signs we write words with, like A, B or C | "Cat" has three letters. | letra | lettre | letra | अक्षर | অক্ষর | حرف | 字母
    word | noun | /wɜːd/ | a group of letters with a meaning | "Hello" is an English word. | palabra | mot | palavra | शब्द | শব্দ | كلمة | 单词
    sentence | noun | /ˈsentəns/ | a group of words that starts with a capital letter and ends with a full stop | Read the sentence again, please. | oración | phrase | frase | वाक्य | বাক্য | جملة | 句子
    hi | exclamation | /haɪ/ | an informal way to say hello | Hi, Tom! How are you? | hola | salut | oi | हाय | হাই | أهلًا | 嗨
    fine | adjective | /faɪn/ | well; OK | I'm fine, thank you. | bien | bien | bem | ठीक | ভালো (আছি) | بخير | 很好
    first name | noun | /ˈfɜːst neɪm/ | the name that is only yours, like Anna or Ali | My first name is Sara. | nombre | prénom | primeiro nome | पहला नाम | প্রথম নাম | الاسم الأول | 名
    surname | noun | /ˈsɜːneɪm/ | your family name, like Smith or Khan | My surname is Khan. | apellido | nom de famille | sobrenome | उपनाम | পদবি | اسم العائلة | 姓
    spell | verb | /spel/ | to say or write the letters of a word in the right order | How do you spell your name? | deletrear | épeler | soletrar | स्पेलिंग बताना | বানান করা | يتهجّى | 拼写
    email | noun | /ˈiːmeɪl/ | a message you send and get on a phone or computer | What's your email address? | correo electrónico | e-mail | e-mail | ईमेल | ইমেইল | بريد إلكتروني | 电子邮件
    address | noun | /əˈdres/ | where you live, or where your emails go | My email address is sam@mail.com. | dirección | adresse | endereço | पता | ঠিকানা | عنوان | 地址
    dot | noun | /dɒt/ | the small mark (.) in an email or web address | It's sam at mail dot com. | punto | point | ponto | डॉट | ডট | نقطة | 点
    double | adjective | /ˈdʌbl/ | two of the same; we say "double N" for "nn" | Anna has a double N. | doble | double | duplo | डबल | ডাবল | مزدوج | 双
    excuse me | exclamation | /ɪkˈskjuːz miː/ | polite words you say to get someone's attention | Excuse me, is this seat free? | perdone | excusez-moi | com licença | माफ़ कीजिए | মাফ করবেন | عفوًا | 打扰一下
    who | pronoun | /huː/ | a question word for a person | Who is that man? | quién | qui | quem | कौन | কে | مَن | 谁
    no | exclamation | /nəʊ/ | a word you say when something is not true or you do not want it | No, thank you. | no | non | não | नहीं | না | لا | 不
  `,
  ),
  ...list(
    "describe",
    "pre-a1",
    `
    nice | adjective | /naɪs/ | good, kind or pleasant | It's a nice city. | agradable | agréable | agradável | बढ़िया | মনোরম | لطيف | 不错的
  `,
  ),
  ...list(
    "people",
    "pre-a1",
    `
    man | noun | /mæn/ | a grown-up male person; plural: men | That man is my teacher. | hombre | homme | homem | आदमी | পুরুষ | رجل | 男人
    woman | noun | /ˈwʊmən/ | a grown-up female person; plural: women | That woman is a doctor. | mujer | femme | mulher | औरत | মহিলা | امرأة | 女人
    neighbour | noun | /ˈneɪbə/ | a person who lives next to you or near you | This is Mr Ito, my neighbour. | vecino / vecina | voisin / voisine | vizinho / vizinha | पड़ोसी | প্রতিবেশী | جار | 邻居
    husband | noun | /ˈhʌzbənd/ | the man someone is married to | This is my husband, Paulo. | esposo | mari | marido | पति | স্বামী | زوج | 丈夫
    wife | noun | /waɪf/ | the woman someone is married to; plural: wives | This is my wife, Mei. | esposa | femme | esposa | पत्नी | স্ত্রী | زوجة | 妻子
  `,
  ),
  ...list(
    "work",
    "pre-a1",
    `
    doctor | noun | /ˈdɒktə/ | a person whose job is to help people who are ill | Dr Ahmed is my doctor. | médico / médica | médecin | médico / médica | डॉक्टर | ডাক্তার | طبيب | 医生
  `,
  ),
  ...list(
    "places",
    "pre-a1",
    `
    shop | noun | /ʃɒp/ | a place where you buy things | The shop is open. | tienda | magasin | loja | दुकान | দোকান | متجر | 商店
    city | noun | /ˈsɪti/ | a big town | Cairo is a big city. | ciudad | ville | cidade | शहर | শহর | مدينة | 城市
    country | noun | /ˈkʌntri/ | a land like Brazil, India or Japan | India is a big country. | país | pays | país | देश | দেশ | بلد | 国家
  `,
  ),
  ...list(
    "things",
    "pre-a1",
    `
    cup | noun | /kʌp/ | a small round thing with a handle that you drink from | A cup of tea, please. | taza | tasse | xícara | कप | কাপ | فنجان | 杯子
    seat | noun | /siːt/ | a place where you can sit, for example on a bus | Is this seat free? | asiento | place | assento | सीट | আসন | مقعد | 座位
  `,
  ),
  ...list(
    "home",
    "pre-a1",
    `
    bed | noun | /bed/ | the thing you sleep on | It's late. I'm going to bed. | cama | lit | cama | बिस्तर | বিছানা | سرير | 床
    chair | noun | /tʃeə/ | a seat for one person, with a back and four legs | Sit on this chair, please. | silla | chaise | cadeira | कुर्सी | চেয়ার | كرسي | 椅子
  `,
  ),
  ...list(
    "animals",
    "pre-a1",
    `
    cat | noun | /kæt/ | a small animal with soft fur that people often keep at home | My cat is black. | gato | chat | gato | बिल्ली | বিড়াল | قطة | 猫
  `,
  ),
  ...list(
    "time",
    "pre-a1",
    `
    afternoon | noun | /ˌɑːftəˈnuːn/ | the part of the day from 12 o'clock to about 6 o'clock | Good afternoon, everyone! | tarde | après-midi | tarde | दोपहर | বিকেল | بعد الظهر | 下午
    evening | noun | /ˈiːvnɪŋ/ | the part of the day from about 6 o'clock until night | See you this evening! | tarde / noche | soir | noite | शाम | সন্ধ্যা | مساء | 晚上
    night | noun | /naɪt/ | the time when it is dark and people sleep | Good night! Sleep well. | noche | nuit | noite | रात | রাত | ليل | 夜晚
    late | adjective | /leɪt/ | after the right time | Sorry, I'm late! | tarde | en retard | atrasado | देर से | দেরিতে | متأخر | 迟到
  `,
  ),
  ...list(
    "verbs",
    "pre-a1",
    `
    see | verb | /siː/ | to notice something with your eyes; past: saw | Can you see the cat? | ver | voir | ver | देखना | দেখা | يرى | 看见
    meet | verb | /miːt/ | to see and talk to someone, often for the first time; past: met | Nice to meet you! | conocer | rencontrer | conhecer | मिलना | দেখা করা | يلتقي | 见面
  `,
  ),
];
