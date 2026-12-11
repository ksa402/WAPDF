## الجديد

- إصلاح: زر «تنزيل الصورة» كان يغطي وقت الرسالة وعلامة الصح في الصورة المفردة؛ الآن يبقى الوقت على الصورة كما يعرضه واتساب، والزر تحتها.
- نسخة **Firefox**: ملف `.xpi` تحت (و`-firefox.zip` نفسه لرفعه على متجر موزيلا). ولكروم وإيدج وبريف: ملف `.crx` موقّع.
- إصلاح: في شكل واتساب الأحدث كانت أزرار الألبوم تظهر بعرض المحادثة كلها خارج الفقاعة؛ رجعت تحت الصور داخل الفقاعة بعرض الألبوم.
- «تم التنزيل» لا يظهر الآن إلا بعد وصول الملف كاملاً وحفظه، وضغطة واحدة تكفي حتى لو كان الملف لم يُحمّل بعد في واتساب.
- إذا نزّلت الملف بالضغط عليه نفسه (مثل Word أو ZIP) يخضر زره أيضاً.
- تذكّر التنزيل صار لكل زر على حدة: إذا نزّلت الألبوم مضغوطاً يخضر زر المضغوط فقط، وإذا نزّلت كل صورة لحالها يخضر ذلك الزر فقط.
- خيار «تذكّر الملفات» يشمل الآن الصور والألبومات أيضاً (يبقى زرها أخضر بعد تحديث الصفحة).
- زر «استعادة الإعدادات الافتراضية» في نافذة الإضافة يرجع كل الإعدادات (واللغة وقائمة الملفات المحفوظة) لوضعها الأول.
- خيار «تذكّر الملفات التي نزّلتها» (مقفل افتراضياً): يبقى زر الملف أخضر حتى بعد تحديث الصفحة. تُحفظ أرقام رسائل واتساب فقط، في متصفحك.
- زر التنزيل صار أزرق بدل الأحمر (أريح للعين)، ويتحول للأخضر بعد التنزيل.
- الوصف يوضح أن الإضافة تسرّع التنزيل: ضغطة واحدة بدون انتظار تحميل العارض.
- خيار «إظهار زر التنزيل الأحمر» (مفعّل افتراضياً). عند إيقافه تختفي الأزرار الحمراء ويصير الضغط على الملف نفسه ينزّله مباشرة.
- الإضافة الآن للملفات فقط افتراضياً. تنزيل الصور والألبومات خيار تفعّله من نافذة الإضافة («تنزيل الصور أيضاً»).
- إصلاح: أزرار الألبوم لم تكن تظهر في بعض الحالات؛ صار الألبوم يُعرف من معرّف الرسالة أو من خلايا الصور أو من علامته.
- دعم ثلاث لغات جديدة: **البنغالية والهندية والأردية** (النافذة والأزرار داخل الصفحة، والأردية من اليمين لليسار).
- خيار لإطفاء الإضافة تماماً من نافذتها (بدون أزرار وبدون أي تدخل في واتساب).
- الوصف صار يذكر الصور والألبومات، ويوضح أن الإضافة **مجانية تماماً** ومفتوحة المصدر.
- أزرار الألبوم صارت داخل فقاعة الرسالة بعرض الألبوم نفسه بدل عرض الشاشة كلها، ورمز الملف المضغوط صار 📦.
- إصلاح: في الشكل الجديد لواتساب كانت كل صورة داخل الألبوم تأخذ زراً وتختفي أزرار الألبوم؛ الآن يظهر زران فقط تحت الألبوم كله، ويجد الإضافة كل صوره (حتى لو 70 صورة) من رقم الألبوم نفسه.
- لغة الأزرار داخل واتساب تتبع اللغة التي تختارها من نافذة الإضافة، وتتغير فوراً.
- رمز صغير على زرّي الألبوم: 🔳 لكل صورة لحالها، 🗜️ للملف المضغوط.
- الصور القديمة التي حُذفت من خوادم واتساب: الإضافة تطلب من الجوال رفعها من جديد وتنتظر وتعيد المحاولة (يجب أن يكون الجوال متصلاً). إن لم تتوفر تظهر رسالة واضحة.
- أسماء الملفات (الصور المنفردة والملف المضغوط وما بداخله) تبدأ باسم المرسل أو آخر 4 أرقام من رقمه، ثم التاريخ والوقت.
- إصلاح: تنزيل الألبوم كان يحاول تنزيل رسالة الألبوم نفسها (بلا صورة) فيفشل؛ الآن يجد الصور الأصلية الفعلية ويحمّلها.
- دعم الصور: زر تنزيل تحت كل صورة، وتحت كل مجموعة صور (ألبوم، حتى مع "+4") زران: **تنزيل كل صورة لحالها** و**تنزيل الكل في ملف مضغوط**. الملفات تُسمّى بتاريخ ووقت إرسال الصور.
- من أيقونة الإضافة يمكنك إخفاء أحد الزرين أو كليهما.
- المحرك المستخدم (WA-JS، Apache-2.0) مضمّن في الإضافة ولا تحتاج أي إضافة أخرى؛ يُحمَّل فقط عند أول تنزيل صورة.
- رجع اسم الإضافة: **WhatsApp Web PDF Viewer Bypass**.
- التعرف على الملفات وأمر التنزيل لم يعد يعتمد على أي نص مترجم، فيعمل مهما كانت لغة الواتساب.
- إصلاح: زر الإضافة يحتفظ بنصه ولا يأخذ نص قائمة الواتساب.
- أخف على الواتساب: البحث عن الملفات صار في المحادثة المفتوحة فقط ومرات أقل.

