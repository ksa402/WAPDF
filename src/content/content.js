/**
 * WhatsApp Web File Downloader: content script.
 */

(function () {
  'use strict';

  // ============================================================
  // الفكرة:
  // بدلا من استخدام العارض، نقوم بمحاكاة النقر على سهم القائمة المنسدلة
  // لكل رسالة، ثم ننقر على زر "تنزيل" من القائمة السياقية (Context Menu).
  // هذا يضمن التنزيل النظيف لكافة أنواع الملفات دون فتح العارض.
  // ============================================================

  const fileExtensions = [
    '.pdf',
    '.doc',
    '.docx',
    '.xls',
    '.xlsx',
    '.ppt',
    '.pptx',
    '.zip',
    '.rar',
    '.apk',
    '.txt',
    '.csv',
  ];

  function getLang() {
    const storedText = localStorage.getItem('wa_pdf_dl_text');
    const htmlLang = (document.documentElement.lang || navigator.language || '').toLowerCase();

    let texts;
    if (htmlLang.startsWith('ar') || document.documentElement.dir === 'rtl') {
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

    if (storedText) {
      texts.downloadDirect = storedText;
    }

    return texts;
  }

  // ---- الجزء الأول: التعرف على الملفات واعتراض النقر ----

  function isPdfButton(el) {
    if (!el) return false;
    const role = el.getAttribute('role');
    const tag = el.tagName;
    if (tag !== 'BUTTON' && role !== 'button') return false;
    const text = el.textContent || '';
    return text.includes('PDF') && text.toLowerCase().includes('.pdf');
  }

  function isFileButton(el) {
    if (!el) return false;
    const role = el.getAttribute('role');
    const tag = el.tagName;
    if (tag !== 'BUTTON' && role !== 'button') return false;

    const ariaLabel = (el.getAttribute('aria-label') || '').toLowerCase();
    // استبعاد الأزرار العادية بمختلف اللغات
    const ignoredKeywords = [
      'play',
      'تشغيل',
      'reproduzir',
      'tocar',
      'reproducir',
      'चलाएं',
      'lire',
      'abspielen',
      'riproduci',
      'putar',
      'воспроизвести',
      'oynat',
      'afspelen',
      'odtwórz',
      '播放',
      '再生',
      '재생',
      'mainkan',
      'phát',
      'pause',
      'إيقاف',
      'pausar',
      'रोकें',
      'anhalten',
      'pausa',
      'jeda',
      'пауза',
      'duraklat',
      'pauze',
      'wstrzymaj',
      '暂停',
      '暫停',
      '一時停止',
      '일시 정지',
      'tạm dừng',
      'image',
      'صورة',
      'imagem',
      'foto',
      'imagen',
      'फ़ोटो',
      'चित्र',
      'bild',
      'immagine',
      'gambar',
      'изображение',
      'fotoğraf',
      'resim',
      'afbeelding',
      'obraz',
      '图片',
      '照片',
      '画像',
      '사진',
      'imej',
      'hình ảnh',
      'sticker',
      'ملصق',
      'figurinha',
      'autocolante',
      'pegatina',
      'स्टिकर',
      'autocollant',
      'aufkleber',
      'adesivo',
      'stiker',
      'стикер',
      'çıkartma',
      'naklejka',
      '贴纸',
      'ステッカー',
      '스티커',
      'pelekat',
      'nhãn dán',
    ];
    if (ignoredKeywords.some((keyword) => ariaLabel.includes(keyword))) return false;

    const text = (el.textContent || '').toLowerCase();
    return fileExtensions.some((ext) => text.includes(ext)) || isPdfButton(el);
  }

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

  /** Resolves to true once WhatsApp's own "download" command has been pressed. */
  function downloadViaContextMenu(fileBtn) {
    return new Promise((resolve) => pressDownload(fileBtn, resolve));
  }

  function pressDownload(fileBtn, report) {
    const contextArrowSelector =
      '[data-testid="icon-down-context"], [aria-label="Context menu"], [aria-label="قائمة السياق"], [aria-label="Menú contextual"], [aria-label="Opciones de mensaje"], [aria-label="Menu de contexto"], [aria-label="Opções da mensagem"], [aria-label="संदेश विकल्प"]';

    // البحث عن فقاعة الرسالة التي تحتوي على الملف
    let messageEl = fileBtn.closest('[data-id]') || fileBtn.closest('[role="row"]');
    if (!messageEl) {
      let current = fileBtn;
      while (current && current !== document.body) {
        if (current.querySelector(contextArrowSelector)) {
          messageEl = current;
          break;
        }
        current = current.parentElement;
      }
    }

    if (!messageEl) {
      // كبديل لو فشلنا، نضغط الملف كالمعتاد
      fileBtn.dataset.ignoreClick = 'true';
      fileBtn.click();
      report(false);
      return;
    }

    // إرسال حدث تمرير الماوس لأن سهم القائمة قد يكون مخفياً
    messageEl.dispatchEvent(new MouseEvent('mouseover', { bubbles: true, cancelable: true }));
    messageEl.dispatchEvent(new MouseEvent('mouseenter', { bubbles: true, cancelable: true }));

    setTimeout(() => {
      let contextArrow = messageEl.querySelector(contextArrowSelector);
      if (contextArrow) {
        // فتح القائمة
        contextArrow.click();

        let attempts = 0;
        const interval = setInterval(() => {
          attempts++;
          if (attempts > 20) {
            // بعد ثانية، نغلق إن لم نجد التنزيل
            clearInterval(interval);
            document.body.click(); // إغلاق القائمة
            report(false);
            return;
          }

          // القائمة تفتح كعنصر منفصل [role="menu"]
          const menus = document.querySelectorAll('[role="menu"]');
          for (const menu of menus) {
            // 1. البحث باستخدام data-testid (المعيار الأساسي)
            let dlBtn = menu.querySelector('li[data-testid="mi-download"]');

            // 2. البحث باستخدام أيقونة التنزيل (تدعم جميع اللغات بفضل ic-download)
            if (!dlBtn) {
              const svgs = menu.querySelectorAll('svg');
              for (const svg of svgs) {
                const title = svg.querySelector('title');
                if (title && title.textContent === 'ic-download') {
                  // العثور على العنصر القابل للنقر (الأب)
                  dlBtn =
                    svg.closest('li, [role="menuitem"], button, div[role="button"]') || svg.parentElement;
                  break;
                }
              }
            }

            // 3. طريقة احتياطية أخيرة بالنصوص
            if (!dlBtn) {
              const fallbackSelector =
                'button[aria-label="Download"], button[aria-label="تنزيل"], button[aria-label="Baixar"], button[aria-label="Descargar"], button[aria-label="डाउनलोड"], button[aria-label="डाउनलोड करें"], button[aria-label="Télécharger"], button[aria-label="Herunterladen"], button[aria-label="Scarica"], button[aria-label="Unduh"], button[aria-label="Скачать"], button[aria-label="İndir"], button[aria-label="Downloaden"], button[aria-label="Pobierz"], button[aria-label="下载"], button[aria-label="下載"], button[aria-label="ダウンロード"], button[aria-label="다운로드"], button[aria-label="Muat turun"], button[aria-label="Tải xuống"]';
              dlBtn = menu.querySelector(fallbackSelector);
            }

            if (dlBtn) {
              clearInterval(interval);

              // التعلم الذاتي للغة: استخراج نص زر التنزيل وحفظه
              try {
                let btnText = dlBtn.innerText || dlBtn.textContent || '';
                btnText = btnText.replace(/ic-download/gi, '').trim();
                if (btnText && btnText.length > 1 && btnText.length < 30) {
                  if (localStorage.getItem('wa_pdf_dl_text') !== btnText) {
                    localStorage.setItem('wa_pdf_dl_text', btnText);
                    // التحديث الفوري لجميع الأزرار في الصفحة
                    document.querySelectorAll('.custom-wa-dl-btn').forEach((btn) => {
                      const span = btn.querySelector('span');
                      if (span) {
                        if (btn.dataset.state === 'ready') span.textContent = btnText;
                      }
                    });
                  }
                }
              } catch (e) {}

              dlBtn.click();
              report(true);
              return;
            }
          }
        }, 50);
      } else {
        // بديل لو لم نجد السهم
        fileBtn.dataset.ignoreClick = 'true';
        fileBtn.click();
        report(false);
      }
    }, 50); // انتظار 50 ملي ثانية ليظهر السهم بعد الـ mouseover
  }

  // اعتراض النقر اليدوي على بطاقة PDF أو غيرها (إن استلزم)
  document.addEventListener(
    'click',
    function (e) {
      let target = e.target;

      while (target && target !== document.body) {
        if (isPdfButton(target)) {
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

      if (isFileButton(btn)) {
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

  console.log('[WA PDF Downloader] تم تفعيل الإضافة وتحديثها لتعمل مع القائمة السياقية ✓');
})();
