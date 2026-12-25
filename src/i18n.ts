// Dört dil: tr (varsayılan), en, ar (sağdan sola), ru.
// Metinleri değiştirirken dört dilin anahtarlarını birlikte güncelle.

export const LANGS = ["tr", "en", "ar", "ru"] as const;
export type Lang = (typeof LANGS)[number];
export const DEFAULT_LANG: Lang = "tr";
export const DIR: Record<Lang, "ltr" | "rtl"> = { tr: "ltr", en: "ltr", ar: "rtl", ru: "ltr" };
export const LANG_NAME: Record<Lang, string> = { tr: "Türkçe", en: "English", ar: "العربية", ru: "Русский" };
export const LANG_SHORT: Record<Lang, string> = { tr: "TR", en: "EN", ar: "AR", ru: "RU" };

export const CONTACT = {
  phone: "+90 541 934 59 50",
  phoneHref: "tel:+905419345950",
  wa: "905419345950",
  email: "pilinqtekstil33@gmail.com",
  address: "Müfide İlhan Mah. 6120 Sk. No:15, Akdeniz / Mersin, Türkiye",
  maps: "https://maps.google.com/?q=M%C3%BCfide+%C4%B0lhan+Mahallesi+6120+Sokak+No%3A15+Akdeniz+Mersin",
};

export const TYPES = ["tshirt", "jogger", "shorts", "set", "sweatpants", "swim", "capri"] as const;
export const CATS = ["kompak", "kids", "swim"] as const;
export const FABRICS = ["waffle_pique_cotton", "cotton_jersey", "jogging_melange", "bi_stretch"] as const;

type Dict = {
  menu: { men: string; tops: string; bottoms: string; allMen: string; allKids: string; collections: string; corporate: string; popular: string; featured: string; discover: string; newTshirts: string; kidsCollection: string; kidsSet: string; showroom: string };
  about: { title: string; desc: string; intro: string; summary: string; readMore: string; valuesTitle: string; values: { t: string; d: string }[]; groupsTitle: string; fabricsTitle: string; processTitle: string; quoteText: string; kids: string; showroomAlt: string; depotAlt: string };
  meta: { title: string; desc: string };
  nav: { collection: string; fabrics: string; production: string; contact: string; list: string; menu: string; close: string; lang: string };
  hero: { title: string; sub: string; cta: string; wa: string; hint: string; goProduct: string };
  kabin: { title: string; sub: string };
  fabrics: { title: string; sub: string; labels: [string, string, string, string]; sample: string; note: string; sampleText: (kumas: string) => string; items: Record<(typeof FABRICS)[number], { name: string; text: string; use: string; rows: [string, string, string] }> };
  collection: { title: string; sub: string; all: string; count: (n: number) => string };
  production: { title: string; text: string; steps: { t: string; d: string }[] };
  howto: { title: string; steps: { t: string; d: string }[]; cta: string };
  contact: { title: string; text: string; phone: string; email: string; address: string; route: string; whatsapp: string };
  types: Record<(typeof TYPES)[number], string>;
  cats: Record<(typeof CATS)[number], string>;
  catalog: { title: string; sub: string; search: string; category: string; type: string; all: string; empty: string; reset: string; results: (n: number) => string; more: string };
  product: { code: string; category: string; type: string; add: string; added: string; qty: string; pcs: string; note: string; back: string; related: string; view3d: string; viewPhoto: string; drag: string; info: string };
  variant: { color: string; size: string; sizeHint: string; assort: string; age: string; colors: (n: number) => string; inList: string; addedToast: string; chooseColor: string };
  quote: { title: string; sub: string; empty: string; browse: string; remove: string; name: string; company: string; country: string; message: string; sendWa: string; sendMail: string; clear: string; greeting: string; lineQty: string; required: string };
  footer: { rights: string; madeIn: string };
  ui: {
    featured: string; featuredSub: string; askWa: string; askText: (kod: string) => string;
    inList: (n: number) => string; askQuote: string; colorAll: string; loadHint: string;
    zoomIn: string; zoomOut: string; calendar: string;
    listTotal: (model: number, adet: string) => string; steps: string;
    notFound: string; notFoundText: string; home: string;
  };
};

