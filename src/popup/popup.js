/**
 * WhatsApp Web PDF Viewer Bypass: toolbar popup.
 */

const WORDS = {
  ar: {
    title: 'تجاوز عارض PDF',
    purpose: 'تنزيل المستندات بدون فتح العارض',
    stateOn: 'يعمل في هذه الصفحة',
    stateAway: 'افتح واتساب ويب',
    how: 'كيف يعمل',
    step1: 'افتح محادثة فيها ملفات',
    step2: 'يظهر زر التنزيل المباشر تحت كل ملف',
    step3: 'اضغطه فيُحفظ الملف على جهازك',
    open: 'فتح واتساب ويب',
    optOn: 'تشغيل الإضافة',
    reset: 'استعادة الإعدادات الافتراضية',
    optButton: 'إظهار زر التنزيل',
    optButtonHint: 'عند إيقافه: الضغط على الملف ينزّله مباشرة',
    optRemember: 'تذكّر الملفات التي نزّلتها',
    optRememberHint: 'يبقى لونها أخضر حتى بعد تحديث الصفحة (مقفل افتراضياً)',
    optPics: 'تنزيل الصور أيضاً',
    optPicsHint: 'مطفأ افتراضياً: الإضافة للملفات فقط',
    albums: 'أزرار مجموعات الصور',
    optFiles: 'زر تنزيل كل صورة لحالها',
    optZip: 'زر تنزيل الكل في ملف مضغوط',
  },
  en: {
    title: 'PDF Viewer Bypass',
    purpose: 'Save documents without opening the viewer',
    stateOn: 'Working on this page',
    stateAway: 'Open WhatsApp Web',
    how: 'How it works',
    step1: 'Open a chat that has files',
    step2: 'A direct download button appears under each file',
    step3: 'Press it and the file is saved to your device',
    open: 'Open WhatsApp Web',
    optOn: 'Extension on',
    reset: 'Restore default settings',
    optButton: 'Show the download button',
    optButtonHint: 'When off, pressing a file downloads it straight away',
    optRemember: 'Remember downloaded files',
    optRememberHint: 'They stay green even after the page is refreshed (off by default)',
    optPics: 'Also download pictures',
    optPicsHint: 'Off by default: files only',
    albums: 'Picture album buttons',
    optFiles: 'Button: download each picture',
    optZip: 'Button: download all as a zip',
  },
  hi: {
    title: 'PDF व्यूअर बायपास',
    purpose: 'व्यूअर खोले बिना फ़ाइलें सेव करें',
    stateOn: 'इस पेज पर काम कर रहा है',
    stateAway: 'WhatsApp Web खोलें',
    how: 'यह कैसे काम करता है',
    step1: 'ऐसी चैट खोलें जिसमें फ़ाइलें हों',
    step2: 'हर फ़ाइल के नीचे डाउनलोड बटन दिखता है',
    step3: 'बटन दबाएँ, फ़ाइल आपके डिवाइस में सेव हो जाएगी',
    open: 'WhatsApp Web खोलें',
    optOn: 'एक्सटेंशन चालू',
    albums: 'फ़ोटो एल्बम के बटन',
    optFiles: 'बटन: हर फ़ोटो अलग डाउनलोड करें',
    optZip: 'बटन: सब एक zip में डाउनलोड करें',
  },
  bn: {
    title: 'PDF ভিউয়ার বাইপাস',
    purpose: 'ভিউয়ার না খুলেই ফাইল সেভ করুন',
    stateOn: 'এই পেজে কাজ করছে',
    stateAway: 'WhatsApp Web খুলুন',
    how: 'এটি কীভাবে কাজ করে',
    step1: 'যে চ্যাটে ফাইল আছে সেটি খুলুন',
    step2: 'প্রতিটি ফাইলের নিচে ডাউনলোড বোতাম দেখা যায়',
    step3: 'বোতাম চাপুন, ফাইলটি আপনার ডিভাইসে সেভ হবে',
    open: 'WhatsApp Web খুলুন',
    optOn: 'এক্সটেনশন চালু',
    albums: 'ছবির অ্যালবামের বোতাম',
    optFiles: 'বোতাম: প্রতিটি ছবি আলাদা ডাউনলোড',
    optZip: 'বোতাম: সব একটি zip-এ ডাউনলোড',
  },
  ur: {
    title: 'PDF ویور بائی پاس',
    purpose: 'ویور کھولے بغیر فائلیں محفوظ کریں',
    stateOn: 'اس صفحے پر کام کر رہا ہے',
    stateAway: 'WhatsApp Web کھولیں',
    how: 'یہ کیسے کام کرتا ہے',
    step1: 'وہ چیٹ کھولیں جس میں فائلیں ہوں',
    step2: 'ہر فائل کے نیچے ڈاؤن لوڈ بٹن نظر آتا ہے',
    step3: 'بٹن دبائیں، فائل آپ کے ڈیوائس میں محفوظ ہو جائے گی',
    open: 'WhatsApp Web کھولیں',
    optOn: 'ایکسٹینشن چالو',
    albums: 'تصویروں کے البم کے بٹن',
    optFiles: 'بٹن: ہر تصویر الگ ڈاؤن لوڈ کریں',
    optZip: 'بٹن: سب ایک zip میں ڈاؤن لوڈ کریں',
  },
};

