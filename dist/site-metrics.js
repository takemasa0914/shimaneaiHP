// One page_view per HTML load. In GA4 keep history-based views and
// automatic outbound/form/search measurement off (see README).
(() => {
  'use strict';
  const id = 'G-6FMY3VKN0Y';
  if (!['shimaneai.com', 'www.shimaneai.com'].includes(location.hostname) ||
      window.shimaneAnalyticsLoaded || navigator.globalPrivacyControl ||
      navigator.doNotTrack === '1' || window['ga-disable-' + id]) return;
  try {
    if (localStorage.getItem('shimaneai.analytics.off') === '1') return;
  } catch { return; }
  window.shimaneAnalyticsLoaded = true;
  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = gtag;

  // Pass attribution tags only. Do not include hashes, arbitrary queries
  // or the visitor's previous page path on a different site.
  const page = new URL(location.pathname, location.origin);
  const query = new URLSearchParams(location.search);
  for (const key of ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_id', 'utm_term']) {
    const value = query.get(key);
    if (value && /^[\p{L}\p{N} ._~-]{1,100}$/u.test(value) && !/\d{10,}/.test(value)) {
      page.searchParams.set(key, value);
    }
  }
  let referrer = '';
  try {
    const ref = new URL(document.referrer);
    if (/^https?:$/.test(ref.protocol)) {
      referrer = ref.origin + (ref.origin === location.origin ? ref.pathname : '/');
    }
  } catch { /* Direct visit */ }

  gtag('consent', 'default', {
    ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied'
  });
  gtag('consent', 'default', {
    analytics_storage: 'denied',
    region: 'AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE IS LI NO GB CH'.split(' ')
  });
  gtag('js', new Date());
  gtag('config', id, {
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
    page_location: page.href,
    page_referrer: referrer
  });
  const tag = document.createElement('script');
  tag.async = true;
  tag.referrerPolicy = 'origin';
  tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
  document.head.appendChild(tag);

  // Record intent only. Never send a link URL, mail subject or entered text.
  document.addEventListener('click', event => {
    const control = event.target.closest('a[href],button[aria-controls="line-qr"]');
    if (!control) return;
    let name;
    if (control.matches('button[aria-controls="line-qr"]')) {
      name = 'line_qr_view';
    } else if (/^mailto:takemasa(?:@|%40)shimaneai\.com(?:\?|$)/i.test(control.href)) {
      name = 'contact_email_click';
    } else if (control.hostname === 'line.me' && /^\/R\/ti\/p\/(?:@|%40)656bicxu\/?$/.test(control.pathname)) {
      name = 'line_click';
    } else if (control.origin === location.origin && control.pathname === '/' &&
               control.hash === '#consultation') {
      name = 'consultation_click';
    }
    if (name) gtag('event', name, {send_to: id});
  }, true);
})();
