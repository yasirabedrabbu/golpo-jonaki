export type Place = 'courtyard' | 'room' | 'school' | 'river' | 'paddy' | 'road' | 'shop' | 'field';
export type Time = 'dawn' | 'day' | 'evening' | 'night';
export type Scene = {start: number; place: Place; time: Time; past: boolean; cast: string[]; seated?: string[]; rain?: boolean};

const S = (start: number, place: Place, time: Time, past: boolean, cast: string, seated = '', rain = false): Scene =>
  ({start, place, time, past, cast: cast.split(' '), seated: seated.split(' '), rain});

export const SCENES: Record<number, Scene[]> = {
  1: [S(1,'room','day',false,'mitu dadu','dadu'), S(9,'school','day',true,'montu rafiq'), S(17,'room','day',false,'mitu dadu','dadu'),
      S(20,'room','night',true,'montu rafiq'), S(29,'road','night',true,'rafiq'), S(30,'room','evening',false,'mitu dadu','dadu')],
  2: [S(1,'road','day',true,'boltu guard'), S(3,'courtyard','day',true,'boltu rahima'), S(13,'road','day',true,'boltu guard'),
      S(29,'river','evening',true,'boltu majhi'), S(40,'courtyard','evening',true,'boltu rahima')],
  3: [S(1,'courtyard','day',true,'gedu tuni felu'), S(22,'room','night',true,'tuni_ma tuni'), S(31,'courtyard','night',true,'gedu tuni felu')],
  4: [S(1,'room','night',true,'raju jorina'), S(24,'room','night',true,'raju jorina sohel'), S(38,'courtyard','dawn',true,'jorina')],
  5: [S(1,'river','day',true,'felu kalu moyna'), S(22,'river','night',true,'felu kalu moyna'), S(33,'river','dawn',true,'felu kalu moyna')],
  6: [S(1,'courtyard','day',true,'potol amena'), S(6,'courtyard','evening',true,'potol amena jamil','potol jamil')],
  7: [S(1,'river','day',false,'roni kalu_old salma'), S(11,'river','evening',true,'kalu_young mother_1971',''),
      S(18,'river','evening',false,'roni kalu_old salma')],
  8: [S(1,'room','day',false,'nabil'), S(5,'courtyard','day',false,'nabil farida'), S(12,'paddy','day',true,'asad'),
      S(17,'courtyard','day',false,'nabil farida'), S(20,'paddy','evening',true,'asad'), S(21,'courtyard','evening',false,'nabil farida','farida'),
      S(30,'paddy','evening',true,'asad','',true), S(31,'courtyard','evening',false,'nabil farida')],
  9: [S(1,'courtyard','day',true,'tuni gedu'), S(14,'courtyard','day',true,'tuni gedu tuni_ma'),
      S(26,'courtyard','evening',true,'tuni gedu tuni_ma'), S(32,'courtyard','evening',true,'tuni gedu tuni_ma rashed')],
  10: [S(1,'field','day',false,'golu coach siam'), S(14,'field','evening',true,'badal_young'), S(18,'field','day',false,'golu coach siam')],
  11: [S(1,'shop','day',true,'haru laddu'), S(12,'shop','day',true,'haru laddu rabeya')],
  12: [S(1,'room','day',false,'mitu dadu','dadu'), S(7,'road','day',false,'mitu dadu babul')],
};

/** [line, sound] */
export const SFX: Record<number, [number, string][]> = {
  1: [[1,'page'],[11,'cow'],[20,'crickets'],[27,'knock']],
  2: [[1,'boots'],[2,'heartbeat'],[21,'honk'],[34,'splash']],
  3: [[1,'static'],[12,'thud'],[24,'static'],[26,'static']],
  4: [[1,'crickets'],[5,'rimshot'],[16,'rumble'],[24,'knock']],
  5: [[1,'splash'],[23,'splash'],[25,'rumble']],
  6: [[3,'rimshot'],[24,'heartbeat']],
  7: [[1,'splash'],[12,'splash'],[19,'heartbeat']],
  8: [[2,'page'],[11,'page']],
  9: [[27,'cheer'],[30,'thud']],
  10: [[33,'thud'],[34,'cheer']],
  11: [[1,'rimshot'],[6,'cheer'],[25,'page']],
  12: [[20,'thud'],[21,'rimshot']],
};

export const KEYWORDS: Record<number, string[]> = {
  1: ['খাতা','স্যার','স্বাধীন','লেখা'], 2: ['ডিম','ওষুধ','আব্বা','সাহস'], 3: ['রেডিও','খবর','সত্যি','সাহস'],
  4: ['আলো','হারিকেন','ভাত','মা'], 5: ['ভয়','সাহস','নৌকা'], 6: ['ভাত','রতন','হাঁড়ি','মা'],
  7: ['ভাড়া','নূপুর','কথা'], 8: ['চিঠি','আসাদ','তেঁতুল'], 9: ['পতাকা','স্বাধীন','লাল','রাশেদ'],
  10: ['গোল','খেল','স্বপ্ন'], 11: ['মিষ্টি','স্বাধীন','রাশিদ','ঋণ'], 12: ['যুদ্ধ','দেশ','লেখা','স্বাধীন'],
};

export const CTA: Record<number, string> = {
  1: 'তোমার প্রিয় শিক্ষকের নাম কমেন্টে লেখো', 2: 'আজ কাকে ছোট একটা সাহায্য করবে? লেখো',
  3: 'যাচাই করে কথা ছড়াও। একমত হলে শেয়ার করো', 4: 'কে ডাকল? পরের অংশ চাইলে কমেন্টে “আলো” লেখো',
  5: 'কোন ভয়টা তুমি আজ পার হবে?', 6: 'আজ মাকে জিজ্ঞেস করো, খেয়েছ?',
  7: 'তোমার পরিবারের একাত্তরের গল্প কী?', 8: 'যার সাথে রাগ করে আছো, আজ একটা মেসেজ দাও',
  9: 'কমেন্টে লেখো, জয় বাংলা', 10: 'যে বন্ধু হাল ছেড়ে দিচ্ছে, তাকে পাঠাও',
  11: 'এই বিজয় দিবসে কার মুখে হাসি ফোটাবে?', 12: 'একটা প্রতিজ্ঞা কমেন্টে লেখো',
};