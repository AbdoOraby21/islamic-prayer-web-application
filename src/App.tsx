import { useState, useEffect, useRef, useCallback } from 'react'

// ========== Data ==========
const tasbeehOptions = [
  { text: 'سبحان الله', target: 33 },
  { text: 'الحمد لله', target: 33 },
  { text: 'الله أكبر', target: 34 },
  { text: 'لا إله إلا الله', target: 100 },
  { text: 'سبحان الله وبحمده', target: 100 },
  { text: 'أستغفر الله', target: 100 },
  { text: 'لا حول ولا قوة إلا بالله', target: 100 },
]

const eidTakbeerOptions = [
  {
    label: 'المختصر',
    text: 'اللَّهُ أَكْبَرُ، اللَّهُ أَكْبَرُ، لَا إِلَهَ إِلَّا اللَّهُ، وَاللَّهُ أَكْبَرُ، اللَّهُ أَكْبَرُ، وَلِلَّهِ الْحَمْدُ',
    color: '#dc2626',
    bg: 'linear-gradient(135deg,#fef2f2,#fff7ed)',
    border: '#fca5a5',
  },
  {
    label: 'الكامل',
    text: 'اللَّهُ أَكْبَرُ اللَّهُ أَكْبَرُ اللَّهُ أَكْبَرُ، لَا إِلَهَ إِلَّا اللَّهُ، وَاللَّهُ أَكْبَرُ اللَّهُ أَكْبَرُ، وَلِلَّهِ الْحَمْدُ، اللَّهُ أَكْبَرُ كَبِيرًا، وَالْحَمْدُ لِلَّهِ كَثِيرًا، وَسُبْحَانَ اللَّهِ بُكْرَةً وَأَصِيلًا',
    color: '#b45309',
    bg: 'linear-gradient(135deg,#fffbeb,#fef3c7)',
    border: '#fcd34d',
  },
  {
    label: 'التكبير المطلق',
    text: 'اللَّهُ أَكْبَرُ، اللَّهُ أَكْبَرُ، اللَّهُ أَكْبَرُ، وَلِلَّهِ الْحَمْدُ',
    color: '#065f46',
    bg: 'linear-gradient(135deg,#ecfdf5,#d1fae5)',
    border: '#6ee7b7',
  },
  {
    label: 'تكبير الإحرام',
    text: 'اللَّهُ أَكْبَرُ',
    color: '#1d4ed8',
    bg: 'linear-gradient(135deg,#eff6ff,#eef2ff)',
    border: '#93c5fd',
  },
]

