if (new URLSearchParams(location.search).get('lang') === 'en') {
  document.documentElement.lang = 'en';
  document.title = 'Our Story | BAR EORNA';
  document.querySelector('#japanese').hidden = true;
  document.querySelector('a[href="#english"]').hidden = true;
  document.querySelectorAll('[data-back]').forEach(link => link.href = 'en.html#top');
}