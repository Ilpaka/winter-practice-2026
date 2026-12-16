# Выгрузка кампаний GA4 для DataLens

Скрипт сохраняет в `ga4_campaigns` число сеансов по дате, источнику, каналу и кампании за последние 30 завершённых дней в часовом поясе ресурса GA4 `570491938`. В таблицу попадают агрегаты с заголовками `date`, `sessionSource`, `sessionMedium`, `sessionCampaignName` и `sessions`.

1. Создайте отдельную Google Таблицу для отчётности и отдельный проект Apps Script под аккаунтом Ильи Панова с доступом к ресурсу GA4 и правом редактировать таблицу. Скопируйте в проект [Code.gs](Code.gs).
2. В разделе «Сервисы» добавьте Google Analytics Data API и Google Sheets API с идентификаторами `AnalyticsData` и `Sheets`. Если связали Apps Script со стандартным проектом Google Cloud, включите оба API также в консоли этого проекта. [Сервисы Apps Script](https://developers.google.com/apps-script/guides/services/advanced)
3. В свойствах скрипта задайте `GA4_EXPORT_SPREADSHEET_ID` со значением из адреса таблицы между `/d/` и `/edit`. Запустите `exportGa4Campaigns` вручную и подтвердите доступ. При первом запуске скрипт создаёт лист `ga4_campaigns`.
4. Для ежедневного обновления запустите `installCampaignExportTrigger` под тем же аккаунтом. Триггер выполняет экспорт в интервале с 08:00 до 09:00 по Москве. Повторный запуск установки из того же аккаунта использует существующий триггер. [Триггеры Apps Script](https://developers.google.com/apps-script/guides/triggers/installable)
5. Когда в листе появится хотя бы одна строка данных под заголовками, подключите его к DataLens через Google Sheets. [Ограничения подключения](https://yandex.cloud/ru/docs/datalens/operations/connection/create-google-sheets#restrictions)

Скрипт целиком обновляет столбцы A–E листа `ga4_campaigns`. Храните ручные данные в другом листе. Строки заменяются одним атомарным вызовом Sheets API после загрузки всех страниц отчёта. Если GA4 вернёт пустой результат, останутся заголовки. При ошибке выгрузки предыдущий снимок сохраняется. Лист `leads` не используется. [Атомарность batchUpdate](https://developers.google.com/workspace/sheets/api/reference/rest/v4/spreadsheets/batchUpdate)

Локальная проверка с подменой сервисов запускается командой `node --test export.test.cjs` из этой папки. Для живой проверки вручную вызовите `exportGa4Campaigns` дважды и сравните число строк с отчётом по тому же периоду. Сразу после тестового перехода новые данные могут быть видны только в Realtime. [Актуальность данных GA4](https://support.google.com/analytics/answer/11198161)