const tr: Dict = {
  menu: { men: "Erkek", tops: "Üst giyim", bottoms: "Alt giyim", allMen: "Tüm erkek ürünleri", allKids: "Tüm çocuk ürünleri", collections: "Koleksiyonlar", corporate: "Kurumsal", popular: "Popüler kategoriler", featured: "Öne çıkan", discover: "Şimdi keşfet", newTshirts: "Erkek tişörtler", kidsCollection: "Çocuk koleksiyonu", kidsSet: "Çocuk takım", showroom: "Showroom / Üretim" },
  about: {
    title: "Hakkımızda", desc: "Mersin Akdeniz'de toptan giyim üreticisi Pilinq Tekstil'i, ürün gruplarımızı, kumaşlarımızı ve çalışma şeklimizi tanıyın.",
    intro: "Pilinq Tekstil, fuarlarda ve dış pazarlarda Pilinq Group adıyla yer alan, Mersin Akdeniz'de bir toptan giyim üreticisidir.",
    summary: "Modern altyapımız ve deneyimli ekibimizle büyük ölçekli giyim üretimi ve toptan satış yapıyoruz. Deneyim, kalite ve sürekliliği temel alarak verimli üretimi ve güvenilir iş ortaklıklarını hedefliyoruz.",
    readMore: "Devamını oku", valuesTitle: "Bizi bir araya getiren değerler",
    values: [{ t: "Deneyim", d: "Deneyimli ekibimizle model seçiminden sevkiyata uzanan süreci birlikte yürütürüz." }, { t: "Kalite", d: "Modern altyapımızla üretimde kaliteyi ve verimliliği hedefleriz." }, { t: "Süreklilik", d: "Güvenilir ve sürdürülebilir iş ortaklıkları kurmayı amaçlarız." }],
    groupsTitle: "Ürün gruplarımız", fabricsTitle: "Çalıştığımız kumaşlar", processTitle: "Birlikte nasıl çalışırız?",
    quoteText: "Katalogdan modelleri teklif listenize ekleyin, renk, beden ve adetleri belirleyin. Listenizi WhatsApp ya da e-posta ile göndererek sipariş detaylarını bizimle görüşün.", kids: "Çocuk giyim", showroomAlt: "Pilinq Group Mersin showroomu", depotAlt: "Pilinq Group deposu",
  },
  meta: {
    title: "Pilinq Group | Toptan giyim üretimi, Mersin",
    desc: "Pilinq Group, Mersin'de tişört, eşofman, takım, çocuk giyim ve deniz şortu üreten toptan giyim firmasıdır. Kataloğu inceleyin, teklif listenizi gönderin.",
  },
  nav: { collection: "Koleksiyon", fabrics: "Kumaşlar", production: "Üretim", contact: "İletişim", list: "Teklif listesi", menu: "Menü", close: "Kapat", lang: "Dil" },
  hero: {
    title: "Mersin'den toptan giyim üretimi",
    sub: "Tişört, eşofman, takım, çocuk giyim ve deniz şortu. Büyük adetlerde tutarlı kalite.",
    cta: "Kataloğu incele",
    wa: "WhatsApp'tan yaz",
    hint: "Çevirmek için sürükleyin, durdurmak için dokunun",
    goProduct: "Ürüne git",
  },
  kabin: { title: "Kabinde gör", sub: "Rengi seçin, mankeni sürükleyerek çevirin. Kalıbı her açıdan görün." },
  fabrics: {
    title: "Her ürün kumaşla başlar",
    sub: "Büyüteci gezdirin, dokuyu ve özelliklerini yakından görün.",
    labels: ["Yüzey", "Dokunuş", "Öne çıkan", "Kullanım"], sample: "Numune iste", note: "Görseller kumaş türünü temsil eder.", sampleText: (k) => `Merhaba, ${k} kumaş için numune ve bilgi almak istiyorum.`,
    items: {
      waffle_pique_cotton: { name: "Waffle", text: "Petek dokulu, nefes alan yüzey. Ürüne dokunuşta fark edilen bir karakter verir.", use: "Tişört ve takım", rows: ["Kabartmalı petek örgü", "Dokulu, belirgin", "Petek gözleri havanın dolaşmasına yer açar"] },
      cotton_jersey: { name: "Kompak penye", text: "Kompakt iplikle örülen pürüzsüz, sıkı yüzeyli penye.", use: "Tişört, şort, takım", rows: ["Düz ve sık örgü", "Pürüzsüz", "Kompakt iplik daha az tüylenir"] },
      jogging_melange: { name: "Melanj", text: "Farklı tonda ipliklerin karışımından gelen doğal, canlı görünüm.", use: "Eşofman ve jogger", rows: ["Kırçıllı, çok tonlu", "Yumuşak, doğal", "Ton farkı baskıdan değil iplikten gelir"] },
      bi_stretch: { name: "Esnek polyester", text: "Hafif, çabuk kuruyan ve esneyen kumaş.", use: "Deniz şortu", rows: ["İnce ve düzgün", "Hafif, kaygan", "Çabuk kurur, harekete göre esner"] },
    },
  },
  collection: { title: "Koleksiyon", sub: "Ürün grubuna göre inceleyin.", all: "Tüm ürünler", count: (n) => `${n} model` },
  production: {
    title: "Showroomumuz Mersin'de",
    text: "Koleksiyonu yerinde görmek, numune istemek ve sipariş detaylarını konuşmak için sizi showroomumuza bekliyoruz.",
    steps: [
      { t: "Model seçimi", d: "Katalogdan ya da showroomdan modelleri seçersiniz." },
      { t: "Renk ve adet", d: "Renk, beden dağılımı ve adetleri birlikte netleştiririz." },
      { t: "Üretim", d: "Siparişiniz kesim, dikim ve kontrol adımlarından geçer." },
      { t: "Sevkiyat", d: "Paketlenen ürünler belirlenen tarihte yola çıkar." },
    ],
  },
  howto: {
    title: "Teklif almak üç adım",
    steps: [
      { t: "Listeye ekleyin", d: "Beğendiğiniz ürünlerin kartındaki düğmeye dokunun." },
      { t: "Adetleri yazın", d: "Teklif listesinde her model için yaklaşık adet girin." },
      { t: "Gönderin", d: "Listenizi tek dokunuşla WhatsApp ya da e-postayla iletin." },
    ],
    cta: "Teklif listesini aç",
  },
  contact: { title: "İletişim", text: "Sipariş, numune ve fiyat bilgisi için bize ulaşın.", phone: "Telefon", email: "E-posta", address: "Adres", route: "Yol tarifi", whatsapp: "WhatsApp" },
  types: { tshirt: "Tişört", jogger: "Jogger pantolon", shorts: "Şort", set: "Takım", sweatpants: "Eşofman altı", swim: "Deniz şortu", capri: "Kapri" },
  cats: { kompak: "Kompak", kids: "Çocuk", swim: "Deniz şortu" },
  catalog: {
    title: "Katalog",
    sub: "Ürün koduna göre arayın ya da filtreleyin.",
    search: "Ürün kodu ara",
    category: "Koleksiyon",
    type: "Ürün türü",
    all: "Tümü",
    empty: "Bu filtrelerle eşleşen ürün yok.",
    reset: "Filtreleri temizle",
    results: (n) => `${n} ürün`,
    more: "Daha fazla göster",
  },
  product: {
    code: "Ürün kodu", category: "Koleksiyon", type: "Tür", add: "Teklif listesine ekle", added: "Listede", qty: "Adet", pcs: "adet",
    note: "Her renk listeye ayrı satır olarak eklenir. Beden ve adetleri listede de değiştirebilirsiniz.", back: "Kataloğa dön", related: "Benzer ürünler",
    view3d: "3D görünüm", viewPhoto: "Fotoğraf", drag: "Çevirmek için sürükleyin", info: "Ürün bilgisi",
  },
  variant: { color: "Renk", size: "Beden", sizeHint: "Birden fazla beden seçebilirsiniz", assort: "Asorti seri", age: "yaş", colors: (n) => `${n} renk`, inList: "Listede", addedToast: "Listeye eklendi", chooseColor: "Renk seçin" },
  quote: {
    title: "Teklif listesi",
    sub: "Seçtiğiniz ürünler bu cihazda saklanır. Adetleri girip listeyi bize gönderin.",
    empty: "Listeniz henüz boş.",
    browse: "Kataloğa git",
    remove: "Kaldır",
    name: "Ad soyad",
    company: "Firma",
    country: "Ülke / şehir",
    message: "Not (renk, beden, teslim tarihi)",
    sendWa: "WhatsApp ile gönder",
    sendMail: "E-postayla gönder",
    clear: "Listeyi temizle",
    greeting: "Merhaba Pilinq Group, aşağıdaki ürünler için teklif almak istiyorum:",
    lineQty: "adet",
    required: "Lütfen adınızı yazın.",
  },
  footer: { rights: "Tüm hakları saklıdır.", madeIn: "Mersin, Türkiye" },
  ui: {
    featured: "Koleksiyondan seçmeler", featuredSub: "Beğendiğiniz modeli artı düğmesiyle teklif listenize ekleyin.",
    askWa: "WhatsApp'tan sor", askText: (kod) => `Merhaba, ${kod} modeli için fiyat ve adet bilgisi almak istiyorum.`,
    inList: (n) => `Listede ${n} model`, askQuote: "Teklif iste", colorAll: "Tüm renkler", loadHint: "Kod, ürün veya renk ara",
    zoomIn: "Yakınlaştır", zoomOut: "Uzaklaştır", calendar: "Takvime ekle",
    listTotal: (model, adet) => `${model} model, toplam ${adet} adet`, steps: "Nasıl çalışıyoruz",
    notFound: "Bu sayfa bulunamadı", notFoundText: "Bağlantı değişmiş ya da ürün katalogdan kalkmış olabilir.", home: "Ana sayfa",
  },
};

