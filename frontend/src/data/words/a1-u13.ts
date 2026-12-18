// Unit 13 · Plans and the future: the words its lessons add to the first release's word list.
// One word per line: word | part of speech | IPA | definition | example | es | fr | pt | hi | bn | ar | zh
import { words as list } from "../word-kit.ts";

export const words = [
  ...list(
    "time",
    "a1",
    `
    future | noun | /ˈfjuːtʃə/ | the time after now | What are your plans for the future? | futuro | avenir | futuro | भविष्य | ভবিষ্যৎ | المستقبل | 未来
    one day | phrase | /ˌwʌn ˈdeɪ/ | at some time in the future, but you don't know when | One day I'm going to visit Japan. | algún día | un jour | um dia | एक दिन | একদিন | يومًا ما | 总有一天
    the day after tomorrow | phrase | /ðə ˌdeɪ ˌɑːftə təˈmɒrəʊ/ | two days after today | The day after tomorrow is my birthday! | pasado mañana | après-demain | depois de amanhã | परसों | পরশু | بعد غد | 后天
    diary | noun | /ˈdaɪəri/ | a small book where you write your plans for each day | I wrote the meeting in my diary. | agenda | agenda | agenda | डायरी | ডায়েরি | مفكرة | 日程本
    calendar | noun | /ˈkælɪndə/ | a page or an app that shows the days, weeks and months of the year | Put the date in your calendar. | calendario | calendrier | calendário | कैलेंडर | ক্যালেন্ডার | تقويم | 日历
    on time | phrase | /ɒn ˈtaɪm/ | at the right time; not late | The train arrived on time. | a tiempo | à l’heure | na hora | समय पर | সময়মতো | في الموعد | 准时
  `,
  ),
  ...list(
    "basics",
    "a1",
    `
    will | modal verb | /wɪl/ | used to talk about the future; I'll = I will, won't = will not | I think it will rain tomorrow. | (futuro) hablaré = I will speak | (futur) je parlerai = I will speak | (futuro) falarei = I will speak | -गा / -गी (करूँगा) | -ব (করব) | سوف | 将，会
    maybe | adverb | /ˈmeɪbi/ | perhaps; it's possible, but you aren't sure | Maybe I'll come, but I'm not sure. | quizás | peut-être | talvez | शायद | হয়তো | ربما | 也许
    probably | adverb | /ˈprɒbəbli/ | almost sure; very possible | It will probably rain this afternoon. | probablemente | probablement | provavelmente | संभवतः | সম্ভবত | على الأرجح | 很可能
    shall | modal verb | /ʃæl/ | used to suggest something: Shall we…? = Do you want to…? | Shall we meet at seven? | ¿…? (sugerencia: ¿Quedamos a las siete?) | on…? (proposition : On se voit à sept heures ?) | vamos…? (sugestão) | क्या हम…? (सुझाव) | চলো…? (প্রস্তাব) | هل نـ…؟ (اقتراح) | …好吗？（建议）
    instead | adverb | /ɪnˈsted/ | in the place of another person or thing | I don't like coffee. Can I have tea instead? | en su lugar | à la place | em vez disso | इसकी जगह | এর বদলে | بدلًا من ذلك | 代替
    anyway | adverb | /ˈeniweɪ/ | used to change the subject, or to finish a conversation | Anyway, I have to go now. See you! | en fin | bref | enfim | ख़ैर | যাই হোক | على أي حال | 总之
    take care | exclamation | /ˌteɪk ˈkeə/ | a friendly way to say goodbye | Bye, Anna! Take care! | cuídate | prends soin de toi | se cuida | अपना ख़याल रखना | ভালো থেকো | اعتنِ بنفسك | 保重
    congratulations | exclamation | /kənˌɡrætʃuˈleɪʃnz/ | what you say when someone has good news | You passed your exam? Congratulations! | enhorabuena | félicitations | parabéns | बधाई हो | অভিনন্দন | تهانينا | 恭喜
    dream | noun | /driːm/ | something you really want to do or have in your life | My dream is to open a small café. | sueño | rêve | sonho | सपना | স্বপ্ন | حلم | 梦想
  `,
  ),
  ...list(
    "places",
    "a1",
    `
    outside | preposition | /ˌaʊtˈsaɪd/ | not in a building, but near it | Let's meet outside the cinema. | fuera de | devant, dehors | do lado de fora | बाहर | বাইরে | خارج | 外面
  `,
  ),
  ...list(
    "verbs",
    "a1",
    `
    plan | noun | /plæn/ | something you decide to do; (verb) to decide what you are going to do | What are your plans for the weekend? | plan | projet | plano | योजना | পরিকল্পনা | خطة | 计划
    decide | verb | /dɪˈsaɪd/ | to choose what to do | We decided to go to Spain this summer. | decidir | décider | decidir | फ़ैसला करना | সিদ্ধান্ত নেওয়া | يقرر | 决定
    hope | verb | /həʊp/ | to want something to happen, and think it can happen | I hope to see you soon. | esperar (desear) | espérer | ter esperança | उम्मीद करना | আশা করা | يأمل | 希望
    save | verb | /seɪv/ | to keep money to use later | I'm saving money for a new bike. | ahorrar | économiser | economizar | बचत करना | সঞ্চয় করা | يدّخر | 存钱
    cancel | verb | /ˈkænsl/ | to say that something you planned is not going to happen | They cancelled the match because of the rain. | cancelar | annuler | cancelar | रद्द करना | বাতিল করা | يلغي | 取消
    text | verb | /tekst/ | to send a written message by phone; (noun) the message | I'll text you when I arrive. | mandar un mensaje | envoyer un texto | mandar mensagem | मैसेज करना | মেসেজ পাঠানো | يرسل رسالة نصية | 发短信
    book @book-verb | verb | /bʊk/ | to arrange to have a seat, a room or a ticket for a later time | I booked a table for two at eight. | reservar | réserver | reservar | बुक करना | বুক করা | يحجز | 预订
    travel | verb | /ˈtrævl/ | to go from one place to another, often far | I love travelling by train. | viajar | voyager | viajar | यात्रा करना | ভ্রমণ করা | يسافر | 旅行
    check in | phrasal verb | /ˌtʃek ˈɪn/ | to tell people at an airport or a hotel that you are there | We checked in at the hotel at three. | registrarse | s’enregistrer | fazer o check-in | चेक-इन करना | চেক-ইন করা | يسجّل الوصول | 办理登记手续
    celebrate | verb | /ˈselɪbreɪt/ | to do something special for an important day or for good news | How do you celebrate your birthday? | celebrar | fêter | comemorar | जश्न मनाना | উদ্‌যাপন করা | يحتفل | 庆祝
    improve | verb | /ɪmˈpruːv/ | to make something better, or to get better | I want to improve my English. | mejorar | améliorer | melhorar | सुधारना | উন্নতি করা | يحسّن | 提高
    practise | verb | /ˈpræktɪs/ | to do something again and again to get better at it (US: practice) | I practise the piano every day. | practicar | s’entraîner | praticar | अभ्यास करना | অনুশীলন করা | يتمرّن | 练习
    try | verb | /traɪ/ | to work to do something; to do something to see if you like it | Try to read in English every day. | intentar | essayer de | tentar | कोशिश करना | চেষ্টা করা | يحاول | 尝试
  `,
  ),
  ...list(
    "travel",
    "a1",
    `
    flight | noun | /flaɪt/ | a journey on a plane | Our flight leaves at 6:30. | vuelo | vol | voo | उड़ान | ফ্লাইট | رحلة جوية | 航班
    forecast | noun | /ˈfɔːkɑːst/ | what people think the weather will be | The forecast says it will be sunny tomorrow. | pronóstico | prévisions météo | previsão do tempo | मौसम का पूर्वानुमान | আবহাওয়ার পূর্বাভাস | النشرة الجوية | 天气预报
    camping | noun | /ˈkæmpɪŋ/ | sleeping in a tent on holiday: go camping | We went camping by the lake. | acampada | camping | acampamento | कैंपिंग | ক্যাম্পিং | التخييم | 露营
    tent | noun | /tent/ | a small house of cloth that you sleep in when you go camping | We slept in a tent for three nights. | tienda de campaña | tente | barraca | तंबू | তাঁবু | خيمة | 帐篷
  `,
  ),
  ...list(
    "free-time",
    "a1",
    `
    wedding | noun | /ˈwedɪŋ/ | the day when two people get married, and the party after it | My cousin's wedding is in June. | boda | mariage | casamento | शादी | বিয়ের অনুষ্ঠান | حفل زفاف | 婚礼
    festival | noun | /ˈfestɪvl/ | a special day, or a few days, when people celebrate, often with music, food or dance | There's a music festival in the park this weekend. | festival | festival | festival | उत्सव | উৎসব | مهرجان | 节日
    guest | noun | /ɡest/ | a person you invite to your home or to a party | There were twenty guests at the party. | invitado | invité | convidado | मेहमान | অতিথি | ضيف | 客人
    invitation | noun | /ˌɪnvɪˈteɪʃn/ | a card or a message that asks you to come to a party or an event | Thank you for the invitation! | invitación | invitation | convite | निमंत्रण | আমন্ত্রণ | دعوة | 邀请函
    candle | noun | /ˈkændl/ | a stick of wax that gives light when it burns | There were thirty candles on the cake. | vela | bougie | vela | मोमबत्ती | মোমবাতি | شمعة | 蜡烛
    fireworks | noun | /ˈfaɪəwɜːks/ | things that make bright colours and loud noises in the sky at night | We watched the fireworks at midnight. | fuegos artificiales | feux d’artifice | fogos de artifício | आतिशबाज़ी | আতশবাজি | ألعاب نارية | 烟花
    New Year | noun | /ˌnjuː ˈjɪə/ | the start of a new year, on 31 December and 1 January | Happy New Year! | Año Nuevo | Nouvel An | Ano-Novo | नया साल | নতুন বছর | رأس السنة | 新年
  `,
  ),
  ...list(
    "food",
    "a1",
    `
    biscuit | noun | /ˈbɪskɪt/ | a small, flat, sweet food, often eaten with tea (US: cookie) | Would you like a biscuit with your tea? | galleta | biscuit | biscoito | बिस्कुट | বিস্কুট | بسكويت | 饼干
  `,
  ),
  ...list(
    "work",
    "a1",
    `
    dentist | noun | /ˈdentɪst/ | a doctor for your teeth | I'm seeing the dentist on Tuesday. | dentista | dentiste | dentista | दंत चिकित्सक | দাঁতের ডাক্তার | طبيب أسنان | 牙医
    goal | noun | /ɡəʊl/ | something you want to do in the future | My goal is to speak English at work. | objetivo | objectif | objetivo | लक्ष्य | লক্ষ্য | هدف | 目标
    mistake | noun | /mɪˈsteɪk/ | something that is not right | Everyone makes mistakes. | error | erreur | erro | ग़लती | ভুল | خطأ | 错误
    progress | noun | /ˈprəʊɡres/ | getting better, step by step | You're making great progress! | progreso | progrès | progresso | प्रगति | অগ্রগতি | تقدّم | 进步
    level | noun | /ˈlevl/ | how good you are at something, for example A1 or A2 in English | What's your English level? | nivel | niveau | nível | स्तर | স্তর | مستوى | 水平
  `,
  ),
  ...list(
    "describe",
    "a1",
    `
    confident | adjective | /ˈkɒnfɪdənt/ | sure that you can do something well | I feel more confident when I speak English now. | seguro de sí mismo | sûr de soi | confiante | आत्मविश्वासी | আত্মবিশ্বাসী | واثق | 自信的
  `,
  ),
];
