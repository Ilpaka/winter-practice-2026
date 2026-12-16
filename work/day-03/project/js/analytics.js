(() => {
  const keys = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'];
  const defaults = ['direct', 'none', 'not_set', 'not_set', 'not_set'];
  const media = ['social', 'affiliate', 'qr', 'email', 'cpc', 'referral', 'none'];
  const params = new URLSearchParams(location.search);
  const fromUrl = Object.fromEntries(keys.flatMap((key) => {
    const value = params.get(key);
    const valid = value && /^[a-z0-9_]{1,100}$/.test(value) &&
      (key !== 'utm_medium' || media.includes(value));
    return valid ? [[key, value]] : [];
  }));

  let attribution = {};
  try {
    attribution = Object.keys(fromUrl).length ? fromUrl :
      JSON.parse(sessionStorage.getItem('lepestok_utm') || '{}');
    if (Object.keys(fromUrl).length) {
      sessionStorage.setItem('lepestok_utm', JSON.stringify(fromUrl));
    }
  } catch {
    attribution = fromUrl;
  }

  window.lepestokAttribution = Object.fromEntries(keys.map((key, index) => [
    key, attribution?.[key] || defaults[index]
  ]));

  const id = window.lepestokConfig.measurementId;
  const hasTag = /^G-[A-Z0-9]+$/.test(id) && /^(https?:)$/.test(location.protocol);
  if (hasTag) {
    const pageLocation = new URL(location.origin + location.pathname);
    for (const [key, value] of Object.entries(fromUrl)) pageLocation.searchParams.set(key, value);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', id, { page_location: pageLocation.href });
    const loader = document.createElement('script');
    loader.async = true;
    loader.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(id);
    document.head.append(loader);
  }

  window.lepestokEvent = (name, parameters) => {
    // Local verification uses a DOM hook. Only named, non-contact parameters reach this function.
    document.dispatchEvent(new CustomEvent('lepestok:analytics', { detail: { name, parameters } }));
    if (hasTag && typeof window.gtag === 'function') window.gtag('event', name, parameters);
  };

  document.addEventListener('click', (event) => {
    const control = event.target.closest('[data-event]');
    if (!control) return;
    const { event: name, ...dataset } = control.dataset;
    const fields = {
      cta_click: ['buttonName', 'pageSection'],
      catalog_filter: ['filterType', 'filterValue'],
      social_click: ['network', 'pageSection'],
      contact_click: ['contactType'],
      messenger_click: ['messenger'],
      map_open: ['mapService']
    }[name];
    if (!fields) return;
    const parameters = Object.fromEntries(fields.map((key) => [
      key.replace(/[A-Z]/g, (letter) => '_' + letter.toLowerCase()), dataset[key]
    ]));
    window.lepestokEvent(name, parameters);
  });
})();
