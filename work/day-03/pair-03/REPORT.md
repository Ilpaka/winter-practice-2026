# Пара 3 · Переход и аналитика

В [реестре](../project/docs/utm.csv) подготовлены 12 строк, из них десять с полными ссылками на опубликованный сайт Vercel. Строки двух блогеров ждут подтверждённых ников и форматов размещения. [Полная ссылка U-01](https://lepestok24-practice.vercel.app/index.html?utm_source=instagram&utm_medium=social&utm_campaign=mothers_day_nov_2026&utm_content=bio&utm_term=not_set)

Локально проверено, что пять меток сохраняются между страницами в одной вкладке и доходят до тела POST. Параметры конструктора, фильтров и формы доступны через локальное событие `lepestok:analytics`. Общий файл тега подключён на всех девяти страницах. [Карта событий](../project/docs/events.md) содержит 20 строк, параметры и места вызова.

Публикация сайта подтверждена прямыми HTTP GET к публичному корню и девяти HTML-страницам. Они вернули статус 200.

На Vercel опубликован коммит `eaa458b` с веб-потоком GA4 `G-CNLJ1MD36N` и подключённым приёмником. При исходной проверке по ссылке U-01 на коммите `c4d20f8` в Realtime видны по одному событию `generate_lead` и `form_error`, а также `form_start`, `cta_click`, `page_view` и `scroll`. При первоначальной проверке потока также наблюдались `first_visit` и `session_start`. [Сайт на Vercel](https://lepestok24-practice.vercel.app/)

В списке специальных параметров уровня события в GA4 видны семь новых записей (`button_name`, `page_section`, `filter_value`, `delivery_zone`, `wrap_type`, `lead_zone` и `messenger`). `generate_lead`, `contact_click` и `messenger_click` впервые отмечены ключевыми без значения по умолчанию. Отсчёт ключевых событий начинается с включения этой настройки.

В новой заявке по U-01 из `leads!A3` проверены источник `instagram` и кампания `mothers_day_nov_2026`. Событие этой заявки в GA4 не проверено. Переход из реальной публикации, короткие ссылки и QR опубликованного сайта пока не подтверждены.

16 декабря Tag Assistant подключён к веб-потоку `G-CNLJ1MD36N`. В DebugView видны `page_view`, `cta_click`, `catalog_filter`, `bouquet_build`, `form_start`, `form_error` и одно `generate_lead` при отправке учебной заявки CUSTOM из `leads!A4`. У `bouquet_build` раскрыты `stems_count = 11`, `total_price = 2340` и `wrap_type = kraft`. Параметры `generate_lead` не проверялись. [Карта событий](../project/docs/events.md)

После ручного обновления по данным листа `leads` в DataLens видны три учебные заявки: `instagram = 2` и `direct = 1`. Проверен фильтр по датам 15 и 16 декабря. Задержку автоматического обновления не измеряли. GA4 к дашборду ещё не подключён, поэтому сопоставление сеансов и заявок описано в отчёте без итоговых чисел за период. [Дашборд](https://datalens.ru/n5rbf7ab0ov65-lepestok-24-uchebnye-zayavki) · [Аналитический отчёт](../project/docs/report.md)

Отчёт Google Analytics за 16 декабря показал «Нет данных». Для выгрузки кампаний созданы отдельный проект Apps Script и отдельная Google Таблица. Код подготовлен и проверен локально с подменой сервисов. Живой запуск выгрузки и подключение её данных к DataLens ещё не выполнены. [Выгрузка кампаний](../project/apps-script/ga4-export/README.md)
