# События GA4

Production-конфигурация сайта на коммите `eaa458b` содержит Measurement ID веб-потока GA4 `G-CNLJ1MD36N`. Подключение тега и единственный вызов `gtag('event', …)` находятся в [analytics.js](../js/analytics.js#L29).

| Событие | Где и когда вызывается | Параметры и пример |
| --- | --- | --- |
| `page_view` | GA4, конфигурация потока в [analytics.js](../js/analytics.js#L36) | `page_location=/catalog.html`, `page_title=Каталог букетов · Лепесток 24` |
| `scroll` | GA4 Enhanced measurement при 90 % | `percent_scrolled=90` |
| `click` | GA4 Enhanced measurement, внешний переход | `link_url`, `outbound=true` |
| `file_download` | GA4 Enhanced measurement, ссылка на памятку в [care.html](../care.html) | `file_name=care.pdf`, `file_extension=pdf` |
| `form_start` | GA4 Enhanced measurement, первое взаимодействие с формой | `form_id=order-form` |
| `form_submit` | GA4 Enhanced measurement, отправка формы | `form_id=order-form`. Поддержку AJAX формы потоком нужно проверить отдельно. |
| `generate_lead` | Подтверждённый ответ с тем же ID в [form.js](../js/form.js#L158) | `lead_item_id=CUSTOM`, `lead_zone=center`, `currency=RUB`, `value=2340` для CUSTOM |
| `cta_click` | Атрибуты кнопок, [analytics.js](../js/analytics.js#L54), карточки в [site.js](../js/site.js#L102) | `button_name=choose_bouquet`, `page_section=hero` |
| `catalog_filter` | Ссылка категории на главной, [analytics.js](../js/analytics.js#L55), смена фильтра в [site.js](../js/site.js#L83) | `filter_type=category`, `filter_value=mom`. Для цвета пример — `filter_type=color`, `filter_value=pink`. |
| `view_item` | Открытие деталей букета в [site.js](../js/site.js#L97) | `items=[{item_id:"B-01",item_name:"Букет B-01"}]`, `currency=RUB` |
| `select_item` | Кнопка «Заказать» у карточки в [site.js](../js/site.js#L100) | `items=[{item_id:"B-01",item_name:"Букет B-01"}]`, `currency=RUB` |
| `bouquet_build` | Изменение допустимого состава в [site.js](../js/site.js#L46) | `stems_count=11`, `wrap_type=kraft`, `total_price=2340` |
| `delivery_calc` | Нажатие «Рассчитать» в [site.js](../js/site.js#L110) | `delivery_zone=center`, `delivery_price=300` |
| `promo_copy` | Успешное копирование в [site.js](../js/site.js#L119) | `promo_code=MAMA10` |
| `contact_click` | Телефон, e-mail, [analytics.js](../js/analytics.js#L57) | `contact_type=phone` |
| `messenger_click` | [Обработчик](../js/analytics.js#L58) готов, нужны рабочие адреса | `messenger=telegram` |
| `social_click` | [Обработчик](../js/analytics.js#L56) готов, нужны ссылки на опубликованные профили | `network=instagram`, `page_section=footer` |
| `form_error` | Ошибка поля или приёмника в [form.js](../js/form.js#L45) и [form.js](../js/form.js#L178) | `field_name=phone`, `error_type=format`. При недоступности приёмника `field_name=form`, `error_type=server`. |
| `map_open` (по выбору) | [Обработчик](../js/analytics.js#L59) готов, нужна подтверждённая точка | `map_service=yandex` |
| `gallery_view` (по выбору) | Запланировано после получения фотографий карточек | `item_id=B-01` |

Учебные цены готовых букетов используются в каталоге и его фильтре. В событиях карточек и заявках на готовый букет цена не передаётся. Во внешних ссылках нужны проверенные адреса соцсетей и мессенджеров.

В списке специальных параметров уровня события в GA4 видны `button_name`, `page_section`, `filter_value`, `delivery_zone`, `wrap_type`, `lead_zone` и `messenger`. События `generate_lead`, `contact_click` и `messenger_click` впервые отмечены ключевыми без значения по умолчанию. Отсчёт ключевых событий начинается с включения этой настройки.

При первоначальной проверке Realtime показал одного пользователя, `page_view` на главной и в каталоге, `cta_click`, `first_visit` и `session_start`. Во время исходной проверки заявки по ссылке U-01 на коммите `c4d20f8` в Realtime видны по одному событию `generate_lead` и `form_error`, а также `form_start`, `cta_click`, `page_view` и `scroll`. Событие заявки из `leads!A3` в GA4 не проверено.

16 декабря Tag Assistant подключён к веб-потоку `G-CNLJ1MD36N`. В DebugView видны `page_view`, `cta_click`, `catalog_filter`, `bouquet_build`, `form_start`, `form_error` и одно `generate_lead` после отправки учебной заявки CUSTOM из `leads!A4`. У `bouquet_build` проверены `stems_count = 11`, `total_price = 2340` и `wrap_type = kraft`. Параметры остальных событий в этом прогоне не проверялись.

Локальные вызовы проверяются подпиской `document.addEventListener('lepestok:analytics', ({ detail }) => console.log(detail))`.