## What's new

- Fixed: the "Download picture" button covered the message time and ticks on a single picture; the time now stays on the picture, as WhatsApp shows it, with the button below.
- "Downloaded" now appears only after the whole file has arrived and been saved, and one press is enough even when WhatsApp has not loaded the file yet.
- Downloading a file by pressing the file itself (Word, ZIP and so on) now turns its button green too.
- Remembered downloads are now tracked per button: downloading an album as a zip turns only the zip button green, and downloading each picture turns only that button green.
- "Remember downloaded files" now covers pictures and albums too (their button stays green after a refresh).
- A "Restore default settings" button in the popup puts every setting (and the language and the remembered-files list) back to its default.
- An option "Remember downloaded files" (off by default): a file's button stays green even after the page is refreshed. Only WhatsApp message ids are kept, in your browser.
- The download button is blue instead of red (easier on the eyes) and turns green once downloaded.
- The description now says the extension makes downloading faster: one click, without waiting for the viewer to load.
- An option "Show the red download button" (on by default). When off, the red buttons are hidden and pressing a file downloads it straight away.
- The extension now handles files only by default. Pictures and albums are an option you turn on in the popup ("Also download pictures").
- Fixed: the album buttons did not appear in some cases; an album is now recognised by its message id, its picture cells or its own marker.
- Three new languages: **Bengali, Hindi and Urdu** (popup and on-page text; Urdu reads right to left).
- An option to switch the extension off completely from its popup (no buttons, no changes to WhatsApp).
- The description now mentions pictures and albums, and says the extension is **completely free** and open source.
- The album buttons now sit inside the message bubble, as wide as the album instead of the whole screen, and the zip icon is 📦.
- Fixed: in the newer WhatsApp layout every picture inside an album got its own button and the album buttons were missing. Now two buttons sit under the whole album, and all of its pictures (even 70) are found from the album's own id.
- The buttons inside WhatsApp follow the language picked in the popup and change at once.
- A small icon on the album buttons: 🔳 for each picture on its own, 🗜️ for the zip.
- Old pictures that WhatsApp deleted from its servers: the extension asks the phone to upload them again, waits and retries (the phone must be online). A clear message shows if they are gone.
- File names (single pictures, the zip and what is inside it) start with the sender's name, or the last 4 digits of their number, then the date and time.
- Fixed: album download tried the album's own message (it holds no picture) and failed; it now finds and downloads the original pictures.
- Pictures: a download button under every picture, and two under every album (even with "+4"): **Download each picture** and **Download all as a zip**. Files are named by the date and time they were sent.
- Hide either button, or both, from the toolbar popup.
- The engine (WA-JS, Apache-2.0) is bundled, so no other extension is needed; it loads only on the first picture download.
- The extension is named **WhatsApp Web PDF Viewer Bypass** again.
- Files and the download command are found without any translated text, so every WhatsApp language works.
- Fixed: the button keeps its own wording instead of copying WhatsApp's menu.
- Lighter on WhatsApp: files are searched for in the open chat only, and less often.

## التثبيت

1. نزّل ملف zip من الأسفل وفك ضغطه في مجلد ثابت (لا تحذفه بعد التثبيت).
2. افتح `chrome://extensions` وفعّل **Developer mode**.
3. اضغط **Load unpacked** واختر المجلد الذي فيه `manifest.json`.

## Install

1. Download the zip below and extract it to a folder you will keep.
2. Open `chrome://extensions` and turn on **Developer mode**.
3. Press **Load unpacked** and choose the folder that contains `manifest.json`.

Chrome Web Store: https://chromewebstore.google.com/detail/kbjgdphjagkijdfkidenhoogajcjffjc

Support: https://buymeacoffee.com/ksa402
