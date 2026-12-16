(() => {
  const currency = new Intl.NumberFormat('ru-RU', { style: 'currency', currency: 'RUB', maximumFractionDigits: 0 });
  const stemPrices = { rose: 190, peony: 260, chrysanthemum: 150, eustoma: 220 };
  const names = { rose: 'Розы', peony: 'Пионовидные розы', chrysanthemum: 'Хризантемы', eustoma: 'Эустома' };
  const wrapPrices = { kraft: 250, film: 350, hatbox: 900 };
  const wrapNames = { kraft: 'крафт', film: 'плёнка', hatbox: 'шляпная коробка' };
  function calculateBouquet({ stems, wrap, greenery }) {
    if (!stems || !Object.hasOwn(wrapPrices, wrap) || typeof greenery !== 'boolean') return null;
    const entries = Object.entries(stemPrices);
    if (!entries.every(([key]) => Number.isInteger(stems[key]) && stems[key] >= 0)) return null;
    const count = entries.reduce((sum, [key]) => sum + stems[key], 0);
    if (count < 5 || count > 51) return null;
    const parts = entries.filter(([key]) => stems[key] > 0);
    const price = parts.reduce((sum, [key, amount]) => sum + stems[key] * amount, wrapPrices[wrap] + (greenery ? 300 : 0));
    const breakdown = parts.map(([key, amount]) => stems[key] + ' × ' + amount);
    if (greenery) breakdown.push('300');
    breakdown.push(String(wrapPrices[wrap]));
    const composition = parts.map(([key]) => names[key] + ' — ' + stems[key] + ' шт.');
    if (greenery) composition.push('зелень');
    composition.push(wrapNames[wrap]);
    return { count, price, breakdown: breakdown.join(' + '), description: composition.join(', ') };
  }
  window.lepestokBouquet = calculateBouquet;
  const tariffs = { center: 300, north: 450, south: 450, suburb: 700, pickup: 0 };
  window.lepestokDelivery = (zone, amount) =>
    Object.hasOwn(tariffs, zone) && Number.isSafeInteger(amount) && amount >= 0
      ? (amount >= 6000 ? 0 : tariffs[zone]) : null;

  const builder = document.querySelector('#builder');
  if (builder) {
    const state = () => ({
      stems: Object.fromEntries(Object.keys(stemPrices).map((key) => [key, builder.elements[key].valueAsNumber])),
      greenery: builder.elements.greenery.checked,
      wrap: builder.elements.wrap_type.value
    });
    let lastValid = '';
    function render(track) {
      const current = state();
      const quote = calculateBouquet(current);
      document.querySelector('#builder-total').textContent = quote ? currency.format(quote.price) : '—';
      document.querySelector('#builder-breakdown').textContent = quote
        ? quote.breakdown : 'Введите целые количества. Всего должно быть от 5 до 51 стебля.';
      builder.querySelector('button').disabled = !quote;
      const signature = quote ? JSON.stringify(current) : '';
      if (track && quote && signature !== lastValid) {
        window.lepestokEvent('bouquet_build', { stems_count: quote.count, wrap_type: current.wrap, total_price: quote.price });
      }
      lastValid = signature;
      return quote;
    }
    builder.addEventListener('input', () => render(true));
    builder.addEventListener('change', () => render(true));
    builder.addEventListener('submit', (event) => {
      event.preventDefault();
      if (!render(false)) return;
      const current = state();
      const params = new URLSearchParams({ item: 'CUSTOM', ...current.stems, wrap: current.wrap, greenery: current.greenery ? '1' : '0' });
      location.assign('contacts.html?' + params);
    });
    render(false);
  }

  const filters = document.querySelector('#filters');
  if (filters) {
    const { category, price, color } = filters.elements;
    const cards = [...document.querySelectorAll('#catalog-cards .card')];
    const query = new URLSearchParams(location.search);
    for (const select of filters.elements) {
      const selected = query.get(select.name);
      if ([...select.options].some(({ value }) => value === selected)) select.value = selected;
    }
    function filter() {
      let visible = 0;
      for (const card of cards) {
        const matches = (!category.value || card.dataset.category === category.value) &&
          (!price.value || Number(card.querySelector('[data-item-price]').value) <= Number(price.value)) &&
          (!color.value || card.dataset.color === color.value);
        card.hidden = !matches;
        if (matches) visible += 1;
      }
      document.querySelector('#catalog-count').textContent = visible ? 'Найдено букетов: ' + visible : 'По этим условиям ничего нет. Измените фильтры.';
    }
    filters.addEventListener('change', ({ target }) => {
      const url = new URL(location.href);
      if (target.value) url.searchParams.set(target.name, target.value);
      else url.searchParams.delete(target.name);
      if (location.protocol !== 'file:') history.replaceState(null, '', url);
      window.lepestokEvent('catalog_filter', { filter_type: target.name, filter_value: target.value || 'all' });
      filter();
    });
    filter();
  }
  document.querySelectorAll('[data-item-id]').forEach((card) => {
    const itemId = card.dataset.itemId;
    // Sample catalog prices do not enter analytics.
    const parameters = { items: [{ item_id: itemId, item_name: 'Букет ' + itemId }], currency: 'RUB' };
    card.querySelector('[data-item-details]').addEventListener('toggle', (event) => {
      if (event.target.open) window.lepestokEvent('view_item', parameters);
    });
    card.querySelector('[data-order-item]').addEventListener('click', () => {
      window.lepestokEvent('select_item', parameters);
      window.lepestokEvent('cta_click', { button_name: 'order_catalog_item', page_section: 'bouquet_card' });
    });
  });

  const delivery = document.querySelector('#delivery');
  if (delivery) delivery.addEventListener('submit', (event) => {
    event.preventDefault();
    const zone = delivery.elements.delivery_zone.value;
    const price = window.lepestokDelivery(zone, delivery.elements.amount.valueAsNumber);
    if (price === null) return;
    document.querySelector('#delivery-price').textContent = price ? currency.format(price) : 'Бесплатно';
    window.lepestokEvent('delivery_calc', { delivery_zone: zone, delivery_price: price });
  });

  const copy = document.querySelector('#copy-promo');
  if (copy) copy.addEventListener('click', async () => {
    const status = document.querySelector('#promo-status');
    try {
      await navigator.clipboard.writeText('MAMA10');
      status.textContent = 'Промокод скопирован.';
      window.lepestokEvent('promo_copy', { promo_code: 'MAMA10' });
    } catch {
      status.textContent = 'Скопируйте промокод вручную: MAMA10.';
    }
  });

  const confirmation = document.querySelector('#order-confirmation');
  if (confirmation) {
    try {
      const id = sessionStorage.getItem('lepestok_confirmed');
      if (/^REQ-[0-9a-f-]{36}$/i.test(id || '')) {
        document.querySelector('#thanks-heading').textContent = 'Заявка принята';
        confirmation.textContent = 'Номер заявки: ' + id;
        document.querySelector('#next-steps').hidden = false;
      }
    } catch {
      confirmation.textContent = 'Браузер заблокировал доступ к номеру заявки.';
    }
  }
})();