// الأذكار مع صوت ومكتوب
const azkarMorning = [
  { text: 'أَعُوذُ بِاللَّهِ مِنَ الشَّيْطَانِ الرَّجِيمِ. اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ ۚ لَا تَأْخُذُهُ سِنَةٌ وَلَا نَوْمٌ ۚ لَّهُ مَا فِي السَّمَاوَاتِ وَمَا فِي الْأَرْضِ ۗ مَن ذَا الَّذِي يَشْفَعُ عِندَهُ إِلَّا بِإِذْنِهِ ۚ يَعْلَمُ مَا بَيْنَ أَيْدِيهِمْ وَمَا خَلْفَهُمْ ۖ وَلَا يُحِيطُونَ بِشَيْءٍ مِّنْ عِلْمِهِ إِلَّا بِمَا شَاءَ ۚ وَسِعَ كُرْسِيُّهُ السَّمَاوَاتِ وَالْأَرْضَ ۖ وَلَا يَئُودُهُ حِفْظُهُمَا ۚ وَهُوَ الْعَلِيُّ الْعَظِيمُ', count: 1, title: 'آية الكرسي', audioId: 1 },
  { text: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ قُلْ هُوَ اللَّهُ أَحَدٌ اللَّهُ الصَّمَدُ لَمْ يَلِدْ وَلَمْ يُولَدْ وَلَمْ يَكُن لَّهُ كُفُوًا أَحَدٌ', count: 3, title: 'سورة الإخلاص', audioId: 2 },
  { text: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ مِن شَرِّ مَا خَلَقَ وَمِن شَرِّ غَاسِقٍ إِذَا وَقَبَ وَمِن شَرِّ النَّفَّاثَاتِ فِي الْعُقَدِ وَمِن شَرِّ حَاسِدٍ إِذَا حَسَدَ', count: 3, title: 'سورة الفلق', audioId: 3 },
  { text: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ قُلْ أَعُوذُ بِرَبِّ النَّاسِ مَلِكِ النَّاسِ إِلَٰهِ النَّاسِ مِن شَرِّ الْوَسْوَاسِ الْخَنَّاسِ الَّذِي يُوَسْوِسُ فِي صُدُورِ النَّاسِ مِنَ الْجِنَّةِ وَالنَّاسِ', count: 3, title: 'سورة الناس', audioId: 4 },
  { text: 'أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لاَ إِلَهَ إِلاَّ اللَّهُ وَحْدَهُ لاَ شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ، رَبِّ أَسْأَلُكَ خَيْرَ مَا فِي هَذَا الْيَوْمِ وَخَيْرَ مَا بَعْدَهُ، وَأَعُوذُ بِكَ مِنْ شَرِّ مَا فِي هَذَا الْيَوْمِ وَشَرِّ مَا بَعْدَهُ، رَبِّ أَعُوذُ بِكَ مِنَ الْكَسَلِ وَسُوءِ الْكِبَرِ، رَبِّ أَعُوذُ بِكَ مِنْ عَذَابٍ فِي النَّارِ وَعَذَابٍ فِي الْقَبْرِ', count: 1, title: 'أصبحنا وأصبح الملك', audioId: null },
  { text: 'اللَّهُمَّ بِكَ أَصْبَحْنَا وَبِكَ أَمْسَيْنَا وَبِكَ نَحْيَا وَبِكَ نَمُوتُ وَإِلَيْكَ النُّشُورُ', count: 1, title: 'دعاء الصباح', audioId: null },
  { text: 'حَسْبِيَ اللَّهُ لاَ إِلَهَ إِلاَّ هُوَ عَلَيْهِ تَوَكَّلْتُ وَهُوَ رَبُّ الْعَرْشِ الْعَظِيمِ', count: 7, title: 'حسبي الله', audioId: null },
  { text: 'بِسْمِ اللَّهِ الَّذِي لاَ يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الأَرْضِ وَلاَ فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ', count: 3, title: 'بسم الله الذي لا يضر', audioId: null },
  { text: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ', count: 100, title: 'سبحان الله وبحمده', audioId: null },
  { text: 'لاَ إِلَهَ إِلاَّ اللَّهُ وَحْدَهُ لاَ شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ، وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ', count: 10, title: 'لا إله إلا الله', audioId: null },
  { text: 'أَسْتَغْفِرُ اللَّهَ وَأَتُوبُ إِلَيْهِ', count: 100, title: 'أستغفر الله', audioId: null },
]

const azkarEvening = [
  { text: 'أَعُوذُ بِاللَّهِ مِنَ الشَّيْطَانِ الرَّجِيمِ. اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ ۚ لَا تَأْخُذُهُ سِنَةٌ وَلَا نَوْمٌ ۚ لَّهُ مَا فِي السَّمَاوَاتِ وَمَا فِي الْأَرْضِ ۗ مَن ذَا الَّذِي يَشْفَعُ عِندَهُ إِلَّا بِإِذْنِهِ ۚ يَعْلَمُ مَا بَيْنَ أَيْدِيهِمْ وَمَا خَلْفَهُمْ ۖ وَلَا يُحِيطُونَ بِشَيْءٍ مِّنْ عِلْمِهِ إِلَّا بِمَا شَاءَ ۚ وَسِعَ كُرْسِيُّهُ السَّمَاوَاتِ وَالْأَرْضَ ۖ وَلَا يَئُودُهُ حِفْظُهُمَا ۚ وَهُوَ الْعَلِيُّ الْعَظِيمُ', count: 1, title: 'آية الكرسي', audioId: 1 },
  { text: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ قُلْ هُوَ اللَّهُ أَحَدٌ اللَّهُ الصَّمَدُ لَمْ يَلِدْ وَلَمْ يُولَدْ وَلَمْ يَكُن لَّهُ كُفُوًا أَحَدٌ', count: 3, title: 'سورة الإخلاص', audioId: 2 },
  { text: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ مِن شَرِّ مَا خَلَقَ وَمِن شَرِّ غَاسِقٍ إِذَا وَقَبَ وَمِن شَرِّ النَّفَّاثَاتِ فِي الْعُقَدِ وَمِن شَرِّ حَاسِدٍ إِذَا حَسَدَ', count: 3, title: 'سورة الفلق', audioId: 3 },
  { text: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ قُلْ أَعُوذُ بِرَبِّ النَّاسِ مَلِكِ النَّاسِ إِلَٰهِ النَّاسِ مِن شَرِّ الْوَسْوَاسِ الْخَنَّاسِ الَّذِي يُوَسْوِسُ فِي صُدُورِ النَّاسِ مِنَ الْجِنَّةِ وَالنَّاسِ', count: 3, title: 'سورة الناس', audioId: 4 },
  { text: 'أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لاَ إِلَهَ إِلاَّ اللَّهُ وَحْدَهُ لاَ شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ', count: 1, title: 'أمسينا وأمسى الملك', audioId: null },
  { text: 'اللَّهُمَّ بِكَ أَمْسَيْنَا وَبِكَ أَصْبَحْنَا، وَبِكَ نَحْيَا وَبِكَ نَمُوتُ وَإِلَيْكَ الْمَصِيرُ', count: 1, title: 'دعاء المساء', audioId: null },
  { text: 'حَسْبِيَ اللَّهُ لاَ إِلَهَ إِلاَّ هُوَ عَلَيْهِ تَوَكَّلْتُ وَهُوَ رَبُّ الْعَرْشِ الْعَظِيمِ', count: 7, title: 'حسبي الله', audioId: null },
  { text: 'أَعُوذُ بِكَلِمَاتِ اللَّهِ التَّامَّاتِ مِنْ شَرِّ مَا خَلَقَ', count: 3, title: 'أعوذ بكلمات الله', audioId: null },
  { text: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ', count: 100, title: 'سبحان الله وبحمده', audioId: null },
]

// أذكار متنوعة - جديدة ومحسّنة
const azkarCategories = [
  {
    id: 'daily',
    title: 'أذكار يومية',
    icon: '🌞',
    items: [
      { title: 'دعاء الاستيقاظ', text: 'الْحَمْدُ لِلَّهِ الَّذِي أَحْيَانَا بَعْدَ مَا أَمَاتَنَا وَإِلَيْهِ النُّشُورُ', count: 1 },
      { title: 'دعاء النوم', text: 'بِاسْمِكَ اللَّهُمَّ أَمُوتُ وَأَحْيَا', count: 1 },
      { title: 'دعاء لبس الثوب', text: 'الْحَمْدُ لِلَّهِ الَّذِي كَسَانِي هَذَا وَرَزَقَنِيهِ مِنْ غَيْرِ حَوْلٍ مِنِّي وَلَا قُوَّةٍ', count: 1 },
      { title: 'دعاء لبس الثوب الجديد', text: 'اللَّهُمَّ لَكَ الْحَمْدُ أَنْتَ كَسَوْتَنِيهِ، أَسْأَلُكَ مِنْ خَيْرِهِ وَخَيْرِ مَا صُنِعَ لَهُ، وَأَعُوذُ بِكَ مِنْ شَرِّهِ وَشَرِّ مَا صُنِعَ لَهُ', count: 1 },
      { title: 'دعاء خلع الثوب', text: 'بِسْمِ اللَّهِ', count: 1 },
      { title: 'دعاء دخول الخلاء', text: 'اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْخُبْثِ وَالْخَبَائِثِ', count: 1 },
      { title: 'دعاء الخروج من الخلاء', text: 'غُفْرَانَكَ', count: 1 },
    ]
  },
  {
    id: 'home',
    title: 'أذكار البيت',
    icon: '🏠',
    items: [
      { title: 'دعاء دخول المنزل', text: 'بِسْمِ اللَّهِ وَلَجْنَا، وَبِسْمِ اللَّهِ خَرَجْنَا، وَعَلَى رَبِّنَا تَوَكَّلْنَا', count: 1 },
      { title: 'دعاء الخروج من المنزل', text: 'بِسْمِ اللَّهِ، تَوَكَّلْتُ عَلَى اللَّهِ، وَلَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ', count: 1 },
      { title: 'دعاء الخروج من المنزل (كامل)', text: 'بِسْمِ اللَّهِ، تَوَكَّلْتُ عَلَى اللَّهِ، وَلَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ، اللَّهُمَّ إِنِّي أَعُوذُ بِكَ أَنْ أَضِلَّ أَوْ أُضَلَّ، أَوْ أَزِلَّ أَوْ أُزَلَّ، أَوْ أَظْلِمَ أَوْ أُظْلَمَ، أَوْ أَجْهَلَ أَوْ يُجْهَلَ عَلَيَّ', count: 1 },
    ]
  },
  {
    id: 'masjid',
    title: 'أذكار المسجد',
    icon: '🕌',
    items: [
      { title: 'دعاء الذهاب للمسجد', text: 'اللَّهُمَّ اجْعَلْ فِي قَلْبِي نُورًا، وَفِي لِسَانِي نُورًا، وَاجْعَلْ فِي سَمْعِي نُورًا، وَاجْعَلْ فِي بَصَرِي نُورًا', count: 1 },
      { title: 'دعاء دخول المسجد', text: 'أَعُوذُ بِاللَّهِ الْعَظِيمِ، وَبِوَجْهِهِ الْكَرِيمِ، وَسُلْطَانِهِ الْقَدِيمِ، مِنَ الشَّيْطَانِ الرَّجِيمِ، بِسْمِ اللَّهِ، وَالصَّلَاةُ وَالسَّلَامُ عَلَى رَسُولِ اللَّهِ، اللَّهُمَّ افْتَحْ لِي أَبْوَابَ رَحْمَتِكَ', count: 1 },
      { title: 'دعاء الخروج من المسجد', text: 'بِسْمِ اللَّهِ، وَالصَّلَاةُ وَالسَّلَامُ عَلَى رَسُولِ اللَّهِ، اللَّهُمَّ إِنِّي أَسْأَلُكَ مِنْ فَضْلِكَ', count: 1 },
    ]
  },
  {
    id: 'food',
    title: 'أذكار الطعام',
    icon: '🍽️',
    items: [
      { title: 'دعاء قبل الطعام', text: 'بِسْمِ اللَّهِ', count: 1 },
      { title: 'إذا نسي التسمية', text: 'بِسْمِ اللَّهِ أَوَّلَهُ وَآخِرَهُ', count: 1 },
      { title: 'دعاء بعد الطعام', text: 'الْحَمْدُ لِلَّهِ الَّذِي أَطْعَمَنِي هَذَا وَرَزَقَنِيهِ مِنْ غَيْرِ حَوْلٍ مِنِّي وَلَا قُوَّةٍ', count: 1 },
      { title: 'دعاء الضيف لصاحب الطعام', text: 'اللَّهُمَّ بَارِكْ لَهُمْ فِيمَا رَزَقْتَهُمْ، وَاغْفِرْ لَهُمْ وَارْحَمْهُمْ', count: 1 },
      { title: 'دعاء الصائم إذا أفطر عند قوم', text: 'أَفْطَرَ عِنْدَكُمُ الصَّائِمُونَ، وَأَكَلَ طَعَامَكُمُ الْأَبْرَارُ، وَصَلَّتْ عَلَيْكُمُ الْمَلَائِكَةُ', count: 1 },
    ]
  },
  {
    id: 'travel',
    title: 'أذكار السفر',
    icon: '✈️',
    items: [
      { title: 'دعاء السفر', text: 'اللَّهُ أَكْبَرُ، اللَّهُ أَكْبَرُ، اللَّهُ أَكْبَرُ، سُبْحَانَ الَّذِي سَخَّرَ لَنَا هَذَا وَمَا كُنَّا لَهُ مُقْرِنِينَ، وَإِنَّا إِلَى رَبِّنَا لَمُنْقَلِبُونَ', count: 1 },
      { title: 'دعاء الرجوع من السفر', text: 'آيِبُونَ تَائِبُونَ عَابِدُونَ لِرَبِّنَا حَامِدُونَ', count: 1 },
      { title: 'دعاء ركوب الدابة أو السيارة', text: 'بِسْمِ اللَّهِ، الْحَمْدُ لِلَّهِ، سُبْحَانَ الَّذِي سَخَّرَ لَنَا هَذَا وَمَا كُنَّا لَهُ مُقْرِنِينَ، وَإِنَّا إِلَى رَبِّنَا لَمُنْقَلِبُونَ', count: 1 },
      { title: 'دعاء دخول القرية أو البلدة', text: 'اللَّهُمَّ رَبَّ السَّمَاوَاتِ السَّبْعِ وَمَا أَظْلَلْنَ، وَرَبَّ الْأَرَضِينَ السَّبْعِ وَمَا أَقْلَلْنَ، وَرَبَّ الشَّيَاطِينِ وَمَا أَضْلَلْنَ، وَرَبَّ الرِّيَاحِ وَمَا ذَرَيْنَ، أَسْأَلُكَ خَيْرَ هَذِهِ الْقَرْيَةِ وَخَيْرَ أَهْلِهَا وَخَيْرَ مَا فِيهَا، وَأَعُوذُ بِكَ مِنْ شَرِّهَا وَشَرِّ أَهْلِهَا وَشَرِّ مَا فِيهَا', count: 1 },
    ]
  },
  {
    id: 'various',
    title: 'أذكار متنوعة',
    icon: '📿',
    items: [
      { title: 'دعاء الهم والحزن', text: 'اللَّهُمَّ إِنِّي عَبْدُكَ، ابْنُ عَبْدِكَ، ابْنُ أَمَتِكَ، نَاصِيَتِي بِيَدِكَ، مَاضٍ فِيَّ حُكْمُكَ، عَدْلٌ فِيَّ قَضَاؤُكَ، أَسْأَلُكَ بِكُلِّ اسْمٍ هُوَ لَكَ سَمَّيْتَ بِهِ نَفْسَكَ، أَوْ أَنْزَلْتَهُ فِي كِتَابِكَ، أَوْ عَلَّمْتَهُ أَحَدًا مِنْ خَلْقِكَ، أَوِ اسْتَأْثَرْتَ بِهِ فِي عِلْمِ الْغَيْبِ عِنْدَكَ، أَنْ تَجْعَلَ الْقُرْآنَ رَبِيعَ قَلْبِي، وَنُورَ صَدْرِي، وَجَلَاءَ حُزْنِي، وَذَهَابَ هَمِّي', count: 1 },
      { title: 'دعاء الكرب', text: 'لَا إِلَهَ إِلَّا اللَّهُ الْعَظِيمُ الْحَلِيمُ، لَا إِلَهَ إِلَّا اللَّهُ رَبُّ الْعَرْشِ الْعَظِيمِ، لَا إِلَهَ إِلَّا اللَّهُ رَبُّ السَّمَاوَاتِ وَرَبُّ الْأَرْضِ وَرَبُّ الْعَرْشِ الْكَرِيمِ', count: 1 },
      { title: 'دعاء الفرج', text: 'لَا إِلَهَ إِلَّا أَنْتَ سُبْحَانَكَ إِنِّي كُنْتُ مِنَ الظَّالِمِينَ', count: 1 },
      { title: 'دعاء لقاء العدو', text: 'اللَّهُمَّ إِنَّا نَجْعَلُكَ فِي نُحُورِهِمْ، وَنَعُوذُ بِكَ مِنْ شُرُورِهِمْ', count: 1 },
      { title: 'دعاء المطر', text: 'اللَّهُمَّ صَيِّبًا نَافِعًا', count: 1 },
      { title: 'دعاء الرعد', text: 'سُبْحَانَ الَّذِي يُسَبِّحُ الرَّعْدُ بِحَمْدِهِ وَالْمَلَائِكَةُ مِنْ خِيفَتِهِ', count: 1 },
      { title: 'دعاء الريح', text: 'اللَّهُمَّ إِنِّي أَسْأَلُكَ خَيْرَهَا وَخَيْرَ مَا فِيهَا وَخَيْرَ مَا أُرْسِلَتْ بِهِ، وَأَعُوذُ بِكَ مِنْ شَرِّهَا وَشَرِّ مَا فِيهَا وَشَرِّ مَا أُرْسِلَتْ بِهِ', count: 1 },
    ]
  },
]

// الرقية الشرعية - مرتبة ومصنفة
const ruqyahCategories = [
  {
    id: 'quran',
    title: 'آيات قرآنية',
    icon: '📖',
    color: '#059669',
    items: [
      { id: 'fatiha', title: 'سورة الفاتحة', text: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ ۝ الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ ۝ الرَّحْمَٰنِ الرَّحِيمِ ۝ مَالِكِ يَوْمِ الدِّينِ ۝ إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُ ۝ اهْدِنَا الصِّرَاطَ الْمُسْتَقِيمَ ۝ صِرَاطَ الَّذِينَ أَنْعَمْتَ عَلَيْهِمْ غَيْرِ الْمَغْضُوبِ عَلَيْهِمْ وَلَا الضَّالِّينَ', source: 'سورة الفاتحة كاملة', repeat: 7, hasAudio: true, audioId: 1 },
      { id: 'ayat_kursi', title: 'آية الكرسي', text: 'اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ ۚ لَا تَأْخُذُهُ سِنَةٌ وَلَا نَوْمٌ ۚ لَّهُ مَا فِي السَّمَاوَاتِ وَمَا فِي الْأَرْضِ ۗ مَن ذَا الَّذِي يَشْفَعُ عِندَهُ إِلَّا بِإِذْنِهِ ۚ يَعْلَمُ مَا بَيْنَ أَيْدِيهِمْ وَمَا خَلْفَهُمْ ۖ وَلَا يُحِيطُونَ بِشَيْءٍ مِّنْ عِلْمِهِ إِلَّا بِمَا شَاءَ ۚ وَسِعَ كُرْسِيُّهُ السَّمَاوَاتِ وَالْأَرْضَ ۖ وَلَا يَئُودُهُ حِفْظُهُمَا ۚ وَهُوَ الْعَلِيُّ الْعَظِيمُ', source: 'البقرة: 255', repeat: 3, hasAudio: true, audioId: 255 },
      { id: 'baqarah_end', title: 'خواتيم البقرة', text: 'آمَنَ الرَّسُولُ بِمَا أُنزِلَ إِلَيْهِ مِن رَّبِّهِ وَالْمُؤْمِنُونَ ۚ كُلٌّ آمَنَ بِاللَّهِ وَمَلَائِكَتِهِ وَكُتُبِهِ وَرُسُلِهِ لَا نُفَرِّقُ بَيْنَ أَحَدٍ مِّن رُّسُلِهِ ۚ وَقَالُوا سَمِعْنَا وَأَطَعْنَا ۖ غُفْرَانَكَ رَبَّنَا وَإِلَيْكَ الْمَصِيرُ ۝ لَا يُكَلِّفُ اللَّهُ نَفْسًا إِلَّا وُسْعَهَا ۚ لَهَا مَا كَسَبَتْ وَعَلَيْهَا مَا اكْتَسَبَتْ ۗ رَبَّنَا لَا تُؤَاخِذْنَا إِن نَّسِينَا أَوْ أَخْطَأْنَا ۚ رَبَّنَا وَلَا تَحْمِلْ عَلَيْنَا إِصْرًا كَمَا حَمَلْتَهُ عَلَى الَّذِينَ مِن قَبْلِنَا ۚ رَبَّنَا وَلَا تُحَمِّلْنَا مَا لَا طَاقَةَ لَنَا بِهِ ۖ وَاعْفُ عَنَّا وَاغْفِرْ لَنَا وَارْحَمْنَا ۚ أَنتَ مَوْلَانَا فَانصُرْنَا عَلَى الْقَوْمِ الْكَافِرِينَ', source: 'البقرة: 285-286', repeat: 1, hasAudio: false },
      { id: 'ikhlas', title: 'سورة الإخلاص', text: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ ۝ قُلْ هُوَ اللَّهُ أَحَدٌ ۝ اللَّهُ الصَّمَدُ ۝ لَمْ يَلِدْ وَلَمْ يُولَدْ ۝ وَلَمْ يَكُن لَّهُ كُفُوًا أَحَدٌ', source: 'سورة الإخلاص كاملة', repeat: 3, hasAudio: true, audioId: 112 },
      { id: 'falaq', title: 'سورة الفلق', text: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ ۝ قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ ۝ مِن شَرِّ مَا خَلَقَ ۝ وَمِن شَرِّ غَاسِقٍ إِذَا وَقَبَ ۝ وَمِن شَرِّ النَّفَّاثَاتِ فِي الْعُقَدِ ۝ وَمِن شَرِّ حَاسِدٍ إِذَا حَسَدَ', source: 'سورة الفلق كاملة', repeat: 3, hasAudio: true, audioId: 113 },
      { id: 'nas', title: 'سورة الناس', text: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ ۝ قُلْ أَعُوذُ بِرَبِّ النَّاسِ ۝ مَلِكِ النَّاسِ ۝ إِلَٰهِ النَّاسِ ۝ مِن شَرِّ الْوَسْوَاسِ الْخَنَّاسِ ۝ الَّذِي يُوَسْوِسُ فِي صُدُورِ النَّاسِ ۝ مِنَ الْجِنَّةِ وَالنَّاسِ', source: 'سورة الناس كاملة', repeat: 3, hasAudio: true, audioId: 114 },
    ]
  },
  {
    id: 'shifa',
    title: 'آيات الشفاء',
    icon: '💚',
    color: '#10b981',
    items: [
      { id: 'shifa1', title: 'آية الشفاء الأولى', text: 'وَيَشْفِ صُدُورَ قَوْمٍ مُّؤْمِنِينَ', source: 'التوبة: 14', repeat: 3, hasAudio: false },
      { id: 'shifa2', title: 'آية الشفاء الثانية', text: 'وَشِفَاءٌ لِّمَا فِي الصُّدُورِ وَهُدًى وَرَحْمَةٌ لِّلْمُؤْمِنِينَ', source: 'يونس: 57', repeat: 3, hasAudio: false },
      { id: 'shifa3', title: 'آية الشفاء الثالثة', text: 'وَنُنَزِّلُ مِنَ الْقُرْآنِ مَا هُوَ شِفَاءٌ وَرَحْمَةٌ لِّلْمُؤْمِنِينَ', source: 'الإسراء: 82', repeat: 3, hasAudio: false },
      { id: 'shifa4', title: 'آية الشفاء الرابعة', text: 'وَإِذَا مَرِضْتُ فَهُوَ يَشْفِينِ', source: 'الشعراء: 80', repeat: 3, hasAudio: false },
      { id: 'shifa5', title: 'آية الشفاء الخامسة', text: 'قُلْ هُوَ لِلَّذِينَ آمَنُوا هُدًى وَشِفَاءٌ', source: 'فصلت: 44', repeat: 3, hasAudio: false },
    ]
  },
  {
    id: 'nabawi',
    title: 'أدعية نبوية',
    icon: '🌙',
    color: '#7c3aed',
    items: [
      { id: 'dua_shifa', title: 'دعاء الشفاء', text: 'اللَّهُمَّ رَبَّ النَّاسِ، أَذْهِبِ الْبَاسَ، اشْفِهِ وَأَنْتَ الشَّافِي، لَا شِفَاءَ إِلَّا شِفَاؤُكَ، شِفَاءً لَا يُغَادِرُ سَقَمًا', source: 'رواه البخاري ومسلم', repeat: 7, hasAudio: false },
      { id: 'dua_jibreel', title: 'رقية جبريل عليه السلام', text: 'بِسْمِ اللَّهِ أَرْقِيكَ، مِنْ كُلِّ شَيْءٍ يُؤْذِيكَ، مِنْ شَرِّ كُلِّ نَفْسٍ أَوْ عَيْنِ حَاسِدٍ، اللَّهُ يَشْفِيكَ، بِسْمِ اللَّهِ أَرْقِيكَ', source: 'رواه مسلم', repeat: 3, hasAudio: false },
      { id: 'dua_hand', title: 'وضع اليد على الألم', text: 'بِسْمِ اللَّهِ (ثلاثاً)\nأَعُوذُ بِاللَّهِ وَقُدْرَتِهِ مِنْ شَرِّ مَا أَجِدُ وَأُحَاذِرُ (سبعاً)', source: 'رواه مسلم', repeat: 7, hasAudio: false },
      { id: 'dua_protection', title: 'دعاء الحفظ', text: 'بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ', source: 'رواه الترمذي وأبو داود', repeat: 3, hasAudio: false },
    ]
  },
  {
    id: 'ayn',
    title: 'العين والحسد',
    icon: '👁️',
    color: '#dc2626',
    items: [
      { id: 'ayn1', title: 'التعوذ من العين', text: 'أَعُوذُ بِكَلِمَاتِ اللَّهِ التَّامَّاتِ مِنْ كُلِّ شَيْطَانٍ وَهَامَّةٍ، وَمِنْ كُلِّ عَيْنٍ لَامَّةٍ', source: 'رواه البخاري', repeat: 3, hasAudio: false },
      { id: 'ayn2', title: 'التعوذ الشامل', text: 'أَعُوذُ بِكَلِمَاتِ اللَّهِ التَّامَّةِ مِنْ شَرِّ مَا خَلَقَ', source: 'رواه مسلم', repeat: 3, hasAudio: false },
      { id: 'ayn3', title: 'رقية العين', text: 'بِسْمِ اللَّهِ يُبْرِيكَ، وَمِنْ كُلِّ دَاءٍ يَشْفِيكَ، وَمِنْ شَرِّ حَاسِدٍ إِذَا حَسَدَ، وَشَرِّ كُلِّ ذِي عَيْنٍ', source: 'رواه مسلم', repeat: 3, hasAudio: false },
      { id: 'ayn4', title: 'ما شاء الله', text: 'مَا شَاءَ اللَّهُ لَا قُوَّةَ إِلَّا بِاللَّهِ', source: 'الكهف: 39', repeat: 7, hasAudio: false },
    ]
  },
  {
    id: 'sihr',
    title: 'السحر والمس',
    icon: '🛡️',
    color: '#1d4ed8',
    items: [
      { id: 'sihr1', title: 'آيات إبطال السحر', text: 'وَأَوْحَيْنَا إِلَىٰ مُوسَىٰ أَنْ أَلْقِ عَصَاكَ ۖ فَإِذَا هِيَ تَلْقَفُ مَا يَأْفِكُونَ ۝ فَوَقَعَ الْحَقُّ وَبَطَلَ مَا كَانُوا يَعْمَلُونَ ۝ فَغُلِبُوا هُنَالِكَ وَانقَلَبُوا صَاغِرِينَ', source: 'الأعراف: 117-119', repeat: 3, hasAudio: false },
      { id: 'sihr2', title: 'آيات السحر - يونس', text: 'فَلَمَّا أَلْقَوْا قَالَ مُوسَىٰ مَا جِئْتُم بِهِ السِّحْرُ ۖ إِنَّ اللَّهَ سَيُبْطِلُهُ ۖ إِنَّ اللَّهَ لَا يُصْلِحُ عَمَلَ الْمُفْسِدِينَ ۝ وَيُحِقُّ اللَّهُ الْحَقَّ بِكَلِمَاتِهِ وَلَوْ كَرِهَ الْمُجْرِمُونَ', source: 'يونس: 81-82', repeat: 3, hasAudio: false },
      { id: 'sihr3', title: 'آيات السحر - طه', text: 'قَالَ بَلْ أَلْقُوا ۖ فَإِذَا حِبَالُهُمْ وَعِصِيُّهُمْ يُخَيَّلُ إِلَيْهِ مِن سِحْرِهِمْ أَنَّهَا تَسْعَىٰ ۝ فَأَوْجَسَ فِي نَفْسِهِ خِيفَةً مُّوسَىٰ ۝ قُلْنَا لَا تَخَفْ إِنَّكَ أَنتَ الْأَعْلَىٰ ۝ وَأَلْقِ مَا فِي يَمِينِكَ تَلْقَفْ مَا صَنَعُوا ۖ إِنَّمَا صَنَعُوا كَيْدُ سَاحِرٍ ۖ وَلَا يُفْلِحُ السَّاحِرُ حَيْثُ أَتَىٰ', source: 'طه: 66-69', repeat: 3, hasAudio: false },
    ]
  }
]

// الأدعية المميزة - محسّنة
const featuredDuas = [
  {
    id: 1,
    title: 'دعاء الصباح',
    text: 'اللَّهُمَّ بِكَ أَصْبَحْنَا، وَبِكَ أَمْسَيْنَا، وَبِكَ نَحْيَا، وَبِكَ نَمُوتُ، وَإِلَيْكَ النُّشُورُ',
    icon: '🌅',
    color: '#f59e0b',
    bgGradient: 'linear-gradient(135deg, #fef3c7, #fde68a)',
  },
  {
    id: 2,
    title: 'سيد الاستغفار',
    text: 'اللَّهُمَّ أَنْتَ رَبِّي، لَا إِلَهَ إِلَّا أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ، وَأَنَا عَلَى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ، أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ، وَأَبُوءُ لَكَ بِذَنْبِي، فَاغْفِرْ لِي، فَإِنَّهُ لَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ',
    icon: '💚',
    color: '#059669',
    bgGradient: 'linear-gradient(135deg, #d1fae5, #a7f3d0)',
  },
  {
    id: 3,
    title: 'دعاء الفرج',
    text: 'لَا إِلَهَ إِلَّا أَنْتَ سُبْحَانَكَ إِنِّي كُنْتُ مِنَ الظَّالِمِينَ',
    icon: '🤲',
    color: '#6366f1',
    bgGradient: 'linear-gradient(135deg, #e0e7ff, #c7d2fe)',
  },
  {
    id: 4,
    title: 'دعاء الهم والحزن',
    text: 'اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْهَمِّ وَالْحَزَنِ، وَالْعَجْزِ وَالْكَسَلِ، وَالْبُخْلِ وَالْجُبْنِ، وَضَلَعِ الدَّيْنِ وَغَلَبَةِ الرِّجَالِ',
    icon: '💙',
    color: '#2563eb',
    bgGradient: 'linear-gradient(135deg, #dbeafe, #bfdbfe)',
  },
]

const surahNames = [
  'الفاتحة','البقرة','آل عمران','النساء','المائدة','الأنعام','الأعراف','الأنفال','التوبة','يونس','هود','يوسف','الرعد','إبراهيم','الحجر','النحل',
  'الإسراء','الكهف','مريم','طه','الأنبياء','الحج','المؤمنون','النور','الفرقان','الشعراء','النمل','القصص','العنكبوت','الروم','لقمان','السجدة',
  'الأحزاب','سبأ','فاطر','يس','الصافات','ص','الزمر','غافر','فصلت','الشورى','الزخرف','الدخان','الجاثية','الأحقاف','محمد','الفتح',
  'الحجرات','ق','الذاريات','الطور','النجم','القمر','الرحمن','الواقعة','الحديد','المجادلة','الحشر','الممتحنة','الصف','الجمعة','المنافقون','التغابن',
  'الطلاق','التحريم','الملك','القلم','الحاقة','المعارج','نوح','الجن','المزمل','المدثر','القيامة','الإنسان','المرسلات','النبأ','النازعات','عبس',
  'التكوير','الانفطار','المطففين','الانشقاق','البروج','الطارق','الأعلى','الغاشية','الفجر','البلد','الشمس','الليل','الضحى','الشرح','التين','العلق',
  'القدر','البينة','الزلزلة','العاديات','القارعة','التكاثر','العصر','الهمزة','الفيل','قريش','الماعون','الكوثر','الكافرون','النصر','المسد','الإخلاص',
  'الفلق','الناس',
]

// قائمة القراء
const reciters = [
  { id: 'alafasy', name: 'مشاري العفاسي', type: 'مرتل', server: 'https://server8.mp3quran.net/afs', flag: '🇰🇼' },
  { id: 'husary', name: 'محمود خليل الحصري', type: 'مرتل', server: 'https://server13.mp3quran.net/husr', flag: '🇪🇬' },
  { id: 'sudais', name: 'عبد الرحمن السديس', type: 'مرتل', server: 'https://server11.mp3quran.net/sds', flag: '🇸🇦' },
  { id: 'maher', name: 'ماهر المعيقلي', type: 'مرتل', server: 'https://server12.mp3quran.net/maher', flag: '🇸🇦' },
  { id: 'ghamdi', name: 'سعد الغامدي', type: 'مرتل', server: 'https://server7.mp3quran.net/s_gmd', flag: '🇸🇦' },
  { id: 'basit', name: 'عبد الباسط عبد الصمد', type: 'مرتل', server: 'https://server7.mp3quran.net/basit', flag: '🇪🇬' },
  { id: 'minshawi', name: 'محمد صديق المنشاوي', type: 'مرتل', server: 'https://server10.mp3quran.net/minsh', flag: '🇪🇬' },
  { id: 'ajmy', name: 'أحمد العجمي', type: 'مرتل', server: 'https://server10.mp3quran.net/ajm', flag: '🇸🇦' },
  { id: 'yasser', name: 'ياسر الدوسري', type: 'مرتل', server: 'https://server11.mp3quran.net/yasser', flag: '🇸🇦' },
  { id: 'shuraim', name: 'سعود الشريم', type: 'مرتل', server: 'https://server7.mp3quran.net/shur', flag: '🇸🇦' },
  { id: 'husary_mjwd', name: 'الحصري - مجود', type: 'مجوّد', server: 'https://server13.mp3quran.net/husr_mjwd', flag: '🇪🇬' },
  { id: 'basit_mjwd', name: 'عبد الباسط - مجود', type: 'مجوّد', server: 'https://server7.mp3quran.net/basit_mjwd', flag: '🇪🇬' },
  { id: 'minsh_mjwd', name: 'المنشاوي - مجود', type: 'مجوّد', server: 'https://server10.mp3quran.net/minsh_mjwd', flag: '🇪🇬' },
]

// عدد ركعات كل صلاة
const prayerRakaat = [
  { name: 'الفجر', fard: 2, sunnaBefore: 2, sunnaAfter: 0, icon: '🌙' },
  { name: 'الظهر', fard: 4, sunnaBefore: 4, sunnaAfter: 2, icon: '☀️' },
  { name: 'العصر', fard: 4, sunnaBefore: 4, sunnaAfter: 0, icon: '🌤️' },
  { name: 'المغرب', fard: 3, sunnaBefore: 0, sunnaAfter: 2, icon: '🌆' },
  { name: 'العشاء', fard: 4, sunnaBefore: 0, sunnaAfter: 2, icon: '🌃' },
  { name: 'الوتر', fard: 0, sunnaBefore: 0, sunnaAfter: 0, witr: '1 أو 3 أو 5 أو 7 أو 9 أو 11', icon: '🌟' },
  { name: 'الجمعة', fard: 2, sunnaBefore: 4, sunnaAfter: 4, icon: '🕌' },
  { name: 'التراويح', fard: 0, sunnaBefore: 0, sunnaAfter: 0, witr: '8 أو 20 ركعة', icon: '🌙' },
]

// تعليم الصلاة - محسّن وأشمل
const prayerLessons = [
  {
    id: 'rakaat',
    title: 'عدد الركعات',
    icon: '🔢',
    description: 'عدد ركعات كل صلاة فرض وسنة',
    steps: []
  },
  {
    id: 'wudu',
    title: 'الوضوء',
    icon: '💧',
    description: 'تعلم كيفية الوضوء الصحيح',
    steps: [
      { title: 'النية', desc: 'انوِ الوضوء في قلبك للصلاة', detail: 'النية محلها القلب ولا يُشترط النطق بها' },
      { title: 'التسمية', desc: 'قل: بسم الله', detail: 'يُستحب قول بسم الله الرحمن الرحيم' },
      { title: 'غسل الكفين', desc: 'اغسل كفيك ثلاث مرات', detail: 'ابدأ باليد اليمنى ثم اليسرى' },
      { title: 'المضمضة', desc: 'تمضمض ثلاث مرات', detail: 'أدر الماء في فمك ثم أخرجه' },
      { title: 'الاستنشاق', desc: 'استنشق الماء ثلاثاً', detail: 'اجذب الماء بأنفك ثم استنثره' },
      { title: 'غسل الوجه', desc: 'اغسل وجهك ثلاث مرات', detail: 'من منابت الشعر إلى أسفل الذقن ومن الأذن للأذن' },
      { title: 'غسل اليدين للمرفقين', desc: 'اغسل يديك إلى المرفقين ثلاثاً', detail: 'ابدأ باليمنى، وأدخل المرفقين في الغسل' },
      { title: 'مسح الرأس', desc: 'امسح رأسك مرة واحدة', detail: 'ابدأ من مقدمة الرأس إلى القفا ثم عد' },
      { title: 'مسح الأذنين', desc: 'امسح أذنيك', detail: 'أدخل السبابتين في صماخي الأذنين وامسح ظاهرهما بالإبهامين' },
      { title: 'غسل القدمين', desc: 'اغسل قدميك إلى الكعبين ثلاثاً', detail: 'ابدأ باليمنى وخلل بين الأصابع' },
      { title: 'الدعاء بعد الوضوء', desc: 'أشهد أن لا إله إلا الله وحده لا شريك له، وأشهد أن محمداً عبده ورسوله', detail: 'ثم قل: اللهم اجعلني من التوابين واجعلني من المتطهرين' },
    ]
  },
  {
    id: 'prayer',
    title: 'كيفية الصلاة',
    icon: '🕌',
    description: 'تعلم أركان الصلاة وكيفيتها',
    steps: [
      { title: 'استقبال القبلة', desc: 'توجه نحو الكعبة المشرفة', detail: 'تأكد من اتجاه القبلة في مكانك' },
      { title: 'النية', desc: 'انوِ الصلاة في قلبك', detail: 'حدد الصلاة التي تريد أداءها' },
      { title: 'تكبيرة الإحرام', desc: 'ارفع يديك وقل: الله أكبر', detail: 'ارفع يديك حذو منكبيك أو أذنيك' },
      { title: 'وضع اليدين', desc: 'ضع يدك اليمنى على اليسرى على صدرك', detail: 'هذا هو القيام' },
      { title: 'دعاء الاستفتاح', desc: 'سبحانك اللهم وبحمدك...', detail: 'أو: اللهم باعد بيني وبين خطاياي...' },
      { title: 'قراءة الفاتحة', desc: 'اقرأ سورة الفاتحة', detail: 'قل: أعوذ بالله من الشيطان الرجيم، بسم الله الرحمن الرحيم، الحمد لله رب العالمين...' },
      { title: 'قراءة سورة', desc: 'اقرأ ما تيسر من القرآن', detail: 'في الركعتين الأوليين' },
      { title: 'الركوع', desc: 'انحنِ وقل: سبحان ربي العظيم (3 مرات)', detail: 'اجعل ظهرك مستوياً ويديك على ركبتيك' },
      { title: 'الرفع من الركوع', desc: 'قم وقل: سمع الله لمن حمده، ربنا ولك الحمد', detail: 'ارفع يديك كتكبيرة الإحرام' },
      { title: 'السجدة الأولى', desc: 'اسجد وقل: سبحان ربي الأعلى (3 مرات)', detail: 'السجود على 7 أعضاء: الجبهة والأنف واليدين والركبتين وأطراف القدمين' },
      { title: 'الجلسة بين السجدتين', desc: 'اجلس وقل: رب اغفر لي', detail: 'اجلس على قدمك اليسرى وانصب اليمنى' },
      { title: 'السجدة الثانية', desc: 'اسجد مرة أخرى', detail: 'كالسجدة الأولى' },
      { title: 'التشهد', desc: 'اجلس واقرأ التشهد', detail: 'التحيات لله والصلوات والطيبات، السلام عليك أيها النبي...' },
      { title: 'الصلاة الإبراهيمية', desc: 'في التشهد الأخير', detail: 'اللهم صل على محمد وعلى آل محمد...' },
      { title: 'التسليم', desc: 'التفت يميناً وقل: السلام عليكم ورحمة الله، ثم شمالاً', detail: 'بهذا تنتهي الصلاة' },
    ]
  },
  {
    id: 'tayammum',
    title: 'التيمم',
    icon: '🏜️',
    description: 'البديل عن الوضوء عند عدم وجود الماء',
    steps: [
      { title: 'النية', desc: 'انوِ التيمم للصلاة', detail: 'عند فقد الماء أو المرض أو البرد الشديد' },
      { title: 'التسمية', desc: 'قل: بسم الله', detail: 'كما في الوضوء' },
      { title: 'الضربة الأولى', desc: 'اضرب بكفيك على التراب الطاهر', detail: 'ضربة واحدة' },
      { title: 'مسح الوجه', desc: 'امسح وجهك بكفيك', detail: 'مرة واحدة' },
      { title: 'مسح اليدين', desc: 'امسح يديك إلى الرسغين', detail: 'امسح ظاهر الكف اليمنى بباطن اليسرى والعكس' },
    ]
  },
  {
    id: 'afterPrayer',
    title: 'أذكار بعد الصلاة',
    icon: '📿',
    description: 'الأذكار والأدعية بعد السلام',
    steps: [
      { title: 'الاستغفار', desc: 'أستغفر الله (3 مرات)', detail: 'فور السلام من الصلاة' },
      { title: 'اللهم أنت السلام', desc: 'اللهم أنت السلام ومنك السلام تباركت يا ذا الجلال والإكرام', detail: 'مرة واحدة' },
      { title: 'التهليل', desc: 'لا إله إلا الله وحده لا شريك له، له الملك وله الحمد وهو على كل شيء قدير', detail: 'مرة واحدة' },
      { title: 'التسبيح', desc: 'سبحان الله (33 مرة)', detail: 'ويمكن استخدام المسبحة' },
      { title: 'التحميد', desc: 'الحمد لله (33 مرة)', detail: '' },
      { title: 'التكبير', desc: 'الله أكبر (33 مرة)', detail: 'ثم تقول تمام المئة: لا إله إلا الله وحده لا شريك له، له الملك وله الحمد وهو على كل شيء قدير' },
      { title: 'آية الكرسي', desc: 'اقرأ آية الكرسي', detail: 'من قرأها بعد كل صلاة لم يمنعه من دخول الجنة إلا الموت' },
    ]
  },
  {
    id: 'janazah',
    title: 'صلاة الجنازة',
    icon: '🪦',
    description: 'كيفية الصلاة على الميت',
    steps: [
      { title: 'التكبيرة الأولى', desc: 'كبّر وارفع يديك', detail: 'ثم اقرأ سورة الفاتحة' },
      { title: 'التكبيرة الثانية', desc: 'كبّر بدون رفع اليدين', detail: 'ثم صلِّ على النبي ﷺ (الصلاة الإبراهيمية)' },
      { title: 'التكبيرة الثالثة', desc: 'كبّر', detail: 'ثم ادعُ للميت: اللهم اغفر له وارحمه وعافه واعفُ عنه...' },
      { title: 'التكبيرة الرابعة', desc: 'كبّر', detail: 'ثم قل: اللهم لا تحرمنا أجره ولا تفتنا بعده واغفر لنا وله' },
      { title: 'التسليم', desc: 'سلّم عن يمينك', detail: 'تسليمة واحدة أو تسليمتين' },
    ]
  },
]

const quizQuestions = [
  { q: 'كم عدد سور القرآن؟', options: ['112','113','114','115'], correct: 2 },
  { q: 'أطول سورة في القرآن؟', options: ['آل عمران','البقرة','النساء','المائدة'], correct: 1 },
  { q: 'أقصر سورة في القرآن؟', options: ['الكوثر','الإخلاص','الفلق','الناس'], correct: 0 },
  { q: 'كم عدد أجزاء القرآن؟', options: ['28','29','30','31'], correct: 2 },
  { q: 'في أي سورة آية الكرسي؟', options: ['آل عمران','البقرة','النساء','المائدة'], correct: 1 },
  { q: 'ما قلب القرآن؟', options: ['يس','الرحمن','الملك','الكهف'], correct: 0 },
]
const KEYS = ['$2a$10$o1kfRBLmEyXVEWiFT3OQyed3IYME4ZKvTEz9hBXbv2PVlWOg4.102']
const BIN_ID = '6a15d85c0ccfe462544f6061'

type DuaRequestItem = { id: string; name: string; reason: string; prayersCount: number; createdAt: number }

const defaultDuaRequests: DuaRequestItem[] = [
  { id: 'd1', name: 'والدة أحمد', reason: 'بالشفاء العاجل من المرض', prayersCount: 142, createdAt: Date.now() - 7200000 },
  { id: 'd2', name: 'محمود عبد السلام', reason: 'بالتوفيق في الامتحانات', prayersCount: 85, createdAt: Date.now() - 10800000 },
  { id: 'd3', name: 'فاطمة الزهراء', reason: 'بالذرية الصالحة', prayersCount: 230, createdAt: Date.now() - 86400000 },
]

// ========== Types ==========
type PageAyah = { number: number; numberInSurah: number; text: string; surah: { number: number; name: string } }
type PrayerTime = { Fajr: string; Sunrise: string; Dhuhr: string; Asr: string; Maghrib: string; Isha: string }

// ========== Context for Theme ==========
import { createContext, useContext } from 'react'

interface ThemeContextType {
  dark: boolean
  toggle: () => void
}

const ThemeContext = createContext<ThemeContextType>({ dark: false, toggle: () => {} })

const useTheme = () => useContext(ThemeContext)

// ========== Styles ==========
const amiri = "'Amiri', 'Traditional Arabic', serif"
const cairo = "'Cairo', 'Segoe UI', Tahoma, Arial, sans-serif"

// ========== Components ==========

// Feature Dua - محسّن
function FeaturedDua() {
  const [current, setCurrent] = useState(0)
  const [copied, setCopied] = useState(false)
  const { dark } = useTheme()
  const dua = featuredDuas[current]

  useEffect(() => {
    const i = setInterval(() => setCurrent(p => (p + 1) % featuredDuas.length), 8000)
    return () => clearInterval(i)
  }, [])

  return (
    <div style={{
      background: dark ? 'linear-gradient(135deg, #1e293b, #334155)' : dua.bgGradient,
      borderRadius: 20,
      padding: 20,
      marginBottom: 20,
      border: `2px solid ${dark ? '#475569' : `${dua.color}30`}`,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
        <span style={{ fontSize: 28 }}>{dua.icon}</span>
        <h3 style={{ fontWeight: 700, color: dark ? '#f8fafc' : dua.color, fontSize: 16, margin: 0 }}>{dua.title}</h3>
      </div>
      <p style={{ fontFamily: amiri, fontSize: 18, lineHeight: 2, color: dark ? '#e2e8f0' : '#1e293b', textAlign: 'center', margin: '0 0 16px' }}>
        {dua.text}
      </p>
      <div style={{ display: 'flex', gap: 8, justifyContent: 'center', alignItems: 'center' }}>
        <button
          onClick={() => { navigator.clipboard.writeText(dua.text); setCopied(true); setTimeout(() => setCopied(false), 2000) }}
          style={{
            padding: '8px 16px', borderRadius: 10, border: 'none',
            background: copied ? '#10b981' : dark ? '#475569' : '#fff',
            color: copied ? '#fff' : dark ? '#f8fafc' : dua.color,
            fontWeight: 600, fontSize: 13, cursor: 'pointer'
          }}
        >
          {copied ? '✓ تم النسخ' : '📋 نسخ'}
        </button>
        <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
          {featuredDuas.map((_, i) => (
            <button key={i} onClick={() => setCurrent(i)} style={{
              width: 8, height: 8, borderRadius: '50%', border: 'none',
              background: i === current ? dua.color : dark ? '#64748b' : '#d1d5db', cursor: 'pointer', padding: 0
            }} />
          ))}
        </div>
      </div>
    </div>
  )
}

// Prayer Times - مُصلَح
function PrayerTimes() {
  const [times, setTimes] = useState<PrayerTime | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [hijriDate, setHijriDate] = useState('')
  const [nextPrayer, setNextPrayer] = useState<{ name: string; time: string; remaining: string } | null>(null)
  const [manualCity, setManualCity] = useState('Cairo')
  const { dark } = useTheme()

  const prayerNames: Record<string, { ar: string; icon: string }> = {
    Fajr: { ar: 'الفجر', icon: '🌙' },
    Sunrise: { ar: 'الشروق', icon: '🌅' },
    Dhuhr: { ar: 'الظهر', icon: '☀️' },
    Asr: { ar: 'العصر', icon: '🌤️' },
    Maghrib: { ar: 'المغرب', icon: '🌆' },
    Isha: { ar: 'العشاء', icon: '🌃' },
  }

  // تحويل من 24 ساعة إلى 12 ساعة
  const to12Hour = (time24: string): string => {
    if (!time24 || time24 === '--:--') return '--:--'
    const [h, m] = time24.split(':').map(Number)
    const period = h >= 12 ? 'م' : 'ص'
    const hour12 = h % 12 || 12
    return `${hour12}:${m.toString().padStart(2, '0')} ${period}`
  }

  const fetchTimes = useCallback(async (city: string) => {
    setLoading(true)
    setError(false)
    try {
      const today = new Date()
      const dateStr = `${today.getDate()}-${today.getMonth() + 1}-${today.getFullYear()}`
      const res = await fetch(`https://api.aladhan.com/v1/timingsByCity/${dateStr}?city=${encodeURIComponent(city)}&country=Egypt&method=5`, {
        signal: AbortSignal.timeout(10000)
      })
      const data = await res.json()
      if (data.code === 200 && data.data) {
        const t = data.data.timings
        setTimes({
          Fajr: t.Fajr?.split(' ')[0] || '--:--',
          Sunrise: t.Sunrise?.split(' ')[0] || '--:--',
          Dhuhr: t.Dhuhr?.split(' ')[0] || '--:--',
          Asr: t.Asr?.split(' ')[0] || '--:--',
          Maghrib: t.Maghrib?.split(' ')[0] || '--:--',
          Isha: t.Isha?.split(' ')[0] || '--:--',
        })
        if (data.data.date?.hijri) {
          setHijriDate(`${data.data.date.hijri.day} ${data.data.date.hijri.month.ar} ${data.data.date.hijri.year}`)
        }
        // حساب الصلاة القادمة
        const now = new Date()
        const prayers = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha']
        for (const p of prayers) {
          const timeStr = t[p]?.split(' ')[0]
          if (timeStr) {
            const [h, m] = timeStr.split(':').map(Number)
            const pt = new Date()
            pt.setHours(h, m, 0, 0)
            if (pt > now) {
              const diff = pt.getTime() - now.getTime()
              const hrs = Math.floor(diff / 3600000)
              const mins = Math.floor((diff % 3600000) / 60000)
              const hour12 = h % 12 || 12
              const period = h >= 12 ? 'م' : 'ص'
              setNextPrayer({ 
                name: prayerNames[p].ar, 
                time: `${hour12}:${m.toString().padStart(2, '0')} ${period}`, 
                remaining: hrs > 0 ? `${hrs} ساعة ${mins} دقيقة` : `${mins} دقيقة` 
              })
              break
            }
          }
        }
      } else {
        setError(true)
      }
    } catch (err) {
      console.error('Error fetching prayer times:', err)
      setError(true)
    }
    setLoading(false)
  }, [])

  useEffect(() => { fetchTimes(manualCity) }, [])

  const bg = dark ? '#1e293b' : '#fff'
  const text = dark ? '#f8fafc' : '#1e293b'
  const muted = dark ? '#94a3b8' : '#64748b'
  const border = dark ? '#334155' : '#e2e8f0'

  return (
    <div>
      <div style={{ textAlign: 'center', marginBottom: 16 }}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: dark ? '#1e40af20' : '#eff6ff', color: '#3b82f6', padding: '8px 16px', borderRadius: 999, fontSize: 14, fontWeight: 600 }}>
          🕌 مواعيد الصلاة
        </span>
      </div>
      
      <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
        <input 
          value={manualCity} 
          onChange={e => setManualCity(e.target.value)} 
          placeholder="اكتب اسم المدينة..." 
          onKeyDown={e => e.key === 'Enter' && fetchTimes(manualCity)} 
          style={{
            flex: 1, padding: '12px 14px', borderRadius: 10, border: `1px solid ${border}`,
            background: bg, color: text, fontSize: 14
          }} 
        />
        <button 
          onClick={() => fetchTimes(manualCity)} 
          style={{
            padding: '12px 20px', borderRadius: 10, border: 'none',
            background: '#2563eb', color: '#fff', fontWeight: 600, cursor: 'pointer'
          }}
        >
          بحث
        </button>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: 40 }}>
          <div style={{ width: 40, height: 40, border: `4px solid ${border}`, borderTop: '4px solid #2563eb', borderRadius: '50%', animation: 'spin 1s linear infinite', margin: '0 auto 16px' }} />
          <p style={{ color: muted }}>جاري تحميل المواقيت...</p>
        </div>
      ) : error ? (
        <div style={{ textAlign: 'center', padding: 30, background: dark ? '#7f1d1d20' : '#fef2f2', borderRadius: 12 }}>
          <p style={{ color: '#dc2626', marginBottom: 12 }}>⚠️ تعذر تحميل المواقيت</p>
          <button 
            onClick={() => fetchTimes(manualCity)} 
            style={{ padding: '10px 20px', borderRadius: 8, border: 'none', background: '#dc2626', color: '#fff', cursor: 'pointer', fontWeight: 600 }}
          >
            إعادة المحاولة
          </button>
        </div>
      ) : times ? (
        <>
          <div style={{ background: 'linear-gradient(135deg, #1e40af, #3b82f6)', borderRadius: 16, padding: 16, marginBottom: 16, color: '#fff', textAlign: 'center' }}>
            <div style={{ fontSize: 14, opacity: 0.9, marginBottom: 4 }}>📍 {manualCity}</div>
            <div style={{ fontFamily: amiri, fontSize: 18 }}>{hijriDate || 'التاريخ الهجري'}</div>
          </div>
          
          {nextPrayer && (
            <div style={{ background: 'linear-gradient(135deg, #059669, #10b981)', borderRadius: 16, padding: 20, marginBottom: 16, color: '#fff', textAlign: 'center' }}>
              <div style={{ fontSize: 13, opacity: 0.9 }}>الصلاة القادمة</div>
              <div style={{ fontSize: 28, fontWeight: 700, margin: '8px 0' }}>{nextPrayer.name}</div>
              <div style={{ fontSize: 24 }}>{nextPrayer.time}</div>
              <div style={{ fontSize: 14, marginTop: 8, opacity: 0.9 }}>⏳ متبقي {nextPrayer.remaining}</div>
            </div>
          )}
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {(['Fajr', 'Sunrise', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'] as const).map(p => (
              <div key={p} style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 16px',
                background: dark ? '#334155' : '#f8fafc', borderRadius: 12,
                border: nextPrayer?.name === prayerNames[p].ar ? '2px solid #10b981' : `1px solid ${border}`
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span style={{ fontSize: 20 }}>{prayerNames[p].icon}</span>
                  <span style={{ fontWeight: 600, color: text }}>{prayerNames[p].ar}</span>
                </div>
                <span style={{ fontWeight: 700, color: '#2563eb', fontSize: 18 }}>{to12Hour(times[p])}</span>
              </div>
            ))}
          </div>
        </>
      ) : null}
    </div>
  )
}

// Qibla Direction
function QiblaDirection() {
  const [angle, setAngle] = useState<number | null>(null)
  const [loading, setLoading] = useState(true)
  const [compassActive, setCompassActive] = useState(false)
  const [compassAngle, setCompassAngle] = useState(0)
  const { dark } = useTheme()

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(async pos => {
        try {
          const res = await fetch(`https://api.aladhan.com/v1/qibla/${pos.coords.latitude}/${pos.coords.longitude}`)
          const data = await res.json()
          if (data.code === 200) setAngle(data.data.direction)
        } catch { }
        setLoading(false)
      }, () => setLoading(false))
    } else {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (!compassActive) return
    const handler = (e: DeviceOrientationEvent) => { if (e.alpha !== null) setCompassAngle(e.alpha) }
    window.addEventListener('deviceorientation', handler)
    return () => window.removeEventListener('deviceorientation', handler)
  }, [compassActive])

  const enableCompass = async () => {
    if (typeof (DeviceOrientationEvent as any).requestPermission === 'function') {
      try { await (DeviceOrientationEvent as any).requestPermission() } catch { }
    }
    setCompassActive(true)
  }

  const qiblaDir = angle !== null ? angle - compassAngle : 0

  return (
    <div>
      <div style={{ textAlign: 'center', marginBottom: 20 }}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: dark ? '#b4530920' : '#fef3c7', color: '#b45309', padding: '8px 16px', borderRadius: 999, fontSize: 14, fontWeight: 600 }}>
          🧭 اتجاه القبلة
        </span>
      </div>
      {loading ? (
        <div style={{ textAlign: 'center', padding: 40 }}>
          <div style={{ width: 40, height: 40, border: `4px solid ${dark ? '#475569' : '#fde68a'}`, borderTop: '4px solid #d97706', borderRadius: '50%', animation: 'spin 1s linear infinite', margin: '0 auto 16px' }} />
          <p style={{ color: dark ? '#94a3b8' : '#92400e' }}>جاري تحديد الموقع...</p>
        </div>
      ) : (
        <div style={{ textAlign: 'center' }}>
          <div style={{
            position: 'relative', width: 260, height: 260, margin: '0 auto 24px',
            borderRadius: '50%', background: dark ? '#334155' : 'linear-gradient(135deg, #fef3c7, #fde68a)',
            border: `8px solid ${dark ? '#d97706' : '#b45309'}`,
            boxShadow: `0 10px 40px ${dark ? 'rgba(217,119,6,0.2)' : 'rgba(217,119,6,0.3)'}`
          }}>
            <div style={{ position: 'absolute', top: 16, left: '50%', transform: 'translateX(-50%)', fontWeight: 700, color: '#dc2626', fontSize: 14 }}>شمال</div>
            <div style={{ position: 'absolute', bottom: 16, left: '50%', transform: 'translateX(-50%)', fontWeight: 600, color: dark ? '#94a3b8' : '#374151', fontSize: 12 }}>جنوب</div>
            <div style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)', fontWeight: 600, color: dark ? '#94a3b8' : '#374151', fontSize: 12 }}>شرق</div>
            <div style={{ position: 'absolute', right: 16, top: '50%', transform: 'translateY(-50%)', fontWeight: 600, color: dark ? '#94a3b8' : '#374151', fontSize: 12 }}>غرب</div>
            <div style={{
              position: 'absolute', top: '50%', left: '50%', width: 80, height: 4,
              background: 'linear-gradient(to right, #059669, #10b981)',
              transformOrigin: 'left center', transform: `translate(0, -50%) rotate(${-qiblaDir}deg)`,
              transition: 'transform 0.3s', borderRadius: 4
            }}>
              <div style={{ position: 'absolute', right: -8, top: -6, width: 0, height: 0, borderLeft: '16px solid #059669', borderTop: '8px solid transparent', borderBottom: '8px solid transparent' }} />
            </div>
            <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', fontSize: 36 }}>🕋</div>
          </div>
          {angle && (
            <div style={{ background: dark ? '#334155' : '#ecfdf5', borderRadius: 12, padding: 12, marginBottom: 16 }}>
              <p style={{ color: dark ? '#10b981' : '#065f46', fontWeight: 600, margin: 0 }}>
                اتجاه القبلة: {Math.round(angle)}° من الشمال
              </p>
            </div>
          )}
          {!compassActive && (
            <button onClick={enableCompass} style={{
              width: '100%', padding: 16, borderRadius: 16,
              background: 'linear-gradient(135deg, #d97706, #f59e0b)', color: '#fff',
              border: 'none', fontWeight: 700, fontSize: 16, cursor: 'pointer'
            }}>🧭 تفعيل البوصلة</button>
          )}
        </div>
      )}
    </div>
  )
}

// Azkar Section - محسّن مع الأقسام الجديدة
function AzkarSection() {
  const [tab, setTab] = useState<'morning' | 'evening' | 'various'>('morning')
  const [selectedCategory, setSelectedCategory] = useState(0)
  const [counts, setCounts] = useState<Record<string, number>>({})
  const [expandedIdx, setExpandedIdx] = useState<number | null>(null)
  const [playingId, setPlayingId] = useState<string | null>(null)
  const { dark } = useTheme()
  const audioRef = useRef<HTMLAudioElement | null>(null)

  const azkarList = tab === 'morning' ? azkarMorning : tab === 'evening' ? azkarEvening : []
  const bg = dark ? '#1e293b' : '#fff'
  const muted = dark ? '#94a3b8' : '#64748b'
  const border = dark ? '#334155' : '#e2e8f0'

  const playAudio = (id: string) => {
    if (audioRef.current) { audioRef.current.pause() }
    if (playingId === id) { setPlayingId(null); return }
    const audioMap: Record<number, string> = {
      1: 'https://cdn.islamic.network/quran/audio/128/ar.alafasy/255.mp3',
      2: 'https://cdn.islamic.network/quran/audio-surah/128/ar.alafasy/112.mp3',
      3: 'https://cdn.islamic.network/quran/audio-surah/128/ar.alafasy/113.mp3',
      4: 'https://cdn.islamic.network/quran/audio-surah/128/ar.alafasy/114.mp3',
    }
    const audio = new Audio(audioMap[parseInt(id)] || audioMap[1])
    audioRef.current = audio
    setPlayingId(id)
    audio.onended = () => setPlayingId(null)
    audio.onerror = () => setPlayingId(null)
    audio.play().catch(() => setPlayingId(null))
  }

  const increment = (idx: number) => {
    const key = `${tab}-${idx}`
    const current = counts[key] || 0
    if (current < azkarList[idx].count) {
      setCounts({ ...counts, [key]: current + 1 })
      if (navigator.vibrate) navigator.vibrate(30)
    }
  }

  const resetAzkar = () => {
    const newCounts = { ...counts }
    azkarList.forEach((_, i) => delete newCounts[`${tab}-${i}`])
    setCounts(newCounts)
  }

  const totalDone = azkarList.reduce((acc, z, i) => acc + Math.min(counts[`${tab}-${i}`] || 0, z.count), 0)
  const totalTarget = azkarList.reduce((acc, z) => acc + z.count, 0)
  const pct = totalTarget > 0 ? (totalDone / totalTarget) * 100 : 0

  return (
    <div>
      <div style={{ textAlign: 'center', marginBottom: 16 }}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: dark ? '#d9770620' : '#fef3c7', color: '#d97706', padding: '8px 16px', borderRadius: 999, fontSize: 14, fontWeight: 600 }}>
          🤲 الأذكار والأدعية
        </span>
      </div>

      <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
        <button onClick={() => setTab('morning')} style={{ flex: 1, padding: 12, borderRadius: 12, border: 'none', background: tab === 'morning' ? '#f59e0b' : dark ? '#334155' : '#f1f5f9', color: tab === 'morning' ? '#fff' : muted, fontWeight: 700, cursor: 'pointer' }}>🌅 الصباح</button>
        <button onClick={() => setTab('evening')} style={{ flex: 1, padding: 12, borderRadius: 12, border: 'none', background: tab === 'evening' ? '#6366f1' : dark ? '#334155' : '#f1f5f9', color: tab === 'evening' ? '#fff' : muted, fontWeight: 700, cursor: 'pointer' }}>🌙 المساء</button>
        <button onClick={() => setTab('various')} style={{ flex: 1, padding: 12, borderRadius: 12, border: 'none', background: tab === 'various' ? '#10b981' : dark ? '#334155' : '#f1f5f9', color: tab === 'various' ? '#fff' : muted, fontWeight: 700, cursor: 'pointer' }}>📿 متنوعة</button>
      </div>

      {tab !== 'various' ? (
        <>
          <div style={{ marginBottom: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
              <span style={{ fontSize: 12, color: muted }}>التقدم</span>
              <span style={{ fontSize: 12, fontWeight: 600, color: '#d97706' }}>{Math.round(pct)}%</span>
            </div>
            <div style={{ height: 8, background: dark ? '#475569' : '#e2e8f0', borderRadius: 4 }}>
              <div style={{ height: '100%', width: `${pct}%`, background: 'linear-gradient(to left, #f59e0b, #fbbf24)', borderRadius: 4, transition: 'width 0.3s' }} />
            </div>
          </div>
          <button onClick={resetAzkar} style={{ width: '100%', padding: 10, borderRadius: 10, border: `1px solid ${border}`, background: bg, color: muted, fontWeight: 600, fontSize: 13, cursor: 'pointer', marginBottom: 16 }}>🔄 إعادة العد</button>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {azkarList.map((zikr, idx) => {
              const key = `${tab}-${idx}`
              const count = counts[key] || 0
              const done = count >= zikr.count
              const expanded = expandedIdx === idx
              return (
                <div key={idx} style={{
                  background: done ? (dark ? '#064e3b' : '#ecfdf5') : bg,
                  border: `1px ${done ? 'solid #10b981' : `solid ${border}`}`,
                  borderRadius: 16, overflow: 'hidden'
                }}>
                  <div onClick={() => setExpandedIdx(expanded ? null : idx)} style={{
                    padding: 16, cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      {zikr.audioId && (
                        <button onClick={e => { e.stopPropagation(); playAudio(zikr.audioId!.toString()) }} style={{
                          width: 36, height: 36, borderRadius: '50%', border: 'none',
                          background: playingId === zikr.audioId?.toString() ? '#dc2626' : '#2563eb',
                          color: '#fff', cursor: 'pointer', fontSize: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
                        }}>
                          {playingId === zikr.audioId?.toString() ? '⏸' : '🔊'}
                        </button>
                      )}
                      <span style={{ fontSize: 13, fontWeight: 600, color: '#d97706' }}>{zikr.title}</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={{
                        fontSize: 11, padding: '2px 8px', borderRadius: 999,
                        background: done ? '#10b981' : dark ? '#475569' : '#f1f5f9',
                        color: done ? '#fff' : muted, fontWeight: 600
                      }}>{count}/{zikr.count}</span>
                      <span style={{ color: muted, fontSize: 12 }}>{expanded ? '▲' : '▼'}</span>
                    </div>
                  </div>
                  {expanded && (
                    <div style={{ padding: '0 16px 16px', borderTop: `1px solid ${border}` }}>
                      <p style={{
                        fontFamily: amiri, fontSize: 18, lineHeight: 2.2,
                        color: dark ? '#e2e8f0' : '#1e293b', margin: '12px 0',
                        whiteSpace: 'pre-wrap'
                      }}>{zikr.text}</p>
                      <button onClick={() => increment(idx)} disabled={done} style={{
                        width: '100%', padding: 14, borderRadius: 12, border: 'none',
                        background: done ? '#10b981' : 'linear-gradient(135deg, #d97706, #f59e0b)',
                        color: '#fff', fontWeight: 700, fontSize: 16, cursor: done ? 'default' : 'pointer',
                        opacity: done ? 0.7 : 1
                      }}>
                        {done ? '✓ أكملت' : '📿 تسبيح'}
                      </button>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </>
      ) : (
        // أذكار متنوعة
        <div>
          <div style={{ display: 'flex', gap: 6, marginBottom: 16, overflowX: 'auto', paddingBottom: 8 }}>
            {azkarCategories.map((cat, idx) => (
              <button key={cat.id} onClick={() => setSelectedCategory(idx)} style={{
                padding: '8px 14px', borderRadius: 10, border: 'none', whiteSpace: 'nowrap',
                background: selectedCategory === idx ? '#10b981' : dark ? '#334155' : '#f1f5f9',
                color: selectedCategory === idx ? '#fff' : muted, fontWeight: 600, fontSize: 12, cursor: 'pointer'
              }}>
                {cat.icon} {cat.title}
              </button>
            ))}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {azkarCategories[selectedCategory].items.map((item, idx) => (
              <div key={idx} style={{
                background: bg, border: `1px solid ${border}`, borderRadius: 14, padding: 16
              }}>
                <h4 style={{ color: '#10b981', marginBottom: 8, fontSize: 14, fontWeight: 700 }}>{item.title}</h4>
                <p style={{ fontFamily: amiri, fontSize: 17, lineHeight: 2, color: dark ? '#e2e8f0' : '#1e293b', margin: 0 }}>{item.text}</p>
                <div style={{ marginTop: 10, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 11, color: muted }}>العدد: {item.count}</span>
                  <button onClick={() => navigator.clipboard.writeText(item.text)} style={{
                    padding: '6px 12px', borderRadius: 8, border: 'none',
                    background: dark ? '#334155' : '#f1f5f9', color: muted, fontSize: 11, cursor: 'pointer'
                  }}>📋 نسخ</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

// Ruqyah Section
type RuqyahItem = { id: string; title: string; text: string; source: string; repeat: number; hasAudio: boolean; audioId?: number }

function RuqyahSection() {
  const [selectedCategory, setSelectedCategory] = useState(0)
  const [selectedItem, setSelectedItem] = useState<RuqyahItem | null>(null)
  const [playingId, setPlayingId] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)
  const [readCount, setReadCount] = useState<Record<string, number>>({})
  const { dark } = useTheme()
  const audioRef = useRef<HTMLAudioElement | null>(null)

  const bg = dark ? '#1e293b' : '#fff'
  const textColor = dark ? '#f8fafc' : '#1e293b'
  const muted = dark ? '#94a3b8' : '#64748b'
  const borderColor = dark ? '#334155' : '#e2e8f0'

  const category = ruqyahCategories[selectedCategory]

  const playAudio = (audioId: number) => {
    if (audioRef.current) audioRef.current.pause()
    const itemId = selectedItem?.id || ''
    if (playingId === itemId) { setPlayingId(null); return }
    const url = `https://server8.mp3quran.net/afs/${audioId.toString().padStart(3, '0')}.mp3`
    const audio = new Audio(url)
    audioRef.current = audio
    setPlayingId(itemId)
    audio.onended = () => setPlayingId(null)
    audio.onerror = () => setPlayingId(null)
    audio.play().catch(() => setPlayingId(null))
  }

  const incrementRead = (itemId: string, target: number) => {
    const current = readCount[itemId] || 0
    if (current < target) {
      setReadCount({ ...readCount, [itemId]: current + 1 })
      if (navigator.vibrate) navigator.vibrate(30)
    }
  }

  return (
    <div>
      <div style={{ textAlign: 'center', marginBottom: 16 }}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: dark ? '#7c3aed20' : '#faf5ff', color: '#7c3aed', padding: '8px 16px', borderRadius: 999, fontSize: 14, fontWeight: 600 }}>
          ✨ الرقية الشرعية
        </span>
      </div>

      <div style={{ display: 'flex', gap: 6, marginBottom: 16, overflowX: 'auto', padding: '4px 0' }}>
        {ruqyahCategories.map((cat, idx) => (
          <button key={cat.id} onClick={() => { setSelectedCategory(idx); setSelectedItem(null) }} style={{
            display: 'flex', alignItems: 'center', gap: 6, padding: '10px 14px', borderRadius: 12, border: 'none',
            background: selectedCategory === idx ? cat.color : dark ? '#334155' : '#f1f5f9',
            color: selectedCategory === idx ? '#fff' : muted, fontWeight: 600, fontSize: 12, cursor: 'pointer', whiteSpace: 'nowrap', flexShrink: 0
          }}>
            <span style={{ fontSize: 16 }}>{cat.icon}</span>
            {cat.title}
          </button>
        ))}
      </div>

      {!selectedItem ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {category.items.map(item => {
            const count = readCount[item.id] || 0
            const completed = count >= item.repeat
            return (
              <div key={item.id} onClick={() => setSelectedItem(item)} style={{
                background: completed ? (dark ? '#064e3b' : '#ecfdf5') : bg,
                border: `2px solid ${completed ? '#10b981' : borderColor}`,
                borderRadius: 14, padding: 14, cursor: 'pointer'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div style={{ width: 40, height: 40, borderRadius: 10, background: `${category.color}20`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18 }}>
                      {completed ? '✅' : category.icon}
                    </div>
                    <div>
                      <div style={{ fontWeight: 700, color: textColor, fontSize: 14 }}>{item.title}</div>
                      <div style={{ fontSize: 11, color: muted }}>{item.source}</div>
                    </div>
                  </div>
                  <div style={{ padding: '4px 10px', borderRadius: 20, background: completed ? '#10b981' : dark ? '#475569' : '#f1f5f9', color: completed ? '#fff' : muted, fontSize: 11, fontWeight: 600 }}>
                    {count}/{item.repeat}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      ) : (
        <div style={{ background: bg, border: `2px solid ${category.color}`, borderRadius: 20, padding: 20 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <button onClick={() => setSelectedItem(null)} style={{ padding: '8px 14px', borderRadius: 10, border: 'none', background: dark ? '#475569' : '#f1f5f9', color: textColor, fontWeight: 600, fontSize: 13, cursor: 'pointer' }}>← رجوع</button>
            {selectedItem.hasAudio && (
              <button onClick={() => playAudio(selectedItem.audioId!)} style={{ padding: '8px 16px', borderRadius: 10, border: 'none', background: playingId === selectedItem.id ? '#dc2626' : category.color, color: '#fff', fontWeight: 600, fontSize: 13, cursor: 'pointer' }}>
                {playingId === selectedItem.id ? '⏸ إيقاف' : '🔊 استماع'}
              </button>
            )}
          </div>
          <div style={{ textAlign: 'center', marginBottom: 16 }}>
            <h3 style={{ color: category.color, margin: '0 0 4px', fontSize: 18, fontWeight: 700 }}>{selectedItem.title}</h3>
            <p style={{ color: muted, fontSize: 12, margin: 0 }}>{selectedItem.source}</p>
          </div>
          <div style={{ background: dark ? '#0f172a' : '#f8fafc', borderRadius: 16, padding: 20, marginBottom: 16, border: `1px solid ${borderColor}` }}>
            <p style={{ fontFamily: amiri, fontSize: 20, color: textColor, lineHeight: 2.4, margin: 0, whiteSpace: 'pre-wrap', textAlign: 'center' }}>{selectedItem.text}</p>
          </div>
          <div style={{ background: `${category.color}10`, borderRadius: 16, padding: 20, marginBottom: 16, textAlign: 'center' }}>
            <div style={{ fontSize: 13, color: category.color, marginBottom: 8, fontWeight: 600 }}>عدد مرات القراءة</div>
            <div style={{ fontSize: 48, fontWeight: 700, color: category.color, marginBottom: 12 }}>{readCount[selectedItem.id] || 0} / {selectedItem.repeat}</div>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
              <button onClick={() => incrementRead(selectedItem.id, selectedItem.repeat)} disabled={(readCount[selectedItem.id] || 0) >= selectedItem.repeat} style={{
                width: 70, height: 70, borderRadius: '50%',
                background: (readCount[selectedItem.id] || 0) >= selectedItem.repeat ? '#10b981' : `linear-gradient(135deg, ${category.color}, ${category.color}cc)`,
                color: '#fff', border: 'none', fontSize: 28, cursor: 'pointer'
              }}>
                {(readCount[selectedItem.id] || 0) >= selectedItem.repeat ? '✓' : '📿'}
              </button>
              <button onClick={() => setReadCount({ ...readCount, [selectedItem.id]: 0 })} style={{ padding: '12px 20px', borderRadius: 12, background: dark ? '#475569' : '#f1f5f9', color: muted, border: 'none', fontWeight: 600, cursor: 'pointer' }}>إعادة</button>
            </div>
          </div>
          <button onClick={() => { navigator.clipboard.writeText(selectedItem.text); setCopied(true); setTimeout(() => setCopied(false), 2000) }} style={{
            width: '100%', padding: 16, borderRadius: 14, border: 'none',
            background: copied ? '#10b981' : category.color, color: '#fff', cursor: 'pointer', fontWeight: 700, fontSize: 16
          }}>
            {copied ? '✅ تم النسخ' : '📋 نسخ النص'}
          </button>
        </div>
      )}
    </div>
  )
}
// Dua Requests Component - ادعوا لي
function DuaRequests() {
  const [requests, setRequests] = useState<DuaRequestItem[]>(defaultDuaRequests)
  const [nameInput, setNameInput] = useState('')
  const [reasonInput, setReasonInput] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [prayedFor, setPrayedFor] = useState<Record<string, boolean>>(() => {
    try { return JSON.parse(localStorage.getItem('prayed_for') || '{}') } catch { return {} }
  })
  const [toast, setToast] = useState<string | null>(null)
  const { dark } = useTheme()

  const bg = dark ? '#1e293b' : '#fff'
  const text = dark ? '#f8fafc' : '#1e293b'
  const muted = dark ? '#94a3b8' : '#64748b'
  const border = dark ? '#334155' : '#e2e8f0'

  useEffect(() => { try { localStorage.setItem('prayed_for', JSON.stringify(prayedFor)) } catch {} }, [prayedFor])

  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(null), 3000) }

  const getTimeAgo = (ts: number) => {
    const d = Date.now() - ts
    const mins = Math.floor(d / 60000)
    if (mins < 1) return 'الآن'
    if (mins < 60) return `منذ ${mins} د`
    const hrs = Math.floor(mins / 60)
    if (hrs < 24) return `منذ ${hrs} س`
    return `منذ ${Math.floor(hrs / 24)} ي`
  }

  const fetchRequests = useCallback(async () => {
    try {
      const res = await fetch(`https://api.jsonbin.io/v3/b/${BIN_ID}/latest`, { headers: { 'X-Master-Key': KEYS[0] } })
      if (res.ok) {
        const data = await res.json()
        const items: DuaRequestItem[] = data.record?.requests || []
        if (items.length > 0) setRequests(items.sort((a, b) => b.createdAt - a.createdAt).slice(0, 50))
      }
    } catch { }
  }, [])

  useEffect(() => { fetchRequests(); const i = setInterval(fetchRequests, 20000); return () => clearInterval(i) }, [fetchRequests])

  const saveRequests = async (newReqs: DuaRequestItem[]) => {
    setRequests(newReqs)
    try {
      await fetch(`https://api.jsonbin.io/v3/b/${BIN_ID}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'X-Master-Key': KEYS[0] },
        body: JSON.stringify({ requests: newReqs })
      })
    } catch { }
  }

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!nameInput.trim() || !reasonInput.trim()) return
    setSubmitting(true)
    const item: DuaRequestItem = { id: Date.now().toString(36) + Math.random().toString(36).substr(2, 6), name: nameInput, reason: reasonInput, prayersCount: 0, createdAt: Date.now() }
    await saveRequests([item, ...requests].slice(0, 50))
    setNameInput(''); setReasonInput(''); setShowForm(false); setSubmitting(false)
    showToast('تمت إضافة طلبك بنجاح! 🤲')
  }

  const handlePray = async (id: string) => {
    if (prayedFor[id]) return
    setPrayedFor({ ...prayedFor, [id]: true })
    await saveRequests(requests.map(r => r.id === id ? { ...r, prayersCount: r.prayersCount + 1 } : r))
    showToast('تقبل الله منك! 🤲')
  }

  return (
    <div>
      <div style={{ textAlign: 'center', marginBottom: 16 }}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: dark ? '#04785720' : '#f0fdf4', color: '#047857', padding: '8px 16px', borderRadius: 999, fontSize: 14, fontWeight: 600 }}>
          🤲 ادعوا لي بظهر الغيب
        </span>
      </div>

      <div style={{ background: dark ? '#064e3b' : '#ecfdf5', border: '1px solid #6ee7b7', borderRadius: 12, padding: 12, marginBottom: 16 }}>
        <p style={{ color: dark ? '#6ee7b7' : '#065f46', fontSize: 12, textAlign: 'center', lineHeight: 1.8, fontFamily: amiri, margin: 0 }}>
          ❝ دعوة المسلم لأخيه بظهر الغيب مستجابة، عند رأسه ملك موكل كلما دعا لأخيه بخير، قال الملك: آمين ولك بالمثل ❞
        </p>
      </div>

      {!showForm ? (
        <button onClick={() => setShowForm(true)} style={{
          width: '100%', padding: 14, borderRadius: 12, border: 'none',
          background: 'linear-gradient(135deg, #059669, #047857)', color: '#fff',
          fontWeight: 700, fontSize: 15, cursor: 'pointer', marginBottom: 16, boxShadow: '0 4px 12px rgba(5,150,105,0.3)'
        }}>✍️ اطلب من إخوانك الدعاء</button>
      ) : (
        <form onSubmit={handleAdd} style={{ background: bg, border: '2px solid #10b981', borderRadius: 16, padding: 16, marginBottom: 16 }}>
          <h4 style={{ color: '#047857', marginBottom: 12, fontSize: 15 }}>🤲 طلب دعاء جديد</h4>
          <input value={nameInput} onChange={e => setNameInput(e.target.value)} placeholder="الاسم (والدي، أختي...)" maxLength={50} style={{
            width: '100%', padding: '10px 12px', borderRadius: 8, border: `1px solid ${border}`,
            fontSize: 14, background: bg, color: text, marginBottom: 10, boxSizing: 'border-box'
          }} required />
          <textarea value={reasonInput} onChange={e => setReasonInput(e.target.value)} placeholder="الدعاء المطلوب..." rows={5} maxLength={500} style={{
            width: '100%', padding: '10px 12px', borderRadius: 8, border: `1px solid ${border}`,
            fontSize: 14, background: bg, color: text, resize: 'vertical', fontFamily: cairo, marginBottom: 12, boxSizing: 'border-box'
          }} required />
          <div style={{ display: 'flex', gap: 8 }}>
            <button type="submit" disabled={submitting} style={{
              flex: 1, padding: '10px 16px', borderRadius: 8, border: 'none',
              background: submitting ? '#94a3b8' : '#059669', color: '#fff', fontWeight: 700, cursor: submitting ? 'wait' : 'pointer'
            }}>{submitting ? '⏳...' : '✓ نشر'}</button>
            <button type="button" onClick={() => setShowForm(false)} style={{
              padding: '10px 16px', borderRadius: 8, border: `1px solid ${border}`,
              background: bg, color: muted, fontWeight: 600, cursor: 'pointer'
            }}>إلغاء</button>
          </div>
        </form>
      )}

      <div style={{ display: 'flex', gap: 12, marginBottom: 16 }}>
        <div style={{ flex: 1, background: dark ? '#064e3b' : '#f0fdf4', borderRadius: 12, padding: 12, textAlign: 'center' }}>
          <div style={{ fontSize: 24, fontWeight: 700, color: '#059669' }}>{requests.length}</div>
          <div style={{ fontSize: 11, color: '#065f46' }}>طلب</div>
        </div>
        <div style={{ flex: 1, background: dark ? '#1e3a5f' : '#eff6ff', borderRadius: 12, padding: 12, textAlign: 'center' }}>
          <div style={{ fontSize: 24, fontWeight: 700, color: '#2563eb' }}>{requests.reduce((s, r) => s + r.prayersCount, 0)}</div>
          <div style={{ fontSize: 11, color: '#1e40af' }}>دعوة</div>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {requests.map(req => {
          const prayed = prayedFor[req.id]
          return (
            <div key={req.id} style={{
              background: bg, border: prayed ? '2px solid #10b981' : `1px solid ${border}`,
              borderRadius: 14, padding: 14
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ width: 28, height: 28, borderRadius: '50%', background: 'linear-gradient(135deg, #10b981, #059669)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 12 }}>🙏</span>
                  <span style={{ fontWeight: 700, color: text, fontSize: 14 }}>{req.name}</span>
                </div>
                <span style={{ fontSize: 10, color: muted }}>{getTimeAgo(req.createdAt)}</span>
              </div>
              <p style={{ color: dark ? '#cbd5e1' : '#334155', fontSize: 13, lineHeight: 1.7, background: dark ? '#0f172a' : '#f8fafc', padding: '10px 12px', borderRadius: 8, fontFamily: amiri, margin: '0 0 10px 0' }}>{req.reason}</p>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: 12, color: muted }}>🤲 <strong style={{ color: '#059669' }}>{req.prayersCount}</strong> دعوا له</span>
                <button onClick={() => handlePray(req.id)} disabled={prayed} style={{
                  padding: '8px 14px', borderRadius: 8, border: 'none',
                  background: prayed ? '#ecfdf5' : 'linear-gradient(135deg, #059669, #047857)',
                  color: prayed ? '#10b981' : '#fff', fontWeight: 700, fontSize: 12, cursor: prayed ? 'default' : 'pointer'
                }}>{prayed ? '✓ دعوت' : '🤲 ادعُ له'}</button>
              </div>
            </div>
          )
        })}
      </div>

      <button onClick={() => { fetchRequests(); showToast('تم التحديث') }} style={{
        width: '100%', marginTop: 16, padding: 12, borderRadius: 10,
        border: `1px solid ${border}`, background: bg, color: '#059669', fontWeight: 600, fontSize: 13, cursor: 'pointer'
      }}>🔄 تحديث</button>

      {toast && (
        <div style={{
          position: 'fixed', bottom: 32, left: '50%', transform: 'translateX(-50%)',
          background: '#047857', color: '#fff', padding: '12px 24px', borderRadius: 999,
          fontSize: 14, fontWeight: 700, boxShadow: '0 10px 25px rgba(4,120,87,0.4)', zIndex: 100
        }}>{toast}</div>
      )}
    </div>
  )
}

// Mushaf Reader - مع تغيير القارئ أثناء التشغيل
const TOTAL_PAGES = 604

// خريطة القراء لتشغيل الآيات
const reciterAyahServers: Record<string, string> = {
  'alafasy': 'https://everyayah.com/data/Alafasy_128kbps',
  'husary': 'https://everyayah.com/data/Husary_128kbps',
  'sudais': 'https://everyayah.com/data/Abdurrahmaan_As-Sudais_192kbps',
  'maher': 'https://everyayah.com/data/MasharRashid_Al-Afasy_64kbps',
  'ghamdi': 'https://everyayah.com/data/Ghamadi_40kbps',
  'basit': 'https://everyayah.com/data/Abdul_Basit_Murattal_192kbps',
  'minshawi': 'https://everyayah.com/data/Minshawy_Murattal_128kbps',
  'ajmy': 'https://everyayah.com/data/ahmed_ibn_ali_al_ajamy_128kbps',
  'yasser': 'https://everyayah.com/data/Yasser_Ad-Dossari_128kbps',
  'shuraim': 'https://everyayah.com/data/Saud_Ash-Shuraym_128kbps',
  'husary_mjwd': 'https://everyayah.com/data/Husary_Muallim_128kbps',
  'basit_mjwd': 'https://everyayah.com/data/Abdul_Basit_Mujawwad_128kbps',
  'minsh_mjwd': 'https://everyayah.com/data/Minshawy_Mujawwad_192kbps',
}

function MushafReader() {
  const [pageNum, setPageNum] = useState(1)
  const [pageData, setPageData] = useState<PageAyah[]>([])
  const [loading, setLoading] = useState(false)
  const [selectedReciter, setSelectedReciter] = useState(reciters[0])
  const [showReciters, setShowReciters] = useState(false)
  const [surahPlaying, setSurahPlaying] = useState(false)
  const [currentSurah, setCurrentSurah] = useState<number | null>(null)
  const [reciterFilter, setReciterFilter] = useState<'all' | 'مرتل' | 'مجوّد'>('all')
  const [playingAyah, setPlayingAyah] = useState<number | null>(null)
  const { dark } = useTheme()
  const surahAudioRef = useRef<HTMLAudioElement | null>(null)
  const ayahAudioRef = useRef<HTMLAudioElement | null>(null)

  const bg = dark ? '#1e293b' : '#fff'
  const text = dark ? '#f8fafc' : '#1e293b'
  const border = dark ? '#334155' : '#e2e8f0'
  const muted = dark ? '#94a3b8' : '#64748b'

  const filteredReciters = reciterFilter === 'all' ? reciters : reciters.filter(r => r.type === reciterFilter)

  useEffect(() => {
    setLoading(true)
    setPlayingAyah(null)
    if (ayahAudioRef.current) ayahAudioRef.current.pause()
    fetch(`https://api.alquran.cloud/v1/page/${pageNum}/quran-uthmani`)
      .then(r => r.json()).then(d => { if (d.code === 200) setPageData(d.data.ayahs); setLoading(false) })
      .catch(() => setLoading(false))
  }, [pageNum])

  // عند تغيير القارئ أثناء التشغيل
  useEffect(() => {
    if (surahPlaying && currentSurah) {
      if (surahAudioRef.current) surahAudioRef.current.pause()
      const audio = new Audio(`${selectedReciter.server}/${currentSurah.toString().padStart(3, '0')}.mp3`)
      surahAudioRef.current = audio
      audio.onended = () => { setSurahPlaying(false); setCurrentSurah(null) }
      audio.onerror = () => { setSurahPlaying(false); setCurrentSurah(null) }
      audio.play().catch(() => { setSurahPlaying(false); setCurrentSurah(null) })
    }
  }, [selectedReciter])

  // تشغيل آية واحدة
  const playAyah = (ayah: PageAyah) => {
    if (ayahAudioRef.current) ayahAudioRef.current.pause()
    if (surahAudioRef.current) { surahAudioRef.current.pause(); setSurahPlaying(false); setCurrentSurah(null) }
    
    if (playingAyah === ayah.number) {
      setPlayingAyah(null)
      return
    }

    const surahNum = ayah.surah.number.toString().padStart(3, '0')
    const ayahNum = ayah.numberInSurah.toString().padStart(3, '0')
    
    // استخدم سيرفر القارئ المحدد أو الافتراضي
    const serverUrl = reciterAyahServers[selectedReciter.id] || 'https://everyayah.com/data/Alafasy_128kbps'
    const audioUrl = `${serverUrl}/${surahNum}${ayahNum}.mp3`
    
    const audio = new Audio(audioUrl)
    ayahAudioRef.current = audio
    setPlayingAyah(ayah.number)
    
    audio.onended = () => setPlayingAyah(null)
    audio.onerror = () => {
      // جرب سيرفر بديل
      const fallbackUrl = `https://everyayah.com/data/Alafasy_128kbps/${surahNum}${ayahNum}.mp3`
      const fallbackAudio = new Audio(fallbackUrl)
      ayahAudioRef.current = fallbackAudio
      fallbackAudio.onended = () => setPlayingAyah(null)
      fallbackAudio.onerror = () => setPlayingAyah(null)
      fallbackAudio.play().catch(() => setPlayingAyah(null))
    }
    audio.play().catch(() => setPlayingAyah(null))
  }

  const playSurah = (num: number) => {
    if (surahAudioRef.current) surahAudioRef.current.pause()
    if (surahPlaying && currentSurah === num) { setSurahPlaying(false); setCurrentSurah(null); return }
    const audio = new Audio(`${selectedReciter.server}/${num.toString().padStart(3, '0')}.mp3`)
    surahAudioRef.current = audio
    setSurahPlaying(true)
    setCurrentSurah(num)
    audio.onended = () => { setSurahPlaying(false); setCurrentSurah(null) }
    audio.onerror = () => { setSurahPlaying(false); setCurrentSurah(null) }
    audio.play().catch(() => { setSurahPlaying(false); setCurrentSurah(null) })
  }

  const groupedBySurah = pageData.reduce<{ surahNum: number; surahName: string; ayahs: PageAyah[] }[]>((acc, ayah) => {
    const last = acc[acc.length - 1]
    if (!last || last.surahNum !== ayah.surah.number) acc.push({ surahNum: ayah.surah.number, surahName: ayah.surah.name, ayahs: [ayah] })
    else last.ayahs.push(ayah)
    return acc
  }, [])

  const toAr = (n: number) => n.toString().split('').map(d => ['٠','١','٢','٣','٤','٥','٦','٧','٨','٩'][parseInt(d)]).join('')

  return (
    <div>
      <div style={{ textAlign: 'center', marginBottom: 16 }}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: dark ? '#2563eb20' : '#eff6ff', color: '#2563eb', padding: '8px 16px', borderRadius: 999, fontSize: 14, fontWeight: 600 }}>📖 المصحف الشريف</span>
      </div>

      {/* اختيار القارئ */}
      <div style={{ marginBottom: 16 }}>
        <button onClick={() => setShowReciters(!showReciters)} style={{
          width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '12px 16px', background: 'linear-gradient(135deg, #1e40af, #3b82f6)',
          border: 'none', borderRadius: 12, cursor: 'pointer', color: '#fff'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ fontSize: 18 }}>🎙️</span>
            <div style={{ textAlign: 'right' }}>
              <span style={{ fontWeight: 600, display: 'block' }}>{selectedReciter.flag} {selectedReciter.name}</span>
              <span style={{ fontSize: 11, opacity: 0.8 }}>{selectedReciter.type}</span>
            </div>
          </div>
          <span>{showReciters ? '▲' : '▼'}</span>
        </button>
        {showReciters && (
          <div style={{ marginTop: 8, background: bg, borderRadius: 12, border: `1px solid ${border}`, overflow: 'hidden' }}>
            <div style={{ display: 'flex', gap: 4, padding: 8, borderBottom: `1px solid ${border}` }}>
              {(['all', 'مرتل', 'مجوّد'] as const).map(filter => (
                <button key={filter} onClick={() => setReciterFilter(filter)} style={{
                  flex: 1, padding: '8px 12px', borderRadius: 8, border: 'none',
                  background: reciterFilter === filter ? '#2563eb' : dark ? '#334155' : '#f1f5f9',
                  color: reciterFilter === filter ? '#fff' : muted, fontWeight: 600, fontSize: 12, cursor: 'pointer'
                }}>
                  {filter === 'all' ? 'الكل' : filter}
                </button>
              ))}
            </div>
            <div style={{ maxHeight: 250, overflowY: 'auto' }}>
              {filteredReciters.map(r => (
                <button key={r.id} onClick={() => { setSelectedReciter(r); setShowReciters(false) }} style={{
                  width: '100%', padding: '12px 16px', border: 'none', borderBottom: `1px solid ${border}`,
                  background: selectedReciter.id === r.id ? (dark ? '#1e3a5f' : '#eff6ff') : bg,
                  cursor: 'pointer', textAlign: 'right', fontWeight: selectedReciter.id === r.id ? 700 : 400,
                  color: selectedReciter.id === r.id ? '#2563eb' : text, display: 'flex', alignItems: 'center', justifyContent: 'space-between'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    {selectedReciter.id === r.id && <span style={{ color: '#10b981' }}>✓</span>}
                    <span>{r.flag} {r.name}</span>
                  </div>
                  <span style={{ fontSize: 10, padding: '2px 8px', borderRadius: 999, background: r.type === 'مجوّد' ? '#dc262620' : '#05966920', color: r.type === 'مجوّد' ? '#dc2626' : '#059669' }}>{r.type}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* التنقل */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16, background: dark ? '#334155' : '#f8fafc', padding: 8, borderRadius: 12 }}>
        <button onClick={() => setPageNum(p => Math.max(1, p - 1))} disabled={pageNum === 1} style={{ width: 40, height: 40, borderRadius: 10, border: 'none', background: '#2563eb', color: '#fff', fontSize: 16, cursor: 'pointer', opacity: pageNum === 1 ? 0.3 : 1 }}>→</button>
        <div style={{ flex: 1, textAlign: 'center', background: 'linear-gradient(135deg, #fef3c7, #fde68a)', padding: '8px 16px', borderRadius: 10, border: '2px solid #d97706' }}>
          <div style={{ fontSize: 10, color: '#92400e' }}>الصفحة</div>
          <div style={{ fontSize: 22, fontWeight: 700, color: '#78350f', fontFamily: amiri }}>{toAr(pageNum)}</div>
        </div>
        <button onClick={() => setPageNum(p => Math.min(TOTAL_PAGES, p + 1))} disabled={pageNum === TOTAL_PAGES} style={{ width: 40, height: 40, borderRadius: 10, border: 'none', background: '#2563eb', color: '#fff', fontSize: 16, cursor: 'pointer', opacity: pageNum === TOTAL_PAGES ? 0.3 : 1 }}>←</button>
      </div>

      {/* اختيار السورة */}
      <div style={{ marginBottom: 16 }}>
        <select onChange={e => { const i = parseInt(e.target.value); const p = [1,2,50,77,106,128,151,177,187,208,221,235,249,255,262,267,282,293,305,312,322,332,342,350,359,367,377,385,392,399,404,411,415,418,428,434,440,453,458,467,477,483,489,496,499,502,507,511,515,518,520,523,526,528,531,534,537,542,545,549,551,553,554,556,558,560,562,564,566,568,570,572,574,575,577,578,580,582,583,585,586,587,587,589,590,591,591,592,593,594,595,595,596,596,597,597,598,598,599,599,600,600,601,601,601,602,602,602,603,603,603,604,604,604]; if (i >= 0 && i < p.length) setPageNum(p[i]) }} style={{ width: '100%', padding: '12px 14px', borderRadius: 10, border: `1px solid ${border}`, fontSize: 14, background: bg, color: text, cursor: 'pointer' }}>
          <option value="">اختر سورة...</option>
          {surahNames.map((n, i) => <option key={i} value={i}>{i+1}. {n}</option>)}
        </select>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '60px 0' }}>
          <div style={{ width: 50, height: 50, border: '4px solid #fde68a', borderTop: '4px solid #d97706', borderRadius: '50%', animation: 'spin 1s linear infinite', margin: '0 auto 16px' }} />
          <p style={{ color: '#92400e' }}>جاري التحميل...</p>
        </div>
      ) : (
        <div style={{ background: dark ? '#292524' : 'linear-gradient(135deg, #fffbeb, #fef3c7)', border: `3px solid ${dark ? '#78350f' : '#d97706'}`, borderRadius: 16, padding: 20, minHeight: 300 }}>
          {groupedBySurah.map((group, gi) => (
            <div key={gi} style={{ marginBottom: 20 }}>
              {group.ayahs[0].numberInSurah === 1 && (
                <>
                  <div style={{ background: 'linear-gradient(135deg, #1e40af, #3b82f6)', borderRadius: 12, padding: '10px 16px', marginBottom: 12, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div style={{ width: 32, height: 32, background: 'rgba(255,255,255,0.2)', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 700, fontSize: 14 }}>{group.surahNum}</div>
                      <span style={{ fontFamily: amiri, fontSize: 20, color: '#fff', fontWeight: 700 }}>سورة {group.surahName}</span>
                    </div>
                    <button onClick={() => playSurah(group.surahNum)} style={{ padding: '8px 14px', borderRadius: 8, border: 'none', background: surahPlaying && currentSurah === group.surahNum ? '#dc2626' : 'rgba(255,255,255,0.2)', color: '#fff', cursor: 'pointer', fontWeight: 600, fontSize: 12 }}>
                      {surahPlaying && currentSurah === group.surahNum ? '⏹ إيقاف' : '▶️ استماع'}
                    </button>
                  </div>
                  {group.surahNum !== 9 && group.surahNum !== 1 && (
                    <div style={{ textAlign: 'center', padding: '10px 0', marginBottom: 10 }}>
                      <span style={{ fontFamily: amiri, fontSize: 22, color: dark ? '#fcd34d' : '#1e40af' }}>بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ</span>
                    </div>
                  )}
                </>
              )}
              <div style={{ fontFamily: amiri, fontSize: 22, lineHeight: 2.4, textAlign: 'justify', color: dark ? '#fef3c7' : '#1e293b', direction: 'rtl' }}>
                {group.ayahs.map((ayah, ai) => (
                  <span key={ai}>
                    <span>{ayah.text}</span>
                    <span 
                      onClick={() => playAyah(ayah)}
                      style={{ 
                        display: 'inline-flex', alignItems: 'center', justifyContent: 'center', 
                        width: 28, height: 28, 
                        background: playingAyah === ayah.number ? '#dc2626' : 'linear-gradient(135deg, #d97706, #f59e0b)', 
                        borderRadius: '50%', margin: '0 3px', fontSize: 11, color: '#fff', fontWeight: 700, 
                        verticalAlign: 'middle', cursor: 'pointer',
                        animation: playingAyah === ayah.number ? 'pulse 1s infinite' : 'none'
                      }}>
                      {playingAyah === ayah.number ? '🔊' : toAr(ayah.numberInSurah)}
                    </span>
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      <div style={{ display: 'flex', gap: 8, marginTop: 16 }}>
        <button onClick={() => setPageNum(p => Math.max(1, p - 1))} disabled={pageNum === 1} style={{ flex: 1, padding: 14, borderRadius: 12, border: 'none', background: '#2563eb', color: '#fff', cursor: 'pointer', fontWeight: 700, opacity: pageNum === 1 ? 0.3 : 1 }}>→ السابقة</button>
        <button onClick={() => setPageNum(p => Math.min(TOTAL_PAGES, p + 1))} disabled={pageNum === TOTAL_PAGES} style={{ flex: 1, padding: 14, borderRadius: 12, border: 'none', background: '#2563eb', color: '#fff', cursor: 'pointer', fontWeight: 700, opacity: pageNum === TOTAL_PAGES ? 0.3 : 1 }}>التالية ←</button>
      </div>
    </div>
  )
}

// Tasbeeh
function Tasbeeh() {
  const [sel, setSel] = useState(0)
  const [count, setCount] = useState(0)
  const [total, setTotal] = useState(() => { try { return parseInt(localStorage.getItem('tasbeeh_total') || '0') } catch { return 0 } })
  const [done, setDone] = useState(false)
  const [vibrate, setVibrate] = useState(false)
  const { dark } = useTheme()

  const cur = tasbeehOptions[sel]
  const pct = (count / cur.target) * 100
  const circ = 2 * Math.PI * 100

  const handleClick = () => {
    if (count >= cur.target) return
    const n = count + 1; setCount(n)
    const t = total + 1; setTotal(t)
    try { localStorage.setItem('tasbeeh_total', t.toString()) } catch {}
    if (navigator.vibrate) navigator.vibrate(30)
    setVibrate(true); setTimeout(() => setVibrate(false), 100)
    if (n >= cur.target) { setDone(true); if (navigator.vibrate) navigator.vibrate([100, 50, 100]); setTimeout(() => setDone(false), 2000) }
  }

  const bg = dark ? '#1e293b' : '#fff'
  const text = dark ? '#f8fafc' : '#1e293b'

  return (
    <div style={{ textAlign: 'center' }}>
      <div style={{ marginBottom: 16 }}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: dark ? '#04785720' : '#ecfdf5', color: '#047857', padding: '8px 16px', borderRadius: 999, fontSize: 14, fontWeight: 600 }}>📿 المسبحة الإلكترونية</span>
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, justifyContent: 'center', marginBottom: 20 }}>
        {tasbeehOptions.map((o, i) => (
          <button key={i} onClick={() => { setSel(i); setCount(0) }} style={{ padding: '6px 14px', borderRadius: 999, fontSize: 12, fontWeight: 600, border: 'none', cursor: 'pointer', background: sel === i ? '#059669' : dark ? '#334155' : '#f1f5f9', color: sel === i ? '#fff' : dark ? '#94a3b8' : '#374151' }}>{o.text}</button>
        ))}
      </div>
      <div style={{ position: 'relative', display: 'inline-block', marginBottom: 20 }}>
        <svg width="220" height="220" style={{ transform: 'rotate(-90deg)' }}>
          <circle cx="110" cy="110" r="95" stroke={dark ? '#475569' : '#e5e7eb'} strokeWidth="10" fill="none" />
          <circle cx="110" cy="110" r="95" stroke="#10b981" strokeWidth="10" fill="none" strokeLinecap="round" strokeDasharray={circ} strokeDashoffset={circ * (1 - pct / 100)} style={{ transition: 'stroke-dashoffset 0.3s' }} />
        </svg>
        <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ fontFamily: amiri, fontSize: 18, fontWeight: 700, color: '#047857' }}>{cur.text}</div>
          <div style={{ fontSize: 42, fontWeight: 700, color: text, lineHeight: 1 }}>{count}</div>
          <div style={{ fontSize: 13, color: dark ? '#94a3b8' : '#94a3b8', marginTop: 4 }}>من {cur.target}</div>
        </div>
      </div>
      <button onClick={handleClick} style={{
        width: 110, height: 110, borderRadius: '50%',
        background: 'linear-gradient(135deg,#34d399,#059669)', color: '#fff', border: 'none',
        fontSize: 32, cursor: 'pointer', boxShadow: '0 8px 24px rgba(5,150,105,0.4)',
        margin: '0 auto 16px', display: 'flex', alignItems: 'center', justifyContent: 'center',
        transform: vibrate ? 'scale(0.95)' : 'scale(1)', transition: 'transform 0.1s'
      }}>📿</button>
      <div style={{ display: 'flex', gap: 8, justifyContent: 'center' }}>
        <button onClick={() => setCount(0)} style={{ padding: '10px 20px', borderRadius: 12, background: dark ? '#334155' : '#f1f5f9', color: dark ? '#94a3b8' : '#374151', border: 'none', fontWeight: 600, cursor: 'pointer', fontSize: 14 }}>إعادة</button>
        <div style={{ background: dark ? '#334155' : '#f8fafc', borderRadius: 12, padding: '8px 20px' }}>
          <div style={{ fontSize: 10, color: dark ? '#94a3b8' : '#64748b' }}>الإجمالي</div>
          <div style={{ fontWeight: 700, color: '#059669', fontSize: 18 }}>{total.toLocaleString('ar-EG')}</div>
        </div>
      </div>
      {done && (
        <div style={{ position: 'fixed', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.5)', zIndex: 50 }}>
          <div style={{ background: bg, borderRadius: 20, padding: 32, textAlign: 'center' }}>
            <div style={{ fontSize: 56, marginBottom: 12 }}>🎉</div>
            <h3 style={{ fontSize: 22, fontWeight: 700, color: '#047857', margin: '0 0 8px' }}>ما شاء الله!</h3>
            <p style={{ color: dark ? '#94a3b8' : '#6b7280', margin: 0 }}>أتممت {cur.target} تسبيحة</p>
          </div>
        </div>
      )}
    </div>
  )
}

// Prayer Learning - محسّن وأشمل
function PrayerLearning() {
  const [lesson, setLesson] = useState(prayerLessons[0])
  const [step, setStep] = useState(0)
  const [showDetail, setShowDetail] = useState(false)
  const { dark } = useTheme()
  const bg = dark ? '#1e293b' : '#fff'
  const border = dark ? '#334155' : '#e2e8f0'
  const muted = dark ? '#94a3b8' : '#64748b'

  // عرض عدد الركعات
  if (lesson.id === 'rakaat') {
    return (
      <div>
        <div style={{ textAlign: 'center', marginBottom: 16 }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: dark ? '#04785720' : '#f0fdf4', color: '#047857', padding: '8px 16px', borderRadius: 999, fontSize: 14, fontWeight: 600 }}>📚 تعليم الصلاة</span>
        </div>
        
        {/* اختيار الدرس */}
        <div style={{ display: 'flex', gap: 6, marginBottom: 16, overflowX: 'auto', paddingBottom: 8 }}>
          {prayerLessons.map(l => (
            <button key={l.id} onClick={() => { setLesson(l); setStep(0) }} style={{
              padding: '10px 14px', borderRadius: 12, border: lesson.id === l.id ? '2px solid #059669' : `1px solid ${border}`,
              background: lesson.id === l.id ? (dark ? '#064e3b' : '#ecfdf5') : bg,
              color: lesson.id === l.id ? '#047857' : muted, fontWeight: 600, fontSize: 12, cursor: 'pointer', textAlign: 'center',
              whiteSpace: 'nowrap', flexShrink: 0
            }}>
              <span style={{ fontSize: 20, display: 'block', marginBottom: 4 }}>{l.icon}</span>
              {l.title}
            </button>
          ))}
        </div>

        <div style={{ background: dark ? '#064e3b20' : '#f0fdf4', borderRadius: 12, padding: 12, marginBottom: 16, textAlign: 'center' }}>
          <p style={{ color: '#047857', fontSize: 13, margin: 0 }}>عدد ركعات الصلوات الخمس والسنن الرواتب</p>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {prayerRakaat.map((prayer, idx) => (
            <div key={idx} style={{ background: bg, border: `1px solid ${border}`, borderRadius: 14, padding: 16 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                <span style={{ fontSize: 24 }}>{prayer.icon}</span>
                <h4 style={{ color: dark ? '#f8fafc' : '#1e293b', margin: 0, fontSize: 16, fontWeight: 700 }}>{prayer.name}</h4>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
                {prayer.fard > 0 && (
                  <div style={{ background: dark ? '#064e3b' : '#ecfdf5', borderRadius: 10, padding: 10, textAlign: 'center' }}>
                    <div style={{ fontSize: 24, fontWeight: 700, color: '#059669' }}>{prayer.fard}</div>
                    <div style={{ fontSize: 11, color: '#047857' }}>فرض</div>
                  </div>
                )}
                {prayer.sunnaBefore > 0 && (
                  <div style={{ background: dark ? '#1e3a5f' : '#eff6ff', borderRadius: 10, padding: 10, textAlign: 'center' }}>
                    <div style={{ fontSize: 24, fontWeight: 700, color: '#2563eb' }}>{prayer.sunnaBefore}</div>
                    <div style={{ fontSize: 11, color: '#1d4ed8' }}>سنة قبلية</div>
                  </div>
                )}
                {prayer.sunnaAfter > 0 && (
                  <div style={{ background: dark ? '#4c1d9520' : '#faf5ff', borderRadius: 10, padding: 10, textAlign: 'center' }}>
                    <div style={{ fontSize: 24, fontWeight: 700, color: '#7c3aed' }}>{prayer.sunnaAfter}</div>
                    <div style={{ fontSize: 11, color: '#6d28d9' }}>سنة بعدية</div>
                  </div>
                )}
                {prayer.witr && (
                  <div style={{ background: dark ? '#b4530920' : '#fffbeb', borderRadius: 10, padding: 10, textAlign: 'center', gridColumn: 'span 3' }}>
                    <div style={{ fontSize: 14, fontWeight: 700, color: '#d97706' }}>{prayer.witr}</div>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
        
        <div style={{ marginTop: 16, background: dark ? '#1e3a5f' : '#eff6ff', borderRadius: 12, padding: 14 }}>
          <p style={{ color: dark ? '#93c5fd' : '#1d4ed8', fontSize: 12, margin: 0, lineHeight: 1.8, textAlign: 'center' }}>
            💡 السنن الرواتب 12 ركعة: 2 قبل الفجر، 4 قبل الظهر و2 بعدها، 2 بعد المغرب، 2 بعد العشاء
          </p>
        </div>
      </div>
    )
  }

  return (
    <div>
      <div style={{ textAlign: 'center', marginBottom: 16 }}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: dark ? '#04785720' : '#f0fdf4', color: '#047857', padding: '8px 16px', borderRadius: 999, fontSize: 14, fontWeight: 600 }}>📚 تعليم الصلاة</span>
      </div>
      
      {/* اختيار الدرس */}
      <div style={{ display: 'flex', gap: 6, marginBottom: 16, overflowX: 'auto', paddingBottom: 8 }}>
        {prayerLessons.map(l => (
          <button key={l.id} onClick={() => { setLesson(l); setStep(0) }} style={{
            padding: '10px 14px', borderRadius: 12, border: lesson.id === l.id ? '2px solid #059669' : `1px solid ${border}`,
            background: lesson.id === l.id ? (dark ? '#064e3b' : '#ecfdf5') : bg,
            color: lesson.id === l.id ? '#047857' : muted, fontWeight: 600, fontSize: 12, cursor: 'pointer', textAlign: 'center',
            whiteSpace: 'nowrap', flexShrink: 0
          }}>
            <span style={{ fontSize: 20, display: 'block', marginBottom: 4 }}>{l.icon}</span>
            {l.title}
          </button>
        ))}
      </div>

      {/* وصف الدرس */}
      <div style={{ background: dark ? '#064e3b20' : '#f0fdf4', borderRadius: 12, padding: 12, marginBottom: 16, textAlign: 'center' }}>
        <p style={{ color: '#047857', fontSize: 13, margin: 0 }}>{lesson.description}</p>
      </div>

      {/* شريط التقدم */}
      <div style={{ display: 'flex', gap: 3, marginBottom: 16, overflowX: 'auto', padding: 4 }}>
        {lesson.steps.map((_, i) => (
          <div key={i} onClick={() => setStep(i)} style={{ 
            flex: 1, height: 8, borderRadius: 4, minWidth: 16, cursor: 'pointer',
            background: i < step ? '#10b981' : i === step ? '#059669' : dark ? '#475569' : '#e2e8f0',
            transition: 'background 0.3s'
          }} />
        ))}
      </div>

      {/* الخطوة الحالية */}
      {lesson.steps.length > 0 && (
        <>
          <div style={{ background: dark ? '#064e3b' : 'linear-gradient(135deg, #ecfdf5, #d1fae5)', borderRadius: 16, padding: 24, textAlign: 'center', marginBottom: 16 }}>
            <div style={{ width: 56, height: 56, borderRadius: '50%', background: '#10b981', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, fontWeight: 700, margin: '0 auto 16px' }}>
              {step + 1}
            </div>
            <h3 style={{ color: '#047857', margin: '0 0 8px', fontSize: 18 }}>{lesson.steps[step]?.title}</h3>
            <p style={{ color: dark ? '#6ee7b7' : '#065f46', margin: 0, fontSize: 15, lineHeight: 1.8 }}>{lesson.steps[step]?.desc}</p>
            
            {lesson.steps[step]?.detail && (
              <button onClick={() => setShowDetail(!showDetail)} style={{
                marginTop: 12, padding: '8px 16px', borderRadius: 8, border: 'none',
                background: dark ? '#047857' : '#d1fae5', color: dark ? '#fff' : '#047857',
                fontSize: 12, fontWeight: 600, cursor: 'pointer'
              }}>
                {showDetail ? '▲ إخفاء التفاصيل' : '▼ عرض التفاصيل'}
              </button>
            )}
            
            {showDetail && lesson.steps[step]?.detail && (
              <div style={{ marginTop: 12, padding: 12, background: dark ? '#0f172a' : '#fff', borderRadius: 10 }}>
                <p style={{ color: muted, fontSize: 13, margin: 0, lineHeight: 1.8 }}>{lesson.steps[step].detail}</p>
              </div>
            )}
          </div>

          {/* أزرار التنقل */}
          <div style={{ display: 'flex', gap: 10 }}>
            <button onClick={() => { setStep(s => Math.max(0, s - 1)); setShowDetail(false) }} disabled={step === 0} style={{ flex: 1, padding: 14, borderRadius: 12, border: 'none', background: step === 0 ? (dark ? '#475569' : '#e2e8f0') : (dark ? '#334155' : '#f1f5f9'), color: step === 0 ? (dark ? '#64748b' : '#94a3b8') : (dark ? '#f8fafc' : '#374151'), fontWeight: 700, cursor: step === 0 ? 'default' : 'pointer' }}>← السابق</button>
            <button onClick={() => { setStep(s => Math.min(lesson.steps.length - 1, s + 1)); setShowDetail(false) }} disabled={step === lesson.steps.length - 1} style={{ flex: 1, padding: 14, borderRadius: 12, border: 'none', background: step === lesson.steps.length - 1 ? (dark ? '#475569' : '#e2e8f0') : 'linear-gradient(135deg, #059669, #10b981)', color: step === lesson.steps.length - 1 ? (dark ? '#64748b' : '#94a3b8') : '#fff', fontWeight: 700, cursor: step === lesson.steps.length - 1 ? 'default' : 'pointer' }}>التالي →</button>
          </div>
          
          {/* عداد الخطوات */}
          <div style={{ textAlign: 'center', marginTop: 12 }}>
            <span style={{ fontSize: 12, color: muted }}>الخطوة {step + 1} من {lesson.steps.length}</span>
          </div>
        </>
      )}
    </div>
  )
}

// Khatma
function Khatma() {
  const [view, setView] = useState<'juz' | 'surah'>('juz')
  const [cJuz, setCJuz] = useState<boolean[]>(() => { try { const s = JSON.parse(localStorage.getItem('khatma_juz') || '[]'); return s.length === 30 ? s : Array(30).fill(false) } catch { return Array(30).fill(false) } })
  const [cSur, setCSur] = useState<boolean[]>(() => { try { const s = JSON.parse(localStorage.getItem('khatma_surahs') || '[]'); return s.length === 114 ? s : Array(114).fill(false) } catch { return Array(114).fill(false) } })
  const { dark } = useTheme()

  useEffect(() => { try { localStorage.setItem('khatma_juz', JSON.stringify(cJuz)) } catch {} }, [cJuz])
  useEffect(() => { try { localStorage.setItem('khatma_surahs', JSON.stringify(cSur)) } catch {} }, [cSur])

  const bg = dark ? '#1e293b' : '#fff'
  const border = dark ? '#334155' : '#e2e8f0'
  const jN = cJuz.filter(Boolean).length, sN = cSur.filter(Boolean).length
  const pct = view === 'juz' ? (jN / 30) * 100 : (sN / 114) * 100

  return (
    <div>
      <div style={{ textAlign: 'center', marginBottom: 16 }}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: dark ? '#b4530920' : '#fffbeb', color: '#b45309', padding: '8px 16px', borderRadius: 999, fontSize: 14, fontWeight: 600 }}>✅ ختمة القرآن</span>
      </div>
      <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
        <button onClick={() => setView('juz')} style={{ flex: 1, padding: 12, borderRadius: 12, fontWeight: 600, border: 'none', cursor: 'pointer', background: view === 'juz' ? '#d97706' : dark ? '#334155' : '#f1f5f9', color: view === 'juz' ? '#fff' : dark ? '#94a3b8' : '#374151' }}>الأجزاء ({jN}/30)</button>
        <button onClick={() => setView('surah')} style={{ flex: 1, padding: 12, borderRadius: 12, fontWeight: 600, border: 'none', cursor: 'pointer', background: view === 'surah' ? '#d97706' : dark ? '#334155' : '#f1f5f9', color: view === 'surah' ? '#fff' : dark ? '#94a3b8' : '#374151' }}>السور ({sN}/114)</button>
      </div>
      <div style={{ marginBottom: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
          <span style={{ color: dark ? '#94a3b8' : '#6b7280', fontSize: 13 }}>التقدم</span>
          <strong style={{ color: '#b45309' }}>{Math.round(pct)}%</strong>
        </div>
        <div style={{ height: 14, background: dark ? '#475569' : '#f1f5f9', borderRadius: 999 }}>
          <div style={{ height: '100%', background: 'linear-gradient(to left,#f59e0b,#d97706)', borderRadius: 999, width: `${pct}%`, transition: 'width 0.5s' }} />
        </div>
      </div>
      {pct === 100 && (
        <div style={{ background: dark ? '#064e3b' : '#ecfdf5', borderRadius: 12, padding: 14, textAlign: 'center', marginBottom: 16, border: '1px solid #6ee7b7' }}>
          <div style={{ fontSize: 28, marginBottom: 8 }}>🎉</div>
          <div style={{ fontWeight: 700, color: '#047857' }}>ما شاء الله! أتممت الختمة</div>
        </div>
      )}
      <div style={{ maxHeight: 350, overflowY: 'auto' }}>
        {view === 'juz' ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5,1fr)', gap: 8 }}>
            {Array.from({ length: 30 }, (_, i) => (
              <button key={i} onClick={() => { const c = [...cJuz]; c[i] = !c[i]; setCJuz(c) }} style={{
                position: 'relative', padding: 10, borderRadius: 10, textAlign: 'center', cursor: 'pointer',
                border: cJuz[i] ? '2px solid #34d399' : `1px solid ${border}`,
                background: cJuz[i] ? (dark ? '#064e3b' : '#ecfdf5') : bg,
                color: cJuz[i] ? '#047857' : dark ? '#94a3b8' : '#374151'
              }}>
                {cJuz[i] && <div style={{ position: 'absolute', top: -3, left: -3, width: 16, height: 16, background: '#10b981', borderRadius: '50%', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 9 }}>✓</div>}
                <div style={{ fontWeight: 700, fontSize: 14 }}>{i + 1}</div>
              </button>
            ))}
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 6 }}>
            {surahNames.map((name, i) => (
              <button key={i} onClick={() => { const c = [...cSur]; c[i] = !c[i]; setCSur(c) }} style={{
                position: 'relative', padding: 6, borderRadius: 8, textAlign: 'center', fontSize: 11, cursor: 'pointer',
                border: cSur[i] ? '2px solid #34d399' : `1px solid ${border}`,
                background: cSur[i] ? (dark ? '#064e3b' : '#ecfdf5') : bg,
                color: cSur[i] ? '#047857' : dark ? '#94a3b8' : '#374151'
              }}>
                <span style={{ fontSize: 9, color: dark ? '#64748b' : '#94a3b8' }}>{i + 1}</span> {name}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

// Quiz
function Quiz() {
  const [st, setSt] = useState<'idle' | 'play' | 'end'>('idle')
  const [cur, setCur] = useState(0)
  const [score, setScore] = useState(0)
  const [sel, setSel] = useState<number | null>(null)
  const [show, setShow] = useState(false)
  const [time, setTime] = useState(15)
  const [hi, setHi] = useState(() => { try { return parseInt(localStorage.getItem('quiz_hi') || '0') } catch { return 0 } })
  const { dark } = useTheme()
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const textColor = dark ? '#f8fafc' : '#1e293b'
  const border = dark ? '#334155' : '#e2e8f0'

  const answer = useCallback((idx: number) => {
    if (show) return; setSel(idx); setShow(true)
    const ok = idx === quizQuestions[cur].correct
    if (ok) setScore(s => s + 1)
    setTimeout(() => {
      if (cur < quizQuestions.length - 1) { setCur(c => c + 1); setSel(null); setShow(false); setTime(15) }
      else { const f = ok ? score + 1 : score; if (f > hi) { setHi(f); try { localStorage.setItem('quiz_hi', f.toString()) } catch {} } setSt('end') }
    }, 1500)
  }, [show, cur, score, hi])

  useEffect(() => {
    if (st === 'play' && !show && time > 0) { timerRef.current = setTimeout(() => setTime(t => t - 1), 1000); return () => { if (timerRef.current) clearTimeout(timerRef.current) } }
    if (st === 'play' && time === 0 && !show) answer(-1)
  }, [time, st, show, answer])

  const start = () => { setCur(0); setScore(0); setSel(null); setShow(false); setTime(15); setSt('play') }

  if (st === 'idle') return (
    <div style={{ textAlign: 'center' }}>
      <div style={{ marginBottom: 24 }}><span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: dark ? '#7c3aed20' : '#faf5ff', color: '#7c3aed', padding: '8px 16px', borderRadius: 999, fontSize: 14, fontWeight: 600 }}>🧠 مسابقة القرآن</span></div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 24 }}>
        <div style={{ background: dark ? '#4c1d9520' : '#faf5ff', padding: 20, borderRadius: 16 }}>
          <div style={{ fontSize: 28, fontWeight: 700, color: '#7c3aed' }}>{hi}</div>
          <div style={{ fontSize: 13, color: dark ? '#94a3b8' : '#6b7280' }}>أعلى نتيجة</div>
        </div>
        <div style={{ background: dark ? '#451a0320' : '#fffbeb', padding: 20, borderRadius: 16 }}>
          <div style={{ fontSize: 28, fontWeight: 700, color: '#b45309' }}>{quizQuestions.length}</div>
          <div style={{ fontSize: 13, color: dark ? '#94a3b8' : '#6b7280' }}>سؤال</div>
        </div>
      </div>
      <button onClick={start} style={{ width: '100%', padding: 16, borderRadius: 16, background: 'linear-gradient(135deg,#7c3aed,#4f46e5)', color: '#fff', border: 'none', fontWeight: 700, fontSize: 16, cursor: 'pointer' }}>ابدأ 🚀</button>
    </div>
  )

  if (st === 'end') return (
    <div style={{ textAlign: 'center' }}>
      <div style={{ fontSize: 64, marginBottom: 16 }}>{(score / quizQuestions.length) * 100 >= 70 ? '🏆' : '⭐'}</div>
      <div style={{ background: dark ? '#4c1d9520' : '#faf5ff', borderRadius: 16, padding: 32, marginBottom: 24 }}>
        <div style={{ fontSize: 48, fontWeight: 700, color: '#7c3aed' }}>{score}/{quizQuestions.length}</div>
        <div style={{ color: dark ? '#94a3b8' : '#6b7280' }}>إجابة صحيحة</div>
      </div>
      <button onClick={start} style={{ width: '100%', padding: 16, borderRadius: 16, background: 'linear-gradient(135deg,#7c3aed,#4f46e5)', color: '#fff', border: 'none', fontWeight: 700, fontSize: 16, cursor: 'pointer' }}>إعادة 🔄</button>
    </div>
  )

  const q = quizQuestions[cur]
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
        <span style={{ color: dark ? '#94a3b8' : '#6b7280' }}>السؤال {cur + 1}/{quizQuestions.length}</span>
        <strong style={{ color: '#7c3aed' }}>النتيجة: {score}</strong>
      </div>
      <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 20 }}>
        <div style={{ width: 52, height: 52, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, fontWeight: 700, border: `4px solid ${time <= 5 ? '#f87171' : '#a78bfa'}`, color: time <= 5 ? '#ef4444' : '#7c3aed' }}>{time}</div>
      </div>
      <div style={{ background: dark ? '#4c1d9520' : '#faf5ff', borderRadius: 16, padding: 18, marginBottom: 16, textAlign: 'center' }}>
        <h3 style={{ fontSize: 16, fontWeight: 700, color: textColor, margin: 0 }}>{q.q}</h3>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {q.options.map((o, i) => {
          let bgColor = dark ? '#334155' : '#fff', bdr = border, clr = dark ? '#e2e8f0' : '#374151'
          if (show) { if (i === q.correct) { bgColor = '#ecfdf5'; bdr = '#34d399'; clr = '#047857' } else if (i === sel) { bgColor = '#fef2f2'; bdr = '#f87171'; clr = '#dc2626' } }
          return <button key={i} onClick={() => answer(i)} disabled={show} style={{ width: '100%', padding: 14, borderRadius: 12, background: bgColor, border: `2px solid ${bdr}`, color: clr, fontWeight: 600, cursor: show ? 'default' : 'pointer', textAlign: 'right' }}>{o}</button>
        })}
      </div>
    </div>
  )
}

// Eid Takbeer
function EidTakbeer() {
  const [sel, setSel] = useState(0)
  const [count, setCount] = useState(0)
  const [copied, setCopied] = useState(false)
  const { dark } = useTheme()
  const bg = dark ? '#1e293b' : '#fff'
  const border = dark ? '#334155' : '#e2e8f0'
  const opt = eidTakbeerOptions[sel]

  return (
    <div>
      <div style={{ textAlign: 'center', marginBottom: 16 }}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: dark ? '#dc262620' : '#fff7ed', color: '#dc2626', padding: '8px 16px', borderRadius: 999, fontSize: 14, fontWeight: 600 }}>🌙 تكبيرات العيد</span>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 16 }}>
        {eidTakbeerOptions.map((o, i) => (
          <button key={i} onClick={() => { setSel(i); setCount(0) }} style={{
            padding: '10px 8px', borderRadius: 12,
            border: sel === i ? `2px solid ${o.color}` : `1px solid ${border}`,
            fontWeight: 600, fontSize: 12, cursor: 'pointer',
            background: sel === i ? o.bg : bg, color: sel === i ? o.color : dark ? '#94a3b8' : '#374151'
          }}>{o.label}</button>
        ))}
      </div>
      <div style={{ background: opt.bg, border: `2px solid ${opt.border}`, borderRadius: 16, padding: 18, marginBottom: 12 }}>
        <p style={{ fontFamily: amiri, fontSize: 18, color: opt.color, lineHeight: 2.2, textAlign: 'center', margin: 0 }}>{opt.text}</p>
      </div>
      <button onClick={() => { navigator.clipboard.writeText(opt.text); setCopied(true); setTimeout(() => setCopied(false), 2000) }} style={{
        width: '100%', padding: 14, borderRadius: 12, border: 'none', fontWeight: 700, fontSize: 14, cursor: 'pointer',
        background: copied ? '#059669' : dark ? '#334155' : '#f1f5f9', color: copied ? '#fff' : dark ? '#94a3b8' : '#374151', marginBottom: 12
      }}>{copied ? '✅ تم النسخ' : '📋 نسخ التكبير'}</button>
      <div style={{ background: opt.bg, border: `1px solid ${opt.border}`, borderRadius: 16, padding: 18, textAlign: 'center' }}>
        <div style={{ fontSize: 12, color: opt.color, marginBottom: 8, fontWeight: 700 }}>عداد التكبير</div>
        <div style={{ fontSize: 48, fontWeight: 700, color: opt.color, marginBottom: 12 }}>{count}</div>
        <button onClick={() => setCount(c => c + 1)} style={{ width: 68, height: 68, borderRadius: '50%', background: `linear-gradient(135deg,${opt.color},${opt.color}cc)`, color: '#fff', border: 'none', fontSize: 28, cursor: 'pointer' }}>🌙</button>
      </div>
    </div>
  )
}

// ========== Main App ==========
type Tab = 'home' | 'quran' | 'tasbeeh' | 'azkar' | 'ruqyah' | 'prayer' | 'qibla' | 'learn' | 'khatma' | 'quiz' | 'eid'

const tabConfig: { id: Tab; label: string; icon: string; color: string }[] = [
  { id: 'home', label: 'الرئيسية', icon: '🏠', color: '#059669' },
  { id: 'quran', label: 'المصحف', icon: '📖', color: '#2563eb' },
  { id: 'prayer', label: 'الصلاة', icon: '🕌', color: '#1d4ed8' },
  { id: 'azkar', label: 'الأذكار', icon: '🤲', color: '#d97706' },
  { id: 'ruqyah', label: 'الرقية', icon: '✨', color: '#7c3aed' },
  { id: 'tasbeeh', label: 'المسبحة', icon: '📿', color: '#059669' },
  { id: 'learn', label: 'تعليم', icon: '📚', color: '#047857' },
  { id: 'khatma', label: 'الختمة', icon: '✅', color: '#b45309' },
  { id: 'quiz', label: 'مسابقة', icon: '🧠', color: '#7c3aed' },
  { id: 'duarequests', label: 'ادعوا لي', icon: '🙏', color: '#10b981' },
  { id: 'eid', label: 'العيد', icon: '🌙', color: '#dc2626' },
  { id: 'qibla', label: 'القبلة', icon: '🧭', color: '#b45309' },
]

function HomePage({ setTab }: { setTab: (tab: Tab) => void }) {
  const { dark } = useTheme()
  const bg = dark ? '#1e293b' : '#fff'
  const text = dark ? '#f8fafc' : '#1e293b'

  return (
    <div>
      <FeaturedDua />
      <h3 style={{ color: text, fontSize: 15, marginBottom: 12, fontWeight: 700 }}>⚡ الوصول السريع</h3>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 10, marginBottom: 20 }}>
        {[
          { tab: 'quran' as Tab, icon: '📖', label: 'القرآن', bg: 'linear-gradient(135deg, #2563eb, #1d4ed8)' },
          { tab: 'prayer' as Tab, icon: '🕌', label: 'الصلاة', bg: 'linear-gradient(135deg, #059669, #047857)' },
          { tab: 'azkar' as Tab, icon: '🤲', label: 'الأذكار', bg: 'linear-gradient(135deg, #d97706, #b45309)' },
          { tab: 'ruqyah' as Tab, icon: '✨', label: 'الرقية', bg: 'linear-gradient(135deg, #7c3aed, #6d28d9)' },
          { tab: 'tasbeeh' as Tab, icon: '📿', label: 'المسبحة', bg: 'linear-gradient(135deg, #10b981, #059669)' },
          { tab: 'duarequests' as Tab, icon: '🙏', label: 'ادعوا لي', bg: 'linear-gradient(135deg, #047857, #065f46)' },
          { tab: 'learn' as Tab, icon: '📚', label: 'تعليم', bg: 'linear-gradient(135deg, #0891b2, #0e7490)' },
          { tab: 'khatma' as Tab, icon: '✅', label: 'الختمة', bg: 'linear-gradient(135deg, #f59e0b, #d97706)' },
          { tab: 'qibla' as Tab, icon: '🧭', label: 'القبلة', bg: 'linear-gradient(135deg, #b45309, #92400e)' },
        ].map(item => (
          <button key={item.tab} onClick={() => setTab(item.tab)} style={{
            padding: 14, borderRadius: 14, border: 'none', background: item.bg, color: '#fff', cursor: 'pointer', textAlign: 'center'
          }}>
            <span style={{ fontSize: 28, display: 'block', marginBottom: 6 }}>{item.icon}</span>
            <span style={{ fontWeight: 700, fontSize: 13 }}>{item.label}</span>
          </button>
        ))}
      </div>
      <div style={{ background: dark ? '#064e3b' : '#f0fdf4', borderRadius: 16, padding: 14, border: `1px solid ${dark ? '#10b981' : '#a7f3d0'}` }}>
        <h3 style={{ color: '#047857', fontSize: 14, marginBottom: 10, fontWeight: 700 }}>📊 إحصائياتك</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
          <div style={{ textAlign: 'center', background: bg, padding: 10, borderRadius: 10 }}>
            <div style={{ fontSize: 20, fontWeight: 700, color: '#059669' }}>{(() => { try { return parseInt(localStorage.getItem('tasbeeh_total') || '0').toLocaleString('ar-EG') } catch { return '0' } })()}</div>
            <div style={{ fontSize: 10, color: dark ? '#94a3b8' : '#6b7280' }}>تسبيحة</div>
          </div>
          <div style={{ textAlign: 'center', background: bg, padding: 10, borderRadius: 10 }}>
            <div style={{ fontSize: 20, fontWeight: 700, color: '#2563eb' }}>{(() => { try { return JSON.parse(localStorage.getItem('khatma_juz') || '[]').filter(Boolean).length } catch { return 0 } })()}/30</div>
            <div style={{ fontSize: 10, color: dark ? '#94a3b8' : '#6b7280' }}>جزء</div>
          </div>
          <div style={{ textAlign: 'center', background: bg, padding: 10, borderRadius: 10 }}>
            <div style={{ fontSize: 20, fontWeight: 700, color: '#7c3aed' }}>{(() => { try { return localStorage.getItem('quiz_hi') || '0' } catch { return '0' } })()}</div>
            <div style={{ fontSize: 10, color: dark ? '#94a3b8' : '#6b7280' }}>أعلى نتيجة</div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function App() {
  const [tab, setTab] = useState<Tab>('home')
  const [dark, setDark] = useState(() => {
    try { return localStorage.getItem('theme_dark') === 'true' } catch { return false }
  })

  const toggleDark = () => {
    const newDark = !dark
    setDark(newDark)
    try { localStorage.setItem('theme_dark', newDark.toString()) } catch {}
  }

  useEffect(() => {
    document.body.style.background = dark ? '#0f172a' : ''
  }, [dark])

  const bg = dark ? '#0f172a' : 'linear-gradient(to bottom,#ecfdf5,#ffffff,#fffbeb)'
  const cardBg = dark ? '#1e293b' : '#fff'
  const headerBg = dark ? 'rgba(30,41,59,0.95)' : 'rgba(255,255,255,0.9)'
  const headerBorder = dark ? '#334155' : '#d1fae5'

  return (
    <ThemeContext.Provider value={{ dark, toggle: toggleDark }}>
      <div style={{ minHeight: '100vh', background: bg, direction: 'rtl', fontFamily: cairo }}>
        <header style={{ position: 'sticky', top: 0, zIndex: 40, background: headerBg, backdropFilter: 'blur(20px)', borderBottom: `1px solid ${headerBorder}` }}>
          <div style={{ maxWidth: 512, margin: '0 auto', padding: '10px 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'linear-gradient(135deg,#34d399,#059669)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18 }}>🕌</div>
              <h1 style={{ fontSize: 18, fontWeight: 700, color: dark ? '#f8fafc' : '#065f46', margin: 0 }}>ذِكْر</h1>
            </div>
            <button onClick={toggleDark} style={{
              width: 36, height: 36, borderRadius: '50%', border: 'none',
              background: dark ? '#475569' : '#f1f5f9', cursor: 'pointer', fontSize: 16,
              display: 'flex', alignItems: 'center', justifyContent: 'center'
            }}>{dark ? '☀️' : '🌙'}</button>
          </div>
        </header>

        <main style={{ maxWidth: 512, margin: '0 auto', padding: '16px 12px' }}>
          <div style={{ display: 'flex', gap: 2, background: cardBg, borderRadius: 14, padding: 4, marginBottom: 16, boxShadow: '0 2px 8px rgba(0,0,0,0.04)', overflowX: 'auto' }}>
            {tabConfig.map(t => (
              <button key={t.id} onClick={() => setTab(t.id)} style={{
                display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                gap: 2, padding: '6px 4px', borderRadius: 8, border: 'none', cursor: 'pointer', fontWeight: 600,
                fontSize: 8, background: tab === t.id ? t.color : 'transparent',
                color: tab === t.id ? '#fff' : (dark ? '#94a3b8' : '#6b7280'),
                minWidth: 42, flexShrink: 0, transition: 'all 0.2s'
              }}>
                <span style={{ fontSize: 14 }}>{t.icon}</span>
                <span style={{ whiteSpace: 'nowrap' }}>{t.label}</span>
              </button>
            ))}
          </div>

          <div style={{ background: cardBg, borderRadius: 20, padding: 16, boxShadow: '0 4px 20px rgba(0,0,0,0.06)' }}>
            {tab === 'home' && <HomePage setTab={setTab} />}
            {tab === 'quran' && <MushafReader />}
            {tab === 'prayer' && <PrayerTimes />}
            {tab === 'qibla' && <QiblaDirection />}
            {tab === 'azkar' && <AzkarSection />}
            {tab === 'ruqyah' && <RuqyahSection />}
            {tab === 'tasbeeh' && <Tasbeeh />}
            {tab === 'learn' && <PrayerLearning />}
            {tab === 'khatma' && <Khatma />}
            {tab === 'quiz' && <Quiz />}
            {tab === 'eid' && <EidTakbeer />}
            {tab === 'duarequests' && <DuaRequests />}

          </div>

          <footer style={{ textAlign: 'center', marginTop: 24, paddingBottom: 24 }}>
            <p style={{ fontSize: 14, color: dark ? '#64748b' : '#9ca3af', fontFamily: amiri, margin: '0 0 6px' }}>
              ❝ أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ ❞
            </p>
            <p style={{ fontSize: 11, color: dark ? '#475569' : '#d1d5db', margin: '0 0 12px' }}>سورة الرعد - آية 28</p>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '6px 12px', borderRadius: 10, background: dark ? '#334155' : 'rgba(5,150,105,0.08)', border: `1px solid ${dark ? '#475569' : 'rgba(5,150,105,0.15)'}` }}>
              <span style={{ fontSize: 12, color: dark ? '#94a3b8' : '#6b7280' }}>Developed by</span>
              <a href="https://abdo-oraby.myftp.org/" target="_blank" rel="noopener noreferrer" style={{ fontSize: 13, fontWeight: 700, color: '#059669', textDecoration: 'none' }}>Abdo Oraby</a>
            </div>
          </footer>
        </main>

        <style>{`
          @keyframes spin { from { transform: rotate(0deg) } to { transform: rotate(360deg) } }
          @keyframes pulse { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.1); } }
          * { box-sizing: border-box; margin: 0; padding: 0; }
          html { scroll-behavior: smooth; }
          body { margin: 0; }
          button { font-family: inherit; }
          button:active { transform: scale(0.97); }
          ::-webkit-scrollbar { width: 3px; height: 3px; }
          ::-webkit-scrollbar-thumb { background: #d1d5db; border-radius: 4px; }
        `}</style>
      </div>
    </ThemeContext.Provider>
  )
}
