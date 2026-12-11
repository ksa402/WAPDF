/**
 * WhatsApp Web PDF Viewer Bypass: content script.
 */

(function () {
  'use strict';

  // ============================================================
  // الفكرة:
  // بدلا من استخدام العارض، نقوم بمحاكاة النقر على سهم القائمة المنسدلة
  // لكل رسالة، ثم ننقر على زر "تنزيل" من القائمة السياقية (Context Menu).
  // هذا يضمن التنزيل النظيف لكافة أنواع الملفات دون فتح العارض.
  // ============================================================

  // earlier versions kept the menu's own wording here and showed it on the button
  localStorage.removeItem('wa_pdf_dl_text');

  // the language picked in the toolbar popup wins over WhatsApp's own language
  let chosenLang = '';
  const pageLanguage = () =>
    (chosenLang || document.documentElement.lang || navigator.language || '').toLowerCase();
  // the popup's switch turns the whole extension off: no buttons, and clicks are left to WhatsApp
  let enabled = true;
  chrome.storage.local.get({ uiLang: '', enabled: true }).then((saved) => {
    chosenLang = saved.uiLang || '';
    enabled = saved.enabled !== false;
    if (chosenLang || !enabled) refreshButtons();
  });
  chrome.storage.onChanged.addListener((changes) => {
    if (changes.enabled) enabled = changes.enabled.newValue !== false;
    if (changes.uiLang) chosenLang = changes.uiLang.newValue || '';
    if (changes.uiLang || changes.enabled) refreshButtons();
  });

  // Optional (off by default): remember which files were downloaded, so their button stays green after a reload.
  // Only WhatsApp's own message ids are kept, in this browser, and never sent anywhere.
  let rememberOn = false;
  const downloaded = new Set();
  // an album has two buttons, so each remembers on its own: "id#files" and "id#zip"
  const messageId = (el, kind = '') => {
    const id = el?.closest('[data-id]')?.getAttribute('data-id') || '';
    return id && kind ? `${id}#${kind}` : id;
  };
  chrome.storage.local.get({ rememberDownloads: false, downloadedIds: [] }).then((saved) => {
    rememberOn = saved.rememberDownloads === true;
    saved.downloadedIds.forEach((id) => downloaded.add(id));
    if (rememberOn) refreshButtons();
  });
  chrome.storage.onChanged.addListener((changes) => {
    if (changes.rememberDownloads) {
      rememberOn = changes.rememberDownloads.newValue === true;
      refreshButtons();
    }
  });
  function markDownloaded(el, kind) {
    const id = messageId(el, kind);
    if (!rememberOn || !id || downloaded.has(id)) return;
    downloaded.add(id);
    // the newest 3000 are enough
    chrome.storage.local.set({ downloadedIds: [...downloaded].slice(-3000) });
  }

  /** Take our buttons away so the next pass draws them again in the new language. */
  function refreshButtons() {
    for (const button of document.querySelectorAll('.custom-wa-dl-btn, .custom-wa-dl-box')) button.remove();
    for (const el of document.querySelectorAll('[data-has-custom-dl]')) delete el.dataset.hasCustomDl;
    onPageChange();
  }

  /** Our button's wording, in the language chosen in the popup, else WhatsApp's interface language. */
  function getLang() {
    const htmlLang = pageLanguage();

    let texts;
    if (htmlLang.startsWith('ar')) {
      texts = { downloadDirect: 'تنزيل مباشر', failed: 'تعذّر التنزيل، حاول ثانية', downloaded: 'تم التنزيل' };
    } else if (htmlLang.startsWith('es')) {
      texts = {
        downloadDirect: 'Descarga directa',
        failed: 'No se pudo, reintenta',
        downloaded: 'Descargado',
      };
    } else if (htmlLang.startsWith('pt')) {
      texts = { downloadDirect: 'Baixar Direto', failed: 'Falhou, tente de novo', downloaded: 'Baixado' };
    } else if (htmlLang.startsWith('hi')) {
      texts = {
        downloadDirect: 'सीधा डाउनलोड',
        failed: 'नहीं हुआ, फिर कोशिश करें',
        downloaded: 'डाउनलोड हो गया',
      };
    } else if (htmlLang.startsWith('bn')) {
      texts = {
        downloadDirect: 'সরাসরি ডাউনলোড',
        failed: 'হয়নি, আবার চেষ্টা করুন',
        downloaded: 'ডাউনলোড হয়েছে',
      };
    } else if (htmlLang.startsWith('ur')) {
      texts = {
        downloadDirect: 'براہِ راست ڈاؤن لوڈ',
        failed: 'نہیں ہوا، دوبارہ کوشش کریں',
        downloaded: 'ڈاؤن لوڈ ہو گیا',
      };
    } else if (htmlLang.startsWith('fr')) {
      texts = {
        downloadDirect: 'Téléchargement direct',
        failed: 'Échec, réessayez',
        downloaded: 'Téléchargé',
      };
    } else if (htmlLang.startsWith('de')) {
      texts = {
        downloadDirect: 'Direkter Download',
        failed: 'Fehlgeschlagen, erneut versuchen',
        downloaded: 'Heruntergeladen',
      };
    } else if (htmlLang.startsWith('it')) {
      texts = {
        downloadDirect: 'Download diretto',
        failed: 'Non riuscito, riprova',
        downloaded: 'Scaricato',
      };
    } else if (htmlLang.startsWith('id')) {
      texts = { downloadDirect: 'Unduhan Langsung', failed: 'Gagal, coba lagi', downloaded: 'Telah Diunduh' };
    } else if (htmlLang.startsWith('ru')) {
      texts = { downloadDirect: 'Прямое скачивание', failed: 'Не удалось, повторите', downloaded: 'Скачано' };
    } else if (htmlLang.startsWith('tr')) {
      texts = { downloadDirect: 'Doğrudan İndir', failed: 'Olmadı, tekrar deneyin', downloaded: 'İndirildi' };
    } else if (htmlLang.startsWith('nl')) {
      texts = {
        downloadDirect: 'Directe download',
        failed: 'Mislukt, probeer opnieuw',
        downloaded: 'Gedownload',
      };
    } else if (htmlLang.startsWith('pl')) {
      texts = {
        downloadDirect: 'Pobieranie bezpośrednie',
        failed: 'Nieudane, spróbuj ponownie',
        downloaded: 'Pobrano',
      };
    } else if (htmlLang.startsWith('zh')) {
      texts = { downloadDirect: '直接下载', failed: '下载失败，请重试', downloaded: '已下载' };
    } else if (htmlLang.startsWith('ja')) {
      texts = {
        downloadDirect: '直接ダウンロード',
        failed: '失敗しました。再試行',
        downloaded: 'ダウンロード済み',
      };
    } else if (htmlLang.startsWith('ko')) {
      texts = { downloadDirect: '직접 다운로드', failed: '실패, 다시 시도', downloaded: '다운로드 완료' };
    } else if (htmlLang.startsWith('ms')) {
      texts = {
        downloadDirect: 'Muat Turun Terus',
        failed: 'Gagal, cuba lagi',
        downloaded: 'Telah Dimuat Turun',
      };
    } else if (htmlLang.startsWith('vi')) {
      texts = {
        downloadDirect: 'Tải xuống trực tiếp',
        failed: 'Không tải được, thử lại',
        downloaded: 'Đã tải xuống',
      };
    } else if (htmlLang.startsWith('fil')) {
      texts = { downloadDirect: 'Direktang i-download', failed: 'Hindi nagawa, subukan ulit', downloaded: 'Na-download na' };
    } else if (htmlLang.startsWith('fa')) {
      texts = { downloadDirect: 'دانلود مستقیم', failed: 'انجام نشد، دوباره امتحان کنید', downloaded: 'دانلود شد' };
    } else {
      texts = { downloadDirect: 'Direct Download', failed: 'Failed, try again', downloaded: 'Downloaded' };
    }

    return texts;
  }

  // ---- الجزء الأول: التعرف على الملفات ----
  // WhatsApp translates its words but not the technical names on its elements, so only those are used.

  const CARD = '[data-testid="document-thumb"]';
  const MESSAGE = '[data-id], [role="row"]';
  const FILE_NAME = /\.(pdf|docx?|xlsx?|pptx?|zip|rar|7z|apk|txt|csv)$/i;
  const PDF_NAME = /\.pdf$/i;

  /** A file name shown inside the element, such as "report.pdf". */
  function showsFileName(el, pattern) {
    return [el, ...el.querySelectorAll('span, div')].some((node) => pattern.test(node.textContent.trim()));
  }

  function isFileCard(el) {
    if (!el?.matches('button, [role="button"]')) return false;
    if (el.matches(CARD)) return true;
    // in case WhatsApp renames the card: a clickable block in a message that shows a file name
    if (!el.closest(MESSAGE) || el.closest(CARD) || el.querySelector(CARD)) return false;
    return showsFileName(el, FILE_NAME);
  }

  const isPdfCard = (el) =>
    isFileCard(el) &&
    Boolean(el.querySelector('[data-testid="document-PDF-icon"]') || showsFileName(el, PDF_NAME));

  const ICONS = {
    ready: 'M12 4v11m0 0-4.5-4.5M12 15l4.5-4.5M5 20h14',
    done: 'M5 12.5 10 17.5 19 7',
    failed: 'M12 7v7m0 3.5v.5',
  };

  function addStyles() {
    if (document.getElementById('custom-wa-dl-style')) return;
    const style = document.createElement('style');
    style.id = 'custom-wa-dl-style';
    style.textContent = `
      .custom-wa-dl-btn {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 8px;
        box-sizing: border-box;
        width: 100%;
        margin-top: 6px;
        padding: 8px 12px;
        border: 0;
        border-radius: 8px;
        background: #1f5fd1;
        color: #ffffff;
        font: 600 13px 'Segoe UI', system-ui, Tahoma, sans-serif;
        cursor: pointer;
      }
      .custom-wa-dl-box { padding: 0 4px 4px; }
      .custom-wa-dl-box .custom-wa-dl-btn { margin-top: 4px; }
      html[data-wapdf-button='false'] .custom-wa-dl-btn[data-kind='file'] { display: none; }
      html[data-wapdf-files='false'] .custom-wa-dl-btn[data-kind='files'],
      html[data-wapdf-zip='false'] .custom-wa-dl-btn[data-kind='zip'] { display: none; }
      .custom-wa-dl-btn:hover { filter: brightness(1.12); }
      .custom-wa-dl-btn:disabled { opacity: 0.7; cursor: wait; }
      .custom-wa-dl-btn[data-state='done'] { background: #146c43; }
      .custom-wa-dl-btn[data-state='failed'] { background: #8a5300; }
      .custom-wa-dl-btn svg {
        width: 16px;
        height: 16px;
        fill: none;
        stroke: currentColor;
        stroke-width: 2.2;
        stroke-linecap: round;
        stroke-linejoin: round;
      }
    `;
    document.head.appendChild(style);
  }

  /** state: ready, busy, done or failed */
  function setButtonState(button, state) {
    if (!button) return;
    const texts = getLang();
    const label = {
      ready: texts.downloadDirect,
      busy: `${pictureWords().busy}…`,
      done: texts.downloaded,
      failed: texts.failed,
    }[state];
    button.dataset.state = state;
    button.disabled = state === 'busy';
    button.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONS[state] || ICONS.ready}"/></svg><span></span>`;
    button.querySelector('span').textContent = label;
  }

  // ---- الجزء الثاني: منطق التنزيل من القائمة السياقية (Context Menu) ----

  // the small arrow that opens a message's menu
  const MENU_ARROW = '[data-testid="icon-down-context"], [data-icon="down-context"]';

  const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  /** Looks every 50ms until something is found or the tries run out. */
  async function until(find, tries) {
    for (let i = 0; i < tries; i++) {
      await wait(50);
      const found = find();
      if (found) return found;
    }
    return null;
  }

  /** WhatsApp's "download" command in an open menu, recognised by the name of its icon. */
  function findDownloadItem() {
    for (const menu of document.querySelectorAll('[role="menu"]')) {
      const old = menu.querySelector('[data-testid="mi-download"]');
      if (old) return old;
      const icon = [...menu.querySelectorAll('svg > title, [data-icon]')].find((node) =>
        /^(wds-)?(ic-)?download$/.test(node.getAttribute('data-icon') || node.textContent.trim()),
      );
      const item = icon?.closest('[role="menuitem"], li, button, [role="button"]');
      if (item && menu.contains(item)) return item;
    }
    return null;
  }

  /** Resolves to true once WhatsApp's own "download" command has been pressed. */
  async function downloadViaContextMenu(card) {
    const message = card.closest(MESSAGE);
    if (message) {
      // the arrow appears when the pointer is over the message
      for (const type of ['mouseover', 'mouseenter']) {
        card.dispatchEvent(new MouseEvent(type, { bubbles: true, cancelable: true }));
      }
      const arrow = await until(() => message.querySelector(MENU_ARROW), 6);
      // without the arrow, a right click asks for the same menu
      if (arrow) arrow.click();
      else card.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true }));

      const item = await until(findDownloadItem, 20);
      if (item) {
        item.click();
        return true;
      }
      if (arrow) {
        document.body.click(); // close the menu
        return false;
      }
    }

    // كبديل لو فشلنا، نضغط الملف كالمعتاد
    card.dataset.ignoreClick = 'true';
    card.click();
    return false;
  }

  const fileJobs = new Set(); // files being fetched right now

  /**
   * Fetches the file and saves it ourselves, so one press is enough and "downloaded" appears only once the
   * whole file is here. If that is not possible, WhatsApp's own command is used and nothing is claimed.
   */
  async function downloadFile(card) {
    const rowId = card.closest('[data-id]')?.getAttribute('data-id') || '';
    const own = card.parentElement?.querySelector('.custom-wa-dl-btn');
    // WhatsApp may redraw the message while the file arrives
    const button = () =>
      (rowId &&
        document.querySelector(`[data-id="${CSS.escape(rowId)}"] .custom-wa-dl-btn[data-kind="file"]`)) ||
      own;
    const key = rowId || card;
    if (fileJobs.has(key)) return;
    fileJobs.add(key);
    setButtonState(button(), 'busy');

    const result = rowId
      ? await runPictureJob({ rowId, mode: 'document' }, () => {}).catch(() => ({ ok: false }))
      : { ok: false };
    if (result.ok) {
      setButtonState(button(), 'done');
      markDownloaded(card);
    } else if (result.error === 'expired' || result.error === 'timeout') {
      setButtonState(button(), 'failed');
    } else {
      const pressed = await downloadViaContextMenu(card);
      setButtonState(button(), pressed ? 'ready' : 'failed');
    }
    fileJobs.delete(key);
  }

  // اعتراض النقر على بطاقة أي ملف: ينزل مباشرة بدون العارض
  document.addEventListener(
    'click',
    function (e) {
      if (!enabled) return;
      let target = e.target;

      while (target && target !== document.body) {
        if (isFileCard(target)) {
          // our own fallback click goes to WhatsApp
          if (target.dataset.ignoreClick) {
            delete target.dataset.ignoreClick;
            return;
          }
          // a reply's preview only jumps to the original message
          if (target.closest('[data-testid="quoted-message"]')) return;

          e.stopPropagation();
          e.preventDefault();
          downloadFile(target);
          return;
        }
        target = target.parentElement;
      }
    },
    true,
  );

  // ---- الجزء الثالث: إضافة زر التنزيل بجوار كل ملف ----

  function injectDownloadButtons() {
    if (!enabled) return;
    // files live in the open chat; the rest of WhatsApp does not need searching
    const area =
      document.getElementById('main') || (document.getElementById('pane-side') ? null : document.body);
    if (!area) return;
    addStyles();
    const buttons = area.querySelectorAll('button, div[role="button"]');
    for (const btn of buttons) {
      if (btn.dataset.hasCustomDl) continue;

      // تجاهل الأزرار الموجودة داخل رسائل مقتبسة (ردود) أو داخل لوحة الرد، وكذلك القائمة الجانبية للمستندات
      if (
        btn.closest('[data-testid="quoted-message"]') ||
        btn.closest('[data-testid="popup_panel"]') ||
        btn.closest('[data-testid="drawer-right"]')
      ) {
        continue;
      }

      if (isFileCard(btn)) {
        btn.dataset.hasCustomDl = 'true';

        const dlBtn = document.createElement('button');
        dlBtn.className = 'custom-wa-dl-btn';
        dlBtn.dataset.kind = 'file';
        const id = messageId(btn);
        setButtonState(dlBtn, fileJobs.has(id) ? 'busy' : rememberOn && downloaded.has(id) ? 'done' : 'ready');
        dlBtn.type = 'button';

        dlBtn.onclick = (e) => {
          e.preventDefault();
          e.stopPropagation();
          downloadFile(btn);
        };

        const parent = btn.parentElement;
        if (parent) {
          parent.insertBefore(dlBtn, btn.nextSibling);
        }
      }
    }
  }

  // ---- الجزء الرابع: مراقبة التغييرات في واتساب ----

  // ---- Pictures and albums ----
  // The picture engine is large, so it arrives only with the first picture download.

  const PICTURE_WORDS = {
    ar: {
      expired: 'محذوفة من خوادم واتساب. افتح الجوال ثم حاول ثانية',
      image: 'تنزيل الصورة',
      files: 'تنزيل كل صورة لحالها',
      zip: 'تنزيل الكل في ملف مضغوط',
      busy: 'جارٍ التنزيل',
      saved: 'تم',
      failed: 'تعذّر التنزيل، حاول ثانية',
    },
    en: {
      expired: 'Deleted from WhatsApp servers. Open the phone, then try again',
      image: 'Download picture',
      files: 'Download each picture',
      zip: 'Download all as a zip',
      busy: 'Downloading',
      saved: 'Done',
      failed: 'Failed, try again',
    },
    hi: {
      expired: 'WhatsApp सर्वर से हट चुकी है। फ़ोन खोलकर फिर कोशिश करें',
      image: 'फ़ोटो डाउनलोड करें',
      files: 'हर फ़ोटो अलग डाउनलोड करें',
      zip: 'सब एक zip में डाउनलोड करें',
      busy: 'डाउनलोड हो रहा है',
      saved: 'हो गया',
      failed: 'नहीं हुआ, फिर कोशिश करें',
    },
    bn: {
      expired: 'WhatsApp সার্ভার থেকে মুছে গেছে। ফোন খুলে আবার চেষ্টা করুন',
      image: 'ছবি ডাউনলোড করুন',
      files: 'প্রতিটি ছবি আলাদা ডাউনলোড করুন',
      zip: 'সব একটি zip-এ ডাউনলোড করুন',
      busy: 'ডাউনলোড হচ্ছে',
      saved: 'হয়েছে',
      failed: 'হয়নি, আবার চেষ্টা করুন',
    },
    ur: {
      expired: 'واٹس ایپ سرور سے حذف ہو چکی ہے۔ فون کھول کر دوبارہ کوشش کریں',
      image: 'تصویر ڈاؤن لوڈ کریں',
      files: 'ہر تصویر الگ ڈاؤن لوڈ کریں',
      zip: 'سب ایک zip میں ڈاؤن لوڈ کریں',
      busy: 'ڈاؤن لوڈ ہو رہا ہے',
      saved: 'ہو گیا',
      failed: 'نہیں ہوا، دوبارہ کوشش کریں',
    },
    fr: {
      expired: 'Supprimée des serveurs. Ouvrez le téléphone, réessayez',
      image: "Télécharger l'image",
      files: 'Télécharger chaque image',
      zip: 'Tout en un zip',
      busy: 'Téléchargement',
      saved: 'Terminé',
      failed: 'Échec, réessayez',
    },
    es: {
      expired: 'Borrada de los servidores. Abre el teléfono y reintenta',
      image: 'Descargar imagen',
      files: 'Descargar cada imagen',
      zip: 'Todo en un zip',
      busy: 'Descargando',
      saved: 'Listo',
      failed: 'No se pudo, reintenta',
    },
    pt: {
      expired: 'Apagada dos servidores. Abra o celular e tente de novo',
      image: 'Baixar imagem',
      files: 'Baixar cada imagem',
      zip: 'Tudo em um zip',
      busy: 'Baixando',
      saved: 'Pronto',
      failed: 'Falhou, tente de novo',
    },
    de: {
      expired: 'Vom Server gelöscht. Handy öffnen und erneut versuchen',
      image: 'Bild herunterladen',
      files: 'Jedes Bild einzeln',
      zip: 'Alle als ZIP',
      busy: 'Lädt',
      saved: 'Fertig',
      failed: 'Fehlgeschlagen, erneut versuchen',
    },
    it: {
      image: "Scarica l'immagine",
      files: 'Scarica ogni immagine',
      zip: 'Tutto in uno zip',
      busy: 'Download',
      saved: 'Fatto',
      failed: 'Non riuscito, riprova',
      expired: 'Eliminata dai server di WhatsApp. Apri il telefono e riprova',
    },
    tr: {
      expired: 'Sunucudan silinmiş. Telefonu açıp tekrar deneyin',
      image: 'Resmi indir',
      files: 'Her resmi ayrı indir',
      zip: 'Hepsi zip olarak',
      busy: 'İndiriliyor',
      saved: 'Bitti',
      failed: 'Olmadı, tekrar deneyin',
    },
    ru: {
      expired: 'Удалено с серверов. Откройте телефон и повторите',
      image: 'Скачать фото',
      files: 'Скачать каждое фото',
      zip: 'Всё в zip',
      busy: 'Скачивание',
      saved: 'Готово',
      failed: 'Не удалось, повторите',
    },
    id: {
      expired: 'Dihapus dari server. Buka ponsel lalu coba lagi',
      image: 'Unduh gambar',
      files: 'Unduh tiap gambar',
      zip: 'Semua dalam zip',
      busy: 'Mengunduh',
      saved: 'Selesai',
      failed: 'Gagal, coba lagi',
    },
    zh: {
      image: '下载图片',
      files: '逐张下载',
      zip: '全部打包下载',
      busy: '下载中',
      saved: '完成',
      failed: '下载失败，请重试',
      expired: '已从 WhatsApp 服务器删除。请打开手机后重试',
    },
    ja: {
      image: '画像をダウンロード',
      files: '1枚ずつ保存',
      zip: 'まとめてZIP',
      busy: 'ダウンロード中',
      saved: '完了',
      failed: '失敗しました。再試行',
      expired: 'WhatsApp のサーバーから削除されています。スマホを開いてからもう一度お試しください',
    },
    ko: {
      image: '사진 다운로드',
      files: '사진 개별 저장',
      zip: '전체 zip 저장',
      busy: '다운로드 중',
      saved: '완료',
      failed: '실패, 다시 시도',
      expired: 'WhatsApp 서버에서 삭제되었습니다. 휴대폰을 연 뒤 다시 시도하세요',
    },
    fil: {
      expired: 'Nabura na sa mga server ng WhatsApp. Buksan ang telepono, saka subukan ulit',
      image: 'I-download ang larawan',
      files: 'I-download ang bawat larawan',
      zip: 'I-download lahat bilang zip',
      busy: 'Nagda-download',
      saved: 'Tapos na',
      failed: 'Hindi nagawa, subukan ulit',
    },
    fa: {
      expired: 'از سرورهای واتساپ حذف شده است. گوشی را باز کنید و دوباره امتحان کنید',
      image: 'دانلود تصویر',
      files: 'دانلود جداگانه هر تصویر',
      zip: 'دانلود همه در یک فایل zip',
      busy: 'در حال دانلود',
      saved: 'انجام شد',
      failed: 'انجام نشد، دوباره امتحان کنید',
    },
  };
  const pictureWords = () => {
    const lang = pageLanguage().split(/[-_]/)[0];
    return PICTURE_WORDS[lang] || PICTURE_WORDS.en;
  };

  let engine = null;
  const jobs = new Map();
  let jobCount = 0;

  function injectScript(path) {
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = chrome.runtime.getURL(path);
      script.onload = () => resolve();
      script.onerror = reject;
      (document.head || document.documentElement).appendChild(script);
    });
  }

  function loadEngine() {
    engine ??= (async () => {
      for (const file of ['wa-config', 'wppconnect-wa', 'jszip.min', 'album-bridge']) {
        await injectScript(`engine/${file}.js`);
      }
    })().catch((error) => {
      engine = null; // try again on the next press
      throw error;
    });
    return engine;
  }

  window.addEventListener('message', (event) => {
    if (event.source !== window || event.data?.source !== 'WAPDF_PAGE') return;
    const { action, data } = event.data;
    const job = jobs.get(data?.job);
    if (!job) return;
    if (action === 'PROGRESS') job.onProgress(data);
    if (action === 'RESULT') {
      jobs.delete(data.job);
      job.resolve(data);
    }
  });

  async function runPictureJob(request, onProgress) {
    await loadEngine();
    const job = `j${++jobCount}`;
    return new Promise((resolve) => {
      jobs.set(job, { resolve, onProgress });
      window.postMessage({ source: 'WAPDF_CONTENT', action: 'RUN', data: { ...request, job } }, '*');
      setTimeout(() => {
        if (jobs.delete(job)) resolve({ ok: false, error: 'timeout' });
      }, 600000);
    });
  }

  const CELL = '[data-testid="media-album-grid-cell"]';
  const OVERFLOW = '[data-testid="media-album-overflow-count-container"]';

  /** How many pictures WhatsApp says an album holds: the cells it shows, plus the "+4" on the last one. */
  function albumSize(album) {
    // newer WhatsApp: the row id is "album-<first picture>-<last picture>-<count>"
    const fromId = /^album-[^-]+-[^-]+-(\d+)$/.exec(
      album.closest('[data-id]')?.getAttribute('data-id') || '',
    );
    if (fromId) return Number(fromId[1]);
    const shown = album.querySelectorAll(CELL).length;
    const more = Number(album.querySelector(OVERFLOW)?.textContent.replace(/\D/g, '')) || 0;
    return more ? shown - 1 + more : 0;
  }

  // which album buttons the person wants, set in the toolbar popup
  // pictures and albums are an extra: off until the person turns them on
  let picturesOn = false;
  const options = { albumFiles: true, albumZip: true, showButton: true };
  const applyOptions = () => {
    document.documentElement.dataset.wapdfFiles = String(options.albumFiles);
    document.documentElement.dataset.wapdfZip = String(options.albumZip);
    document.documentElement.dataset.wapdfButton = String(options.showButton);
  };
  chrome.storage.local.get({ ...options, pictures: false }).then((saved) => {
    picturesOn = saved.pictures === true;
    delete saved.pictures;
    Object.assign(options, saved);
    applyOptions();
    if (picturesOn) onPageChange();
  });
  chrome.storage.onChanged.addListener((changes) => {
    for (const key of Object.keys(options)) if (changes[key]) options[key] = changes[key].newValue !== false;
    applyOptions();
    if (changes.pictures) {
      picturesOn = changes.pictures.newValue === true;
      refreshButtons();
    }
  });

  function makeButton(label, run, kind, row) {
    const button = document.createElement('button');
    button.className = 'custom-wa-dl-btn';
    button.type = 'button';
    if (kind) button.dataset.kind = kind;
    const words = pictureWords();
    // a small picture of what the button does: separate pictures, or one zip
    const icon = { files: '🔳', zip: '📦' }[kind];
    const show = (state, text) => {
      button.dataset.state = state;
      button.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONS[state === 'done' ? 'done' : state === 'failed' ? 'failed' : 'ready']}"/></svg><span></span>`;
      button.querySelector('span').textContent = icon ? `${icon} ${text}` : text;
    };
    // a picture or album downloaded before (when remembering is on) starts as done
    if (rememberOn && row && downloaded.has(messageId(row, kind || 'files'))) show('done', words.saved);
    else show('ready', label);
    button.onclick = async (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (button.disabled) return;
      button.disabled = true;
      show('ready', words.busy + '…');
      const result = await run(({ done, total }) =>
        show('ready', `${words.busy} ${done + 1}/${total}`),
      ).catch(() => ({ ok: false }));
      button.title = result.ok ? new Date(result.time).toLocaleString() : String(result.error || '');
      if (result.ok) {
        markDownloaded(row, kind || 'files');
        const when = new Date(result.time).toLocaleString();
        show('done', result.count > 1 ? `${words.saved} (${result.count}) · ${when}` : words.saved);
      } else {
        show('failed', result.error === 'expired' ? words.expired || PICTURE_WORDS.en.expired : words.failed);
      }
      button.disabled = false;
    };
    return button;
  }

  function addPictureButton(target, row, isAlbum) {
    // an album keeps its buttons in a box inside the bubble, so a redraw that drops the box brings them back
    if (isAlbum ? target.querySelector('.custom-wa-dl-box') : target.dataset.hasCustomDl) return;
    target.dataset.hasCustomDl = 'true';
    const rowId = row.getAttribute('data-id');
    const words = pictureWords();
    const job = (mode) => (onProgress) =>
      runPictureJob({ rowId, album: isAlbum, mode, expected: isAlbum ? albumSize(target) : 1 }, onProgress);
    const buttons = isAlbum
      ? [makeButton(words.files, job('files'), 'files', row), makeButton(words.zip, job('zip'), 'zip', row)]
      : [makeButton(words.image, job('files'), undefined, row)];
    if (isAlbum) {
      // inside the bubble, so the buttons are as wide as the album and not as wide as the chat
      const box = document.createElement('div');
      box.className = 'custom-wa-dl-box';
      box.append(...buttons);
      // older WhatsApp wraps the album in a group; newer WhatsApp has only the grid of cells,
      // so the box goes right under the grid. Never the whole row: that is as wide as the chat.
      const group = target.querySelector('[role="group"]');
      const grid = target.querySelector(CELL)?.parentElement;
      const album = target.querySelector('[data-testid="media-album"], [data-testid="image-album"]');
      const bubble = target.querySelector('[data-testid="msg-container"]');
      if (group) group.appendChild(box);
      else if (grid) grid.insertAdjacentElement('afterend', box);
      else (album || bubble || target).appendChild(box);
      return;
    }
    // the picture sits in a block that WhatsApp redraws: put the button after the whole block
    let anchor = target.closest('div[role="button"]') || target;
    for (const button of buttons) {
      anchor.insertAdjacentElement('afterend', button);
      anchor = button;
    }
    // a picture without a caption shows its time and ticks floating on its bottom corner;
    // the button would sit under them, so make room below the button for them
    const last = buttons[buttons.length - 1];
    requestAnimationFrame(() => clearFloatingTime(last, row));
    setTimeout(() => clearFloatingTime(last, row), 600);
  }

  function clearFloatingTime(button, row) {
    if (!button.isConnected) return;
    const box = button.getBoundingClientRect();
    if (!box.height) return;
    let top = Infinity;
    for (const el of row.querySelectorAll('*')) {
      if (el === button || button.contains(el) || el.contains(button)) continue;
      if (getComputedStyle(el).position !== 'absolute') continue;
      const r = el.getBoundingClientRect();
      const overlaps = r.height && r.left < box.right && r.right > box.left && r.top < box.bottom && r.bottom > box.top;
      // only things lower than the button's top edge: the time, not the picture above it
      if (overlaps && r.top > box.top - 2) top = Math.min(top, r.top);
    }
    if (top === Infinity) return;
    const current = parseFloat(button.style.marginBottom) || 0;
    // the floating time moves down with the bottom of the bubble, by as much as the margin grows
    button.style.marginBottom = `${current + Math.ceil(box.bottom - top) + 4}px`;
  }

  function injectPictureButtons(area) {
    const skip = (el) =>
      el.closest('[data-testid="quoted-message"], [data-testid="popup_panel"], [data-testid="drawer-right"]');
    // an album is one whole row, found by its id, its test id or the grid cells inside it
    const albums = new Set();
    const markers = `[data-id^="album-"], [data-testid="image-album"], [data-testid="media-album"], ${CELL}`;
    for (const el of area.querySelectorAll(markers)) {
      const row = el.matches('[data-id]') ? el : el.closest('[data-id]');
      if (row && !skip(row)) albums.add(row);
    }
    for (const row of albums) {
      // a row inside another album row is not a new album
      if (!row.parentElement.closest('[data-id^="album-"]')) addPictureButton(row, row, true);
    }
    for (const thumb of area.querySelectorAll('[data-testid="image-thumb"]')) {
      // pictures inside an album belong to the album's own buttons
      if (thumb.closest(`[data-testid="media-album"], [data-testid="image-album"], ${CELL}`) || skip(thumb))
        continue;
      const row = thumb.closest('[data-id]');
      if (row) addPictureButton(thumb, row, false);
    }
  }

  // WhatsApp changes its page many times a second: search once per burst of changes
  let pending = false;

  function onPageChange() {
    if (pending) return;
    pending = true;
    setTimeout(() => {
      pending = false;
      injectDownloadButtons();
      const area = document.getElementById('main');
      if (area && enabled && picturesOn) injectPictureButtons(area);
    }, 400);
  }

  new MutationObserver(onPageChange).observe(document.body, { childList: true, subtree: true });
  onPageChange();

  // the toolbar popup asks whether it is looking at a page this script runs on
  chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message?.type === 'FILE_DOWNLOADER_STATUS') sendResponse({ ready: true });
  });

  console.log('[WA PDF Viewer Bypass] تم تفعيل الإضافة وتحديثها لتعمل مع القائمة السياقية ✓');
})();
