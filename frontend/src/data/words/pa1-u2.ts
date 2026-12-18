// Unit 2 · Numbers, colours and things: the words its lessons add to the first release's word list.
// One word per line: word | part of speech | IPA | definition | example | es | fr | pt | hi | bn | ar | zh
import { words as list } from "../word-kit.ts";

export const words = [
  ...list(
    "numbers",
    "pre-a1",
    `
    one | number | /wʌn/ | the number 1 | I have one brother. | uno | un | um | एक | এক | واحد | 一
    two | number | /tuː/ | the number 2 | I have two cats. | dos | deux | dois | दो | দুই | اثنان | 二
    three | number | /θriː/ | the number 3 | Three coffees, please. | tres | trois | três | तीन | তিন | ثلاثة | 三
    four | number | /fɔː/ | the number 4 | A chair has four legs. | cuatro | quatre | quatro | चार | চার | أربعة | 四
    five | number | /faɪv/ | the number 5 | It's five o'clock. | cinco | cinq | cinco | पाँच | পাঁচ | خمسة | 五
    six | number | /sɪks/ | the number 6 | Six eggs, please. | seis | six | seis | छह | ছয় | ستة | 六
    seven | number | /ˈsevn/ | the number 7 | A week has seven days. | siete | sept | sete | सात | সাত | سبعة | 七
    eight | number | /eɪt/ | the number 8 | Tom is eight years old. | ocho | huit | oito | आठ | আট | ثمانية | 八
    nine | number | /naɪn/ | the number 9 | The shop opens at nine. | nueve | neuf | nove | नौ | নয় | تسعة | 九
    ten | number | /ten/ | the number 10 | Count from one to ten. | diez | dix | dez | दस | দশ | عشرة | 十
    eleven | number | /ɪˈlevn/ | the number 11 | My sister is eleven. | once | onze | onze | ग्यारह | এগারো | أحد عشر | 十一
    twelve | number | /twelv/ | the number 12 | A year has twelve months. | doce | douze | doze | बारह | বারো | اثنا عشر | 十二
    twenty | number | /ˈtwenti/ | the number 20 | I'm twenty years old. | veinte | vingt | vinte | बीस | বিশ | عشرون | 二十
    thirty | number | /ˈθɜːti/ | the number 30 | It's thirty pounds. | treinta | trente | trinta | तीस | ত্রিশ | ثلاثون | 三十
    forty | number | /ˈfɔːti/ | the number 40 | My mother is forty. | cuarenta | quarante | quarenta | चालीस | চল্লিশ | أربعون | 四十
    fifty | number | /ˈfɪfti/ | the number 50 | Fifty dollars, please. | cincuenta | cinquante | cinquenta | पचास | পঞ্চাশ | خمسون | 五十
    hundred | number | /ˈhʌndrəd/ | the number 100 | It's one hundred euros. | cien | cent | cem | सौ | একশো | مئة | 百
    zero | number | /ˈzɪərəʊ/ | the number 0; in phone numbers people often say "oh" | My number starts with zero. | cero | zéro | zero | शून्य | শূন্য | صفر | 零
    number | noun | /ˈnʌmbə/ | a word or sign like 1, 2 or 3; also the numbers you call on a phone | What's your phone number? | número | numéro | número | नंबर | নম্বর | رقم | 号码
    price | noun | /praɪs/ | how much money you pay for something | What's the price of this bag? | precio | prix | preço | कीमत | দাম | سعر | 价格
    pound | noun | /paʊnd/ | money in the UK; £1 is one pound | It's five pounds. | libra | livre | libra | पाउंड | পাউন্ড | جنيه | 英镑
    dollar | noun | /ˈdɒlə/ | money in the USA and some other countries; $1 is one dollar | The book is ten dollars. | dólar | dollar | dólar | डॉलर | ডলার | دولار | 美元
  `,
  ),
  ...list(
    "describe",
    "pre-a1",
    `
    old | adjective | /əʊld/ | having lived or been used for a long time | My cat is old. She's fifteen. | viejo | vieux | velho | बूढ़ा / पुराना | বুড়ো / পুরনো | قديم | 老的 / 旧的
    young | adjective | /jʌŋ/ | not old; in the early part of life | Our teacher is young. | joven | jeune | jovem | जवान | অল্পবয়সী | شاب | 年轻的
    yellow | adjective | /ˈjeləʊ/ | the colour of a banana or the sun | I have a yellow bag. | amarillo | jaune | amarelo | पीला | হলুদ | أصفر | 黄色的
    orange | adjective | /ˈɒrɪndʒ/ | the colour between red and yellow | My cup is orange. | naranja | orange | laranja | नारंगी | কমলা | برتقالي | 橙色的
    purple | adjective | /ˈpɜːpl/ | a colour made from red and blue | She has a purple bag. | morado | violet | roxo | बैंगनी | বেগুনি | بنفسجي | 紫色的
    pink | adjective | /pɪŋk/ | a light red colour | The cup is pink. | rosa | rose | rosa | गुलाबी | গোলাপি | وردي | 粉色的
    brown | adjective | /braʊn/ | the colour of chocolate or coffee | I have brown eyes. | marrón | marron | marrom | भूरा | বাদামি | بني | 棕色的
    black | adjective | /blæk/ | the darkest colour, like the sky at night | My phone is black. | negro | noir | preto | काला | কালো | أسود | 黑色的
    white | adjective | /waɪt/ | the colour of snow or milk | I have a white cup. | blanco | blanc | branco | सफ़ेद | সাদা | أبيض | 白色的
    grey | adjective | /ɡreɪ/ | the colour between black and white; US: gray | The sky is grey today. | gris | gris | cinza | स्लेटी | ধূসর | رمادي | 灰色的
    colour | noun | /ˈkʌlə/ | red, blue and green are colours; US: color | What colour is your bag? | color | couleur | cor | रंग | রং | لون | 颜色
  `,
  ),
  ...list(
    "things",
    "pre-a1",
    `
    mobile | noun | /ˈməʊbaɪl/ | a phone you carry with you; US: cell phone | My mobile is in my bag. | móvil | portable | celular | मोबाइल | মোবাইল | هاتف محمول | 手机
    pen | noun | /pen/ | a thing you write with in ink | This is my pen. | bolígrafo | stylo | caneta | पेन | কলম | قلم | 笔
    bottle | noun | /ˈbɒtl/ | a tall glass or plastic container for drinks | A bottle of water, please. | botella | bouteille | garrafa | बोतल | বোতল | زجاجة | 瓶子
    wallet | noun | /ˈwɒlɪt/ | a small flat case for money and cards | My wallet is in my bag. | cartera | portefeuille | carteira | बटुआ | মানিব্যাগ | محفظة | 钱包
    watch | noun | /wɒtʃ/ | a small clock that you wear on your arm | My watch is new. | reloj | montre | relógio | घड़ी | হাতঘড়ি | ساعة يد | 手表
    glasses | noun | /ˈɡlɑːsɪz/ | two pieces of glass in a frame that help you see better | Where are my glasses? | gafas | lunettes | óculos | चश्मा | চশমা | نظارة | 眼镜
    headphones | noun | /ˈhedfəʊnz/ | a thing you wear on your ears to listen to music | My headphones are black. | auriculares | écouteurs | fones de ouvido | हेडफ़ोन | হেডফোন | سماعات | 耳机
    charger | noun | /ˈtʃɑːdʒə/ | a thing that puts power into your phone | Do you have a phone charger? | cargador | chargeur | carregador | चार्जर | চার্জার | شاحن | 充电器
  `,
  ),
  ...list(
    "work",
    "pre-a1",
    `
    pencil | noun | /ˈpensl/ | a thin wooden thing you write or draw with | Write your name with a pencil. | lápiz | crayon | lápis | पेंसिल | পেন্সিল | قلم رصاص | 铅笔
    desk | noun | /desk/ | a table where you study or work | My book is on the desk. | escritorio | bureau | escrivaninha | डेस्क | ডেস্ক | مكتب | 书桌
    board | noun | /bɔːd/ | a big flat surface on the wall that a teacher writes on | The teacher writes on the board. | pizarra | tableau | quadro | बोर्ड | বোর্ড | سبورة | 黑板
    notebook | noun | /ˈnəʊtbʊk/ | a book with empty pages to write in | Write the new words in your notebook. | cuaderno | cahier | caderno | कॉपी | খাতা | دفتر | 笔记本
    page | noun | /peɪdʒ/ | one side of a sheet of paper in a book | Open your book at page ten. | página | page | página | पन्ना | পৃষ্ঠা | صفحة | 页
  `,
  ),
  ...list(
    "verbs",
    "pre-a1",
    `
    open | verb | /ˈəʊpən/ | to move something so that it is not closed | Open your book, please. | abrir | ouvrir | abrir | खोलना | খোলা | يفتح | 打开
    close | verb | /kləʊz/ | to move something so that it is not open | Close your notebook now. | cerrar | fermer | fechar | बंद करना | বন্ধ করা | يغلق | 关上
    read | verb | /riːd/ | to look at words and understand them; past: read /red/ | Read the sentence, please. | leer | lire | ler | पढ़ना | পড়া | يقرأ | 读
    write | verb | /raɪt/ | to make letters or words with a pen or pencil; past: wrote | Write your name here. | escribir | écrire | escrever | लिखना | লেখা | يكتب | 写
    listen | verb | /ˈlɪsn/ | to give your attention to sounds or words | Listen to the teacher. | escuchar | écouter | ouvir | सुनना | শোনা | يستمع | 听
    look | verb | /lʊk/ | to turn your eyes to see something | Look at page twelve. | mirar | regarder | olhar | देखना | তাকানো | ينظر | 看
  `,
  ),
  ...list(
    "animals",
    "pre-a1",
    `
    animal | noun | /ˈænɪml/ | a living thing that can move, like a dog or a bird | A horse is a big animal. | animal | animal | animal | जानवर | প্রাণী | حيوان | 动物
    pet | noun | /pet/ | an animal that lives with you at home | Do you have a pet? | mascota | animal de compagnie | animal de estimação | पालतू जानवर | পোষা প্রাণী | حيوان أليف | 宠物
    dog | noun | /dɒɡ/ | an animal that many people keep as a pet | My dog is brown and white. | perro | chien | cachorro | कुत्ता | কুকুর | كلب | 狗
    bird | noun | /bɜːd/ | an animal with wings and feathers that can usually fly | The bird is yellow. | pájaro | oiseau | pássaro | चिड़िया | পাখি | طائر | 鸟
    rabbit | noun | /ˈræbɪt/ | a small animal with long ears | I have a white rabbit. | conejo | lapin | coelho | खरगोश | খরগোশ | أرنب | 兔子
    mouse | noun | /maʊs/ | a very small animal with a long tail; plural: mice | One mouse, two mice. | ratón | souris | rato | चूहा | ইঁদুর | فأر | 老鼠
    horse | noun | /hɔːs/ | a big animal that people ride | The horse is black. | caballo | cheval | cavalo | घोड़ा | ঘোড়া | حصان | 马
    cow | noun | /kaʊ/ | a big farm animal that gives milk | Cows give us milk. | vaca | vache | vaca | गाय | গরু | بقرة | 奶牛
  `,
  ),
];