const en: Dict = {
  menu: { men: "Men", tops: "Tops", bottoms: "Bottoms", allMen: "All men's products", allKids: "All kids' products", collections: "Collections", corporate: "Company", popular: "Popular categories", featured: "Featured", discover: "Discover now", newTshirts: "Men's T-shirts", kidsCollection: "Kids' collection", kidsSet: "Kids' sets", showroom: "Showroom / Production" },
  about: {
    title: "About us", desc: "Meet Pilinq Tekstil, a wholesale apparel manufacturer in Akdeniz, Mersin. Explore our product groups, fabrics and ordering process.",
    intro: "Pilinq Tekstil is a wholesale apparel manufacturer in Akdeniz, Mersin, appearing at trade fairs and in international markets as Pilinq Group.",
    summary: "We carry out large-scale apparel manufacturing and wholesale sales with modern infrastructure and an experienced team. Experience, quality and continuity guide our aim of efficient production and reliable partnerships.",
    readMore: "Read more", valuesTitle: "The values we share",
    values: [{ t: "Experience", d: "Our experienced team works with you from style selection through shipping." }, { t: "Quality", d: "Our modern infrastructure supports our pursuit of quality and efficiency in production." }, { t: "Continuity", d: "We aim to build reliable, lasting business partnerships." }],
    groupsTitle: "Our product groups", fabricsTitle: "Fabrics we work with", processTitle: "How we work together",
    quoteText: "Add styles from the catalogue to your quote list and specify colours, sizes and quantities. Send your list by WhatsApp or email to discuss your order with us.", kids: "Kidswear", showroomAlt: "Pilinq Group showroom in Mersin", depotAlt: "Pilinq Group warehouse",
  },
  meta: {
    title: "Pilinq Group | Wholesale apparel manufacturer, Mersin, Türkiye",
    desc: "Pilinq Group manufactures T-shirts, sweatpants, sets, kidswear and swim shorts for wholesale buyers in Mersin, Türkiye. Browse the catalogue and send your quote list.",
  },
  nav: { collection: "Collection", fabrics: "Fabrics", production: "Showroom", contact: "Contact", list: "Quote list", menu: "Menu", close: "Close", lang: "Language" },
  hero: {
    title: "Wholesale apparel, made in Mersin",
    sub: "T-shirts, sweatpants, sets, kidswear and swim shorts. Consistent quality at volume.",
    cta: "Browse catalogue",
    wa: "Message on WhatsApp",
    hint: "Drag to turn, tap to pause",
    goProduct: "View product",
  },
  kabin: { title: "See the fit", sub: "Choose a colour, then turn the model to see the fit from every angle." },
  fabrics: {
    title: "Every garment starts with fabric",
    sub: "Move the magnifier to see the texture and details up close.",
    labels: ["Surface", "Hand feel", "Highlight", "Used in"], sample: "Request a sample", note: "Images represent the fabric type.", sampleText: (k) => `Hello, I would like a sample and information about your ${k} fabric.`,
    items: {
      waffle_pique_cotton: { name: "Waffle", text: "A breathable honeycomb surface with a texture you notice at first touch.", use: "T-shirts and sets", rows: ["Raised honeycomb knit", "Textured, pronounced", "The honeycomb cells leave room for air to circulate"] },
      cotton_jersey: { name: "Compact jersey", text: "Smooth, tightly knitted jersey made from compact yarn.", use: "T-shirts, shorts, sets", rows: ["Flat, tight knit", "Smooth", "Compact yarn has less surface fuzz"] },
      jogging_melange: { name: "Melange", text: "A natural, lively look from yarns of different shades knitted together.", use: "Sweatpants and joggers", rows: ["Heathered, multi-tone", "Soft, natural", "The tone comes from the yarn, not from printing"] },
      bi_stretch: { name: "Stretch polyester", text: "Light, quick-drying fabric with stretch.", use: "Swim shorts", rows: ["Fine and even", "Light, sleek", "Dries quickly and stretches as you move"] },
    },
  },
  collection: { title: "Collection", sub: "Browse by product group.", all: "All products", count: (n) => `${n} styles` },
  production: {
    title: "Visit our showroom in Mersin",
    text: "See the collection in person, request samples and discuss your order details with our team.",
    steps: [
      { t: "Select styles", d: "Pick styles from the catalogue or in the showroom." },
      { t: "Colours and quantities", d: "We confirm colours, size ratios and quantities together." },
      { t: "Production", d: "Your order goes through cutting, sewing and inspection." },
      { t: "Shipping", d: "Packed goods leave on the agreed date." },
    ],
  },
  howto: {
    title: "A quote in three steps",
    steps: [
      { t: "Add to list", d: "Tap the button on any product you like." },
      { t: "Enter quantities", d: "Add an approximate quantity for each style in your quote list." },
      { t: "Send", d: "Send the list to us by WhatsApp or email in one tap." },
    ],
    cta: "Open quote list",
  },
  contact: { title: "Contact", text: "Reach us for orders, samples and prices.", phone: "Phone", email: "Email", address: "Address", route: "Get directions", whatsapp: "WhatsApp" },
  types: { tshirt: "T-shirt", jogger: "Jogger pants", shorts: "Shorts", set: "Set", sweatpants: "Sweatpants", swim: "Swim shorts", capri: "Capri pants" },
  cats: { kompak: "Compact cotton", kids: "Kids", swim: "Swimwear" },
  catalog: {
    title: "Catalogue",
    sub: "Search by product code or use the filters.",
    search: "Search product code",
    category: "Collection",
    type: "Product type",
    all: "All",
    empty: "No products match these filters.",
    reset: "Clear filters",
    results: (n) => `${n} products`,
    more: "Show more",
  },
  product: {
    code: "Product code", category: "Collection", type: "Type", add: "Add to quote list", added: "In your list", qty: "Quantity", pcs: "pcs",
    note: "Each colour is added as a separate line. You can change sizes and quantities in your list too.", back: "Back to catalogue", related: "Similar products",
    view3d: "3D view", viewPhoto: "Photo", drag: "Drag to rotate", info: "Product details",
  },
  variant: { color: "Colour", size: "Size", sizeHint: "You can select more than one size", assort: "Assorted run", age: "yrs", colors: (n) => `${n} colours`, inList: "In your list", addedToast: "Added to your list", chooseColor: "Choose a colour" },
  quote: {
    title: "Quote list",
    sub: "Your selection is saved on this device. Enter quantities and send the list to us.",
    empty: "Your list is empty.",
    browse: "Go to catalogue",
    remove: "Remove",
    name: "Full name",
    company: "Company",
    country: "Country / city",
    message: "Note (colours, sizes, delivery date)",
    sendWa: "Send via WhatsApp",
    sendMail: "Send by email",
    clear: "Clear list",
    greeting: "Hello Pilinq Group, I would like a quote for the following products:",
    lineQty: "pcs",
    required: "Please enter your name.",
  },
  footer: { rights: "All rights reserved.", madeIn: "Mersin, Türkiye" },
  ui: {
    featured: "Picks from the collection", featuredSub: "Tap the plus button to add a style to your quote list.",
    askWa: "Ask on WhatsApp", askText: (kod) => `Hello, I would like price and quantity information for style ${kod}.`,
    inList: (n) => `${n} in your list`, askQuote: "Get a quote", colorAll: "All colours", loadHint: "Search code, product or colour",
    zoomIn: "Zoom in", zoomOut: "Zoom out", calendar: "Add to calendar",
    listTotal: (model, adet) => `${model} styles, ${adet} pcs in total`, steps: "How we work",
    notFound: "This page could not be found", notFoundText: "The link may have changed, or the product may have left the catalogue.", home: "Home page",
  },
};

