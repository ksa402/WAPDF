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
    albums: 'Picture album buttons',
    optFiles: 'Button: download each picture',
    optZip: 'Button: download all as a zip',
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
    ['albumFiles', 'opt-files'],
    ['albumZip', 'opt-zip'],
  ]) {
    const box = $(id);
    chrome.storage.local.get({ [key]: true }).then((saved) => (box.checked = saved[key] !== false));
    box.addEventListener('change', () => chrome.storage.local.set({ [key]: box.checked }));
  }

  UI.start(WORDS, render);

  // only our content script, which runs on WhatsApp Web alone, answers this
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  const reply = await chrome.tabs.sendMessage(tab.id, { type: 'FILE_DOWNLOADER_STATUS' }).catch(() => null);
  ready = Boolean(reply?.ready);
  render();
});
