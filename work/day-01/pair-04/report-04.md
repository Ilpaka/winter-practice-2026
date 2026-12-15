# Зимняя академия · 4 курс · День 01 · Пара 04

**Результат проверки**  
Подтверждено в Realtime

**Репозиторий сайта на GitHub**  
https://github.com/Ilpaka/ga4-analytics-lab

**Production URL**  
https://ga4-analytics-lab-black.vercel.app/

**Ссылка Telegram с метками**  
https://ga4-analytics-lab-black.vercel.app/?utm_source=telegram&utm_medium=social&utm_campaign=winter_post

**Ссылка VK с метками**  
https://ga4-analytics-lab-black.vercel.app/?utm_source=vk&utm_medium=social&utm_campaign=winter_post

**Проверка трёх файлов и ID**  
В index.html, about.html и contacts.html установлен gtag.js с одинаковым Measurement ID G-0R3YHHTF71, совпадающим с ID потока GA4 Lab. Изменения опубликованы Vercel.

**Что увидели в Realtime? Какие подтверждения отсутствуют?**  
Realtime: 1 активный пользователь за 30 минут; page_view — 5. Просмотры: Home — 3, About — 1, Contacts — 1. В Network для каждой страницы тег загружен со статусом 200, collect с page_view — 204.

**Что показала проверка? Если нашли ошибку, как изменился результат после исправления?**  
Изначально Comet подменял gtag.js блокировщиком, collect не появлялся. С разрешения временно добавлено исключение для учебного домена: после повторного маршрута появились collect и данные Realtime. Затем исключение удалено, блокировка восстановлена. URL потока изменён с example.com на production-домен Vercel.

**Дополнение к проверке**  
15.12.2026 около 20:48–20:50 МСК проверен маршрут по Telegram-ссылке: `/` → `/about.html` → `/contacts.html`. Ссылка VK подготовлена, но отдельное поступление трафика по ней в GA4 не проверено. На снимке настроек потока предупреждение показано до успешной проверки Realtime. На снимке сайта адресная строка не попала в кадр; постоянный домен виден на снимке деплоя Vercel.
