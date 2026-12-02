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

  /** Our button's wording, in WhatsApp's interface language. */
  function getLang() {
    const htmlLang = (document.documentElement.lang || navigator.language || '').toLowerCase();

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
      texts = { downloadDirect: 'सीधा डाउनलोड', failed: 'विफल, फिर कोशिश करें', downloaded: 'डाउनलोड हो गया' };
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
        background: #b83a36;
        color: #ffffff;
        font: 600 13px 'Segoe UI', system-ui, Tahoma, sans-serif;
        cursor: pointer;
      }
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

  /** state: ready, done or failed */
  function setButtonState(button, state) {
    if (!button) return;
    const texts = getLang();
    const label = { ready: texts.downloadDirect, done: texts.downloaded, failed: texts.failed }[state];
    button.dataset.state = state;
    button.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONS[state]}"/></svg><span></span>`;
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

  // اعتراض النقر اليدوي على بطاقة PDF أو غيرها (إن استلزم)
  document.addEventListener(
    'click',
    function (e) {
      let target = e.target;

      while (target && target !== document.body) {
        if (isPdfCard(target)) {
          if (target.dataset.ignoreClick) {
            delete target.dataset.ignoreClick;
            return;
          }

          e.stopPropagation();
          e.preventDefault();

          const button = target.parentElement?.querySelector('.custom-wa-dl-btn');
          // التنفيذ عبر القائمة المنسدلة
          downloadViaContextMenu(target).then((ok) => setButtonState(button, ok ? 'done' : 'failed'));
          return;
        }
        target = target.parentElement;
      }
    },
    true,
  );

  // ---- الجزء الثالث: إضافة زر التنزيل بجوار كل ملف ----

  function injectDownloadButtons() {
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
        setButtonState(dlBtn, 'ready');
        dlBtn.type = 'button';

        dlBtn.onclick = async (e) => {
          e.preventDefault();
          e.stopPropagation();
          if (dlBtn.disabled) return;

          dlBtn.disabled = true;
          // استخدام طريقة القائمة المنسدلة للتنزيل لجميع الملفات
          const ok = await downloadViaContextMenu(btn);
          setButtonState(dlBtn, ok ? 'done' : 'failed');
          dlBtn.disabled = false;
        };

        const parent = btn.parentElement;
        if (parent) {
          parent.insertBefore(dlBtn, btn.nextSibling);
        }
      }
    }
  }

  // ---- الجزء الرابع: مراقبة التغييرات في واتساب ----

  // WhatsApp changes its page many times a second: search once per burst of changes
  let pending = false;

  function onPageChange() {
    if (pending) return;
    pending = true;
    setTimeout(() => {
      pending = false;
      injectDownloadButtons();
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
