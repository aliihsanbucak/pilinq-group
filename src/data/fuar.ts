// Akdeniz Tekstil Fuarı duyurusu. Stant/salon belli olunca `stant` doldurulur.
// Bitişten sonra (istemci saatine göre) şerit ve bölüm kendiliğinden gizlenir.
import type { Lang } from "../i18n";

export const FUAR = {
  baslangic: "2027-01-12T10:00:00+03:00",
  bitis: "2027-01-15T23:59:59+03:00",
  stant: "" as string, // ör. "Salon B · Stant 214"
  harita: "https://maps.google.com/?q=Mersin+Yeni%C5%9Fehir+Fuar+Alan%C4%B1",
};

type Metin = {
  serit: string; seritKisa: string; etiket: string; baslik: string; metin: string;
  tarih: string; tarihDeger: string; yer: string; yerDeger: string;
  stant: string; stantYakinda: string; randevu: string; yol: string;
  kalan: (n: number) => string; bugun: string; sesAc: string; sesKapat: string; waMetin: string;
};

export const FUAR_METIN: Record<Lang, Metin> = {
  tr: {
    serit: "Akdeniz Tekstil Fuarı'ndayız · 12–15 Ocak 2027",
    seritKisa: "Akdeniz Tekstil Fuarı · 12–15 Ocak",
    etiket: "Fuar",
    baslik: "Akdeniz Tekstil Fuarı'nda görüşelim",
    metin: "Koleksiyonu yerinde görün, kumaşlara dokunun, numune ve fiyatı birlikte konuşalım. Görüşme saatinizi önceden ayırabilirsiniz.",
    tarih: "Tarih", tarihDeger: "12–15 Ocak 2027",
    yer: "Yer", yerDeger: "Mersin Yenişehir Fuar Alanı",
    stant: "Salon / Stant", stantYakinda: "Yakında açıklanacak",
    randevu: "Görüşme ayarla", yol: "Yol tarifi",
    kalan: (n) => `Fuara ${n} gün kaldı`, bugun: "Fuar devam ediyor, bekliyoruz",
    sesAc: "Sesi aç", sesKapat: "Sesi kapat",
    waMetin: "Merhaba, Akdeniz Tekstil Fuarı'nda standınızda görüşmek istiyorum.",
  },
  en: {
    serit: "Meet us at Akdeniz Textile Fair · 12–15 January 2027",
    seritKisa: "Akdeniz Textile Fair · 12–15 Jan",
    etiket: "Trade fair",
    baslik: "Meet us at Akdeniz Textile Fair",
    metin: "See the collection in person, feel the fabrics and talk samples and pricing with us. You can book a meeting slot in advance.",
    tarih: "Date", tarihDeger: "12–15 January 2027",
    yer: "Venue", yerDeger: "Mersin Yenişehir Fairground",
    stant: "Hall / Stand", stantYakinda: "To be announced",
    randevu: "Book a meeting", yol: "Directions",
    kalan: (n) => `${n} days to the fair`, bugun: "The fair is on — come and see us",
    sesAc: "Unmute", sesKapat: "Mute",
    waMetin: "Hello, I would like to meet you at your stand at Akdeniz Textile Fair.",
  },
  ar: {
    serit: "نلتقي في معرض البحر المتوسط للنسيج · 12–15 يناير 2027",
    seritKisa: "معرض البحر المتوسط للنسيج · 12–15 يناير",
    etiket: "المعرض",
    baslik: "لنلتقِ في معرض البحر المتوسط للنسيج",
    metin: "شاهد المجموعة عن قرب، والمس الأقمشة، وتحدّث معنا عن العينات والأسعار. يمكنك حجز موعد مسبقاً.",
    tarih: "التاريخ", tarihDeger: "12–15 يناير 2027",
    yer: "المكان", yerDeger: "أرض معارض يني شهير، مرسين",
    stant: "القاعة / الجناح", stantYakinda: "سيُعلن قريباً",
    randevu: "احجز موعداً", yol: "الاتجاهات",
    kalan: (n) => `${n} يوماً على المعرض`, bugun: "المعرض قائم الآن، بانتظاركم",
    sesAc: "تشغيل الصوت", sesKapat: "كتم الصوت",
    waMetin: "مرحباً، أود لقاءكم في جناحكم في معرض البحر المتوسط للنسيج.",
  },
  ru: {
    serit: "Ждём вас на выставке Akdeniz Tekstil · 12–15 января 2027",
    seritKisa: "Выставка Akdeniz Tekstil · 12–15 янв.",
    etiket: "Выставка",
    baslik: "Встретимся на выставке Akdeniz Tekstil",
    metin: "Посмотрите коллекцию вживую, оцените ткани и обсудите с нами образцы и цены. Встречу можно назначить заранее.",
    tarih: "Даты", tarihDeger: "12–15 января 2027",
    yer: "Место", yerDeger: "Выставочный центр Енишехир, Мерсин",
    stant: "Зал / стенд", stantYakinda: "Будет объявлено",
    randevu: "Назначить встречу", yol: "Как добраться",
    kalan: (n) => `До выставки ${n} дн.`, bugun: "Выставка идёт — ждём вас",
    sesAc: "Включить звук", sesKapat: "Выключить звук",
    waMetin: "Здравствуйте, хочу встретиться с вами на вашем стенде на выставке Akdeniz Tekstil.",
  },
};
