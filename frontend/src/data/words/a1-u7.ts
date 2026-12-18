// Unit 7 · Food and shopping: the words its lessons add to the first release's word list.
// One word per line: word | part of speech | IPA | definition | example | es | fr | pt | hi | bn | ar | zh
import { words as list } from "../word-kit.ts";

export const words = [
  ...list(
    "food",
    "a1",
    `
    meat | noun | /miːt/ | food from an animal, like chicken or beef | I don't eat meat. | carne | viande | carne | मांस | মাংস | لحم | 肉
    potato | noun | /pəˈteɪtəʊ/ | a round vegetable that grows under the ground | Do you want potatoes or rice? | patata | pomme de terre | batata | आलू | আলু | بطاطس | 土豆
    tomato | noun | /təˈmɑːtəʊ/ | a soft red fruit that you eat as a vegetable | I put tomatoes in my salad. | tomate | tomate | tomate | टमाटर | টমেটো | طماطم | 西红柿
    carrot | noun | /ˈkærət/ | a long orange vegetable | Rabbits love carrots. | zanahoria | carotte | cenoura | गाजर | গাজর | جزر | 胡萝卜
    onion | noun | /ˈʌnjən/ | a round vegetable with a strong taste and smell | Cut the onion into small pieces. | cebolla | oignon | cebola | प्याज़ | পেঁয়াজ | بصل | 洋葱
    cheese | noun | /tʃiːz/ | a yellow or white food made from milk | I'd like a cheese sandwich, please. | queso | fromage | queijo | चीज़ | পনির | جبن | 奶酪
    pasta | noun | /ˈpæstə/ | an Italian food made from flour, water and eggs | We have pasta for dinner on Fridays. | pasta | pâtes | massa | पास्ता | পাস্তা | معكرونة | 意大利面
    soup | noun | /suːp/ | a hot liquid food made from vegetables or meat | This tomato soup is very good. | sopa | soupe | sopa | सूप | স্যুপ | حساء | 汤
    banana | noun | /bəˈnɑːnə/ | a long yellow fruit | I have a banana for breakfast. | plátano | banane | banana | केला | কলা | موز | 香蕉
    sugar | noun | /ˈʃʊɡə/ | something white and sweet that you put in tea or cakes | Do you take sugar in your coffee? | azúcar | sucre | açúcar | चीनी | চিনি | سكر | 糖
    salt | noun | /sɔːlt/ | something white that you put on food to give it more taste | Can you pass the salt, please? | sal | sel | sal | नमक | লবণ | ملح | 盐
    butter | noun | /ˈbʌtə/ | a yellow food made from milk that you put on bread | I'd like some bread and butter. | mantequilla | beurre | manteiga | मक्खन | মাখন | زبدة | 黄油
    oil | noun | /ɔɪl/ | a liquid from plants that you use for cooking | Put some oil in the pan. | aceite | huile | óleo | तेल | তেল | زيت | 油
    delicious | adjective | /dɪˈlɪʃəs/ | very good to eat | This cake is delicious! | delicioso | délicieux | delicioso | स्वादिष्ट | সুস্বাদু | لذيذ | 美味的
    sweet | adjective | /swiːt/ | with a taste like sugar | I don't like sweet drinks. | dulce | sucré | doce | मीठा | মিষ্টি | حلو | 甜的
    spicy | adjective | /ˈspaɪsi/ | with a hot, strong taste, like chilli | Do you like spicy food? | picante | épicé | apimentado | तीखा | ঝাল | حار | 辣的
    chocolate | noun | /ˈtʃɒklət/ | a sweet brown food made from cocoa | My favourite snack is chocolate. | chocolate | chocolat | chocolate | चॉकलेट | চকলেট | شوكولاتة | 巧克力
    cake | noun | /keɪk/ | a sweet food made from flour, eggs and sugar | We have cake on my birthday. | pastel | gâteau | bolo | केक | কেক | كعكة | 蛋糕
    ice cream | noun | /ˌaɪs ˈkriːm/ | a very cold sweet food made from milk | Two chocolate ice creams, please. | helado | glace | sorvete | आइसक्रीम | আইসক্রিম | مثلجات | 冰淇淋
    vegetarian | noun | /ˌvedʒəˈteəriən/ | a person who doesn't eat meat or fish | I'm a vegetarian, so no chicken for me. | vegetariano | végétarien | vegetariano | शाकाहारी | নিরামিষভোজী | نباتي | 素食者
    menu | noun | /ˈmenjuː/ | a list of the food and drinks in a café or restaurant | Can I see the menu, please? | menú | menu | cardápio | मेनू | মেনু | قائمة الطعام | 菜单
    sandwich | noun | /ˈsænwɪtʃ/ | two pieces of bread with food between them | I'd like a cheese sandwich, please. | sándwich | sandwich | sanduíche | सैंडविच | স্যান্ডউইচ | شطيرة | 三明治
    salad | noun | /ˈsæləd/ | cold vegetables, often with oil or other things on them | Can I have a green salad, please? | ensalada | salade | salada | सलाद | সালাদ | سلطة | 沙拉
    bill | noun | /bɪl/ | a paper that says how much you must pay in a café or restaurant; US: check | Could we have the bill, please? | cuenta | addition | conta | बिल | বিল | الفاتورة | 账单
    packet | noun | /ˈpækɪt/ | a small paper or plastic box or bag for food | Can I have a packet of biscuits? | paquete | paquet | pacote | पैकेट | প্যাকেট | عبوة | 一包
    tin | noun | /tɪn/ | a closed metal box for food; US: can | I need a tin of tomatoes. | lata | boîte de conserve | lata | डिब्बा | টিন | علبة معدنية | 罐头
    jar | noun | /dʒɑː/ | a glass box for food, like jam or honey | There's a jar of honey in the cupboard. | tarro | pot | pote | मर्तबान | বয়াম | مرطبان | 罐子
    slice | noun | /slaɪs/ | a thin, flat piece cut from bread, cake or meat | Can I have a slice of cake? | rebanada | tranche | fatia | स्लाइस | স্লাইস | شريحة | 一片
    piece | noun | /piːs/ | a part of something | Would you like a piece of chocolate? | trozo | morceau | pedaço | टुकड़ा | টুকরো | قطعة | 一块
    glass | noun | /ɡlɑːs/ | a cup made of glass, for cold drinks | A glass of water, please. | vaso | verre | copo | गिलास | গ্লাস | كأس | 玻璃杯
  `,
  ),
  ...list(
    "home",
    "a1",
    `
    fridge | noun | /frɪdʒ/ | a machine in the kitchen that keeps food cold | The milk is in the fridge. | nevera | frigo | geladeira | फ्रिज | ফ্রিজ | ثلاجة | 冰箱
    pan | noun | /pæn/ | a round metal pot for cooking, often with a long handle | Put the pan on the cooker. | cazo | casserole | panela | पतीला | প্যান | قدر | 锅
    bowl | noun | /bəʊl/ | a deep round dish for soup or cereal | I'd like a bowl of soup. | cuenco | bol | tigela | कटोरा | বাটি | وعاء | 碗
    spoon | noun | /spuːn/ | a small thing that you eat soup with | Can I have a spoon, please? | cuchara | cuillère | colher | चम्मच | চামচ | ملعقة | 勺子
    plate | noun | /pleɪt/ | a flat round dish that you put food on | Put the cake on a plate. | plato | assiette | prato | प्लेट | প্লেট | طبق | 盘子
  `,
  ),
  ...list(
    "basics",
    "a1",
    `
    some | determiner | /sʌm/ | a number or an amount of something, but not exact | There's some milk in the fridge. | algo de, unos | du, des | um pouco de, alguns | कुछ | কিছু | بعض | 一些
    any | determiner | /ˈeni/ | used in questions and negatives for an amount | Is there any bread? | algún, ningún | du, pas de | algum, nenhum | कोई, कुछ | কোনো | أي | 任何
    would like | phrase | /wʊd ˈlaɪk/ | a polite way to say want: I'd like … | I'd like a coffee, please. | me gustaría | je voudrais | eu gostaria | मैं … चाहूँगा | আমি … চাই | أود | 我想要
  `,
  ),
  ...list(
    "places",
    "a1",
    `
    café @cafe | noun | /ˈkæfeɪ/ | a small place where you can buy drinks and simple food | Let's meet at the café at ten. | cafetería | café | café | कैफ़े | ক্যাফে | مقهى | 咖啡馆
  `,
  ),
  ...list(
    "work",
    "a1",
    `
    waiter | noun | /ˈweɪtə/ | a person who brings food and drinks to your table in a restaurant | The waiter brings us the menu. | camarero | serveur | garçom | वेटर | ওয়েটার | نادل | 服务员
  `,
  ),
  ...list(
    "people",
    "a1",
    `
    customer | noun | /ˈkʌstəmə/ | a person who buys things in a shop | The shop is full of customers. | cliente | client | cliente | ग्राहक | ক্রেতা | زبون | 顾客
  `,
  ),
  ...list(
    "clothes",
    "a1",
    `
    size | noun | /saɪz/ | how big something is, like small, medium or large | What size are you? — Medium. | talla | taille | tamanho | साइज़ | মাপ | مقاس | 尺码
    try on | verb | /ˌtraɪ ˈɒn/ | to put on clothes in a shop to see if they are OK | Can I try on these jeans? | probarse | essayer | experimentar | पहनकर देखना | পরে দেখা | يجرب | 试穿
  `,
  ),
  ...list(
    "describe",
    "a1",
    `
    favourite | adjective | /ˈfeɪvərɪt/ | liked more than all the others; US: favorite | Pizza is my favourite food. | favorito | préféré | favorito | पसंदीदा | প্রিয় | المفضل | 最喜欢的
    medium | adjective | /ˈmiːdiəm/ | not big and not small; in the middle | I'd like a medium coffee, please. | mediano | moyen | médio | मध्यम | মাঝারি | متوسط | 中等的
    large | adjective | /lɑːdʒ/ | big | Do you have this T-shirt in large? | grande | grand | grande | बड़ा | বড় | كبير | 大的
  `,
  ),
  ...list(
    "things",
    "a1",
    `
    present | noun | /ˈpreznt/ | something that you give to a person, for example on a birthday | This is a present for you. | regalo | cadeau | presente | उपहार | উপহার | هدية | 礼物
  `,
  ),
  ...list(
    "numbers",
    "a1",
    `
    kilo | noun | /ˈkiːləʊ/ | 1,000 grams | A kilo of apples, please. | kilo | kilo | quilo | किलो | কেজি | كيلو | 公斤
    litre | noun | /ˈliːtə/ | a measure for liquids, 1,000 millilitres; US: liter | I drink two litres of water every day. | litro | litre | litro | लीटर | লিটার | لتر | 升
    pay | verb | /peɪ/ | to give money for something | Can I pay by card? | pagar | payer | pagar | भुगतान करना | পরিশোধ করা | يدفع | 付钱
    cost | verb | /kɒst/ | to have a price | How much does it cost? — It costs £5. | costar | coûter | custar | कीमत होना | দাম হওয়া | يكلف | 价钱为
    cash | noun | /kæʃ/ | money in coins and notes | Can I pay in cash? | efectivo | espèces | dinheiro em espécie | नकद | নগদ | نقد | 现金
    card | noun | /kɑːd/ | a small plastic card from the bank that you use to pay | I'd like to pay by card. | tarjeta | carte | cartão | कार्ड | কার্ড | بطاقة | 银行卡
    change | noun | /tʃeɪndʒ/ | the money you get back when you pay too much | Here's your change: two pounds. | cambio | monnaie | troco | बाकी पैसे | ফেরত টাকা | الباقي | 找零
    coin | noun | /kɔɪn/ | a small round piece of metal money | I have some coins for the bus. | moneda | pièce | moeda | सिक्का | কয়েন | عملة معدنية | 硬币
    note @banknote | noun | /nəʊt/ | a piece of paper money; US: bill | Can you change a twenty-pound note? | billete | billet | nota | नोट | নোট | ورقة نقدية | 纸币
    receipt | noun | /rɪˈsiːt/ | a piece of paper that shows what you paid | Can I have a receipt, please? | recibo | reçu | recibo | रसीद | রসিদ | إيصال | 收据
  `,
  ),
  ...list(
    "verbs",
    "a1",
    `
    order | verb | /ˈɔːdə/ | to ask for food or drink in a café or restaurant | Are you ready to order? | pedir | commander | pedir | ऑर्डर करना | অর্ডার করা | يطلب | 点菜
    look for | verb | /ˈlʊk fɔː/ | to try to find something | I'm looking for a black jacket. | buscar | chercher | procurar | ढूँढना | খোঁজা | يبحث عن | 寻找
    cut | verb | /kʌt/ | to make something into pieces with a knife | Cut the bread, please. | cortar | couper | cortar | काटना | কাটা | يقطع | 切
    mix | verb | /mɪks/ | to put things together and move them round | Mix the eggs and the sugar. | mezclar | mélanger | misturar | मिलाना | মেশানো | يخلط | 混合
    add | verb | /æd/ | to put something with other things | Add some salt to the soup. | añadir | ajouter | adicionar | डालना | যোগ করা | يضيف | 加
    boil | verb | /bɔɪl/ | to cook something in very hot water | Boil the pasta for ten minutes. | hervir | faire bouillir | ferver | उबालना | সেদ্ধ করা | يغلي | 煮
  `,
  ),
];
