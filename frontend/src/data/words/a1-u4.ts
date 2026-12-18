// Unit 4 · Being and having: the words its lessons add to the first release's word list.
// One word per line: word | part of speech | IPA | definition | example | es | fr | pt | hi | bn | ar | zh
import { words as list } from "../word-kit.ts";

export const words = [
  ...list(
    "health",
    "a1",
    `
    hungry | adjective | /ˈhʌŋɡri/ | wanting to eat | I'm hungry. Let's eat! | con hambre | qui a faim | com fome | भूखा | ক্ষুধার্ত | جائع | 饿的
    ill | adjective | /ɪl/ | not well; sick | He isn't at school today. He's ill. | enfermo | malade | doente | बीमार | অসুস্থ | مريض | 生病的
    sad | adjective | /sæd/ | not happy | Why are you sad? | triste | triste | triste | उदास | দুঃখী | حزين | 难过的
  `,
  ),
  ...list(
    "work",
    "a1",
    `
    chef | noun | /ʃef/ | a person whose job is to cook in a restaurant | My brother is a chef. | cocinero | cuisinier | cozinheiro | रसोइया | রাঁধুনি | طاهٍ | 厨师
    engineer | noun | /ˌendʒɪˈnɪə/ | a person whose job is to plan and build machines, roads or bridges | My father is an engineer. | ingeniero | ingénieur | engenheiro | इंजीनियर | প্রকৌশলী | مهندس | 工程师
    artist | noun | /ˈɑːtɪst/ | a person who paints, draws or makes art | She is an artist. | artista | artiste | artista | कलाकार | শিল্পী | فنان | 艺术家
    university | noun | /ˌjuːnɪˈvɜːsəti/ | a place where people study after they finish school | My sister is at university. | universidad | université | universidade | विश्वविद्यालय | বিশ্ববিদ্যালয় | جامعة | 大学
  `,
  ),
  ...list(
    "time",
    "a1",
    `
    early | adjective | /ˈɜːli/ | before the usual or planned time | We aren't late. We're early! | temprano | en avance | cedo | जल्दी | আগে | مبكر | 早的
    hour | noun | /ˈaʊə/ | sixty minutes | The class is one hour long. | hora | heure | hora | घंटा | ঘণ্টা | ساعة | 小时
    sun | noun | /sʌn/ | the big hot star in the sky that gives us light | The sun is very hot today. | sol | soleil | sol | सूरज | সূর্য | شمس | 太阳
    moon | noun | /muːn/ | the round thing that shines in the sky at night | Look at the moon! | luna | lune | lua | चाँद | চাঁদ | قمر | 月亮
  `,
  ),
  ...list(
    "describe",
    "a1",
    `
    ready | adjective | /ˈredi/ | prepared to do something | Are you ready? Let's go. | listo | prêt | pronto | तैयार | প্রস্তুত | جاهز | 准备好的
    fast | adjective | /fɑːst/ | moving or doing something quickly | She has a fast car. | rápido | rapide | rápido | तेज़ | দ্রুত | سريع | 快的
    slow | adjective | /sləʊ/ | not fast | The bus is very slow today. | lento | lent | lento | धीमा | ধীর | بطيء | 慢的
    very | adverb | /ˈveri/ | a word that makes an adjective stronger | It's very hot today. | muy | très | muito | बहुत | খুব | جدًا | 很
  `,
  ),
  ...list(
    "countries",
    "a1",
    `
    nationality | noun | /ˌnæʃəˈnæləti/ | the country you belong to, said as Brazilian, Chinese and so on | What's your nationality? — I'm Indian. | nacionalidad | nationalité | nacionalidade | राष्ट्रीयता | জাতীয়তা | جنسية | 国籍
    language | noun | /ˈlæŋɡwɪdʒ/ | the words people speak and write, like English or Arabic | What languages do you speak? | idioma | langue | língua | भाषा | ভাষা | لغة | 语言
    Spanish | adjective, noun | /ˈspænɪʃ/ | from Spain; also the language of Spain and most of Latin America | She's Spanish. She speaks Spanish and English. | español | espagnol | espanhol | स्पेनिश | স্প্যানিশ | إسباني / الإسبانية | 西班牙的 / 西班牙语
    French | adjective, noun | /frentʃ/ | from France; also the language of France and other countries | They speak French in Canada too. | francés | français | francês | फ़्रेंच | ফরাসি | فرنسي / الفرنسية | 法国的 / 法语
    Portuguese | adjective, noun | /ˌpɔːtʃʊˈɡiːz/ | from Portugal; also the language of Portugal and Brazil | People in Brazil speak Portuguese. | portugués | portugais | português | पुर्तगाली | পর্তুগিজ | برتغالي / البرتغالية | 葡萄牙的 / 葡萄牙语
    Arabic | noun | /ˈærəbɪk/ | the language of Egypt, Saudi Arabia and many other countries | I speak Arabic and a little English. | árabe | arabe | árabe | अरबी | আরবি | العربية | 阿拉伯语
    Chinese | adjective, noun | /ˌtʃaɪˈniːz/ | from China; also the language of China | My friend is Chinese. She's from Beijing. | chino | chinois | chinês | चीनी | চীনা | صيني / الصينية | 中国的 / 中文
    Hindi | noun | /ˈhɪndi/ | one of the main languages of India | Ravi speaks Hindi and English. | hindi | hindi | híndi | हिंदी | হিন্দি | الهندية | 印地语
    Bengali | noun | /beŋˈɡɔːli/ | the language of Bangladesh and parts of India | People in Bangladesh speak Bengali. | bengalí | bengali | bengali | बांग्ला | বাংলা | البنغالية | 孟加拉语
  `,
  ),
  ...list(
    "people",
    "a1",
    `
    baby | noun | /ˈbeɪbi/ | a very young child | The baby is sleeping. | bebé | bébé | bebê | शिशु | শিশু | رضيع | 婴儿
  `,
  ),
  ...list(
    "things",
    "a1",
    `
    box | noun | /bɒks/ | a container with flat sides, often made of paper or wood | Put the books in the box. | caja | boîte | caixa | डिब्बा | বাক্স | صندوق | 盒子
    laptop | noun | /ˈlæptɒp/ | a small computer that you can carry | My laptop is in my bag. | portátil | ordinateur portable | notebook | लैपटॉप | ল্যাপটপ | حاسوب محمول | 笔记本电脑
    camera | noun | /ˈkæmərə/ | a thing you use to take photos | Is this your camera? | cámara | appareil photo | câmera | कैमरा | ক্যামেরা | كاميرا | 相机
  `,
  ),
  ...list(
    "travel",
    "a1",
    `
    car | noun | /kɑː/ | a vehicle with four wheels that you drive | I don't have a car. | coche | voiture | carro | कार | গাড়ি | سيارة | 汽车
    bike | noun | /baɪk/ | a bicycle: a vehicle with two wheels that you ride | I go to school by bike. | bicicleta | vélo | bicicleta | साइकिल | সাইকেল | دراجة | 自行车
    passport | noun | /ˈpɑːspɔːt/ | an official book with your photo that you need to travel to other countries | Don't forget your passport! | pasaporte | passeport | passaporte | पासपोर्ट | পাসপোর্ট | جواز سفر | 护照
  `,
  ),
  ...list(
    "home",
    "a1",
    `
    shower | noun | /ˈʃaʊə/ | a place where you wash your body under running water | I have a shower every morning. | ducha | douche | chuveiro | शावर | শাওয়ার | دش | 淋浴
  `,
  ),
  ...list(
    "basics",
    "a1",
    `
    whose | pronoun | /huːz/ | a question word to ask which person something belongs to | Whose bag is this? | de quién | à qui | de quem | किसका | কার | لمن | 谁的
    mine | pronoun | /maɪn/ | the one that belongs to me | This pen is mine. | mío | à moi | meu | मेरा | আমার | لي | 我的
    yours | pronoun | /jɔːz/ | the one that belongs to you | Is this coat yours? | tuyo | à toi | seu | आपका | আপনার | لك | 你的
  `,
  ),
];
