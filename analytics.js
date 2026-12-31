(() => {
  const origin = 'https://sangjwo.zziny.me';
  if (location.origin !== origin) return;

  const key = 'zziny.analytics.v1';
  const id = 'G-92LKS3G8V6';
  const prefix = 'zzsangjwo';
  const panel = document.getElementById('analytics-panel');
  const settings = document.querySelector('[data-analytics-settings]');
  let frame, gtag;
  let pending = [];
  let viewed = false;

  function choice() {
    try { return localStorage.getItem(key); }
    catch { return 'no'; }
  }

  function send(name, params = {}) {
    if (!frame || choice() !== 'yes') return;
    if (!gtag) {
      pending.push([name, params]);
      return;
    }
    gtag('event', name, { send_to: id, ...params });
  }

  window.sangjwoAnalytics = {
    theme(value) {
      if (['yellow', 'pink', 'ink', 'classic'].includes(value))
        send('theme_select', { theme_id: value });
    },
    start: () => send('award_start'),
    download: () => send('png_download'),
    share: () => send('share_success')
  };

  function enable() {
    if (frame) return;
    // Keep the editor, its URL and its referrer out of the tag's document.
    const container = document.createElement('iframe');
    frame = container;
    container.hidden = true;
    container.title = '방문 통계';
    container.referrerPolicy = 'no-referrer';
    container.src = '/analytics-frame.html';
    container.onload = () => {
      if (frame !== container || choice() !== 'yes') return;
      const host = container.contentWindow;
      host.dataLayer = [];
      gtag = host.gtag = function () { host.dataLayer.push(arguments); };
      gtag('consent', 'default', {
        analytics_storage: 'granted', ad_storage: 'denied',
        ad_user_data: 'denied', ad_personalization: 'denied'
      });
      const config = {
        send_page_view: false, cookie_domain: 'none', cookie_prefix: prefix,
        allow_google_signals: false, allow_ad_personalization_signals: false,
        page_location: origin + '/', page_title: '상줘!', page_referrer: ''
      };
      gtag('set', config);
      gtag('js', new Date());
      gtag('config', id, config);
      if (!viewed) send('page_view');
      viewed = true;
      for (const args of pending) send(...args);
      pending = [];
      const tag = host.document.createElement('script');
      tag.referrerPolicy = 'no-referrer';
      tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
      host.document.head.append(tag);
    };
    document.body.append(container);
  }

  function disable() {
    if (frame) {
      frame.contentWindow['ga-disable-' + id] = true;
      frame.remove();
    }
    frame = gtag = null;
    pending = [];
    for (const cookie of document.cookie.split('; ')) {
      const name = cookie.split('=')[0];
      if (name.startsWith(prefix + '_ga'))
        document.cookie = name + '=; Max-Age=0; Path=/; Secure';
    }
  }

  function sync() {
    const value = choice();
    if (value === 'yes') enable();
    else disable();
    if (!value && !panel.open) panel.show();
    else if (value && panel.open) panel.close();
  }

  settings.hidden = false;
  settings.onclick = () => {
    if (!panel.open) panel.show();
    panel.querySelector('button').focus();
  };
  for (const button of panel.querySelectorAll('button')) {
    button.onclick = () => {
      panel.close();
      try { localStorage.setItem(key, button.value); }
      catch { disable(); return; }
      sync();
    };
  }
  window.addEventListener('storage', e => {
    if (e.key === key || e.key === null) sync();
  });
  window.addEventListener('pageshow', e => { if (e.persisted) sync(); });
  sync();
})();