const ar: Dict = {
  menu: { men: "رجالي", tops: "ملابس علوية", bottoms: "ملابس سفلية", allMen: "جميع المنتجات الرجالية", allKids: "جميع منتجات الأطفال", collections: "المجموعات", corporate: "الشركة", popular: "الفئات الشائعة", featured: "مختارات", discover: "اكتشف الآن", newTshirts: "تيشيرتات رجالية", kidsCollection: "مجموعة الأطفال", kidsSet: "أطقم أطفال", showroom: "صالة العرض / الإنتاج" },
  about: {
    title: "من نحن", desc: "تعرّف على Pilinq Tekstil، مُصنّع ملابس بالجملة في أكدنيز بمرسين، ومجموعات منتجاتنا وأقمشتنا وطريقة العمل معنا.",
    intro: "Pilinq Tekstil مُصنّع ملابس بالجملة في أكدنيز بمرسين، يشارك في المعارض والأسواق الخارجية باسم Pilinq Group.",
    summary: "ننتج الملابس على نطاق واسع ونبيع بالجملة ببنية تحتية حديثة وفريق ذي خبرة. ننطلق من الخبرة والجودة والاستمرارية لتحقيق إنتاج فعّال وشراكات موثوقة.",
    readMore: "اقرأ المزيد", valuesTitle: "القيم التي تجمعنا",
    values: [{ t: "الخبرة", d: "يرافقكم فريقنا ذو الخبرة من اختيار الموديلات حتى الشحن." }, { t: "الجودة", d: "نسعى للجودة والكفاءة في الإنتاج ببنية تحتية حديثة." }, { t: "الاستمرارية", d: "نهدف إلى بناء شراكات عمل موثوقة وطويلة الأمد." }],
    groupsTitle: "فئات منتجاتنا", fabricsTitle: "الأقمشة التي نعمل بها", processTitle: "كيف نعمل معاً؟",
    quoteText: "أضيفوا الموديلات من الكتالوج إلى قائمة طلب السعر وحددوا الألوان والمقاسات والكميات. أرسلوا القائمة عبر واتساب أو البريد الإلكتروني لمناقشة تفاصيل الطلب معنا.", kids: "ملابس أطفال", showroomAlt: "صالة عرض Pilinq Group في مرسين", depotAlt: "مستودع Pilinq Group",
  },
  meta: {
    title: "Pilinq Group | تصنيع الملابس بالجملة، مرسين، تركيا",
    desc: "تصنّع Pilinq Group في مرسين بتركيا التيشيرتات والبناطيل الرياضية والأطقم وملابس الأطفال وشورتات السباحة لتجار الجملة. تصفّح الكتالوج وأرسل قائمة طلب السعر.",
  },
  nav: { collection: "المجموعة", fabrics: "الأقمشة", production: "صالة العرض", contact: "اتصل بنا", list: "قائمة طلب السعر", menu: "القائمة", close: "إغلاق", lang: "اللغة" },
  hero: {
    title: "ملابس بالجملة مصنوعة في مرسين",
    sub: "تيشيرتات وبناطيل رياضية وأطقم وملابس أطفال وشورتات سباحة. جودة ثابتة في الكميات الكبيرة.",
    cta: "تصفّح الكتالوج",
    wa: "راسلنا على واتساب",
    hint: "اسحب للتدوير، والمس للإيقاف",
    goProduct: "عرض المنتج",
  },
  kabin: { title: "غرفة القياس", sub: "اختر اللون ثم أدر العارض لترى القصة من كل زاوية." },
  fabrics: {
    title: "كل قطعة تبدأ بالقماش",
    sub: "حرّك العدسة لترى النسيج وتفاصيله عن قرب.",
    labels: ["السطح", "الملمس", "الميزة", "الاستخدام"], sample: "اطلب عيّنة", note: "الصور تمثّل نوع القماش.", sampleText: (k) => `مرحباً، أرغب في الحصول على عيّنة ومعلومات عن قماش ${k}.`,
    items: {
      waffle_pique_cotton: { name: "قماش وافل", text: "نسيج بنقشة خلية النحل يسمح بمرور الهواء، بقوام مميز من اللمسة الأولى.", use: "تيشيرتات وأطقم", rows: ["نقشة خلية نحل بارزة", "بارز ومميز", "تترك الخلايا مجالاً لحركة الهواء"] },
      cotton_jersey: { name: "جيرسي كومباكت", text: "قماش جيرسي ناعم ومحكم الحياكة من غزل الكومباكت.", use: "تيشيرتات وشورتات وأطقم", rows: ["حياكة مستوية ومحكمة", "أملس", "غزل الكومباكت أقل وبراً"] },
      jogging_melange: { name: "ميلانج", text: "مظهر طبيعي حيوي من خيوط بدرجات لونية مختلفة.", use: "بناطيل رياضية وجوغر", rows: ["متعدد الدرجات", "ناعم وطبيعي", "تدرّج اللون من الخيط لا من الطباعة"] },
      bi_stretch: { name: "بوليستر مرن", text: "قماش خفيف وسريع الجفاف ومرن.", use: "شورتات سباحة", rows: ["رفيع ومنتظم", "خفيف وانسيابي", "يجف بسرعة ويتمدد مع الحركة"] },
    },
  },
  collection: { title: "المجموعة", sub: "تصفّح حسب فئة المنتج.", all: "جميع المنتجات", count: (n) => `الموديلات: ${n}` },
  production: {
    title: "زوروا صالة العرض في مرسين",
    text: "شاهدوا المجموعة على الطبيعة، واطلبوا العينات، وناقشوا تفاصيل طلبكم مع فريقنا.",
    steps: [
      { t: "اختيار الموديلات", d: "اختاروا الموديلات من الكتالوج أو من صالة العرض." },
      { t: "الألوان والكميات", d: "نحدد معاً الألوان وتوزيع المقاسات والكميات." },
      { t: "الإنتاج", d: "يمر طلبكم بمراحل القص والخياطة والفحص." },
      { t: "الشحن", d: "تُشحن البضاعة المُغلَّفة في الموعد المتفق عليه." },
    ],
  },
  howto: {
    title: "طلب عرض سعر في ثلاث خطوات",
    steps: [
      { t: "أضف إلى القائمة", d: "اضغط على الزر في بطاقة المنتج الذي تختاره." },
      { t: "أدخل الكميات", d: "أدخل كمية تقريبية لكل موديل في قائمة طلب السعر." },
      { t: "أرسل", d: "أرسل القائمة إلينا عبر واتساب أو البريد الإلكتروني بضغطة واحدة." },
    ],
    cta: "افتح قائمة طلب السعر",
  },
  contact: { title: "اتصل بنا", text: "تواصلوا معنا للطلبات والعينات والأسعار.", phone: "الهاتف", email: "البريد الإلكتروني", address: "العنوان", route: "الاتجاهات", whatsapp: "واتساب" },
  types: { tshirt: "تيشيرت", jogger: "بنطال جوغر", shorts: "شورت", set: "طقم", sweatpants: "بنطال رياضي", swim: "شورت سباحة", capri: "بنطال كابري" },
  cats: { kompak: "قطن كومباكت", kids: "ملابس أطفال", swim: "ملابس سباحة" },
  catalog: {
    title: "الكتالوج",
    sub: "ابحث برمز المنتج أو استخدم الفلاتر.",
    search: "ابحث برمز المنتج",
    category: "المجموعة",
    type: "نوع المنتج",
    all: "الكل",
    empty: "لا توجد منتجات مطابقة لهذه الفلاتر.",
    reset: "مسح الفلاتر",
    results: (n) => `المنتجات: ${n}`,
    more: "عرض المزيد",
  },
  product: {
    code: "رمز المنتج", category: "المجموعة", type: "النوع", add: "أضف إلى قائمة طلب السعر", added: "في قائمتك", qty: "الكمية", pcs: "قطعة",
    note: "يُضاف كل لون كسطر مستقل. يمكنك تعديل المقاسات والكميات في القائمة أيضاً.", back: "العودة إلى الكتالوج", related: "منتجات مشابهة",
    view3d: "عرض ثلاثي الأبعاد", viewPhoto: "صورة", drag: "اسحب للتدوير", info: "تفاصيل المنتج",
  },
  variant: { color: "اللون", size: "المقاس", sizeHint: "يمكنك اختيار أكثر من مقاس", assort: "سلسلة مشكّلة", age: "سنة", colors: (n) => `${n} ألوان`, inList: "في قائمتك", addedToast: "أضيف إلى قائمتك", chooseColor: "اختر لوناً" },
  quote: {
    title: "قائمة طلب السعر",
    sub: "تُحفظ اختياراتك على هذا الجهاز. أدخل الكميات وأرسل القائمة إلينا.",
    empty: "قائمتك فارغة.",
    browse: "انتقل إلى الكتالوج",
    remove: "إزالة",
    name: "الاسم الكامل",
    company: "الشركة",
    country: "الدولة / المدينة",
    message: "ملاحظة (الألوان، المقاسات، موعد التسليم)",
    sendWa: "أرسل عبر واتساب",
    sendMail: "أرسل عبر البريد الإلكتروني",
    clear: "مسح القائمة",
    greeting: "مرحباً فريق Pilinq Group، أرغب في الحصول على عرض سعر للمنتجات التالية:",
    lineQty: "قطعة",
    required: "يرجى كتابة اسمك.",
  },
  footer: { rights: "جميع الحقوق محفوظة.", madeIn: "مرسين، تركيا" },
  ui: {
    featured: "مختارات من المجموعة", featuredSub: "اضغط زر الإضافة لوضع الموديل في قائمة طلب السعر.",
    askWa: "اسأل عبر واتساب", askText: (kod) => `مرحباً، أرغب في معرفة السعر والكميات المتاحة للموديل ${kod}.`,
    inList: (n) => `في قائمتك: ${n}`, askQuote: "اطلب عرض سعر", colorAll: "كل الألوان", loadHint: "ابحث بالرمز أو المنتج أو اللون",
    zoomIn: "تكبير", zoomOut: "تصغير", calendar: "أضف إلى التقويم",
    listTotal: (model, adet) => `الموديلات: ${model}، إجمالي القطع: ${adet}`, steps: "كيف نعمل",
    notFound: "تعذّر العثور على هذه الصفحة", notFoundText: "ربما تغيّر الرابط أو أُزيل المنتج من الكتالوج.", home: "الصفحة الرئيسية",
  },
};

