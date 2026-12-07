/**
 * Runs inside the WhatsApp Web page, next to WA-JS. It finds the messages behind an image or an
 * album, downloads them and saves the files. The content script talks to it with window.postMessage.
 */
(function () {
  'use strict';

  if (window.__wapdfBridge) return;
  window.__wapdfBridge = true;

  const post = (action, data) => window.postMessage({ source: 'WAPDF_PAGE', action, data: data || {} }, '*');
  const wpp = () => window.WPP;
  const isStarting = (w) => !w || !w.chat || w.isReady === false;
  const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  const serial = (id) => String((id && (id._serialized || id.id)) || id || '');
  const plainId = (id) => String((id && id.id) || serial(id).split('_')[2] || '');
  const pad = (n) => String(n).padStart(2, '0');

  async function ready() {
    const end = Date.now() + 40000;
    while (isStarting(wpp()) && Date.now() < end) await wait(200);
    return !isStarting(wpp());
  }

  const isPicture = (m) => m && (m.type === 'image' || m.type === 'video') && !m.isSticker;
  const authorOf = (m) => serial(m.author || m.from);

  /** Anything on a message that points at another message (WhatsApp's own links between album parts). */
  function links(m) {
    const found = [];
    for (const key of Object.keys(m)) {
      if (!/album|parentMsgKey/i.test(key)) continue;
      const value = m[key];
      const text = typeof value === 'string' ? value : serial(value);
      if (text) found.push(text);
    }
    return found;
  }

  /**
   * Newer WhatsApp names the row "album-<first message>-<last message>-<count>": the pictures are the ones
   * sent between those two messages. Pictures that are not loaded in the chat yet are asked for.
   */
  async function findNamedAlbum(chat, all, [, first, last, count]) {
    const total = Number(count);
    const byId = (list, id) => list.find((m) => plainId(m.id) === id);
    const between = (list) => {
      const a = byId(list, first);
      const b = byId(list, last);
      if (!a || !b) return [];
      const from = Math.min(a.t, b.t);
      const to = Math.max(a.t, b.t);
      return list.filter((m) => isPicture(m) && m.t >= from && m.t <= to && authorOf(m) === authorOf(a));
    };
    let group = between(all);
    if (group.length < total) {
      const anchor = byId(all, last) || byId(all, first);
      try {
        const more = await wpp().chat.getMessages(serial(chat.id), {
          count: total + 40,
          id: anchor ? serial(anchor.id) : undefined,
          direction: 'before',
        });
        const known = new Set(all.map((m) => serial(m.id)));
        group = between([...all, ...(more || []).filter((m) => !known.has(serial(m.id)))].sort((a, b) => a.t - b.t));
      } catch (ignored) {
        /* what is already loaded is used */
      }
    }
    const seen = new Set();
    group = group.filter((m) => !seen.has(serial(m.id)) && seen.add(serial(m.id)));
    group.sort((a, b) => a.t - b.t);
    return group.length ? { messages: group, total } : { error: 'notFound' };
  }

  /**
   * The pictures behind one row. WhatsApp puts the id of an album's parent message on the row; the parent
   * holds no picture itself, the pictures are ordinary messages sent next to it. rowId is that row id.
   */
  async function findAlbum(rowId, expected, isAlbum) {
    const chat = await wpp().chat.getActiveChat();
    const all = chat?.msgs?.getModelsArray ? chat.msgs.getModelsArray() : [];
    all.sort((a, b) => a.t - b.t);
    const named = /^album-([^-]+)-([^-]+)-(\d+)$/.exec(rowId);
    if (named) return findNamedAlbum(chat, all, named);
    const target = all.find((m) => plainId(m.id) === rowId);
    if (!target) return { error: 'notFound' };
    if (!isAlbum && isPicture(target)) return { messages: [target] };

    const mine = serial(target.id);
    const linked = all.filter((m) => {
      if (m === target || !isPicture(m)) return false;
      const own = links(m);
      return own.includes(mine) || own.some((l) => l.includes(rowId));
    });
    let group = linked;

    if (!group.length) {
      // no named link: the pictures sent together by the same person, in a row next to the parent
      const index = all.indexOf(target);
      const run = (step) => {
        const out = [];
        for (let i = index + step; i >= 0 && i < all.length; i += step) {
          const next = all[i];
          const before = out[out.length - 1] || target;
          if (!isPicture(next) || authorOf(next) !== authorOf(target)) break;
          if (Math.abs(next.t - before.t) > 90) break;
          out.push(next);
        }
        return step < 0 ? out.reverse() : out;
      };
      const after = run(1);
      const earlier = run(-1);
      group = isPicture(target) ? [target, ...after] : after.length ? after : earlier;
    }
    const seen = new Set();
    group = group.filter((m) => !seen.has(serial(m.id)) && seen.add(serial(m.id)));
    group.sort((a, b) => a.t - b.t);
    if (expected && group.length > expected) group = group.slice(0, expected);
    return group.length ? { messages: group } : { error: 'notFound' };
  }

  function stamp(seconds) {
    const d = new Date(seconds * 1000);
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}_${pad(d.getHours())}-${pad(d.getMinutes())}-${pad(d.getSeconds())}`;
  }

  function extension(blob, m) {
    const mime = String(blob.type || m.mimetype || '').split(';')[0];
    if (/jpe?g/.test(mime)) return 'jpg';
    if (/png/.test(mime)) return 'png';
    if (/webp/.test(mime)) return 'webp';
    if (/mp4/.test(mime)) return 'mp4';
    if (/quicktime/.test(mime)) return 'mov';
    return mime.split('/')[1] || (m.type === 'video' ? 'mp4' : 'jpg');
  }

  const withTimeout = (promise, ms) =>
    Promise.race([
      promise,
      wait(ms).then(() => {
        throw new Error('timeout');
      }),
    ]);

  /**
   * WhatsApp deletes pictures from its servers after a few weeks; the phone still has them and uploads
   * them again when asked. The first try already asks once, so an old picture gets more time and more asks.
   */
  async function fetchBlob(m, patience) {
    const id = serial(m.id);
    let failure = null;
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        const blob = await withTimeout(wpp().chat.downloadMedia(id), patience || (attempt ? 45000 : 30000));
        if (blob) return blob;
      } catch (error) {
        failure = error;
        if (
          !/media_not_found|Media not found|not found/i.test(String(error?.code || error?.message || error))
        )
          if (attempt) break;
        // ask the phone again, then give it a moment to answer
        try {
          await withTimeout(
            m.downloadMedia?.({ downloadEvenIfExpensive: true, rmrReason: 1, isUserInitiated: true }),
            20000,
          );
        } catch (ignored) {
          /* the next try reports it */
        }
        await wait(4000);
      }
    }
    if (failure) throw failure;
    return null;
  }

  /** The sender's name, or the last four digits of the number. */
  function senderName(m) {
    if (m.id?.fromMe) return 'me';
    const who = m.senderObj || m.sender || {};
    const name = [who.name, who.shortName, who.pushname, who.verifiedName, who.formattedName].find(
      (n) => n && !/^\+?[\d\s()-]+$/.test(String(n)),
    );
    const digits = String(who.phoneNumber || who.userid || serial(m.author || m.from))
      .replace(/@.*$/, '')
      .replace(/\D/g, '');
    const text = String(name || digits.slice(-4) || 'unknown');
    return (
      text
        .replace(/[\/:*?"<>|]/g, '')
        .replace(/[\x00-\x1f]/g, '')
        .trim()
        .slice(0, 30) || 'unknown'
    );
  }

  function save(blob, name) {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = name;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  }

  const isExpired = (error) =>
    /not found|media_not_found/i.test(String(error?.code || error?.message || error));

  /** One file message: fetched in full first, then saved under its own name. */
  async function saveDocument(job, rowId) {
    const chat = await wpp().chat.getActiveChat();
    const all = chat?.msgs?.getModelsArray ? chat.msgs.getModelsArray() : [];
    const m = all.find((x) => serial(x.id) === rowId || plainId(x.id) === rowId);
    if (!m || !m.mimetype) return post('RESULT', { job, ok: false, error: 'notFound' });
    try {
      // large files take a while
      const blob = await fetchBlob(m, 180000);
      if (!blob) return post('RESULT', { job, ok: false, error: 'download' });
      const name = String(m.filename || '')
        .replace(/[\\/:*?"<>|\x00-\x1f]/g, '_')
        .trim();
      save(blob, name || `${senderName(m)}_${stamp(m.t)}.${extension(blob, m)}`);
      post('RESULT', { job, ok: true, time: m.t * 1000 });
    } catch (error) {
      post('RESULT', { job, ok: false, error: isExpired(error) ? 'expired' : 'download' });
    }
  }

  async function run(request) {
    const { job, rowId, expected } = request;
    if (!(await ready())) return post('RESULT', { job, ok: false, error: 'engine' });
    try {
      if (request.mode === 'document') return await saveDocument(job, rowId);
      const found = await findAlbum(rowId, request.album ? expected : 1, request.album);
      if (found.error) return post('RESULT', { job, ok: false, error: found.error });
      const messages = found.messages;
      const first = messages[0];
      const files = [];
      let lastError = 'download';
      for (let i = 0; i < messages.length; i++) {
        post('PROGRESS', { job, done: i, total: messages.length });
        try {
          const blob = await fetchBlob(messages[i]);
          if (blob) files.push({ blob, m: messages[i] });
        } catch (error) {
          lastError = /not found|media_not_found/i.test(String(error?.code || error?.message || error))
            ? 'expired'
            : String((error && error.message) || error);
        }
      }
      if (!files.length) return post('RESULT', { job, ok: false, error: lastError });

      const who = senderName(first);
      const when = `${who}_${stamp(first.t)}`;
      if (files.length === 1) {
        save(files[0].blob, `${when}.${extension(files[0].blob, files[0].m)}`);
      } else if (request.mode === 'files') {
        // one file each, named by the time the picture was sent
        for (const { blob, m } of files) {
          save(blob, `${senderName(m)}_${stamp(m.t)}_${plainId(m.id).slice(-4)}.${extension(blob, m)}`);
          await wait(350);
        }
      } else {
        const zip = new window.JSZip();
        files.forEach(({ blob, m }, i) => zip.file(`${when}_${pad(i + 1)}.${extension(blob, m)}`, blob));
        save(await zip.generateAsync({ type: 'blob', compression: 'STORE' }), `${when}_album.zip`);
      }
      post('RESULT', {
        job,
        ok: true,
        count: files.length,
        found: messages.length,
        time: first.t * 1000,
      });
    } catch (error) {
      post('RESULT', { job, ok: false, error: String((error && error.message) || error) });
    }
  }

  window.addEventListener('message', (event) => {
    if (event.source !== window || event.data?.source !== 'WAPDF_CONTENT') return;
    if (event.data.action === 'RUN') run(event.data.data || {});
  });

  post('READY');
})();
