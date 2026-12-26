import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

export type Lang = 'en' | 'ar';

const STORAGE_KEY = 'fazal-lang';

const AR: Record<string, string> = {
  // Navigation
  About: 'حول',
  Repairs: 'الإصلاحات',
  'How it works': 'كيف نعمل',
  Help: 'المساعدة',
  'Experience and customer satisfaction': 'الخبرة ورضا العملاء',
  'Explore our service': 'تعرّف على خدماتنا',
  'Common washing machine faults': 'أعطال الغسالات الشائعة',
  'Drainage or spin problems': 'مشاكل التصريف أو العصر',
  'Water leaks': 'تسريب المياه',
  'Drum noise or vibration': 'ضجيج أو اهتزاز الحلة',
  'Automatic washer faults': 'أعطال الغسالات الأوتوماتيكية',
  'Washer types': 'أنواع الغسالات',
  'From pickup to payment': 'من الاستلام حتى الدفع',
  'The repair journey': 'رحلة الإصلاح',
  'Repair checklist': 'قائمة التحضير للإصلاح',
  'Frequently asked questions': 'الأسئلة الشائعة',
  'What to prepare': 'ما الذي تجهّزه',
  'Customer care & contact form': 'خدمة العملاء ونموذج التواصل',
  Search: 'بحث',
  'Search services and FAQs': 'ابحث في الخدمات والأسئلة الشائعة',
  'Try “water leaks” or “pickup”': 'جرّب «تسريب المياه» أو «الاستلام»',
  'Quick links': 'روابط سريعة',
  'No matches. Try “leaks” or “pickup”.': 'لا توجد نتائج. جرّب «تسريب» أو «الاستلام».',
  'Search results: {count}': 'نتائج البحث: {count}',
  'Open menu': 'افتح القائمة',
  'Close menu': 'أغلق القائمة',
  'Prepare for repair': 'جهّز طلب الإصلاح',
  'Main navigation': 'التنقل الرئيسي',
  'Mobile navigation': 'قائمة الجوال',
  'Switch language': 'تغيير اللغة',

  // Hero
  '50+ years': 'أكثر من 50 عامًا',
  'Washing machine': 'إصلاح الغسالات',
  'Repair in Sharjah': 'في الشارقة',
  'Call to book': 'اتصل للحجز',
  WhatsApp: 'واتساب',
  '50+ years of repair experience': 'أكثر من 50 عامًا من خبرة الإصلاح',
  '80%+ customer satisfaction · Flexible pickup and return':
    'رضا عملاء يتجاوز 80% · استلام وإرجاع مرن',
  'Repair journey': 'رحلة الإصلاح',
  'Pickup to payment': 'من الاستلام حتى الدفع',
  Pickup: 'الاستلام',
  Repair: 'الإصلاح',
  Deliver: 'التسليم',
  'We collect your washer in Sharjah.': 'نستلم غسالتك في الشارقة.',
  'We find the fault and fix it after your approval.': 'نحدد العطل ونصلحه بعد موافقتك.',
  'We test it and bring it back to your home.': 'نجرّبها ونعيدها إلى منزلك.',
  'Chat on WhatsApp at {phone}': 'راسلنا على واتساب {phone}',
  'Skip the scroll animation': 'تخطَّ الحركة',

  // Services
  'Washing machine repair in Sharjah': 'إصلاح الغسالات في الشارقة',
  'Washing machine repair': 'إصلاح الغسالة',
  'What’s wrong with your washer?': 'ما مشكلة غسالتك؟',
  'Choose the symptom that best matches your washer.': 'اختر العطل الأقرب لحالة غسالتك.',
  'Won’t drain or spin': 'لا تصرّف أو لا تعصر',
  'Water leak': 'تسريب المياه',
  'Noise or vibration': 'ضجيج أو اهتزاز',
  'Stops or shows an error': 'تتوقف أو يظهر خطأ',
  'Choose a washer problem': 'اختر مشكلة الغسالة',
  'Washer not draining or spinning?': 'الغسالة لا تصرّف أو لا تعصر؟',
  'If clothes come out soaked or water stays in the drum, we check the filter, drain hose, pump, and spin system.':
    'إذا خرجت الملابس مبللة أو بقي الماء في الحلة، نفحص الفلتر وخرطوم التصريف والمضخة ونظام العصر.',
  'Water leak repair': 'إصلاح تسريب المياه',
  'We trace the leak to the hose, door seal, pump, or another connection and explain what needs fixing.':
    'نتتبع التسريب إلى الخرطوم أو إطار الباب أو المضخة أو أي وصلة أخرى ونشرح ما يحتاج إلى إصلاح.',
  'Washing machine drum repair': 'إصلاح حلة الغسالة',
  'If the drum bangs, grinds, or shakes, we check the bearings, supports, and other moving parts before recommending a repair.':
    'إذا كانت الحلة تطرق أو تصدر صريرًا أو تهتز، نفحص المحامل والدعامات والأجزاء المتحركة قبل التوصية بالإصلاح.',
  'Automatic washing machine repair': 'إصلاح الغسالات الأوتوماتيكية',
  "We inspect front-load and top-load automatic washers that won't start, stop mid-cycle, or show an error code.":
    'نفحص الغسالات الأوتوماتيكية الأمامية والعلوية التي لا تعمل أو تتوقف في منتصف الدورة أو تظهر رمز خطأ.',
  'What we check': 'ماذا نفحص',
  'Select the plus button on a card to see the details.':
    'اضغط زر + في البطاقة لعرض التفاصيل.',
  'See what to prepare': 'شاهد ما يجب تجهيزه',
  'Show details: {label}': 'عرض التفاصيل: {label}',
  'Hide details: {label}': 'إخفاء التفاصيل: {label}',

  // Brands
  'Brands we repair': 'الماركات التي نصلحها',
  'Service and repairs across major washing machine brands in Sharjah.':
    'خدمة وإصلاح لأشهر ماركات الغسالات في الشارقة.',

  // Roadmap
  'See how your washing machine repair works in five steps.':
    'تعرّف على خطوات إصلاح غسالتك في خمس خطوات.',
  Updates: 'التحديثات',
  Return: 'الإرجاع',
  Payment: 'الدفع',
  'We identify the fault and fix it once you approve the quote.':
    'نحدد العطل ونصلحه بعد موافقتك على السعر.',
  'We keep you updated on the repair.': 'نبقيك على اطلاع بحالة الإصلاح.',
  'We test your washer and bring it back to you.': 'نجرّب غسالتك ونعيدها إليك.',
  'Review the invoice and pay at handover.': 'راجع الفاتورة وادفع عند التسليم.',
  Start: 'البداية',
  End: 'النهاية',

  // Machine types
  'Choose your washer type': 'اختر نوع غسالتك',
  'Washing machine types': 'أنواع الغسالات',
  'Front-load washers': 'الغسالات الأمامية',
  'Door, drum, and drainage faults': 'أعطال الباب والحلة والتصريف',
  "We check for leaking door seals, cycles that won't finish, and water left in the drum.":
    'نفحص إطار الباب المتسرب والدورات التي لا تكتمل والماء المتبقي في الحلة.',
  'Top-load washers': 'الغسالات العلوية',
  'Filling, agitation, and spin faults': 'أعطال التعبئة والتقليب والعصر',
  'Note whether the washer fills, agitates the clothes, and spins. That helps us narrow down the fault.':
    'لاحظ هل تعبئ الغسالة الماء وتقلّب الملابس وتعصر؛ فهذا يساعدنا في تحديد العطل.',
  'Washer-dryer combos': 'غسالات مع مجفف',
  'Washing or drying problems': 'مشاكل الغسيل أو التجفيف',
  'Tell us where the cycle stops and whether an error code appears on the display.':
    'أخبرنا أين تتوقف الدورة وهل يظهر رمز خطأ على الشاشة.',

  // About + FAQs
  'Experienced washer repair in Sharjah': 'خبرة في إصلاح الغسالات في الشارقة',
  'Years of repair experience': 'سنوات خبرة الإصلاح',
  'Customer satisfaction': 'رضا العملاء',
  'Do you collect and return washers in Sharjah?': 'هل تستلمون الغسالات وتعيدونها في الشارقة؟',
  'Yes. We arrange pickup and return with you. Have your neighbourhood, building access details, and preferred time ready.':
    'نعم. نرتّب الاستلام والإرجاع معك. جهّز اسم منطقتك وتفاصيل الدخول للبناية والوقت المناسب.',
  'Will I get a quote before the repair?': 'هل أحصل على تسعيرة قبل الإصلاح؟',
  'Yes. We inspect the washer, explain the work, and give you a quote. We only start repairs after you approve it.':
    'نعم. نفحص الغسالة ونشرح العمل ونعطيك تسعيرة، ولا نبدأ الإصلاح إلا بعد موافقتك.',
  'How long does a repair take?': 'كم يستغرق الإصلاح؟',
  "It depends on the fault and parts availability. We'll give you an estimate after inspection and let you know if it changes.":
    'يعتمد على العطل وتوفّر قطع الغيار. نعطيك تقديرًا بعد الفحص ونخبرك إذا تغيّر.',
  'What should I do if my washer is leaking?': 'ماذا أفعل إذا كانت الغسالة تسرّب الماء؟',
  "Stop using it. Turn off the water supply only if you can do so safely from a dry area. Don't touch the plug or controls if the area is wet.":
    'توقف عن استخدامها. أغلق مصدر الماء فقط إذا كان ذلك آمنًا من مكان جاف، ولا تلمس القابس أو الأزرار إذا كانت المنطقة مبللة.',
  'When do I pay?': 'متى أدفع؟',
  'You pay at handover, after reviewing the completed work and final invoice. Confirm the payment method with our team beforehand.':
    'تدفع عند التسليم بعد مراجعة العمل المُنجز والفاتورة النهائية. أكّد طريقة الدفع مع فريقنا مسبقًا.',

  // Checklist
  'Before you call': 'قبل الاتصال',
  'Prepare for your repair': 'جهّز طلب الإصلاح',
  'Choose the problem and have these three details ready so the technician can help on the first call.':
    'اختر المشكلة وجهّز هذه التفاصيل الثلاثة ليتمكن الفني من المساعدة من أول اتصال.',
  'This checklist doesn’t send a booking request or take payment.':
    'هذه القائمة لا ترسل طلب حجز ولا تستلم أي دفعة.',
  'What problem have you noticed?': 'ما المشكلة التي لاحظتها؟',
  'What you noticed': 'ما لاحظته',
  'Note whether water stays in the drum, whether the spin starts, and which cycle is affected.':
    'لاحظ هل يبقى الماء في الحلة وهل يبدأ العصر وأي دورة تتأثر.',
  'Note where the water appears and whether it leaks while filling, washing, or draining.':
    'لاحظ مكان ظهور الماء وهل يتسرب أثناء التعبئة أو الغسيل أو التصريف.',
  'Note whether the washer bangs, grinds, or shakes, and when it happens in the cycle.':
    'لاحظ هل تطرق الغسالة أو تصرّ أو تهتز ومتى يحدث ذلك في الدورة.',
  'Write down the exact error code or note which lights come on when you try to start a cycle.':
    'اكتب رمز الخطأ بدقة أو لاحظ الأضواء التي تعمل عند محاولة بدء الدورة.',
  'Make and model': 'الماركة والطراز',
  'Look for the make and model on the washer’s label.':
    'ابحث عن الماركة والطراز على ملصق الغسالة.',
  'Pickup area and time': 'منطقة الاستلام والوقت',
  'Have your Sharjah neighbourhood and preferred pickup time ready.':
    'جهّز اسم منطقتك في الشارقة ووقت الاستلام المفضل.',
  'Ready to call': 'جاهز للاتصال',
  '{done} of {total} ready': '{done} من {total} جاهزة',
  'Call the shop': 'اتصل بالورشة',

  // Customer care
  'Customer care': 'خدمة العملاء',
  'How can we help your washer?': 'كيف نساعد غسالتك؟',
  'Send us the details below and we’ll arrange pickup in Sharjah. Prefer to talk? Call, WhatsApp, or email us directly.':
    'أرسل لنا التفاصيل أدناه وسنرتّب الاستلام في الشارقة. تفضّل التحدث؟ اتصل بنا أو راسلنا على واتساب أو البريد الإلكتروني.',
  'Google Map showing Fazal A/C Shop, Al Shahba, Sharjah':
    'خريطة جوجل تُظهر فضل لصيانة المكيفات، الشهباء، الشارقة',
  'Get directions': 'الاتجاهات',
  'Send a repair request': 'أرسل طلب إصلاح',
  'Fields marked * are needed so we can call you back.':
    'الحقول المعلّمة بـ * ضرورية لنتمكن من معاودة الاتصال بك.',
  'Your name *': 'الاسم *',
  'e.g. Ahmed Khan': 'مثال: أحمد خان',
  'Phone / WhatsApp *': 'الهاتف / واتساب *',
  'Area in Sharjah': 'المنطقة في الشارقة',
  'e.g. Al Shahba': 'مثال: الشهباء',
  'Washer type': 'نوع الغسالة',
  'Select washer type (optional)': 'اختر نوع الغسالة (اختياري)',
  'Front-load washer': 'غسالة أمامية',
  'Top-load washer': 'غسالة علوية',
  'Washer-dryer combo': 'غسالة مع مجفف',
  'Not sure': 'لا أعرف',
  'What’s wrong with your washer? *': 'ما مشكلة الغسالة؟ *',
  'e.g. Not draining, leaking from the bottom, or showing error code E03':
    'مثال: لا تصرّف، تسريب من الأسفل، أو ظهور رمز الخطأ E03',
  'Send request on WhatsApp': 'أرسل الطلب عبر واتساب',
  'Prefer email?': 'تفضّل البريد الإلكتروني؟',
  'Send these details to': 'أرسل هذه التفاصيل إلى',
  'We only use these details to help with your repair. This form opens WhatsApp or your email app — nothing is stored on this website.':
    'نستخدم هذه التفاصيل فقط للمساعدة في إصلاح غسالتك. يفتح هذا النموذج واتساب أو تطبيق البريد لديك، ولا يُخزَّن أي شيء على هذا الموقع.',
  'Please enter your name.': 'يرجى إدخال الاسم.',
  'Enter a phone or WhatsApp number we can reach you on.':
    'أدخل رقم هاتف أو واتساب يمكننا التواصل عليه.',
  'Tell us briefly what the washer is doing.': 'أخبرنا باختصار ما الذي تفعله الغسالة.',
  'Your request is ready': 'طلبك جاهز',
  'We opened WhatsApp with your details — press send there to reach our team. If nothing opened, use one of the buttons below.':
    'فتحنا واتساب مع تفاصيلك — اضغط إرسال هناك للوصول إلى فريقنا. إذا لم يُفتح شيء فاستخدم أحد الأزرار أدناه.',
  'Send on WhatsApp': 'أرسل عبر واتساب',
  'Send by email': 'أرسل بالبريد الإلكتروني',
  'Call instead': 'اتصل بدلًا من ذلك',
  'Edit my request': 'تعديل طلبي',
  'Hello Fazal A/C Shop, I need washing machine repair in Sharjah.':
    'مرحبًا فضل لصيانة المكيفات، أحتاج إلى إصلاح غسالة في الشارقة.',
  'Name:': 'الاسم:',
  'Phone:': 'الهاتف:',
  'Area:': 'المنطقة:',
  'Washer type:': 'نوع الغسالة:',
  'Problem:': 'المشكلة:',
  'Washing machine repair request': 'طلب إصلاح غسالة',

  // Footer
  'Washing machine repair in Sharjah, UAE': 'إصلاح الغسالات في الشارقة، الإمارات',

  // Assistant widget
  'Fazal Assistant': 'مساعد فضل',
  'Text & voice · Sharjah': 'نص وصوت · الشارقة',
  Chat: 'محادثة',
  Voice: 'صوت',
  'Ask by text or voice in English, Urdu, Hindi, or Arabic.':
    'اسأل كتابةً أو صوتًا بالإنجليزية أو الأردية أو الهندية أو العربية.',
  "My washer isn't draining": 'غسالتي لا تصرّف',
  'How does pickup & payment work?': 'كيف يتم الاستلام والدفع؟',
  'Water is leaking from the bottom': 'هناك تسريب مياه من الأسفل',
  'Start voice talk': 'ابدأ المحادثة الصوتية',
  'Message Fazal Assistant…': 'اكتب رسالة إلى مساعد فضل…',
  'Voice reply on': 'الرد الصوتي مفعّل',
  'Voice reply off': 'الرد الصوتي متوقف',
  Listen: 'استمع',
  Stop: 'إيقاف',
  'Loading audio…': 'جارٍ تحميل الصوت…',
  'New conversation': 'محادثة جديدة',
  'Close assistant': 'إغلاق المساعد',
  'Dismiss error': 'إغلاق',
  'Record a voice message': 'سجّل رسالة صوتية',
  'Record voice message': 'تسجيل رسالة صوتية',
  'Send message': 'إرسال الرسالة',
  'Open voice talk mode': 'فتح المحادثة الصوتية',
  Call: 'اتصال',
  'English, Urdu, Hindi & Arabic': 'الإنجليزية والأردية والهندية والعربية',
  'Ask anything about your washing machine fault, pickup, or repair quote in Sharjah.':
    'اسأل عن عطل غسالتك أو الاستلام أو تسعيرة الإصلاح في الشارقة.',
  'You:': 'أنت:',
  'Fazal:': 'فضل:',
  'Tap mic to speak': 'اضغط الميكروفون للتحدث',
  'Listening… {time}': 'جارٍ الاستماع… {time}',
  'Thinking…': 'جارٍ التفكير…',
  'Speaking… tap to stop': 'يتحدث… اضغط للإيقاف',
  'Start speaking': 'ابدأ التحدث',
  'Stop recording and send': 'أوقف التسجيل وأرسل',
  'Stop assistant voice': 'أوقف صوت المساعد',
  'Cancel recording': 'إلغاء التسجيل',
  'Stop speaking': 'إيقاف الصوت',
  'Reset conversation': 'محادثة جديدة',
  'Switch to text chat': 'التحويل إلى المحادثة الكتابية',
  'Cancel voice recording': 'إلغاء تسجيل الصوت',
  'Send voice message': 'إرسال الرسالة الصوتية',
  Message: 'رسالة',

  // Anatomy page
  Anatomy: 'تشريح الغسالة',
  'Inside a front-load washer': 'من داخل الغسالة الأمامية',
  "What's inside a front-load washing machine?": 'ماذا يوجد داخل الغسالة الأمامية؟',
  'Scroll through a teardown of all 29 parts — from the lid and panels down to the drum, motor and drain pump.':
    'تنقّل عبر تفكيك لـ 29 قطعة — من الغطاء والجوانب وصولًا إلى الحلة والمحرك ومضخة التصريف.',
  'Explore the exploded view': 'استكشف العرض المُفكَّك',
  'Field manual': 'دليل ميداني',
  'Around two dozen assemblies fit inside one white cabinet. Scroll down to take a front-load washer apart the way our technicians do — then scroll back up and watch every part find its seat again.':
    'يضم الهيكل الأبيض نحو عشرين مجموعة مترابطة. مرّر للأسفل لتفكيك الغسالة الأمامية كما يفعل فنيونا، ثم مرّر للأعلى وشاهد كل قطعة تعود إلى موضعها.',
  Parts: 'القطع',
  'Teardown steps': 'خطوات التفكيك',
  View: 'الزاوية',
  Isometric: 'أيزومترية',
  'Exploded view of a front-load washing machine': 'عرض مُفكَّك لغسالة أمامية',
  'Exploded isometric view of a front-load washing machine: top lid, control panel and circuit board, counterweight, detergent drawer, inlet valve, side panels, stainless drum, rear tub housing with pulley and belt, copper-wound motor stator, springs, rubber door seal, front panel, chrome glass door, base plate with feet, drain pump and tubular support frame floating apart.':
    'عرض أيزومتري مُفكَّك لغسالة أمامية: الغطاء العلوي، لوحة التحكم ولوحة الدوائر، الثقل الخرساني، درج المنظف، صمام الماء، الجانبان، الحلة المصنوعة من الستانلس ستيل، غلاف الحلة الخلفي مع البكرة والسير، الجزء الثابت للمحرك بملفات نحاسية، النوابض، إطار الباب المطاطي، اللوحة الأمامية، الباب الزجاجي بإطار كروم، القاعدة المجلفنة بأرجل قابلة للتعديل، مضخة التصريف، وهيكل الدعم الأنبوبي، جميعها متباعدة.',
  'Exploded isometric view · assembly guides shown dashed': 'عرض أيزومتري مُفكَّك · خطوط التجميع الظاهرة بخطوط متقطعة',
  'Step {step}': 'الخطوة {step}',
  'Six systems, one machine': 'ستة أنظمة في غسالة واحدة',
  'Every fault we see in Sharjah traces back to one of these groups of parts. Pick the one that matches the symptom and see the repair it points to.':
    'كل عطل نراه في الشارقة يعود إلى واحدة من هذه المجموعات. اختر ما يشبه الأعراض لديك واطّلع على الإصلاح المرتبط بها.',
  'Sharjah workshop': 'ورشة الشارقة',
  'Something does not sound right inside your washer?': 'هل تلاحظ شيئًا غير طبيعي في غسالتك؟',
  'Tell us what you notice — a leak, a noise at spin, or water left in the drum. We pick up your washer in Sharjah, inspect it, and quote before any repair starts.':
    'أخبرنا بما تلاحظه — تسريب، ضجيج أثناء العصر، أو ماء متبقٍ في الحلة. نستلم غسالتك في الشارقة ونفحصها ونعطيك تسعيرة قبل بدء أي إصلاح.',
  'Back to repair services': 'العودة إلى خدمات الإصلاح',
  'Cabinet & base': 'الهيكل والقاعدة',
  'Top lid · Side panels · Rear cover · Base plate': 'الغطاء العلوي · الجانبان · الغطاء الخلفي · القاعدة',
  'Dented panels, missing feet and a bowed base plate throw a washer off balance. We straighten and re-seat the cabinet before touching the drum.':
    'الصفائح المنبعجة والأرجل المفقودة والقاعدة المنحنية تجعل الغسالة غير متوازنة. نعدّل الهيكل ونعيد تثبيته قبل لمس الحلة.',
  'Washer types we repair': 'أنواع الغسالات التي نصلحها',
  'Door & seal': 'الباب والإطار المطاطي',
  'Glass door · Door seal · Front panel': 'الباب الزجاجي · إطار الباب · اللوحة الأمامية',
  'Water on the floor at the front usually points to a torn bellows seal or a door hinge that no longer pulls the glass tight against the tub.':
    'الماء أمام الغسالة يشير عادةً إلى إطار مطاطي ممزق أو مفصلة باب لم تعد تُحكم إغلاق الزجاج على الحلة.',
  'Water leak repairs': 'إصلاحات تسريب المياه',
  'Drum & suspension': 'الحلة والتعليق',
  'Stainless drum · Tub rings · Counterweight · Springs': 'حلة الستانلس · حلقات الحلة · الثقل · النوابض',
  'Banging, grinding or walking at high spin means bearings, dampers or the counterweight mounts need attention. We inspect before recommending a rebuild.':
    'الطرق أو الصرير أو اهتزاز الغسالة عند العصر السريع يعني أن المحامل أو المخمدات أو تثبيت الثقل تحتاج إلى فحص. نفحص أولًا قبل التوصية بإعادة التأهيل.',
  'Drum noise & vibration': 'ضجيج واهتزاز الحلة',
  'Motor & drive': 'المحرك والإدارة',
  'Motor stator · Drive belt · Motor pulley': 'جزء المحرك الثابت · سير الإدارة · بكرة المحرك',
  'A squeal during spin often starts with a glazed belt or a worn pulley. Stator windings are tested when the drum turns freely but never spins.':
    'الصرير أثناء العصر يبدأ غالبًا بسير متيبس أو بكرة متآكلة. ونفحص ملفات المحرك عندما تدور الحلة بحرية لكنها لا تعصر.',
  'Controls & water inlet': 'لوحة التحكم ومدخل الماء',
  'Control board · Fascia & dial · Detergent drawer · Inlet valve':
    'لوحة الدوائر · الواجهة والمقبض · درج المنظف · صمام الماء',
  'Error codes, dead displays and machines that never fill usually trace back to the control board, a stuck inlet valve or a clogged drawer outlet.':
    'رموز الخطأ والشاشات المتوقفة والغسالات التي لا تعبئ الماء تعود عادةً إلى لوحة الدوائر أو صمام ماء عالق أو مخرج درج مسدود.',
  'Drain & filter': 'التصريف والفلتر',
  'Drain pump · Pump filter · Drain hoses': 'مضخة التصريف · فلتر المضخة · خراطيم التصريف',
  'When clothes come out soaked or water stays in the drum, we check the filter, hoses, pump and spin system in that order.':
    'عندما تخرج الملابس مبللة أو يبقى الماء في الحلة، نفحص الفلتر والخراطيم والمضخة ونظام العصر بهذا الترتيب.',
  Assembled: 'مُجمَّعة',
  'This is the washer as it reaches our Sharjah workshop: lid seated, door closed, every panel in place. Scroll to open it up the way our technicians do.':
    'هكذا تصل الغسالة إلى ورشتنا في الشارقة: الغطاء مثبّت والباب مغلق وكل لوحة في مكانها. مرّر للأسفل لتفتحها كما يفعل فنيونا.',
  Cabinet: 'الهيكل',
  Drum: 'الحلة',
  Drive: 'الإدارة',
  Controls: 'التحكم',
  'Shell & panels': 'الهيكل واللوحات',
  'The top lid lifts away first, then the side panels and the rear cover slide off their tabs. Four sheet-metal pieces carry the whole cabinet.':
    'يُرفع الغطاء العلوي أولًا، ثم ينزلق الجانبان والغطاء الخلفي من مثبتاتها. أربع قطع معدنية تحمل الهيكل بالكامل.',
  'Top lid': 'الغطاء العلوي',
  'Left side panel': 'اللوحة الجانبية اليسرى',
  'Right side panel': 'اللوحة الجانبية اليمنى',
  'Rear cover': 'الغطاء الخلفي',
  'Door & front': 'الباب والواجهة',
  'The chrome-ringed glass door lifts out on its hinge. Next the rubber bellows seal, then the front panel that frames the drum opening.':
    'يُخرج الباب الزجاجي بإطاره الكرومي من مفصلة. ثم يُفصل الإطار المطاطي، تليه اللوحة الأمامية التي تؤطّر فتحة الحلة.',
  'Glass door': 'الباب الزجاجي',
  'Door seal': 'إطار الباب',
  'Front panel': 'اللوحة الأمامية',
  'Across the top sits the fascia with its dial and display, backed by the control board. The detergent drawer and inlet valve share the same top rail.':
    'في الأعلى توجد الواجهة بمقبضها وشاشتها، وخلفها لوحة الدوائر. ويتشارك درج المنظف وصمام الماء نفس المسار العلوي.',
  'Fascia, dial & display': 'الواجهة والمقبض والشاشة',
  'Control board': 'لوحة الدوائر',
  'Detergent drawer': 'درج المنظف',
  'Drawer slide': 'مسار الدرج',
  'Inlet valve': 'صمام الماء',
  'The perforated stainless drum hangs inside the outer tub on springs and dampers. A concrete counterweight holds it steady through the spin cycle.':
    'تتعلق الحلة الستانلس المثقبة داخل الحوض الخارجي على نوابض ومخمدات، ويثبّتها ثقل خرساني خلال دورة العصر.',
  'Stainless drum': 'حلة الستانلس',
  'Tub front ring': 'حلقة الحوض الأمامية',
  'Tub housing': 'غلاف الحوض',
  Counterweight: 'الثقل الخرساني',
  'Suspension springs': 'نوابض التعليق',
  'A belt loops from the motor pulley to the drum shaft. Glazed belts, worn pulleys and tired stator windings are the usual sources of spin noise.':
    'يمتد السير من بكرة المحرك إلى عمود الحلة. السير المتصلب والبكرات المتآكلة وملفات المحرك المنهكة هي المصادر المعتادة لضجيج العصر.',
  'Motor stator': 'جزء المحرك الثابت',
  'Drive belt': 'سير الإدارة',
  'Motor pulley': 'بكرة المحرك',
  'Mount bracket': 'كتيفة التثبيت',
  'Drain & frame': 'التصريف والهيكل الحامل',
  'Beneath the drum sit the drain pump, pump filter and hoses that empty the tub. Everything bolts to a welded steel frame above the galvanized base plate.':
    'أسفل الحلة توجد مضخة التصريف وفلتر المضخة والخراطيم التي تفرغ الحوض. وكل شيء مثبّت على هيكل فولاذي ملحوم فوق القاعدة المجلفنة.',
  'Drain pump': 'مضخة التصريف',
  'Pump filter': 'فلتر المضخة',
  'Drain hoses': 'خراطيم التصريف',
  'Support frame': 'الهيكل الحامل',
  'Base plate & feet': 'القاعدة والأرجل',
  'Fully exploded': 'مُفكَّكة بالكامل',
  'All 29 parts, laid out exactly as the workshop sees them. Scroll back up and the washer closes itself together again.':
    '29 قطعة موزعة تمامًا كما تراها الورشة. مرّر للأعلى لتعود الغسالة وتتجمع من جديد.',
  'Bearings and the spider arm are checked for play and rust.': 'نفحص المحامل وذراع التثبيت بحثًا عن اهتزاز أو صدأ.',
  'Copper windings and the rotor are tested for burn marks and drag.': 'نفحص الملفات النحاسية والدوّار بحثًا عن آثار حرق أو احتكاك.',
  'A torn or mildewed bellows is the most common cause of front leaks.': 'الإطار المطاطي الممزق أو المتعفن هو السبب الأكثر شيوعًا للتسريب من الأمام.',
  'Blocked filters and stuck impellers leave water in the drum.': 'الفلاتر المسدودة والدفّاعات العالقة تُبقي الماء في الحلة.',
  'Scroll-driven teardown of a front-load washing machine': 'تفكيك تفاعلي بالتمرير لغسالة أمامية',
  'Field manual · Front-load washer': 'دليل ميداني · غسالة أمامية',
  '29 parts': '29 قطعة',
  'Step {step} of {total}': 'الخطوة {step} من {total}',
  'Parts in this step': 'القطع في هذه الخطوة',
  'Inspection points': 'نقاط الفحص',
  'Inspection notes': 'ملاحظات الفحص',
  'Scroll to disassemble': 'مرّر للتفكيك',
  'Fig. 01': 'شكل 01',
  'Isometric · 1 of 1': 'أيزومتري · 1 من 1',
  'Dashed lines mark assembly guides': 'الخطوط المتقطعة تشير إلى أدلة التجميع',
  'Dashed lines show how the parts fit together.': 'الخطوط المتقطعة توضّح كيفية تركيب القطع معًا.',
  'Animated exploded view of a front-load washing machine separating into its parts': 'عرض مُفكَّك متحرك لغسالة أمامية تتباعد فيه القطع',
  'Preparing the diagram…': 'جارٍ تجهيز الرسم…',
  'Step {step}: {title}': 'الخطوة {step}: {title}',
  'Step {step} of {total}: {title}': 'الخطوة {step} من {total}: {title}',
  'Drive motor': 'محرك الإدارة',
  'Elbow hose': 'خرطوم الكوع',
  'Pressure hose': 'خرطوم الضغط',
};

