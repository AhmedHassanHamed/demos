/* بيانات تجريبية — تُستبدل ببيانات المشروع الحقيقية */
window.DAR = {
  project: {
    name: "ربوة",
    city: "الرياض",
    whatsapp: "966500000000",      // رقم تجريبي — يُستبدل برقم المكتب
    phoneLabel: "+966 50 000 0000",
    visitTimes: ["10:00 ص", "11:00 ص", "12:00 م", "1:00 م", "3:00 م", "4:00 م", "5:00 م", "6:00 م", "7:00 م", "8:00 م"]
  },
  units: [
    {
      id: "a12", code: "A-12", plot: "214", type: "شقة", district: "الملقا",
      area: 145, rooms: 3, baths: 2, floor: "الدور الثاني", price: 895000, status: "available",
      delivery: "جاهزة للتسليم",
      img: "living.jpg",
      gallery: ["living.jpg", "kitchen.jpg", "bedroom.jpg", "villa-day.jpg"],
      summary: "شقة بثلاث غرف وواجهة شمالية، صالة واسعة ومطبخ مفتوح، وموقفان خاصان.",
      features: ["واجهة شمالية", "مطبخ مفتوح", "غرفة خادمة", "موقفان خاصان", "مصعد مستقل"],
      lat: 24.7930, lng: 46.6120
    },
    {
      id: "b07", code: "B-07", plot: "118", type: "شقة", district: "حطين",
      area: 168, rooms: 4, baths: 3, floor: "الدور الثالث", price: 1150000, status: "available",
      delivery: "جاهزة للتسليم",
      img: "living-duplex.jpg",
      gallery: ["living-duplex.jpg", "bedroom.jpg", "kitchen.jpg", "villa-wide.jpg"],
      summary: "شقة بأربع غرف وصالة بارتفاع مزدوج، وإطلالة على الحديقة الداخلية للمشروع.",
      features: ["صالة بارتفاع مزدوج", "إطلالة على الحديقة", "غرفة خادمة", "مخزن أرضي", "موقفان خاصان"],
      lat: 24.7830, lng: 46.5860
    },
    {
      id: "c03", code: "C-03", plot: "307", type: "تاون هاوس", district: "الياسمين",
      area: 210, rooms: 4, baths: 4, floor: "دورين + سطح", price: 1480000, status: "available",
      delivery: "تسليم بعد 6 أشهر",
      img: "villa-wide.jpg",
      gallery: ["villa-wide.jpg", "living.jpg", "kitchen.jpg", "bedroom.jpg"],
      summary: "تاون هاوس على دورين بمدخل خاص وحديقة صغيرة، وسطح مستقل معروف بمساحة إضافية.",
      features: ["مدخل خاص", "حديقة خاصة", "سطح مستقل", "غرفة غسيل", "موقفان"],
      lat: 24.8380, lng: 46.6500
    },
    {
      id: "d01", code: "D-01", plot: "401", type: "بنتهاوس", district: "حطين",
      area: 260, rooms: 5, baths: 4, floor: "الدور الأخير", price: 2350000, status: "available",
      delivery: "جاهزة للتسليم",
      img: "hero.jpg",
      gallery: ["hero.jpg", "living-duplex.jpg", "bedroom.jpg", "kitchen.jpg"],
      summary: "بنتهاوس بخمس غرف وتراس واسع، وإطلالة مفتوحة على شمال الرياض.",
      features: ["تراس 60 م²", "إطلالة مفتوحة", "غرفة سائق", "مصعد خاص", "تشطيب فاخر"],
      lat: 24.7830, lng: 46.5860
    },
    {
      id: "a21", code: "A-21", plot: "215", type: "شقة", district: "النرجس",
      area: 128, rooms: 3, baths: 2, floor: "الدور الأول", price: 745000, status: "reserved",
      delivery: "جاهزة للتسليم",
      img: "villa-day.jpg",
      gallery: ["villa-day.jpg", "living.jpg", "bedroom.jpg"],
      summary: "شقة بثلاث غرف في الدور الأول، مناسبة للسكن الأول، وحديقة مشتركة أمام المبنى.",
      features: ["قريبة من الحديقة", "مطبخ مغلق", "موقف خاص", "مخزن"],
      lat: 24.8600, lng: 46.6700
    },
    {
      id: "b14", code: "B-14", plot: "122", type: "شقة", district: "الملقا",
      area: 132, rooms: 3, baths: 2, floor: "الدور الرابع", price: 690000, status: "available",
      delivery: "جاهزة للتسليم",
      img: "kitchen.jpg",
      gallery: ["kitchen.jpg", "living.jpg", "bedroom.jpg"],
      summary: "شقة عملية بثلاث غرف ومطبخ واسع، بإضاءة طبيعية طوال النهار.",
      features: ["إضاءة طبيعية", "مطبخ واسع", "موقف خاص", "قريبة من الخدمات"],
      lat: 24.7930, lng: 46.6120
    },
    {
      id: "c08", code: "C-08", plot: "312", type: "تاون هاوس", district: "العارض",
      area: 195, rooms: 4, baths: 3, floor: "دورين", price: 1290000, status: "available",
      delivery: "تسليم بعد 4 أشهر",
      img: "villa-detail.jpg",
      gallery: ["villa-detail.jpg", "living-duplex.jpg", "kitchen.jpg", "bedroom.jpg"],
      summary: "تاون هاوس بواجهة خشبية حديثة، أربع غرف وصالة عائلية في الدور الأرضي.",
      features: ["واجهة خشبية", "صالة عائلية", "حديقة صغيرة", "موقفان"],
      lat: 24.8800, lng: 46.6300
    },
    {
      id: "a05", code: "A-05", plot: "209", type: "شقة", district: "النرجس",
      area: 155, rooms: 4, baths: 3, floor: "الدور الثاني", price: 980000, status: "available",
      delivery: "جاهزة للتسليم",
      img: "bedroom.jpg",
      gallery: ["bedroom.jpg", "living.jpg", "kitchen.jpg", "villa-wide.jpg"],
      summary: "شقة بأربع غرف وغرفة معيشة مستقلة، تشطيب حديث وتوزيع هادئ للغرف.",
      features: ["غرفة معيشة مستقلة", "غرفة ملابس", "موقفان", "مخزن أرضي"],
      lat: 24.8600, lng: 46.6700
    }
  ]
};