const ru: Dict = {
  menu: { men: "Мужчинам", tops: "Верх", bottoms: "Брюки и шорты", allMen: "Все мужские товары", allKids: "Все детские товары", collections: "Коллекции", corporate: "Компания", popular: "Популярные категории", featured: "Избранное", discover: "Открыть коллекцию", newTshirts: "Мужские футболки", kidsCollection: "Детская коллекция", kidsSet: "Детские комплекты", showroom: "Шоурум / Производство" },
  about: {
    title: "О нас", desc: "Познакомьтесь с Pilinq Tekstil — оптовым производителем одежды в Акденизе, Мерсин. Наши товары, ткани и порядок работы.",
    intro: "Pilinq Tekstil — оптовый производитель одежды в Акденизе, Мерсин, представленный на выставках и внешних рынках под именем Pilinq Group.",
    summary: "Мы занимаемся крупномасштабным производством и оптовой продажей одежды, располагая современной инфраструктурой и опытной командой. Опыт, качество и постоянство лежат в основе нашего стремления к эффективному производству и надёжному партнёрству.",
    readMore: "Читать далее", valuesTitle: "Наши общие ценности",
    values: [{ t: "Опыт", d: "Опытная команда сопровождает вас от выбора моделей до отгрузки." }, { t: "Качество", d: "Современная инфраструктура помогает нам стремиться к качеству и эффективности производства." }, { t: "Постоянство", d: "Мы стремимся к надёжным и долгосрочным деловым отношениям." }],
    groupsTitle: "Наши группы товаров", fabricsTitle: "Ткани, с которыми мы работаем", processTitle: "Как мы работаем вместе",
    quoteText: "Добавьте модели из каталога в список для расчёта, укажите цвета, размеры и количество. Отправьте список через WhatsApp или по электронной почте, чтобы обсудить детали заказа.", kids: "Детская одежда", showroomAlt: "Шоурум Pilinq Group в Мерсине", depotAlt: "Склад Pilinq Group",
  },
  meta: {
    title: "Pilinq Group | Оптовое производство одежды, Мерсин, Турция",
    desc: "Pilinq Group (Мерсин, Турция) производит футболки, спортивные брюки, комплекты, детскую одежду и пляжные шорты для оптовых покупателей. Смотрите каталог и отправляйте список для расчёта стоимости.",
  },
  nav: { collection: "Коллекция", fabrics: "Ткани", production: "Шоурум", contact: "Контакты", list: "Список для расчёта", menu: "Меню", close: "Закрыть", lang: "Язык" },
  hero: {
    title: "Одежда оптом из Мерсина",
    sub: "Футболки, спортивные брюки, комплекты, детская одежда и пляжные шорты. Стабильное качество на больших объёмах.",
    cta: "Смотреть каталог",
    wa: "Написать в WhatsApp",
    hint: "Потяните, чтобы повернуть, коснитесь, чтобы остановить",
    goProduct: "К товару",
  },
  kabin: { title: "Примерочная", sub: "Выберите цвет и поверните модель, чтобы оценить посадку со всех сторон." },
  fabrics: {
    title: "Любая вещь начинается с ткани",
    sub: "Двигайте лупу, чтобы рассмотреть фактуру и детали.",
    labels: ["Поверхность", "На ощупь", "Особенность", "Применение"], sample: "Запросить образец", note: "Изображения показывают тип ткани.", sampleText: (k) => `Здравствуйте, хочу получить образец и информацию о ткани «${k}».`,
    items: {
      waffle_pique_cotton: { name: "Вафельный трикотаж", text: "Дышащая фактура «соты», ощутимая с первого прикосновения.", use: "Футболки и комплекты", rows: ["Рельефные «соты»", "Фактурная", "Ячейки оставляют место для циркуляции воздуха"] },
      cotton_jersey: { name: "Кулирка компакт", text: "Гладкий плотный трикотаж из пряжи компактного прядения.", use: "Футболки, шорты, комплекты", rows: ["Ровная плотная вязка", "Гладкая", "Компактная пряжа меньше ворсится"] },
      jogging_melange: { name: "Меланж", text: "Естественная живая фактура благодаря нитям разных оттенков.", use: "Спортивные брюки и джоггеры", rows: ["Меланжевая, многотонная", "Мягкая, натуральная", "Оттенок даёт сама нить, а не печать"] },
      bi_stretch: { name: "Эластичный полиэстер", text: "Лёгкая, эластичная и быстросохнущая ткань.", use: "Пляжные шорты", rows: ["Тонкая и ровная", "Лёгкая, скользящая", "Быстро сохнет и тянется при движении"] },
    },
  },
  collection: { title: "Коллекция", sub: "Выберите категорию товаров.", all: "Все товары", count: (n) => `моделей: ${n}` },
  production: {
    title: "Ждём вас в шоуруме в Мерсине",
    text: "Посмотрите коллекцию вживую, запросите образцы и обсудите детали заказа с нашей командой.",
    steps: [
      { t: "Выбор моделей", d: "Выберите модели в каталоге или в шоуруме." },
      { t: "Цвета и количество", d: "Вместе согласуем цвета, размерный ряд и количество." },
      { t: "Производство", d: "Заказ проходит раскрой, пошив и контроль качества." },
      { t: "Отгрузка", d: "Упакованный товар отгружается в согласованный срок." },
    ],
  },
  howto: {
    title: "Расчёт стоимости в три шага",
    steps: [
      { t: "Добавьте в список", d: "Нажмите кнопку на карточке нужного товара." },
      { t: "Укажите количество", d: "Введите примерное количество для каждой модели в списке." },
      { t: "Отправьте", d: "Отправьте список через WhatsApp или по эл. почте в один клик." },
    ],
    cta: "Открыть список",
  },
  contact: { title: "Контакты", text: "Свяжитесь с нами по вопросам заказов, образцов и цен.", phone: "Телефон", email: "Эл. почта", address: "Адрес", route: "Как добраться", whatsapp: "WhatsApp" },
  types: { tshirt: "Футболка", jogger: "Джоггеры", shorts: "Шорты", set: "Комплект", sweatpants: "Спортивные брюки", swim: "Пляжные шорты", capri: "Капри" },
  cats: { kompak: "Хлопок компакт", kids: "Детская", swim: "Пляжная" },
  catalog: {
    title: "Каталог",
    sub: "Ищите по артикулу или используйте фильтры.",
    search: "Поиск по артикулу",
    category: "Коллекция",
    type: "Тип товара",
    all: "Все",
    empty: "По выбранным фильтрам товары не найдены.",
    reset: "Сбросить фильтры",
    results: (n) => `Товаров: ${n}`,
    more: "Показать ещё",
  },
  product: {
    code: "Артикул", category: "Коллекция", type: "Тип", add: "Добавить в список", added: "В списке", qty: "Количество", pcs: "шт.",
    note: "Каждый цвет добавляется отдельной строкой. Размеры и количество можно изменить и в списке.", back: "Назад в каталог", related: "Похожие товары",
    view3d: "3D-вид", viewPhoto: "Фото", drag: "Потяните, чтобы повернуть", info: "О товаре",
  },
  variant: { color: "Цвет", size: "Размер", sizeHint: "Можно выбрать несколько размеров", assort: "Размерный ряд", age: "лет", colors: (n) => `${n} цв.`, inList: "В списке", addedToast: "Добавлено в список", chooseColor: "Выберите цвет" },
  quote: {
    title: "Список для расчёта",
    sub: "Ваш выбор сохраняется на этом устройстве. Укажите количество и отправьте список нам.",
    empty: "Список пока пуст.",
    browse: "Перейти в каталог",
    remove: "Удалить",
    name: "Имя и фамилия",
    company: "Компания",
    country: "Страна / город",
    message: "Примечание (цвета, размеры, срок поставки)",
    sendWa: "Отправить в WhatsApp",
    sendMail: "Отправить по эл. почте",
    clear: "Очистить список",
    greeting: "Здравствуйте, Pilinq Group! Прошу рассчитать стоимость следующих товаров:",
    lineQty: "шт.",
    required: "Пожалуйста, укажите имя.",
  },
  footer: { rights: "Все права защищены.", madeIn: "Мерсин, Турция" },
  ui: {
    featured: "Избранное из коллекции", featuredSub: "Нажмите на плюс, чтобы добавить модель в список для расчёта.",
    askWa: "Спросить в WhatsApp", askText: (kod) => `Здравствуйте, интересуют цена и доступное количество по модели ${kod}.`,
    inList: (n) => `В списке: ${n}`, askQuote: "Запросить цену", colorAll: "Все цвета", loadHint: "Артикул, товар или цвет",
    zoomIn: "Увеличить", zoomOut: "Уменьшить", calendar: "В календарь",
    listTotal: (model, adet) => `Моделей: ${model}, всего ${adet} шт.`, steps: "Как мы работаем",
    notFound: "Страница не найдена", notFoundText: "Возможно, ссылка изменилась или товар убран из каталога.", home: "Главная",
  },
};

export const DICT: Record<Lang, Dict> = { tr, en, ar, ru };
export const t = (lang: Lang) => DICT[lang];

// Sayfa yolları: /<dil>/, /<dil>/katalog/, /<dil>/urun/<slug>/, /<dil>/teklif/
export const path = (lang: Lang, p = "") => `${import.meta.env.BASE_URL.replace(/\/$/, "")}/${lang}/${p}`.replace(/\/+$/, "/");