interface I18nValue {
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: (text: string, vars?: Record<string, string | number>) => string;
}

const I18nContext = createContext<I18nValue>({
  lang: 'en',
  setLang: () => {},
  t: (text) => text,
});

function readStoredLang(): Lang {
  try {
    return window.localStorage.getItem(STORAGE_KEY) === 'ar' ? 'ar' : 'en';
  } catch {
    return 'en';
  }
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>(() =>
    typeof window === 'undefined' ? 'en' : readStoredLang()
  );

  useEffect(() => {
    const root = document.documentElement;
    root.lang = lang === 'ar' ? 'ar' : 'en-AE';
    root.dir = lang === 'ar' ? 'rtl' : 'ltr';
    try {
      window.localStorage.setItem(STORAGE_KEY, lang);
    } catch {
      // storage can be unavailable in private mode; the toggle still works for this visit
    }
  }, [lang]);

  const t = useCallback(
    (text: string, vars?: Record<string, string | number>) => {
      const template = lang === 'ar' ? (AR[text] ?? text) : text;
      if (!vars) return template;
      return Object.entries(vars).reduce(
        (result, [key, value]) => result.replaceAll(`{${key}}`, String(value)),
        template
      );
    },
    [lang]
  );

  const value = useMemo(() => ({ lang, setLang, t }), [lang, t]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nValue {
  return useContext(I18nContext);
}
