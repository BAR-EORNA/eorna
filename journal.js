'use strict';
(() => {
  const feed = document.querySelector('[data-feed]');
  const more = document.querySelector('#more');
  const en = document.documentElement.lang === 'en';
  const pageSize = more ? 4 : 1;
  let start = 1;
  let sequence = 0;
  function load() {
    if (more) more.disabled = true;
    const callback = 'eornaPosts' + (++sequence);
    const request = document.createElement('script');
    const note = document.createElement('p');
    const timer = setTimeout(failure, 8000);
    function cleanup() {
      clearTimeout(timer); request.remove(); window[callback] = () => {};
    }
    function failure() {
      cleanup();
      note.textContent = en ? 'The latest posts could not be loaded.' : '最新記事を取得できませんでした。';
      feed.querySelector('[data-error]')?.remove();
      note.dataset.error = ''; feed.append(note);
      const link = document.createElement('a');
      link.href = 'https://bareorna.blogspot.com/'; link.textContent = en ? 'Read on Blogger ↗' : '公式ブログで読む ↗';
      note.append(' ', link);
      if (more) { more.hidden=false; more.disabled=false; }
    }
    window[callback] = data => {
      cleanup();
      const entries = data?.feed?.entry || [];
      if (start === 1) feed.replaceChildren();
      if (!entries.length && start === 1) feed.textContent = en ? 'No posts yet.' : '現在、公開されている記事はありません。';
      for (const post of entries) {
        const url = (post.link || []).find(link => link.rel === 'alternate')?.href;
        if (!url || new URL(url).protocol !== 'https:') continue;
        const article = document.createElement('article');
        const time = document.createElement('time'); time.dateTime = post.published?.$t || '';
        if (time.dateTime) time.textContent = new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Tokyo'}).format(new Date(time.dateTime));
        const link = document.createElement('a'); link.href = url; link.textContent = post.title?.$t || time.textContent;
        article.append(time,link);
        if (more) {
          const plain = document.implementation.createHTMLDocument();
          const template = plain.createElement('template');
          template.innerHTML = post.content?.$t || post.summary?.$t || '';
          template.content.querySelectorAll('script,style').forEach(node => node.remove());
          const summary = document.createElement('p');
          summary.textContent = (template.content.textContent || '').trim().slice(0,240);
          article.append(summary);
        }
        feed.append(article);
      }
      start += entries.length;
      if (more) { more.hidden = entries.length < pageSize; more.disabled = false; }
    };
    request.onerror = failure;
    request.src = 'https://bareorna.blogspot.com/feeds/posts/default?alt=json-in-script&start-index='+start+'&max-results='+pageSize+'&callback='+callback;
    document.head.append(request);
  }
  if (more) more.onclick = load;
  load();
})();
