// Menu language: English, Hindi or Nepali. The English text is the key; missing entries stay English.
"use strict";
(() => {
  const WORDS = {
    // English: [Hindi, Nepali]
    "Skip to the bhajans": ["सीधे भजनों पर जाएँ", "सिधै भजनमा जानुहोस्"],
    "Home": ["होम", "गृहपृष्ठ"], "Library": ["संग्रह", "सङ्ग्रह"], "About": ["परिचय", "परिचय"],
    "Sign in": ["लॉग इन", "लग इन"], "Sign up": ["खाता बनाएँ", "खाता खोल्नुहोस्"],
    "Account": ["खाता", "खाता"], "Log out": ["लॉग आउट", "लग आउट"], "Admin login": ["एडमिन लॉग इन", "एडमिन लग इन"],
    "Bhajans to read,": ["पढ़ने के लिए भजन,", "पढ्नका लागि भजन,"],
    "free for everyone": ["सबके लिए निःशुल्क", "सबैका लागि निःशुल्क"],
    "Bhajans to read, free for everyone": ["पढ़ने के लिए भजन, सबके लिए निःशुल्क", "पढ्नका लागि भजन, सबैका लागि निःशुल्क"], "Puja": ["पूजा", "पूजा"],
    "Aartis, chalisas, mantras and bhajans in their original script. Open one, make the text as large as you need, and sing along.":
      ["आरती, चालीसा, मंत्र और भजन। कोई भी खोलें, अक्षर अपनी सुविधा से बड़े करें और साथ गाएँ।",
        "आरती, चालीसा, मन्त्र र भजन। कुनै पनि खोल्नुहोस्, अक्षर आफ्नो सुविधाअनुसार ठूलो पार्नुहोस् र सँगै गाउनुहोस्।"],
    "Browse the library": ["भजन देखें", "भजन हेर्नुहोस्"], "+ Add your bhajan": ["+ अपना भजन जोड़ें", "+ आफ्नो भजन थप्नुहोस्"],
    "Search": ["खोजें", "खोज्नुहोस्"], "Search: Shree Raj Shyamaji": ["खोजें: श्री राज श्यामाजी", "खोज्नुहोस्: श्री राज श्यामाजी"],
    "All categories": ["सभी प्रकार", "सबै प्रकार"], "All deities": ["सभी देवता", "सबै देवता"], "All languages": ["सभी भाषाएँ", "सबै भाषा"],
    "♡ Favourites": ["♡ पसंदीदा", "♡ मनपर्ने"], "♡ Favourite": ["♡ पसंद", "♡ मनपर्ने"], "♥ Favourite": ["♥ पसंद", "♥ मनपर्ने"],
    "Start again": ["फिर से शुरू करें", "फेरि सुरुबाट"], "Loading the library…": ["भजन आ रहे हैं…", "भजन आउँदैछन्…"],
    "{n} bhajans": ["{n} भजन", "{n} भजन"], "Showing {n} of {m}": ["{m} में से {n}", "{m} मध्ये {n}"],
    
    "More choices": ["और विकल्प", "अरू विकल्प"],
    "Read": ["पढ़ें", "पढ्नुहोस्"], "← Back": ["← वापस", "← फर्कनुहोस्"], "Share": ["भेजें", "पठाउनुहोस्"],
    "Copy lyrics": ["बोल कॉपी करें", "बोल कपी गर्नुहोस्"], "Print": ["प्रिंट", "प्रिन्ट"],
    "Copied": ["कॉपी हो गया", "कपी भयो"], "Could not copy": ["कॉपी नहीं हुआ", "कपी भएन"],
    "In English letters": ["अंग्रेज़ी अक्षरों में", "अङ्ग्रेजी अक्षरमा"], "Original letters": ["मूल अक्षरों में", "मूल अक्षरमा"],
    "Report a mistake": ["गलती बताएँ", "गल्ती बताउनुहोस्"],
    "No favourites here yet. Press ♡ Favourite on a bhajan to keep it.":
      ["अभी कोई पसंदीदा भजन नहीं है। भजन पर ♡ पसंद दबाएँ।", "अहिले कुनै मनपर्ने भजन छैन। भजनमा ♡ मनपर्ने थिच्नुहोस्।"],
    "No bhajan matches. Try another spelling or clear the filters.":
      ["कोई भजन नहीं मिला। दूसरी वर्तनी लिखें या सभी भजन दिखाएँ।", "कुनै भजन भेटिएन। अर्को हिज्जे लेख्नुहोस् वा सबै भजन देखाउनुहोस्।"],
    "The library could not be loaded. Please refresh the page.":
      ["भजन नहीं खुल सके। पेज फिर से खोलें।", "भजन खुल्न सकेनन्। पृष्ठ फेरि खोल्नुहोस्।"],
    "BhajanSangrah is a free collection of devotional lyrics for every Hindu home, with a special collection for the Pranami community. The site itself has no advertising. The music loads only when you press Play, so the site opens quickly on slow connections.":
      ["भजन संग्रह हर हिन्दू घर के लिए भक्ति गीतों का निःशुल्क संग्रह है, जिसमें प्रणामी समाज के लिए विशेष संग्रह भी है। वेबसाइट का अपना कोई विज्ञापन नहीं है। संगीत तभी आता है जब आप “चलाएँ” दबाते हैं, इसलिए यह धीमे इंटरनेट पर भी जल्दी खुलता है।",
        "भजन सङ्ग्रह हरेक हिन्दु घरका लागि भक्ति गीतको निःशुल्क सङ्ग्रह हो, जसमा प्रणामी समाजका लागि विशेष सङ्ग्रह पनि छ। वेबसाइटको आफ्नै विज्ञापन छैन। धुन “बजाउनुहोस्” थिचेपछि मात्र आउँछ, त्यसैले ढिलो इन्टरनेटमा पनि छिटो खुल्छ।"],
    "You can read everything without an account. With an account, your favourites are saved and you can add your own bhajans. Each new bhajan is checked before other people see it.":
      ["बिना खाते के सब कुछ पढ़ सकते हैं। खाता बनाने पर पसंदीदा भजन सुरक्षित रहते हैं और आप अपने भजन जोड़ सकते हैं। हर नया भजन जाँच के बाद ही दूसरों को दिखता है।",
        "खाता नखोली पनि सबै पढ्न सकिन्छ। खाता खोलेमा मनपर्ने भजन सुरक्षित रहन्छन् र आफ्नो भजन थप्न सकिन्छ। हरेक नयाँ भजन जाँचपछि मात्र अरूले देख्छन्।"],
    "Wording can differ from one region or family to another. If you see a mistake, open the bhajan and press Report a mistake.":
      ["अलग-अलग क्षेत्र या परिवार में शब्द थोड़े अलग हो सकते हैं। गलती दिखे तो भजन खोलकर “गलती बताएँ” दबाएँ।",
        "ठाउँ वा परिवारअनुसार शब्द केही फरक हुन सक्छन्। गल्ती देखेमा भजन खोलेर “गल्ती बताउनुहोस्” थिच्नुहोस्।"],
    "Created by": ["निर्माता:", "निर्माता:"],
    "This website was created with devotion by": ["यह वेबसाइट श्रद्धा से बनाई है:", "यो वेबसाइट श्रद्धाका साथ बनाउने:"],
    "Privacy": ["गोपनीयता", "गोपनीयता"], "Close": ["बंद करें", "बन्द गर्नुहोस्"],
    // Kinds, deities and collections
    "Bhajan": ["भजन", "भजन"], "Aarti": ["आरती", "आरती"], "Chalisa": ["चालीसा", "चालीसा"], "Mantra": ["मंत्र", "मन्त्र"],
    "Stotra": ["स्तोत्र", "स्तोत्र"], "Kirtan": ["कीर्तन", "कीर्तन"], "Hindi": ["हिन्दी", "हिन्दी"], "Sanskrit": ["संस्कृत", "संस्कृत"],
    "Nepali": ["नेपाली", "नेपाली"], "Gujarati": ["गुजराती", "गुजराती"], "Awadhi": ["अवधी", "अवधी"], "Braj": ["ब्रज", "ब्रज"], "Bhojpuri": ["भोजपुरी", "भोजपुरी"], "Other": ["अन्य", "अन्य"],
    "Hanuman": ["हनुमान", "हनुमान"], "Vishnu": ["विष्णु", "विष्णु"], "Ganesh": ["गणेश", "गणेश"], "Ram": ["राम", "राम"],
    "Krishna": ["कृष्ण", "कृष्ण"], "Shiva": ["शिव", "शिव"], "Savitr": ["सविता", "सविता"], "Saraswati": ["सरस्वती", "सरस्वती"], "Guru": ["गुरु", "गुरु"],
    "Shri Raj Shyamaji": ["श्री राज श्यामाजी", "श्री राज श्यामाजी"], "Mahamati Prannath": ["महामति प्राणनाथ", "महामति प्राणनाथ"],
    "Everything": ["सभी", "सबै"], "Pranami bhajans": ["प्रणामी भजन", "प्रणामी भजन"], "All Hindu deities": ["सभी देवी-देवता", "सबै देवीदेवता"],
    "Shri Devchandraji": ["श्री देवचन्द्रजी", "श्री देवचन्द्रजी"], "Durga": ["दुर्गा", "दुर्गा"], "Lakshmi": ["लक्ष्मी", "लक्ष्मी"],
    "The verses of Mahamati Prannath follow the Tartam Sagar published by Shri 5 Navtanpuri Dham, Jamnagar:":
      ["महामति प्राणनाथ के पद श्री ५ नवतनपुरी धाम, जामनगर के प्रकाशित तारतम सागर के अनुसार हैं:", "महामति प्राणनाथका पद श्री ५ नवतनपुरी धाम, जामनगरले प्रकाशित गरेको तारतम सागरअनुसार छन्:"], "Pranami": ["प्रणामी", "प्रणामी"], "Morning prayer": ["प्रातः प्रार्थना", "बिहानी प्रार्थना"],
    "Morning aarti": ["प्रातः आरती", "बिहानको आरती"], "Afternoon aarti": ["दोपहर की आरती", "दिउँसोको आरती"], "Night aarti": ["शयन आरती", "शयन आरती"],
    "No bhajan here yet. If you know one, press + Add your bhajan.":
      ["यहाँ अभी कोई भजन नहीं है। आपको पता हो तो “+ अपना भजन जोड़ें” दबाएँ।", "यहाँ अहिले कुनै भजन छैन। तपाईंलाई थाहा छ भने “+ आफ्नो भजन थप्नुहोस्” थिच्नुहोस्।"],
    "Evening aarti": ["संध्या आरती", "साँझको आरती"], "Janmashtami": ["जन्माष्टमी", "जन्माष्टमी"], "Shivaratri": ["शिवरात्रि", "शिवरात्रि"],
    "Navaratri": ["नवरात्रि", "नवरात्रि"], "Dashain": ["दशैं", "दशैं"], "Tihar": ["तिहार", "तिहार"], "Teej": ["तीज", "तीज"], "Ganesh Chaturthi": ["गणेश चतुर्थी", "गणेश चतुर्थी"],
    // Welcome
    "🙏 Pranam ji 🙏": ["🙏 प्रणाम जी 🙏", "🙏 प्रणाम जी 🙏"], "Pranam 🙏": ["प्रणाम 🙏", "प्रणाम 🙏"],
    "May the blessing of Shri Raj Shyamaji and all the deities always be with you and your family.":
      ["श्री राज श्यामाजी और सभी देवी-देवताओं की कृपा आप और आपके परिवार पर सदा बनी रहे।", "श्री राज श्यामाजी र सबै देवीदेवताको कृपा तपाईं र तपाईंको परिवारमाथि सधैं रहिरहोस्।"],
    "May your home be filled with peace, good health, love and happiness.":
      ["आपके घर में शांति, अच्छा स्वास्थ्य, प्रेम और खुशियाँ भरी रहें।", "तपाईंको घरमा शान्ति, सुस्वास्थ्य, प्रेम र खुशी छाइरहोस्।"],
    "What would you like to see first?": ["आप पहले क्या देखना चाहेंगे?", "तपाईं पहिले के हेर्न चाहनुहुन्छ?"],
    "Everything stays open to everyone. You can change this at any time.": ["सब कुछ सबके लिए खुला है। इसे कभी भी बदल सकते हैं।", "सबै कुरा सबैका लागि खुला छ। यो जहिले पनि बदल्न सकिन्छ।"],
    "Show all Hindu deities first": ["सभी देवी-देवता पहले दिखाएँ", "सबै देवीदेवता पहिले देखाउनुहोस्"], "Show Pranami first": ["प्रणामी पहले दिखाएँ", "प्रणामी पहिले देखाउनुहोस्"],
    "Aarti and prayer by time and festival": ["समय और पर्व के अनुसार आरती-प्रार्थना", "समय र पर्वअनुसार आरती–प्रार्थना"],
    "🌅 Morning": ["🌅 सुबह", "🌅 बिहान"], "☀️ Afternoon": ["☀️ दोपहर", "☀️ दिउँसो"], "🪔 Evening": ["🪔 शाम", "🪔 साँझ"], "🌙 Night": ["🌙 रात", "🌙 राति"],
    "The Pranami prayers and festival days follow the Sewa Pooja and Nitya Path books of the Shri Krishna Pranami Dharma Sabha, Mangaldham, Kalimpong (2012).":
      ["प्रणामी प्रार्थनाएँ और पर्व की तिथियाँ श्री कृष्ण प्रणामी धर्म सभा, मंगलधाम, कालिम्पोंग की सेवा पूजा और नित्य पाठ पुस्तकों (2012) के अनुसार हैं।", "प्रणामी प्रार्थना र पर्वका तिथिहरू श्री कृष्ण प्रणामी धर्म सभा, मङ्गलधाम, कालिम्पोङका सेवा पूजा र नित्य पाठ पुस्तक (२०१२) अनुसार छन्।"],
    // Today
    "Maghe Sankranti": ["मकर संक्रांति", "माघे सङ्क्रान्ति"], "Nepali New Year": ["नेपाली नव वर्ष", "नेपाली नयाँ वर्ष"], "Hanuman Jayanti": ["हनुमान जयन्ती", "हनुमान जयन्ती"],
    "Akshaya Tritiya": ["अक्षय तृतीया", "अक्षय तृतीया"], "Buddha Jayanti": ["बुद्ध जयन्ती", "बुद्ध जयन्ती"], "Nag Panchami": ["नाग पंचमी", "नाग पञ्चमी"], "Radha Ashtami": ["राधा अष्टमी", "राधा अष्टमी"],
    "Govardhan Puja": ["गोवर्धन पूजा", "गोवर्धन पूजा"], "Chhath": ["छठ", "छठ"], "Vivah Panchami": ["विवाह पंचमी", "विवाह पञ्चमी"], "Gita Jayanti": ["गीता जयन्ती", "गीता जयन्ती"],
    "Maharaja Chhatrasal Jayanti": ["महाराजा छत्रसाल जयन्ती", "महाराजा छत्रसाल जयन्ती"], "Maharaja Chhatrasal Dhamgaman": ["महाराजा छत्रसाल धामगमन", "महाराजा छत्रसाल धामगमन"],
    "Shri Vijayabhinand Buddhaji Shaka": ["श्री विजयाभिनन्द बुद्धजी शाका स्थापना", "श्री विजयाभिनन्द बुद्धजी शाका स्थापना"],
    "Shri Baijuraj Jayanti": ["श्री बाईजूराज जयन्ती", "श्री बाईजूराज जयन्ती"], "Shri Baijuraj Dhamgaman": ["श्री बाईजूराज धामगमन", "श्री बाईजूराज धामगमन"],
    "Shriji Dhamgaman": ["श्रीजी (महामति प्राणनाथ) धामगमन", "श्रीजी (महामति प्राणनाथ) धामगमन"], "Bitak Katha begins": ["बीतक कथा प्रारम्भ", "बीतक कथा प्रारम्भ"],
    "Shriji and Chhatrasal meeting day": ["श्रीजी–छत्रसाल मिलाप", "श्रीजी–छत्रसाल मिलाप"], "Shri Devchandraji Dhamgaman": ["श्री देवचन्द्रजी धामगमन", "श्री देवचन्द्रजी धामगमन"],
    "Shri Prannath and Devchandraji meeting day": ["श्री प्राणनाथ–देवचन्द्रजी मिलाप", "श्री प्राणनाथ–देवचन्द्रजी मिलाप"],
    "Bhajan of the day": ["आज का भजन", "आजको भजन"], "Coming festivals": ["आने वाले पर्व", "आउँदा पर्वहरू"], "Show all festivals": ["सभी पर्व दिखाएँ", "सबै पर्व देखाउनुहोस्"],
    "Dates are for Nepal. Please check Pranami dates with your temple.": ["तिथियाँ नेपाल के लिए हैं। प्रणामी पर्व की तिथि अपने मंदिर से पूछ लें।", "मितिहरू नेपालका लागि हुन्। प्रणामी पर्वको मिति आफ्नो मन्दिरमा सोध्नुहोस्।"],
    "today": ["आज", "आज"], "tomorrow": ["कल", "भोलि"], "in {n} days": ["{n} दिन बाद", "{n} दिनपछि"], "Today": ["आज", "आज"],
    "Saraswati Puja": ["सरस्वती पूजा", "सरस्वती पूजा"], "Maha Shivaratri": ["महा शिवरात्रि", "महाशिवरात्रि"], "Holi (hill districts)": ["होली (पहाड़ी ज़िले)", "होली (पहाड)"], "Holi (Terai)": ["होली (तराई)", "होली (तराई)"],
    "Ram Navami": ["राम नवमी", "रामनवमी"], "Guru Purnima": ["गुरु पूर्णिमा", "गुरु पूर्णिमा"], "Janai Purnima": ["जनै पूर्णिमा", "जनै पूर्णिमा"], "Shri Krishna Janmashtami": ["श्री कृष्ण जन्माष्टमी", "श्रीकृष्ण जन्माष्टमी"],
    "Haritalika Teej": ["हरितालिका तीज", "हरितालिका तीज"], "Mahamati Prannath Jayanti": ["महामति प्राणनाथ जयन्ती", "महामति प्राणनाथ जयन्ती"], "Shri Devchandraji Jayanti": ["श्री देवचन्द्रजी जयन्ती", "श्री देवचन्द्रजी जयन्ती"],
    "Ghatasthapana": ["घटस्थापना", "घटस्थापना"], "Vijaya Dashami": ["विजया दशमी", "विजया दशमी"], "Sharad Purnima": ["शरद पूर्णिमा", "शरद पूर्णिमा"], "Laxmi Puja": ["लक्ष्मी पूजा", "लक्ष्मी पूजा"], "Bhai Tika": ["भाई टीका", "भाइटीका"],
    "Simple meaning (in Nepali)": ["सरल अर्थ (नेपाली में)", "सरल अर्थ"],
    // Account
    "Create your account": ["अपना खाता बनाएँ", "आफ्नो खाता खोल्नुहोस्"], "Create account": ["खाता बनाएँ", "खाता खोल्नुहोस्"],
    "Keep your favourites on all your devices and add your own bhajans.":
      ["अपने पसंदीदा भजन हर फ़ोन पर पाएँ और अपने भजन जोड़ें।", "आफूलाई मनपर्ने भजन हरेक फोनमा पाउनुहोस् र आफ्नो भजन थप्नुहोस्।"],
    "Your name or email": ["आपका नाम या ईमेल", "तपाईंको नाम वा इमेल"], "Password": ["पासवर्ड", "पासवर्ड"],
    "Show password": ["पासवर्ड दिखाएँ", "पासवर्ड देखाउनुहोस्"], "Forgot password? Reset it": ["पासवर्ड भूल गए? नया बनाएँ", "पासवर्ड बिर्सनुभयो? नयाँ बनाउनुहोस्"],
    "Choose any name, in any language, and a password of at least 6 letters or numbers. With an email, you can reset a forgotten password.":
      ["किसी भी भाषा में कोई भी नाम चुनें और कम से कम 6 अक्षर या अंक का पासवर्ड रखें। ईमेल लिखेंगे तो भूला हुआ पासवर्ड बदल सकेंगे।",
        "जुनसुकै भाषामा कुनै पनि नाम छान्नुहोस् र कम्तीमा ६ अक्षर वा अङ्कको पासवर्ड राख्नुहोस्। इमेल लेखेमा बिर्सेको पासवर्ड बदल्न सकिन्छ।"],
    "I already have an account": ["मेरा खाता पहले से है", "मेरो खाता पहिले नै छ"], "I am new here: create account": ["मैं नया हूँ: खाता बनाएँ", "म नयाँ हुँ: खाता खोल्नुहोस्"],
    "My daily puja": ["मेरी रोज़ की पूजा", "मेरो दैनिक पूजा"], "🪔 Begin my puja": ["🪔 मेरी पूजा शुरू करें", "🪔 मेरो पूजा सुरु गर्नुहोस्"],
    "Choose your own bhajans for every day. Open a bhajan and press “+ My puja”.":
      ["रोज़ के लिए अपने भजन चुनें। कोई भजन खोलें और “+ मेरी पूजा” दबाएँ।", "दिनदिनैका लागि आफ्ना भजन छान्नुहोस्। कुनै भजन खोलेर “+ मेरो पूजा” थिच्नुहोस्।"],
    "+ My puja": ["+ मेरी पूजा", "+ मेरो पूजा"], "✓ In my puja": ["✓ मेरी पूजा में है", "✓ मेरो पूजामा छ"], "Move up": ["ऊपर करें", "माथि सार्नुहोस्"], "Remove": ["हटाएँ", "हटाउनुहोस्"],
    "Jap counter": ["जप गिनती", "जप गन्ती"], "📿 Begin jap": ["📿 जप शुरू करें", "📿 जप सुरु गर्नुहोस्"], "Malas today: {n}": ["आज की माला: {n}", "आजको माला: {n}"],
    "Count your jap by tapping. 108 taps make one mala.": ["दबाकर जप गिनें। 108 बार की एक माला होती है।", "थिचेर जप गन्नुहोस्। 108 पटकको एक माला हुन्छ।"],
    "Say your mantra or the name of God once, then tap the circle.": ["अपना मंत्र या भगवान का नाम एक बार बोलें, फिर गोले को दबाएँ।", "आफ्नो मन्त्र वा भगवान्को नाम एक पटक भन्नुहोस्, अनि गोलो थिच्नुहोस्।"],
    "One mala is complete 🙏": ["एक माला पूरी हुई 🙏", "एक माला पूरा भयो 🙏"], "One less": ["एक कम करें", "एक घटाउनुहोस्"],
    "Start again from 0? Today's malas are removed too.": ["0 से फिर शुरू करें? आज की माला भी हट जाएगी।", "0 बाट फेरि सुरु गर्ने? आजको माला पनि हट्छ।"],
    "Continue with Google": ["Google से जारी रखें", "Google बाट जारी राख्नुहोस्"],
    "Choose your Gmail in the browser. Then you come back here by yourself.":
      ["ब्राउज़र में अपना Gmail चुनें। फिर आप अपने आप यहाँ वापस आ जाएँगे।", "ब्राउजरमा आफ्नो Gmail छान्नुहोस्। त्यसपछि आफैं यहाँ फर्किनुहुनेछ।"],
    "Mirabai": ["मीराबाई", "मीराबाई"], "Surdas": ["सूरदास", "सूरदास"], "Tulsidas": ["तुलसीदास", "तुलसीदास"], "Kabir and other saints": ["कबीर और दूसरे संत", "कबीर र अरू सन्त"],
    "Songs of Kabir, Surdas, Mirabai and other saints follow the old book Paramarth Sopan on Wikisource:":
      ["कबीर, सूरदास, मीराबाई और दूसरे संतों के कई पद विकिस्रोत की पुरानी पुस्तक परमार्थ-सोपान के अनुसार हैं:", "कबीर, सूरदास, मीराबाई र अरू सन्तका धेरै पद विकिस्रोतको पुरानो पुस्तक परमार्थ-सोपान अनुसार छन्:"],
    "Pictures of the gods: old prints by Raja Ravi Varma and his press (public domain, Wikimedia Commons).":
      ["देवताओं के चित्र: राजा रवि वर्मा और उनके प्रेस के पुराने छापे (सार्वजनिक, Wikimedia Commons)।", "देवताका चित्र: राजा रवि वर्मा र उनको प्रेसका पुराना छापा (सार्वजनिक, Wikimedia Commons)।"],
    "Other gods": ["अन्य देवी-देवता", "अन्य देवी-देवता"], "Added by visitors": ["लोगों के जोड़े भजन", "मानिसहरूले थपेका भजन"], "All together": ["सभी एक साथ", "सबै एकै ठाउँमा"],
    "Favourites": ["पसंदीदा", "मनपर्ने"], "📁 Folder": ["📁 फ़ोल्डर", "📁 फोल्डर"], "New folder": ["नया फ़ोल्डर", "नयाँ फोल्डर"],
    "For example: Morning, Temple": ["जैसे: सुबह, मंदिर", "जस्तै: बिहान, मन्दिर"], "Name of a new folder": ["नए फ़ोल्डर का नाम", "नयाँ फोल्डरको नाम"],
    "Make the folder": ["फ़ोल्डर बनाएँ", "फोल्डर बनाउनुहोस्"], "Remove folder": ["फ़ोल्डर हटाएँ", "फोल्डर हटाउनुहोस्"],
    "Remove this folder? The bhajans stay in your favourites.": ["यह फ़ोल्डर हटाएँ? भजन पसंदीदा में बने रहेंगे।", "यो फोल्डर हटाउने? भजन मनपर्नेमा रहिरहन्छन्।"],
    "Bhajan folders": ["भजन के फ़ोल्डर", "भजनका फोल्डर"], "Others": ["अन्य", "अन्य"],
    "Gods, mantra and chalisa": ["देवी-देवता, मंत्र, चालीसा", "देवी-देवता, मन्त्र, चालीसा"],
    "Prabhati": ["प्रभाती", "प्रभाती"], "Parikrama": ["परिक्रमा", "परिक्रमा"], "Swaroop": ["स्वरूप", "स्वरूप"], "Bhog": ["भोग", "भोग"], "Gauri": ["गौरी", "गौरी"],
    "Gujarati bhajan": ["गुजराती भजन", "गुजराती भजन"], "Shastri Sanjay Pranami bhajan": ["शास्त्री संजय प्रणामी भजन", "शास्त्री सञ्जय प्रणामी भजन"],
    "Shastri Sanjay": ["शास्त्री संजय प्रणामी", "शास्त्री सञ्जय प्रणामी"],
    "The words are not written here yet. Press the button above to listen.": ["इसके शब्द अभी यहाँ नहीं लिखे हैं। सुनने के लिए ऊपर का बटन दबाएँ।", "यसका शब्द अझै यहाँ लेखिएका छैनन्। सुन्न माथिको बटन थिच्नुहोस्।"],
    "Pranami aarti": ["प्रणामी आरती", "प्रणामी आरती"], "Paudhavani": ["पौढ़ावनी", "पौढावनी"], "Badhai": ["बधाई, उत्सव", "बधाई, उत्सव"], "Nitya Path": ["नित्य पाठ", "नित्य पाठ"],
    "This one needs internet. The music without the word YouTube plays without it.":
      ["इसके लिए इंटरनेट चाहिए। जिस संगीत पर YouTube नहीं लिखा है, वह बिना इंटरनेट चलता है।", "यसका लागि इन्टरनेट चाहिन्छ। YouTube नलेखेको सङ्गीत इन्टरनेट बिना बज्छ।"],
    "Krishna bhajans": ["कृष्ण भजन", "कृष्ण भजन"], "Bani": ["वाणी (Bani)", "वाणी (Bani)"],
    "{n} chapters": ["{n} प्रकरण", "{n} प्रकरण"], "Chapter {n}": ["प्रकरण {n}", "प्रकरण {n}"], "Sindhi": ["सिन्धी", "सिन्धी"],
    "The words are coming…": ["शब्द आ रहे हैं…", "शब्द आउँदै छन्…"],
    "The words could not be loaded. Connect to the internet and open it again.": ["शब्द नहीं खुल सके। इंटरनेट चालू करके फिर खोलें।", "शब्द खुल्न सकेनन्। इन्टरनेट खोलेर फेरि खोल्नुहोस्।"],
    "Winter, Shishir": ["सर्दी · शिशिर ऋतु", "जाडो याम · शिशिर ऋतु"], "Winter, Hemanta": ["सर्दी · हेमंत ऋतु", "जाडो याम · हेमन्त ऋतु"], "Vasanta, the spring": ["वसंत ऋतु", "वसन्त ऋतु"], "Grishma, the summer": ["ग्रीष्म ऋतु", "ग्रीष्म ऋतु"],
    "Varsha, the rains": ["वर्षा ऋतु", "वर्षा ऋतु"], "Sharad, the clear autumn": ["शरद ऋतु", "शरद ऋतु"], "Hemanta, before the winter": ["हेमंत ऋतु", "हेमन्त ऋतु"],
    "❚❚ Stop": ["❚❚ रोकें", "❚❚ रोक्नुहोस्"], "▶ Move": ["▶ चलाएँ", "▶ चलाउनुहोस्"],
    "Stop the moving picture": ["चलता चित्र रोकें", "चल्ने चित्र रोक्नुहोस्"], "Let the picture move": ["चित्र चलाएँ", "चित्र चलाउनुहोस्"],
    "Dharmik Granth": ["धार्मिक ग्रन्थ", "धार्मिक ग्रन्थ"], "Granth": ["ग्रन्थ", "ग्रन्थ"],
    "Shrimad Bhagavad Gita with meaning": ["श्रीमद्भगवद्गीता (नेपाली अर्थ सहित)", "श्रीमद्भगवद्गीता (अर्थ सहित)"],
    "Bhanubhakta Ramayan in Nepali": ["भानुभक्त रामायण (नेपाली)", "भानुभक्त रामायण (नेपाली)"],
    "Shri Ramcharitmanas of Tulsidas": ["श्रीरामचरितमानस (तुलसीदास)", "श्रीरामचरितमानस (तुलसीदास)"],
    "The Nepali meaning of the Gita is from Wikibooks (CC BY-SA 4.0), with spelling corrected; a few short meanings are our own. The Ramayan of Bhanubhakta is also from there:":
      ["गीता का नेपाली अर्थ विकिपुस्तक से है (CC BY-SA 4.0), वर्तनी सुधारी गई है; कुछ छोटे अर्थ हमारे लिखे हैं। भानुभक्त रामायण भी वहीं से है:", "गीताको नेपाली अर्थ विकिपुस्तकबाट हो (CC BY-SA 4.0), हिज्जे सच्याइएको छ; केही छोटा अर्थ हामीले लेखेका हौं। भानुभक्त रामायण पनि त्यहीँबाट हो:"],
    "The Sanskrit verses of the Gita and the Ramcharitmanas come from open collections:":
      ["गीता के संस्कृत श्लोक और रामचरितमानस खुले संग्रहों से हैं:", "गीताका संस्कृत श्लोक र रामचरितमानस खुला सङ्ग्रहबाट हुन्:"],
    "The seventeen books of the Bani follow the edition of Shri Prannath Gyanpeeth, Sarsawa:":
      ["वाणी के सत्रह ग्रन्थ श्री प्राणनाथ ज्ञानपीठ, सरसावा के संस्करण के अनुसार हैं:", "वाणीका सत्र ग्रन्थ श्री प्राणनाथ ज्ञानपीठ, सरसावाको संस्करणअनुसार छन्:"],
    "Sewa Puja": ["सेवा पूजा", "सेवा पूजा"], "Prarthana": ["प्रार्थना", "प्रार्थना"], "Prayers and pranam": ["प्रार्थना और प्रणाम", "प्रार्थना र प्रणाम"],
    "Morning sewa": ["सुबह की सेवा", "बिहानको सेवा"], "Midday sewa": ["दोपहर की सेवा", "दिउँसोको सेवा"], "Evening sewa": ["शाम की सेवा", "साँझको सेवा"], "Night sewa": ["रात की सेवा", "रातिको सेवा"],
    "Badhai, jhula and faag": ["बधाई, झूला और फाग", "बधाई, झूला र फाग"],
    "🪔 Begin: one after another": ["🪔 शुरू करें: एक के बाद एक", "🪔 सुरु गर्नुहोस्: एकपछि अर्को"],
    "Do the puja step by step": ["पूजा कैसे करें (क्रम से)", "पूजा कसरी गर्ने (क्रमैसँग)"], "What to keep ready, and what to sing at each step": ["क्या तैयार रखें, और कब क्या गाएँ", "के तयार राख्ने, र कहिले के गाउने"],
    "Keep these ready": ["यह तैयार रखें", "यी तयार राख्नुहोस्"], "The steps": ["पूजा का क्रम", "पूजाको क्रम"],
    "A clean place, a seat (singhasan) and Shri Tartam Sagar": ["साफ़ स्थान, सिंहासन और श्री तारतम सागर", "सफा ठाउँ, सिंहासन र श्री तारतम सागर"],
    "Clothes, crown, flute and garland for Shri Raj Shyamaji": ["श्री राज श्यामाजी के लिए वस्त्र, मुकुट, वंशी और हार", "श्री राज श्यामाजीका लागि वस्त्र, मुकुट, वंशी र हार"],
    "Clean water, chandan and flowers": ["साफ़ जल, चन्दन और फूल", "सफा जल, चन्दन र फूल"], "Diya, incense and the aarti plate": ["दीपक, अगरबत्ती और आरती की थाली", "दियो, अगरबत्ती र आरतीको थाली"],
    "Bhog (pure food, fruit or sweets), water and paan": ["भोग (शुद्ध भोजन, फल या मिठाई), जल और पान", "भोग (शुद्ध भोजन, फलफूल वा मिठाई), जल र पान"],
    "Bathe, wear clean clothes and clean the place of puja.": ["स्नान करें, साफ़ वस्त्र पहनें और पूजा का स्थान साफ़ करें।", "नुहाउनुहोस्, सफा लुगा लगाउनुहोस् र पूजाको ठाउँ सफा गर्नुहोस्।"],
    "Put Shri Tartam Sagar on the seat. Light the diya and the incense.": ["श्री तारतम सागर को सिंहासन पर विराजमान करें। दीपक और अगरबत्ती जलाएँ।", "श्री तारतम सागरलाई सिंहासनमा विराजमान गराउनुहोस्। दियो र अगरबत्ती बाल्नुहोस्।"],
    "Join your hands and pray.": ["हाथ जोड़कर प्रार्थना करें।", "हात जोडेर प्रार्थना गर्नुहोस्।"], "Wash the feet of Shri Rajji.": ["श्री राजजी के चरण पखारें।", "श्री राजजीका चरण पखाल्नुहोस्।"],
    "Offer chandan.": ["चन्दन चढ़ाएँ।", "चन्दन चढाउनुहोस्।"], "Offer flowers and sing His praise.": ["फूल चढ़ाएँ और स्तुति गाएँ।", "फूल चढाउनुहोस् र स्तुति गाउनुहोस्।"],
    "Do the aarti.": ["आरती करें।", "आरती गर्नुहोस्।"], "Sing the parikrama of today.": ["आज के वार की परिक्रमा गाएँ।", "आजको वारको परिक्रमा गाउनुहोस्।"], "Sing the mangalacharan.": ["मंगलाचरण गाएँ।", "मंगलाचरण गाउनुहोस्।"],
    "Offer the bhog.": ["भोग लगाएँ।", "भोग लगाउनुहोस्।"], "Read a little from Shri Tartam Sagar or the Nitya Path.": ["श्री तारतम सागर या नित्य पाठ से थोड़ा पढ़ें।", "श्री तारतम सागर वा नित्य पाठबाट थोरै पढ्नुहोस्।"],
    "Do the jap of the Nijnam quietly.": ["शांत मन से निजनाम का जप करें।", "शान्त मनले निजनामको जप गर्नुहोस्।"],
    "Bow down, then share the charanamrit and the prasad.": ["प्रणाम करें, फिर चरणामृत और प्रसाद बाँटें।", "प्रणाम गर्नुहोस्, अनि चरणामृत र प्रसाद बाँड्नुहोस्।"],
    "These steps follow the book “Shri Krishna Pranami Sewa Pooja” (Mangaldham, Kalimpong). If your temple or guru does it in another way, follow them.":
      ["यह क्रम “श्री कृष्ण प्रणामी सेवा पूजा” (मंगलधाम, कालिम्पोंग) पुस्तक के अनुसार है। आपके मंदिर या गुरु की विधि अलग हो, तो वही मानें।", "यो क्रम “श्री कृष्ण प्रणामी सेवा पूजा” (मंगलधाम, कालिम्पोङ) पुस्तक अनुसार हो। तपाईंको मन्दिर वा गुरुको विधि फरक भए त्यही मान्नुहोस्।"],
    "Ways to sign in": ["लॉग इन के तरीके", "लग इन गर्ने तरिका"], "Name or email": ["नाम या ईमेल", "नाम वा इमेल"],
    "Apple ID": ["Apple ID", "Apple ID"], "Coming soon": ["जल्द आएगा", "चाँडै आउँदैछ"],
    "This is coming soon. For now, please use your name or email below.":
      ["यह जल्द आएगा। अभी नीचे अपने नाम या ईमेल से लॉग इन करें।", "यो चाँडै आउँदैछ। अहिले तल आफ्नो नाम वा इमेलबाट लग इन गर्नुहोस्।"],
    "Phone number": ["फ़ोन नंबर", "फोन नम्बर"], "Number with country code": ["देश के कोड के साथ नंबर", "देशको कोडसहित नम्बर"],
    "Send code by SMS": ["SMS से कोड भेजें", "SMS बाट कोड पठाउनुहोस्"], "Code from the SMS": ["SMS में आया कोड", "SMS मा आएको कोड"],
    "My account": ["मेरा खाता", "मेरो खाता"], "Signed in as": ["आपका नाम:", "तपाईंको नाम:"],
    "Is someone else using this phone? Press Log out first. Then they can create their own account.":
      ["क्या कोई और यह फ़ोन इस्तेमाल कर रहा है? पहले लॉग आउट दबाएँ, फिर वे अपना खाता बना सकते हैं।",
        "यो फोन अरू कसैले चलाउँदै हुनुहुन्छ? पहिले लग आउट थिच्नुहोस्, अनि उहाँले आफ्नो खाता खोल्न सक्नुहुन्छ।"],
    "Delete my account": ["मेरा खाता मिटाएँ", "मेरो खाता मेटाउनुहोस्"], "Bhajans you added": ["आपके जोड़े भजन", "तपाईंले थपेका भजन"],
    "Waiting for your approval": ["आपकी मंज़ूरी बाकी", "तपाईंको स्वीकृति बाँकी"], "Mistakes reported": ["बताई गई गलतियाँ", "बताइएका गल्तीहरू"],
    "Nothing yet.": ["अभी कुछ नहीं।", "अहिले केही छैन।"], "Nothing to check.": ["जाँचने को कुछ नहीं।", "जाँच्न केही छैन।"],
    "Waiting for approval": ["मंज़ूरी बाकी", "स्वीकृति बाँकी"], "Published": ["प्रकाशित", "प्रकाशित"], "Not accepted": ["स्वीकार नहीं हुआ", "स्वीकृत भएन"],
    "Approve": ["मंज़ूर करें", "स्वीकृत गर्नुहोस्"], "Do not accept": ["स्वीकार न करें", "अस्वीकार गर्नुहोस्"], "Delete": ["मिटाएँ", "मेटाउनुहोस्"], "Done": ["हो गया", "भयो"],
    // Adding and reporting
    "My own bhajans": ["मेरे अपने भजन", "मेरा आफ्नै भजन"], "Only you can see this": ["यह केवल आपको दिखता है", "यो तपाईंले मात्र देख्नुहुन्छ"],
    "Add your own bhajan": ["अपना भजन जोड़ें", "आफ्नो भजन थप्नुहोस्"], "You can read it at once": ["आप इसे तुरंत पढ़ सकते हैं", "तपाईं यो तुरुन्तै पढ्न सक्नुहुन्छ"],
    "Connect to the internet to add your bhajan.": ["अपना भजन जोड़ने के लिए इंटरनेट चालू करें।", "आफ्नो भजन थप्न इन्टरनेट खोल्नुहोस्।"],
    "Add your bhajan": ["अपना भजन जोड़ें", "आफ्नो भजन थप्नुहोस्"],
    "Only the title and lyrics are needed. You can read it at once. Other people see it after we check it.":
      ["केवल शीर्षक और बोल ज़रूरी हैं। आप इसे तुरंत पढ़ सकते हैं। दूसरों को यह हमारी जाँच के बाद दिखेगा।", "शीर्षक र बोल मात्र आवश्यक छन्। तपाईं यो तुरुन्तै पढ्न सक्नुहुन्छ। अरूले हाम्रो जाँचपछि देख्छन्।"],
    "Title": ["शीर्षक", "शीर्षक"], "Title in English letters": ["अंग्रेज़ी अक्षरों में शीर्षक", "अङ्ग्रेजी अक्षरमा शीर्षक"],
    "Deity": ["देवता", "देवता"], "Author": ["रचयिता", "रचयिता"], "Category": ["प्रकार", "प्रकार"], "Language": ["भाषा", "भाषा"],
    "Collection": ["विशेष संग्रह", "विशेष सङ्ग्रह"], "None": ["कोई नहीं", "कुनै पनि होइन"], "Lyrics": ["बोल", "बोल"],
    "One line per row, with an empty row between verses": ["हर पंक्ति अलग लिखें, पदों के बीच एक खाली पंक्ति छोड़ें", "हरेक पङ्क्ति अलग लेख्नुहोस्, पदहरूबीच एउटा खाली पङ्क्ति छोड्नुहोस्"],
    "This is traditional, my own work, or I have permission to share it":
      ["यह पारंपरिक है, मेरी अपनी रचना है, या मुझे इसे बाँटने की अनुमति है", "यो परम्परागत हो, मेरै रचना हो, वा मसँग यसलाई बाँड्ने अनुमति छ"],
    "Send bhajan": ["भजन भेजें", "भजन पठाउनुहोस्"], "What should be corrected?": ["क्या ठीक करना है?", "के सच्याउनुपर्छ?"], "Send": ["भेजें", "पठाउनुहोस्"],
    // Puja and reading without touching
    "Puja for this time": ["इस समय की पूजा", "अहिलेको पूजा"], "Time of day": ["समय", "समय"], "🪔 Begin the puja": ["🪔 पूजा शुरू करें", "🪔 पूजा सुरु गर्नुहोस्"],
    "The aartis and prayers open one after another, in order.": ["आरती और प्रार्थना क्रम से एक के बाद एक खुलेंगी।", "आरती र प्रार्थना क्रमैसँग एकपछि अर्को खुल्छन्।"],
    "Next": ["आगे", "अर्को"], "Finish 🙏": ["समाप्त 🙏", "समाप्त 🙏"], "▼ Move by itself": ["▼ अपने आप चले", "▼ आफैं सर्ने"], "❚❚ Stop moving": ["❚❚ रोकें", "❚❚ रोक्नुहोस्"],
    "Slower": ["धीमे", "बिस्तारै"], "Faster": ["तेज़", "छिटो"], "Music": ["संगीत", "सङ्गीत"],
    "Smaller text": ["छोटे अक्षर", "सानो अक्षर"], "Larger text": ["बड़े अक्षर", "ठूलो अक्षर"], "Main": ["मुख्य", "मुख्य"], "Krishna playing the flute": ["बाँसुरी बजाते कृष्ण", "बाँसुरी बजाउँदै कृष्ण"],
    // Listening section
    "🎵 Listen and rest": ["🎵 सुनें और विश्राम करें", "🎵 सुन्नुहोस् र आराम गर्नुहोस्"], "Listen and rest": ["सुनें और विश्राम करें", "सुन्नुहोस् र आराम गर्नुहोस्"],
    "Close your eyes and breathe slowly with the circle.": ["आँखें बंद करें और गोले के साथ धीरे-धीरे साँस लें।", "आँखा बन्द गर्नुहोस् र गोलोसँगै बिस्तारै सास फेर्नुहोस्।"],
    "▶ Play": ["▶ चलाएँ", "▶ बजाउनुहोस्"], "❚❚ Pause": ["❚❚ रोकें", "❚❚ रोक्नुहोस्"], "Recorded by": ["रिकॉर्डिंग:", "रेकर्ड:"],
    "Stop by itself": ["अपने आप बंद हो", "आफैं बन्द होस्"], "Never": ["कभी नहीं", "नहोस्"], "10 min": ["10 मिनट", "१० मिनेट"], "20 min": ["20 मिनट", "२० मिनेट"], "30 min": ["30 मिनट", "३० मिनेट"],
    "The music could not be played. Please check the internet.": ["संगीत नहीं चल सका। इंटरनेट देखें।", "धुन बजाउन सकिएन। इन्टरनेट हेर्नुहोस्।"],
    "Flute, tanpura and birds, for the morning": ["बाँसुरी, तानपुरा और चिड़ियाँ, सुबह के लिए", "बाँसुरी, तानपुरा र चराको आवाज, बिहानका लागि"],
    "Temple bells, tanpura and a soft flute, for the evening": ["मंदिर की घंटी, तानपुरा और बाँसुरी, शाम के लिए", "मन्दिरको घण्टी, तानपुरा र बाँसुरी, साँझका लागि"],
    "River, singing bowls and a low flute, for sleep": ["नदी, सिंगिंग बाउल और बाँसुरी, नींद के लिए", "नदी, सिङ्गिङ बाउल र बाँसुरी, सुत्नका लागि"],
    "Slow santoor and tanpura, for reading and prayer": ["धीमा संतूर और तानपुरा, पढ़ने और प्रार्थना के लिए", "बिस्तारै बज्ने सन्तुर र तानपुरा, पढ्न र प्रार्थनाका लागि"],
    "Hindi Krishna bhajans": ["हिन्दी कृष्ण भजन", "हिन्दी कृष्ण भजन"], "Bhojpuri Krishna bhajans": ["भोजपुरी कृष्ण भजन", "भोजपुरी कृष्ण भजन"],
    "Pranami and Nepali bhajans": ["प्रणामी और नेपाली भजन", "प्रणामी र नेपाली भजन"], "■ Stop": ["■ बंद करें", "■ बन्द गर्नुहोस्"],
    "Songs with the word YouTube play from YouTube. If an advertisement comes there, it is from YouTube, not from us.":
      ["जिन गीतों पर YouTube लिखा है, वे YouTube से चलते हैं। वहाँ विज्ञापन आए तो वह YouTube का है, हमारा नहीं।",
        "YouTube लेखिएका गीत YouTube बाट बज्छन्। त्यहाँ विज्ञापन आएमा त्यो YouTube को हो, हाम्रो होइन।"],
    "▶ Play this bhajan": ["▶ यह भजन सुनें", "▶ यो भजन सुन्नुहोस्"], "Open in YouTube": ["YouTube में खोलें", "YouTube मा खोल्नुहोस्"], "Find it on YouTube": ["YouTube पर खोजें", "YouTube मा खोज्नुहोस्"],
    "Krishna songs without YouTube": ["कृष्ण गीत, बिना YouTube", "कृष्ण गीत, YouTube बिना"],
    "Plays here, without YouTube": ["यहीं चलता है, बिना YouTube", "यहीँ बज्छ, YouTube बिना"],
    "Quiet music": ["शांत संगीत", "शान्त सङ्गीत"], "Sung bhajans": ["गाए हुए भजन", "गाइएका भजन"],
    "Village singer Nand, Bangaon, Bihar": ["गाँव के गायक नंद, बनगाँव, बिहार", "गाउँका गायक नन्द, बनगाँव, बिहार"],
    "A kirtan sung in Hindi": ["हिन्दी में गाया कीर्तन", "हिन्दीमा गाइएको कीर्तन"],
    "Krishna names in Bengali, sung by A. C. Bhaktivedanta Swami Prabhupada":
      ["बांग्ला में कृष्ण के नाम, गायक ए. सी. भक्तिवेदान्त स्वामी प्रभुपाद", "बङ्गालीमा कृष्णका नाम, गायक ए. सी. भक्तिवेदान्त स्वामी प्रभुपाद"],
    "Local musicians singing at Kamakhya temple, Assam": ["कामाख्या मंदिर, असम में गाते स्थानीय गायक", "कामाख्या मन्दिर, असममा गाउँदै गरेका स्थानीय गायकहरू"],
    "Picture: Krishna Fluting, about 1675–1700, Cleveland Museum of Art (CC0).": ["चित्र: बाँसुरी बजाते कृष्ण, लगभग 1675–1700, Cleveland Museum of Art (CC0)।", "चित्र: बाँसुरी बजाउँदै कृष्ण, सन् १६७५–१७०० तिर, Cleveland Museum of Art (CC0)।"],
    // Password
    "Add an email, to reset a forgotten password": ["ईमेल जोड़ें, ताकि भूला पासवर्ड बदल सकें", "इमेल थप्नुहोस्, ताकि बिर्सेको पासवर्ड बदल्न सकियोस्"],
    "We send a link to your email. After you open it, sign in with this email in place of your name.":
      ["हम आपके ईमेल पर लिंक भेजेंगे। उसे खोलने के बाद नाम की जगह इसी ईमेल से लॉग इन करें।", "हामी तपाईंको इमेलमा लिङ्क पठाउँछौं। त्यो खोलेपछि नामको सट्टा यही इमेलले लग इन गर्नुहोस्।"],
    "Your email": ["आपका ईमेल", "तपाईंको इमेल"], "Password you use now": ["अभी का पासवर्ड", "अहिलेको पासवर्ड"], "New password": ["नया पासवर्ड", "नयाँ पासवर्ड"],
    "Send the link": ["लिंक भेजें", "लिङ्क पठाउनुहोस्"], "Change password": ["पासवर्ड बदलें", "पासवर्ड फेर्नुहोस्"],
    "Your password has been changed.": ["आपका पासवर्ड बदल गया।", "तपाईंको पासवर्ड फेरियो।"],
    "The password you use now is not correct.": ["अभी का पासवर्ड सही नहीं है।", "अहिलेको पासवर्ड मिलेन।"],
    "Please open the link we sent to your email. Look in the Spam folder too.": ["ईमेल में भेजा गया लिंक खोलें। Spam फ़ोल्डर भी देखें।", "इमेलमा पठाइएको लिङ्क खोल्नुहोस्। Spam फोल्डर पनि हेर्नुहोस्।"],
    "If this email has an account, a reset link is on its way.": ["इस ईमेल का खाता है तो नया पासवर्ड बनाने का लिंक भेज दिया गया है। Spam फ़ोल्डर भी देखें।", "यो इमेलको खाता छ भने नयाँ पासवर्ड बनाउने लिङ्क पठाइएको छ। Spam फोल्डर पनि हेर्नुहोस्।"],
    "Type the email of your account above, then press this button again. An account with only a name can be reset only if you added an email in My account.":
      ["ऊपर अपने खाते का ईमेल लिखें, फिर यही बटन दबाएँ। केवल नाम वाला खाता तभी बदल सकता है जब “मेरा खाता” में ईमेल जोड़ा हो।", "माथि आफ्नो खाताको इमेल लेख्नुहोस्, अनि यही बटन थिच्नुहोस्। नाम मात्र भएको खातामा “मेरो खाता” बाट इमेल थपेको भए मात्र मिल्छ।"],
    // Messages
    "Please wait…": ["कृपया रुकें…", "कृपया पर्खनुहोस्…"],
    "Something went wrong. Please try again.": ["कुछ गड़बड़ हुई। फिर से कोशिश करें।", "केही गडबड भयो। फेरि प्रयास गर्नुहोस्।"],
    "No internet connection. Please try again.": ["इंटरनेट नहीं है। फिर से कोशिश करें।", "इन्टरनेट छैन। फेरि प्रयास गर्नुहोस्।"],
    "The name or password is not correct.": ["नाम या पासवर्ड सही नहीं है।", "नाम वा पासवर्ड मिलेन।"],
    "The name or password is not correct. If you are new, press “I am new here” below.":
      ["नाम या पासवर्ड सही नहीं है। नए हैं तो नीचे “मैं नया हूँ” दबाएँ।", "नाम वा पासवर्ड मिलेन। नयाँ हुनुहुन्छ भने तल “म नयाँ हुँ” थिच्नुहोस्।"],
    "Someone already uses this name. Add a number or surname, for example Ram Sharma 25. If it is your account, press “I already have an account”.":
      ["यह नाम कोई और ले चुका है। नंबर या उपनाम जोड़ें, जैसे Ram Sharma 25। यह आपका खाता है तो “मेरा खाता पहले से है” दबाएँ।",
        "यो नाम अरू कसैले लिइसकेको छ। नम्बर वा थर थप्नुहोस्, जस्तै Ram Sharma 25। यो तपाईंकै खाता हो भने “मेरो खाता पहिले नै छ” थिच्नुहोस्।"],
    "Please use a longer password, at least 6 characters.": ["कम से कम 6 अक्षर का पासवर्ड रखें।", "कम्तीमा ६ अक्षरको पासवर्ड राख्नुहोस्।"],
    "Please enter a valid email address.": ["सही ईमेल लिखें।", "सही इमेल लेख्नुहोस्।"],
    "Please write a name with 2 to 40 letters.": ["2 से 40 अक्षर का नाम लिखें।", "२ देखि ४० अक्षरको नाम लेख्नुहोस्।"],
    "Please write a password.": ["पासवर्ड लिखें।", "पासवर्ड लेख्नुहोस्।"],
    "Account created. Please write down your name and password. To be able to reset it, add your email in My account.":
      ["खाता बन गया। अपना नाम और पासवर्ड लिखकर रखें। भूलने पर नया पासवर्ड बनाने के लिए “मेरा खाता” में अपना ईमेल जोड़ें।", "खाता खुल्यो। आफ्नो नाम र पासवर्ड लेखेर राख्नुहोस्। बिर्सेमा नयाँ पासवर्ड बनाउन “मेरो खाता” मा आफ्नो इमेल थप्नुहोस्।"],
    "Account created. Please open the link we sent to your email.": ["खाता बन गया। ईमेल में भेजा गया लिंक खोलें।", "खाता खुल्यो। इमेलमा पठाइएको लिङ्क खोल्नुहोस्।"],
    "Too many attempts. Please wait a while and try again.": ["बहुत बार कोशिश हुई। थोड़ी देर बाद फिर करें।", "धेरै पटक प्रयास भयो। केही समयपछि फेरि गर्नुहोस्।"],
    "You are logged out.": ["आप लॉग आउट हो गए।", "तपाईं लग आउट हुनुभयो।"],
    "Please sign in first. Then you can add your bhajan.": ["पहले खाता बनाएँ या लॉग इन करें, फिर भजन जोड़ें।", "पहिले खाता खोल्नुहोस् वा लग इन गर्नुहोस्, अनि भजन थप्नुहोस्।"],
    "Please sign in first. Then you can report the mistake.": ["पहले खाता बनाएँ या लॉग इन करें, फिर गलती बताएँ।", "पहिले खाता खोल्नुहोस् वा लग इन गर्नुहोस्, अनि गल्ती बताउनुहोस्।"],
    "Please write the title and the lyrics.": ["शीर्षक और बोल लिखें।", "शीर्षक र बोल लेख्नुहोस्।"],
    "Thank you! Your bhajan is saved. You can read it now in “My own bhajans”. Other people see it after it is checked.": ["धन्यवाद! आपका भजन सुरक्षित है। इसे अभी “मेरे अपने भजन” में पढ़ें। दूसरों को यह जाँच के बाद दिखेगा।", "धन्यवाद! तपाईंको भजन सुरक्षित भयो। यसलाई अहिले नै “मेरा आफ्नै भजन” मा पढ्नुहोस्। अरूले जाँचपछि देख्छन्।"],
    "Thank you! We will check it.": ["धन्यवाद! हम इसे जाँचेंगे।", "धन्यवाद! हामी यसलाई जाँच्नेछौं।"]
  };
  const CODES = ["en", "hi", "ne"];
  let code = null;
  try { code = localStorage.getItem("bhajansangrah_language"); } catch { /* storage blocked */ }
  if (!CODES.includes(code)) {
    // First visit: Nepali in Nepal, even on phones set to English; otherwise the phone's own language.
    const inNepal = /^Asia\/Kath?mandu$/.test(Intl.DateTimeFormat().resolvedOptions().timeZone);
    code = inNepal ? "ne" : CODES.find(c => (navigator.language || "").toLowerCase().startsWith(c)) || "en";
  }
  const column = CODES.indexOf(code) - 1;

  window.t = (text, values = {}) => {
    const found = column >= 0 && Object.hasOwn(WORDS, text) ? WORDS[text][column] : text;
    return found.replace(/\{(\w+)\}/g, (all, name) => values[name] ?? all);
  };
  document.documentElement.lang = code;
  if (column >= 0) {
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const node = walker.currentNode;
      const text = node.data.replace(/\s+/g, " ").trim();
      if (node.parentElement.closest(".brand")) continue; // the site's name stays the same
      if (text && t(text) !== text) node.data = node.data.replace(/\S[\s\S]*\S|\S/, () => t(text));
    }
    for (const name of ["placeholder", "aria-label", "alt"]) {
      document.querySelectorAll(`[${name}]`).forEach(node => node.setAttribute(name, t(node.getAttribute(name))));
    }
  }
  const select = document.getElementById("languageSelect");
  select.value = code;
  select.addEventListener("change", () => {
    try { localStorage.setItem("bhajansangrah_language", select.value); } catch { /* storage blocked */ }
    location.reload();
  });
})();
