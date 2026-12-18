// Unit 10 · Work and study: the words its lessons add to the first release's word list.
// One word per line: word | part of speech | IPA | definition | example | es | fr | pt | hi | bn | ar | zh
import { words as list } from "../word-kit.ts";

export const words = [
  ...list(
    "work",
    "a1",
    `
    nurse | noun | /nɜːs/ | a person who looks after people who are ill, often in a hospital | My sister is a nurse. She works at night. | enfermero | infirmier | enfermeiro | नर्स | নার্স | ممرض | 护士
    farmer | noun | /ˈfɑːmə/ | a person who grows food or keeps animals on a farm | The farmer has fifty cows. | agricultor | agriculteur | agricultor | किसान | কৃষক | مزارع | 农民
    driver | noun | /ˈdraɪvə/ | a person who drives a car, a bus or a taxi | My father is a bus driver. | conductor | chauffeur | motorista | ड्राइवर | চালক | سائق | 司机
    pilot | noun | /ˈpaɪlət/ | a person who flies a plane | She's a pilot. She flies to Dubai every week. | piloto | pilote | piloto | पायलट | পাইলট | طيار | 飞行员
    police officer | noun | /pəˈliːs ɒfɪsə/ | a person who works for the police | A police officer helps people in the street. | agente de policía | policier | policial | पुलिस अधिकारी | পুলিশ কর্মকর্তা | شرطي | 警察
    shop assistant | noun | /ˈʃɒp əsɪstənt/ | a person who helps customers in a shop; US: salesclerk | The shop assistant is very friendly. | dependiente | vendeur | vendedor | दुकान सहायक | দোকানের কর্মী | بائع | 售货员
    receptionist | noun | /rɪˈsepʃənɪst/ | a person who welcomes people at a hotel or an office | The receptionist gives us the key to our room. | recepcionista | réceptionniste | recepcionista | रिसेप्शनिस्ट | অভ্যর্থনাকারী | موظف الاستقبال | 接待员
    manager | noun | /ˈmænɪdʒə/ | a person who runs a shop, a team or a company | I'd like to speak to the manager, please. | gerente | directeur | gerente | प्रबंधक | ব্যবস্থাপক | مدير | 经理
    boss | noun | /bɒs/ | the person at work who tells you what to do | My boss is very kind. | jefe | patron | chefe | बॉस | বস | رئيس العمل | 老板
    colleague | noun | /ˈkɒliːɡ/ | a person you work with | I have lunch with my colleagues. | compañero de trabajo | collègue | colega | सहकर्मी | সহকর্মী | زميل | 同事
    company | noun | /ˈkʌmpəni/ | a business that makes or sells things | She works for a big company. | empresa | entreprise | empresa | कंपनी | কোম্পানি | شركة | 公司
    factory | noun | /ˈfæktəri/ | a building where people make things with machines | My uncle works in a car factory. | fábrica | usine | fábrica | कारख़ाना | কারখানা | مصنع | 工厂
    break | noun | /breɪk/ | a short time when you stop working or studying | We have a coffee break at eleven. | descanso | pause | intervalo | अवकाश | বিরতি | استراحة | 休息
    full-time | adjective | /ˌfʊl ˈtaɪm/ | working all week, about 35 to 40 hours | I have a full-time job. | a tiempo completo | à temps plein | em tempo integral | पूर्णकालिक | পূর্ণকালীন | بدوام كامل | 全职的
    part-time | adjective | /ˌpɑːt ˈtaɪm/ | working only some hours or days of the week | She has a part-time job in a café. | a tiempo parcial | à temps partiel | de meio período | अंशकालिक | খণ্ডকালীন | بدوام جزئي | 兼职的
    subject | noun | /ˈsʌbdʒɪkt/ | something you study at school, like maths or history | My favourite subject is science. | asignatura | matière | matéria | विषय | বিষয় | مادة دراسية | 科目
    maths | noun | /mæθs/ | the study of numbers; US: math | I'm good at maths. | matemáticas | maths | matemática | गणित | গণিত | الرياضيات | 数学
    science | noun | /ˈsaɪəns/ | the study of the natural world, like plants, animals and stars | We have science on Tuesdays. | ciencias | sciences | ciências | विज्ञान | বিজ্ঞান | العلوم | 科学
    history | noun | /ˈhɪstri/ | the study of the past | I love history. It's really interesting. | historia | histoire | história | इतिहास | ইতিহাস | التاريخ | 历史
    art | noun | /ɑːt/ | drawing, painting and other ways of making beautiful things | Art is my favourite subject. | arte | art | arte | कला | শিল্পকলা | الفن | 美术
    class | noun | /klɑːs/ | a group of students who learn together, or the time when they learn | There are twenty students in my class. | clase | classe | turma, aula | कक्षा | ক্লাস | صف | 班，课
    exam | noun | /ɪɡˈzæm/ | an important test at school or university | I have an English exam tomorrow. | examen | examen | prova | परीक्षा | পরীক্ষা | امتحان | 考试
    pass | verb | /pɑːs/ | to do well in an exam or a test | I want to pass my exam! | aprobar | réussir | passar | पास होना | পাস করা | ينجح | 通过
    send | verb | /send/ | to make an email, a letter or a message go to someone | Can you send me the photos? | enviar | envoyer | enviar | भेजना | পাঠানো | يرسل | 发送
    receive | verb | /rɪˈsiːv/ | to get something that someone sends you | I receive a lot of emails every day. | recibir | recevoir | receber | प्राप्त करना | পাওয়া | يستلم | 收到
    reply | verb | /rɪˈplaɪ/ | to answer an email, a letter or a message | Please reply to this email by Friday. | responder | répondre | responder | जवाब देना | উত্তর দেওয়া | يرد | 回复
    attach | verb | /əˈtætʃ/ | to add a file or a photo to an email | I attach the photos to this email. | adjuntar | joindre | anexar | संलग्न करना | সংযুক্ত করা | يرفق | 附上
    regards | noun | /rɪˈɡɑːdz/ | a polite way to end an email: Best regards, Kind regards | Best regards, Anna. | saludos | cordialement | atenciosamente | सादर | শুভেচ্ছান্তে | مع التحية | 此致
    online | adverb | /ˌɒnˈlaɪn/ | on the internet | I buy my train tickets online. | en línea | en ligne | on-line | ऑनलाइन | অনলাইনে | عبر الإنترنت | 在线
  `,
  ),
  ...list(
    "basics",
    "a1",
    `
    not | adverb | /nɒt/ | the word that makes a sentence negative | I'm not hungry. | no | ne … pas | não | नहीं | না | ليس | 不
    yet | adverb | /jet/ | until now, in negatives and questions | I'm not ready yet. | todavía | encore | ainda | अभी तक | এখনও | بعد | 还
    form | noun | /fɔːm/ | a paper or a web page with spaces where you write information | Please fill in this form. | formulario | formulaire | formulário | फ़ॉर्म | ফর্ম | استمارة | 表格
    date of birth | noun | /ˌdeɪt əv ˈbɜːθ/ | the day, month and year when you were born | What's your date of birth? | fecha de nacimiento | date de naissance | data de nascimento | जन्म तिथि | জন্ম তারিখ | تاريخ الميلاد | 出生日期
    postcode | noun | /ˈpəʊstkəʊd/ | the letters and numbers at the end of an address; US: zip code | What's your postcode? | código postal | code postal | código postal | पिन कोड | পোস্টকোড | الرمز البريدي | 邮政编码
    male | adjective | /meɪl/ | a man or a boy | Please write M for male or F for female. | masculino | masculin | masculino | पुरुष | পুরুষ | ذكر | 男性
    female | adjective | /ˈfiːmeɪl/ | a woman or a girl | Is the doctor male or female? | femenino | féminin | feminino | महिला | মহিলা | أنثى | 女性
    capital letter | noun | /ˌkæpɪtl ˈletə/ | a big letter, like A, B or C | Names start with a capital letter. | mayúscula | majuscule | letra maiúscula | बड़ा अक्षर | বড় হাতের অক্ষর | حرف كبير | 大写字母
    sign | verb | /saɪn/ | to write your name in your own way, for example on a form | Please sign here. | firmar | signer | assinar | हस्ताक्षर करना | সই করা | يوقّع | 签字
    signature | noun | /ˈsɪɡnətʃə/ | your name written in your own way | Write your signature at the bottom. | firma | signature | assinatura | हस्ताक्षर | স্বাক্ষর | توقيع | 签名
    hold on | phrase | /ˌhəʊld ˈɒn/ | wait a short time, often on the phone | Hold on, please. I'll get her. | espere un momento | ne quittez pas | aguarde um momento | ज़रा रुकिए | একটু ধরুন | انتظر لحظة | 请稍等
    wrong number | phrase | /ˌrɒŋ ˈnʌmbə/ | a phone number that is not the one you want | Sorry, you have the wrong number. | número equivocado | faux numéro | número errado | ग़लत नंबर | ভুল নম্বর | رقم خاطئ | 打错号码
  `,
  ),
  ...list(
    "verbs",
    "a1",
    `
    move | verb | /muːv/ | to go to live in a new place | We want to move to a bigger flat. | mudarse | déménager | mudar-se | घर बदलना | বাসা বদলানো | ينتقل | 搬家
    miss | verb | /mɪs/ | to feel sad because someone is far away; also: to be too late for a bus or train | I miss my family. | echar de menos | manquer à | sentir falta de | याद करना | মিস করা | يشتاق إلى | 想念
    call | verb | /kɔːl/ | to phone someone | I call my mother every Sunday. | llamar | appeler | ligar | फ़ोन करना | ফোন করা | يتصل | 打电话
    call back | verb | /ˌkɔːl ˈbæk/ | to phone someone again, or phone someone who called you | Can you call me back later? | devolver la llamada | rappeler | retornar a ligação | वापस फ़ोन करना | ফিরতি ফোন করা | يعاود الاتصال | 回电话
  `,
  ),
  ...list(
    "places",
    "a1",
    `
    market | noun | /ˈmɑːkɪt/ | a place where people buy and sell food and other things, often outside | I buy fruit at the market. | mercado | marché | feira | बाज़ार | বাজার | سوق | 市场
  `,
  ),
  ...list(
    "describe",
    "a1",
    `
    fresh | adjective | /freʃ/ | (food) made or picked a short time ago | I buy fresh vegetables every Saturday. | fresco | frais | fresco | ताज़ा | তাজা | طازج | 新鲜的
    different | adjective | /ˈdɪfrənt/ | not the same | My new city is very different from my home town. | diferente | différent | diferente | अलग | ভিন্ন | مختلف | 不同的
  `,
  ),
  ...list(
    "things",
    "a1",
    `
    message | noun | /ˈmesɪdʒ/ | words that you send to someone, or leave for them | Can I leave a message? | mensaje | message | mensagem | संदेश | বার্তা | رسالة | 留言
  `,
  ),
  ...list(
    "time",
    "a1",
    `
    later | adverb | /ˈleɪtə/ | at a time after now | See you later! | más tarde | plus tard | mais tarde | बाद में | পরে | لاحقًا | 稍后
  `,
  ),
];
