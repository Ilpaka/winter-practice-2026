# Лепесток 24 · Учебная практика по веб-аналитике

**Илья Панов** · 9/4-РПО-23/1 · ОП.03 · ТЗ № 08/2026

[Открыть сайт](https://lepestok24-practice.vercel.app/) · [Презентация PDF](<Защита учебной практики/zashchita.pdf>) · [Доклад](<Защита учебной практики/rech.md>) · [Скачать ZIP](<Защита учебной практики/lepestok24-sdacha.zip?raw=1>)

Для цветочной мастерской «Лепесток 24» я разработал сайт с каталогом и конструктором букетов. В проекте можно проследить путь посетителя от перехода по ссылке до отправки заявки и увидеть, из какого канала она пришла.

## Защита учебной практики

| Материал | Что внутри |
| --- | --- |
| [Бланк сдачи](<Защита учебной практики/kursovaya.md>) | Ссылки на проект, таблицу заявок, дашборд и воронку GA4 |
| [Презентация](<Защита учебной практики/zashchita.pdf>) и [текст выступления](<Защита учебной практики/rech.md>) | 12 слайдов и доклад примерно на 7 минут |
| [Описание работы](work/day-03/project/docs/opisanie.md) | Скриншоты сайта и сервисов, [схема передачи данных](work/day-03/project/docs/scheme.png) |
| [Аналитический отчёт](work/day-03/project/docs/report.md) | Результаты контрольных переходов и [протокол проверки](work/day-03/project/docs/acceptance.md) |

## Как проверить проект

1. Откройте [Telegram-бота](https://t.me/bcgameslot_game) и отправьте «УХОД» или «ОФИС». Первая команда ведёт к памятке по уходу за цветами, вторая — к условиям доставки в офис. [Ответы бота на скриншоте](work/day-03/project/docs/screenshots/telegram-live.jpg).
2. Перейдите по ссылке из ответа. В адресе страницы параметр `utm_content` показывает, какая команда привела посетителя на сайт. [Проверка обеих команд](work/day-03/project/docs/telegram-bot.md).
3. Посмотрите [воронку GA4](work/day-03/project/docs/screenshots/ga4-funnel-closed.jpg), [заявки в Google Sheets](work/day-03/project/docs/screenshots/leads-utm.jpg) и [дашборд DataLens](work/day-03/project/docs/screenshots/datalens.jpg). Скриншоты открываются без входа в сервисы.

## Отчёты по парам

| День | Пара 1 | Пара 2 | Пара 3 | Пара 4 |
| --- | --- | --- | --- | --- |
| 1 · Основы аналитики | [Просмотры и клики](work/day-01/pair-01/report-01.md) | [UTM-метки](work/day-01/pair-02/report-02.md) | [Настройка GA4](work/day-01/pair-03/report-03.md) | [Проверка Realtime](work/day-01/pair-04/report-04.md) |
| 2 · Заявки | [События сайта](work/day-02/pair-01/report-01.md) | [Приём и очистка](work/day-02/pair-02/report-02.md) | [Путь из соцсетей](work/day-02/pair-03/report-03.md) | [Сверка заявок](work/day-02/pair-04/report-04.md) |
| 3 · Лепесток 24 | [Разбор ТЗ](work/day-03/pair-01/REPORT.md) | [Маршрут посетителя](work/day-03/pair-02/REPORT.md) | [Переходы и аналитика](work/day-03/pair-03/REPORT.md) | [Форма заявки](work/day-03/pair-04/REPORT.md) |

[Все материалы сдачи](SDACHA.md) · [Исходники проекта](work/day-03/project/) · [Репозиторий сайта](https://github.com/Ilpaka/tz-08-cvetochnaya-masterskaya-lepestok24) · [Задания практики](materials/)
