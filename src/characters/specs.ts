export type Build = 'thin' | 'normal' | 'strong' | 'heavy';
export type Hair = 'short' | 'buzz' | 'bald' | 'halfbald' | 'braids' | 'topknot' | 'bun'
  | 'curly' | 'messy' | 'side' | 'ghomta';
export type Top = 'shirt' | 'panjabi' | 'vest' | 'sari' | 'frock' | 'hoodie' | 'jacket' | 'jersey';
export type Bottom = 'lungi' | 'trousers' | 'shorts' | 'rolled' | 'sari' | 'frock';
export type Extra = 'shawl' | 'gamchaNeck' | 'gamchaHead' | 'gamchaShoulder' | 'bangles' | 'spatula'
  | 'lantern' | 'doll' | 'phone' | 'bag' | 'earphones' | 'bicycle' | 'rickshaw' | 'stick'
  | 'crutch' | 'whistle' | 'pencil' | 'singara' | 'baby' | 'anklet' | 'headband';

export type Spec = {
  id: string; name: string; age: number; build: Build; skin: string;
  hair: Hair; hairColor: string; top: Top; topColor: string;
  bottom: Bottom; bottomColor: string; shoes?: string;
  beard?: boolean; moustache?: string; glasses?: 'round' | 'thick' | 'sun' | 'thin';
  hunch?: number; height?: number; check?: boolean; torn?: boolean; extras?: Extra[];
};

const BLACK = '#1d1714', GREY = '#8d8a86', WHITE = '#e9e7e2';
const S1 = '#c98f65', S2 = '#b57b52', S3 = '#9c6541', S4 = '#d8a67c';