document.addEventListener('DOMContentLoaded', async () => {
  const $ = (id) => document.getElementById(id);
  let ready = null; // null while checking

  function render() {
    $('state-text').textContent = ready === null ? '…' : UI.t(ready ? 'stateOn' : 'stateAway');
    $('state').dataset.state = ready ? 'on' : 'idle';
    $('open-section').hidden = ready !== false;
  }

  $('open').addEventListener('click', () => {
    chrome.tabs.create({ url: 'https://web.whatsapp.com/' });
    window.close();
  });

  // each album button can be hidden, and the whole extension switched off; all are on by default
  for (const [key, id] of [
    ['enabled', 'opt-on'],
    ['showButton', 'opt-button'],
    ['albumFiles', 'opt-files'],
    ['albumZip', 'opt-zip'],
  ]) {
    const box = $(id);
    chrome.storage.local.get({ [key]: true }).then((saved) => (box.checked = saved[key] !== false));
    box.addEventListener('change', () => chrome.storage.local.set({ [key]: box.checked }));
  }

  // pictures and albums are an extra, off by default; their two buttons show only while it is on
  const pics = $('opt-pics');
  const showAlbums = () => ($('album-section').hidden = !pics.checked);
  chrome.storage.local.get({ pictures: false }).then((saved) => {
    pics.checked = saved.pictures === true;
    showAlbums();
  });
  pics.addEventListener('change', () => {
    chrome.storage.local.set({ pictures: pics.checked });
    showAlbums();
  });

  // remembering downloaded files is an extra, off by default
  const remember = $('opt-remember');
  chrome.storage.local.get({ rememberDownloads: false }).then((saved) => (remember.checked = saved.rememberDownloads === true));
  remember.addEventListener('change', () => chrome.storage.local.set({ rememberDownloads: remember.checked }));

  // every setting goes back to its default (the list of remembered files is cleared too)
  $('reset').addEventListener('click', async () => {
    await chrome.storage.local.remove([
      'enabled',
      'showButton',
      'albumFiles',
      'albumZip',
      'pictures',
      'rememberDownloads',
      'downloadedIds',
      'uiLang',
    ]);
    localStorage.removeItem('ui_lang');
    location.reload();
  });

  UI.start(WORDS, render);

  // only our content script, which runs on WhatsApp Web alone, answers this
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  const reply = await chrome.tabs.sendMessage(tab.id, { type: 'FILE_DOWNLOADER_STATUS' }).catch(() => null);
  ready = Boolean(reply?.ready);
  render();
});
