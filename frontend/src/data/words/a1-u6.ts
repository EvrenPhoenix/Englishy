// Unit 6 · Out and about: the words its lessons add to the first release's word list.
// One word per line: word | part of speech | IPA | definition | example | es | fr | pt | hi | bn | ar | zh
import { words as list } from "../word-kit.ts";

export const words = [
  ...list(
    "places",
    "a1",
    `
    post office | noun | /ˈpəʊst ɒfɪs/ | a place where you send letters and parcels | Is there a post office near here? | oficina de correos | bureau de poste | correios | डाकघर | ডাকঘর | مكتب البريد | 邮局
    restaurant | noun | /ˈrestrɒnt/ | a place where you pay to sit and eat a meal | We often eat at an Indian restaurant. | restaurante | restaurant | restaurante | रेस्टोरेंट | রেস্তোরাঁ | مطعم | 餐馆
    museum | noun | /mjuˈziːəm/ | a building where you can see old or interesting things | The museum is open every day. | museo | musée | museu | संग्रहालय | জাদুঘর | متحف | 博物馆
    cinema | noun | /ˈsɪnəmə/ | a place where you go to watch films; US: movie theater | Is there a cinema in your town? | cine | cinéma | cinema | सिनेमाघर | সিনেমা হল | سينما | 电影院
    street | noun | /striːt/ | a road in a town, with houses or shops | I live on Green Street. | calle | rue | rua | गली | রাস্তা | شارع | 街道
    road | noun | /rəʊd/ | a hard way for cars between places | Be careful when you cross the road. | carretera | route | estrada | सड़क | সড়ক | طريق | 路
    corner | noun | /ˈkɔːnə/ | the place where two streets meet | The café is on the corner. | esquina | coin | esquina | कोना | মোড় | ناصية | 拐角
    bridge | noun | /brɪdʒ/ | something built over a river or a road so that people can cross it | Walk over the bridge. | puente | pont | ponte | पुल | সেতু | جسر | 桥
    river | noun | /ˈrɪvə/ | a long line of water that goes to the sea | We walk along the river. | río | fleuve | rio | नदी | নদী | نهر | 河
    square | noun | /skweə/ | an open place in a town with buildings around it | Let's meet in the main square. | plaza | place | praça | चौक | চত্বর | ساحة | 广场
    building | noun | /ˈbɪldɪŋ/ | a house, school, office or other place with walls and a roof | The bank is in a tall building. | edificio | bâtiment | prédio | इमारत | ভবন | مبنى | 建筑
    centre | noun | /ˈsentə/ | the middle of a place; US: center | The museum is in the city centre. | centro | centre | centro | केंद्र | কেন্দ্র | مركز | 中心
    under | preposition | /ˈʌndə/ | below something | The cat is under the bed. | debajo de | sous | debaixo de | के नीचे | নিচে | تحت | 在…下面
    next to | preposition | /ˈnekst tə/ | beside; very near | The bank is next to the café. | al lado de | à côté de | ao lado de | के बगल में | পাশে | بجانب | 在…旁边
    between | preposition | /bɪˈtwiːn/ | in the space in the middle of two things | The pharmacy is between the bank and the café. | entre | entre | entre | के बीच | মাঝখানে | بين | 在…之间
    behind | preposition | /bɪˈhaɪnd/ | at the back of | The park is behind the school. | detrás de | derrière | atrás de | के पीछे | পেছনে | خلف | 在…后面
    in front of | preposition | /ɪn ˈfrʌnt əv/ | near the front of something, facing it | The bus stop is in front of the hotel. | delante de | devant | em frente de | के सामने | সামনে | أمام | 在…前面
    opposite | preposition | /ˈɒpəzɪt/ | on the other side, often across a street | The bank is opposite the station. | enfrente de | en face de | do outro lado de | सामने वाली तरफ़ | উল্টো দিকে | مقابل | 在…对面
  `,
  ),
  ...list(
    "travel",
    "a1",
    `
    traffic lights | noun | /ˈtræfɪk laɪts/ | red, yellow and green lights that tell cars when to stop and go | Turn right at the traffic lights. | semáforo | feux | semáforo | ट्रैफ़िक लाइट | ট্রাফিক লাইট | إشارة المرور | 红绿灯
    turn | verb | /tɜːn/ | to change direction | Turn left at the bank. | girar | tourner | virar | मुड़ना | বাঁক নেওয়া | ينعطف | 转弯
    straight on | adverb | /streɪt ˈɒn/ | forward, without turning; US: straight ahead | Go straight on for two minutes. | todo recto | tout droit | sempre em frente | सीधे | সোজা | إلى الأمام مباشرة | 一直往前
    cross | verb | /krɒs/ | to go from one side to the other | Cross the road at the traffic lights. | cruzar | traverser | atravessar | पार करना | পার হওয়া | يعبر | 穿过
    far | adjective | /fɑː/ | a long way away | Is it far? — No, it's very near. | lejos | loin | longe | दूर | দূরে | بعيد | 远
    near | preposition | /nɪə/ | not far from | Is there a bank near here? | cerca de | près de | perto de | के पास | কাছে | قريب من | 在…附近
    walk | verb | /wɔːk/ | to move on your feet | I walk to work every day. | caminar | marcher | caminhar | पैदल चलना | হাঁটা | يمشي | 走路
    taxi | noun | /ˈtæksi/ | a car with a driver that you pay to take you somewhere | Let's take a taxi. | taxi | taxi | táxi | टैक्सी | ট্যাক্সি | سيارة أجرة | 出租车
    plane | noun | /pleɪn/ | a vehicle with wings that flies | The plane leaves at ten. | avión | avion | avião | हवाई जहाज़ | বিমান | طائرة | 飞机
    boat | noun | /bəʊt/ | a small ship that travels on water | We go to the island by boat. | barco | bateau | barco | नाव | নৌকা | قارب | 船
    underground | noun | /ˈʌndəɡraʊnd/ | trains that go under a city; London: the Tube; US: subway | I go to work on the underground. | metro | métro | metrô | मेट्रो | মেট্রো | مترو الأنفاق | 地铁
    take | verb | /teɪk/ | to use a bus, a train or a taxi to travel; past: took | We take the bus to school. | tomar | prendre | pegar | लेना | ধরা | يركب | 乘
    get off | phrasal verb | /ɡet ˈɒf/ | to leave a bus or a train | Get off at the next stop. | bajarse | descendre | descer | उतरना | নামা | ينزل | 下车
    ride | verb | /raɪd/ | to sit on a bike or a horse and make it move; past: rode | I ride my bike to school. | montar | faire du vélo | andar de | चलाना | চালানো | يركب | 骑
    stop | noun | /stɒp/ | a place where a bus or a train stops for people | Get off the bus at the third stop. | parada | arrêt | parada | स्टॉप | স্টপ | موقف | 站
    single | noun | /ˈsɪŋɡl/ | a ticket for one way only; US: one-way | A single to York, please. | billete de ida | aller simple | passagem de ida | एक तरफ़ का टिकट | একমুখী টিকিট | تذكرة ذهاب | 单程票
    return | noun | /rɪˈtɜːn/ | a ticket to go there and come back; US: round-trip | A return ticket to Leeds, please. | billete de ida y vuelta | aller-retour | ida e volta | आने-जाने का टिकट | যাওয়া-আসার টিকিট | تذكرة ذهاب وعودة | 往返票
    platform | noun | /ˈplætfɔːm/ | the place in a station where you get on and off a train | The train leaves from platform 4. | andén | quai | plataforma | प्लेटफ़ॉर्म | প্ল্যাটফর্ম | رصيف | 站台
    journey | noun | /ˈdʒɜːni/ | travelling from one place to another | How long is the journey? | viaje | trajet | viagem | सफ़र | যাত্রা | رحلة | 旅程
    passenger | noun | /ˈpæsɪndʒə/ | a person who travels in a bus, train, plane or car but does not drive it | The train has two hundred passengers. | pasajero | passager | passageiro | यात्री | যাত্রী | راكب | 乘客
    next | adjective | /nekst/ | coming straight after this one | When's the next train? | próximo | prochain | próximo | अगला | পরের | التالي | 下一个
    map | noun | /mæp/ | a drawing of an area that shows its streets, rivers and places | Can I have a map of the city? | mapa | plan | mapa | नक़्शा | মানচিত্র | خريطة | 地图
    tourist | noun | /ˈtʊərɪst/ | a person who visits a place on holiday | The city is full of tourists in summer. | turista | touriste | turista | पर्यटक | পর্যটক | سائح | 游客
  `,
  ),
  ...list(
    "people",
    "a1",
    `
    adult | noun | /ˈædʌlt/ | a grown-up person, not a child | One adult and two children, please. | adulto | adulte | adulto | वयस्क | প্রাপ্তবয়স্ক | بالغ | 成人
  `,
  ),
  ...list(
    "things",
    "a1",
    `
    entrance | noun | /ˈentrəns/ | the door or place where you go in | The entrance is on the left. | entrada | entrée | entrada | प्रवेश द्वार | প্রবেশপথ | مدخل | 入口
    exit | noun | /ˈeksɪt/ | the door or place where you go out | Where's the exit? | salida | sortie | saída | निकास | প্রস্থানপথ | مخرج | 出口
    toilet | noun | /ˈtɔɪlət/ | a room with a toilet in it; US: restroom | Where are the toilets, please? | baño | toilettes | banheiro | शौचालय | টয়লেট | دورة المياه | 洗手间
    lift | noun | /lɪft/ | a small room that takes people up and down in a building; US: elevator | Take the lift to the fifth floor. | ascensor | ascenseur | elevador | लिफ़्ट | লিফট | مصعد | 电梯
    stairs | noun | /steəz/ | steps that go from one floor of a building to another | The lift is out of order. Use the stairs. | escaleras | escalier | escada | सीढ़ियाँ | সিঁড়ি | درج | 楼梯
    floor | noun | /flɔː/ | one level of a building; also the part of a room you walk on | My office is on the third floor. | piso | étage | andar | मंज़िल | তলা | طابق | 楼层
    information | noun | /ˌɪnfəˈmeɪʃn/ | facts about something | Where's the tourist information office? | información | informations | informação | जानकारी | তথ্য | معلومات | 信息
    photo | noun | /ˈfəʊtəʊ/ | a picture made with a camera | Can I take a photo? | foto | photo | foto | फ़ोटो | ছবি | صورة | 照片
  `,
  ),
  ...list(
    "verbs",
    "a1",
    `
    push | verb | /pʊʃ/ | to move something away from you | Push the door to open it. | empujar | pousser | empurrar | धकेलना | ঠেলা | يدفع | 推
    pull | verb | /pʊl/ | to move something towards you | Pull the door, don't push it! | tirar | tirer | puxar | खींचना | টানা | يسحب | 拉
    show | verb | /ʃəʊ/ | to let someone see something | Could you show me on the map? | mostrar | montrer | mostrar | दिखाना | দেখানো | يُري | 给…看
  `,
  ),
  ...list(
    "basics",
    "a1",
    `
    sure | exclamation | /ʃʊə/ | yes; I'm happy to | Can I sit here? — Sure. | claro | d’accord | claro | ज़रूर | নিশ্চয়ই | طبعًا | 当然可以
    of course | phrase | /əv ˈkɔːs/ | yes, certainly | Can I have a map? — Of course. Here you are. | por supuesto | bien sûr | com certeza | बेशक | অবশ্যই | بالطبع | 当然
  `,
  ),
];