export const SPECS: Spec[] = [
  {id:'mitu',name:'মিতু',age:10,build:'thin',skin:S4,hair:'braids',hairColor:BLACK,top:'frock',topColor:'#f2c21b',bottom:'frock',bottomColor:'#f2c21b',shoes:'#f7f7f2'},
  {id:'dadu',name:'দাদু',age:78,build:'normal',skin:S1,hair:'halfbald',hairColor:WHITE,beard:true,moustache:WHITE,glasses:'round',top:'panjabi',topColor:'#efe3c2',bottom:'lungi',bottomColor:'#5d7486',check:true,hunch:12,shoes:'#6b4a31',extras:['shawl']},
  {id:'montu',name:'ছোট মন্টু',age:10,build:'thin',skin:S1,hair:'short',hairColor:BLACK,top:'shirt',topColor:'#f4f2ec',bottom:'shorts',bottomColor:'#4a5568'},
  {id:'rafiq',name:'রফিক স্যার',age:30,build:'thin',height:730,skin:S1,hair:'side',hairColor:BLACK,glasses:'thick',top:'shirt',topColor:'#f7f5ef',bottom:'trousers',bottomColor:'#202024',shoes:'#2a201a'},
  {id:'kalu_young',name:'তরুণ কালু',age:30,build:'strong',skin:S3,hair:'short',hairColor:BLACK,moustache:BLACK,top:'vest',topColor:'#d9d4c8',bottom:'lungi',bottomColor:'#2f5d9b',extras:['gamchaShoulder']},
  {id:'boltu',name:'বল্টু',age:12,build:'heavy',skin:S2,hair:'buzz',hairColor:BLACK,top:'vest',topColor:'#3f6fa8',torn:true,bottom:'shorts',bottomColor:'#222226',extras:['gamchaShoulder']},
  {id:'rahima',name:'রহিমা বু',age:40,build:'strong',skin:S2,hair:'ghomta',hairColor:BLACK,top:'sari',topColor:'#3d7a4a',bottom:'sari',bottomColor:'#3d7a4a',extras:['bangles']},
  {id:'guard',name:'পাহারাদার',age:35,build:'strong',height:735,skin:S2,hair:'short',hairColor:BLACK,moustache:BLACK,top:'shirt',topColor:'#a89566',bottom:'trousers',bottomColor:'#8f7d52',shoes:'#241c16'},
  {id:'majhi',name:'মাঝি',age:60,build:'normal',skin:S3,hair:'halfbald',hairColor:WHITE,beard:true,moustache:WHITE,top:'vest',topColor:'#cfc8b8',bottom:'lungi',bottomColor:'#54606b',check:true,hunch:6,extras:['gamchaNeck']},
  {id:'gedu',name:'গেদু চাচা',age:55,build:'thin',skin:S2,hair:'halfbald',hairColor:GREY,moustache:GREY,top:'vest',topColor:'#f5f3ee',bottom:'lungi',bottomColor:'#2e5fa3',extras:['pencil']},
  {id:'tuni',name:'টুনি',age:8,build:'thin',skin:S1,hair:'topknot',hairColor:BLACK,top:'frock',topColor:'#c9362f',bottom:'frock',bottomColor:'#c9362f'},
  {id:'tuni_ma',name:'টুনির মা',age:32,build:'thin',skin:S1,hair:'ghomta',hairColor:BLACK,top:'sari',topColor:'#a9c6da',bottom:'sari',bottomColor:'#a9c6da'},
  {id:'felu',name:'ফেলু',age:18,build:'thin',height:700,skin:S2,hair:'messy',hairColor:BLACK,top:'shirt',topColor:'#7b9a8c',check:true,bottom:'rolled',bottomColor:'#5b5348'},
  {id:'raju',name:'রাজু',age:9,build:'thin',skin:S2,hair:'curly',hairColor:BLACK,top:'shirt',topColor:'#3f8a55',bottom:'shorts',bottomColor:'#a3905f'},
  {id:'jorina',name:'দাদি',age:65,build:'normal',height:580,skin:S1,hair:'bun',hairColor:GREY,top:'sari',topColor:'#f3f1ea',bottom:'sari',bottomColor:'#f3f1ea',hunch:8,extras:['lantern']},
  {id:'sohel',name:'সোহেল',age:20,build:'normal',skin:S3,hair:'short',hairColor:BLACK,top:'vest',topColor:'#bdb6a6',bottom:'lungi',bottomColor:'#47586a',check:true,extras:['gamchaHead']},
  {id:'kalu',name:'কালু মাঝি',age:60,build:'strong',skin:S3,hair:'short',hairColor:WHITE,beard:true,moustache:WHITE,top:'vest',topColor:'#d5cfc0',bottom:'lungi',bottomColor:'#2a558e',extras:['gamchaShoulder']},
  {id:'moyna',name:'ময়না',age:7,build:'thin',skin:S4,hair:'short',hairColor:BLACK,top:'frock',topColor:'#7d55a8',bottom:'frock',bottomColor:'#7d55a8',extras:['doll']},
  {id:'amena',name:'আমেনা',age:45,build:'heavy',skin:S2,hair:'ghomta',hairColor:BLACK,top:'sari',topColor:'#7a4b32',bottom:'sari',bottomColor:'#7a4b32',extras:['spatula']},
  {id:'potol',name:'পটল',age:20,build:'thin',skin:S2,hair:'messy',hairColor:BLACK,top:'shirt',topColor:'#b9a78d',torn:true,bottom:'lungi',bottomColor:'#6e6a5c'},
  {id:'jamil',name:'জামিল',age:22,build:'normal',height:730,skin:S2,hair:'short',hairColor:BLACK,top:'vest',topColor:'#9d9584',bottom:'trousers',bottomColor:'#4d4a42',extras:['gamchaNeck']},
  {id:'kalu_old',name:'কালু চাচা',age:85,build:'thin',skin:S3,hair:'halfbald',hairColor:WHITE,beard:true,moustache:WHITE,top:'panjabi',topColor:'#d8d2c4',bottom:'lungi',bottomColor:'#38506e',hunch:18,extras:['gamchaNeck']},
  {id:'mother_1971',name:'মা',age:28,build:'thin',skin:S1,hair:'ghomta',hairColor:BLACK,top:'sari',topColor:'#b98f6a',bottom:'sari',bottomColor:'#b98f6a',extras:['baby','anklet']},
  {id:'roni',name:'রনি',age:22,build:'normal',skin:S4,hair:'messy',hairColor:'#b5542d',glasses:'sun',top:'hoodie',topColor:'#6b4fa0',bottom:'trousers',bottomColor:'#2d3a4f',shoes:'#eeeeee',extras:['phone']},
  {id:'salma',name:'সালমা',age:55,build:'normal',skin:S1,hair:'bun',hairColor:'#4a4440',glasses:'thin',top:'sari',topColor:'#2f5f9e',bottom:'sari',bottomColor:'#2f5f9e',shoes:'#5a4030',extras:['bag']},
  {id:'nabil',name:'নাবিল',age:16,build:'thin',skin:S4,hair:'side',hairColor:BLACK,top:'shirt',topColor:'#eef3f8',bottom:'trousers',bottomColor:'#27406b',shoes:'#222222',extras:['bicycle','earphones']},
  {id:'farida',name:'ফরিদা',age:72,build:'normal',height:590,skin:S1,hair:'ghomta',hairColor:WHITE,glasses:'thick',top:'sari',topColor:'#f4f2ec',bottom:'sari',bottomColor:'#f4f2ec',hunch:9},
  {id:'asad',name:'আসাদ',age:21,build:'normal',skin:S2,hair:'messy',hairColor:BLACK,top:'shirt',topColor:'#9b8a5c',bottom:'trousers',bottomColor:'#4b4636',shoes:'#2c2219'},
  {id:'rashed',name:'রাশেদ',age:20,build:'thin',skin:S2,hair:'short',hairColor:BLACK,top:'shirt',topColor:'#8f8158',bottom:'trousers',bottomColor:'#57503c',extras:['stick']},
  {id:'coach',name:'কোচ',age:72,build:'normal',skin:S2,hair:'short',hairColor:WHITE,moustache:WHITE,top:'jacket',topColor:'#1f4e79',bottom:'trousers',bottomColor:'#1d2633',shoes:'#e8e8e8',hunch:4,extras:['crutch','whistle']},
  {id:'badal_young',name:'তরুণ বাদল',age:17,build:'strong',skin:S2,hair:'short',hairColor:BLACK,top:'vest',topColor:'#d8432f',bottom:'shorts',bottomColor:'#f0ede4'},
  {id:'siam',name:'সিয়াম',age:14,build:'thin',height:520,skin:S1,hair:'side',hairColor:BLACK,top:'jersey',topColor:'#f2c318',bottom:'shorts',bottomColor:'#26344d',shoes:'#333333'},
  {id:'golu',name:'গোলু',age:14,build:'heavy',skin:S4,hair:'short',hairColor:BLACK,top:'jersey',topColor:'#2b8c6f',bottom:'shorts',bottomColor:'#26344d',shoes:'#333333',extras:['singara']},
  {id:'haru',name:'হারু',age:50,build:'heavy',skin:S1,hair:'bald',hairColor:GREY,moustache:BLACK,top:'vest',topColor:'#f2efe6',bottom:'lungi',bottomColor:'#ddd6c3',extras:['pencil']},
  {id:'laddu',name:'লাড্ডু',age:10,build:'normal',skin:S2,hair:'buzz',hairColor:'#4b3b32',top:'shirt',topColor:'#d9774a',bottom:'shorts',bottomColor:'#545a46'},
  {id:'rabeya',name:'রাবেয়া',age:35,build:'thin',skin:S1,hair:'ghomta',hairColor:BLACK,top:'sari',topColor:'#f5f3ee',bottom:'sari',bottomColor:'#f5f3ee'},
  {id:'babul',name:'বাবুল',age:40,build:'normal',skin:S3,hair:'short',hairColor:BLACK,moustache:BLACK,top:'vest',topColor:'#3565a5',bottom:'lungi',bottomColor:'#4f6b4a',check:true,extras:['headband','rickshaw']},
];

export const getSpec = (id: string): Spec => {
  const s = SPECS.find((x) => x.id === id);
  if (!s) throw new Error(`Missing character rig: "${id}"`);
  return s;
};

export const metrics = (s: Spec) => {
  const h = s.height ?? (s.age <= 8 ? 430 : s.age <= 10 ? 470 : s.age <= 14 ? 550 : s.age <= 18 ? 650 : 700);
  const r = h * (s.age <= 12 ? 0.098 : 0.076);
  const w = h * 0.115 * {thin: 0.85, normal: 1, strong: 1.15, heavy: 1.28}[s.build];
  return {h, r, w, headY: -h + r, neckY: -h + 2 * r, shoulderY: -h + 2 * r + h * 0.035, hipY: -h * 0.46};
};