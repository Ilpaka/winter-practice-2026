# Telegram-бот «Лепесток 24»

Бот отвечает в личном чате и ведёт на страницы мастерской. Команда `/start` и незнакомый текст показывают меню. Для прямого перехода к сценарию используются параметры `start=care` и `start=office` в ссылке `https://t.me/ИМЯ_БОТА`.

| Команда | Кнопка | Кампания и размещение |
| --- | --- | --- |
| `УХОД` или `/start care` | [Как ухаживать за букетом](https://lepestok24-practice.vercel.app/care.html?utm_source=telegram&utm_medium=social&utm_campaign=mothers_day_nov_2026&utm_content=bot_care&utm_term=not_set) | `mothers_day_nov_2026 / bot_care` |
| `ОФИС` или `/start office` | [Цветы для офиса](https://lepestok24-practice.vercel.app/delivery.html?utm_source=telegram&utm_medium=social&utm_campaign=office_flowers_2026&utm_content=bot_office&utm_term=not_set#office) | `office_flowers_2026 / bot_office` |

## Почему сменили канал

При попытке подключения через ManyChat открылся экран входа Instagram. Авторизация и подключение аккаунта не были завершены. Сообщения об ошибке сервиса на экране не появилось. Telegram выбран для демонстрации двух сценариев с размеченными переходами. Команды боту не требуют публикации Reel.

## Подключение и проверка

1. Создать отдельного учебного бота в [BotFather](https://t.me/BotFather). Сохранить выданный токен в защищённом месте.
2. Добавить в production-окружение Vercel переменную `TELEGRAM_WEBHOOK_SECRET` со случайным значением. [Допустимые символы описаны в Telegram Bot API](https://core.telegram.org/bots/api#setwebhook).
3. Опубликовать [функцию webhook](../api/telegram.js) и привязать к отдельному учебному боту через `setWebhook`. Передать URL `https://lepestok24-practice.vercel.app/api/telegram`, тот же `secret_token` и `allowed_updates: ["message"]`. Токен BotFather нужен для регистрации webhook и проверки `getWebhookInfo`. Сама функция передаёт `sendMessage` в ответе Telegram и не хранит токен. [Формат ответа](https://core.telegram.org/bots/api#making-requests-when-getting-updates)
4. Отправить `/start`, `УХОД` и `ОФИС` в личном чате. Проверить ответы, обе ссылки и метки, а затем открыть форму и сверить метки контрольной заявки в реестре. Успешный HTTP-ответ webhook подтверждает обработку запроса, а доставку сообщения нужно увидеть в чате.

Локальные проверки обработчика запускаются командой `node --test tests/telegram.test.mjs` из каталога проекта. Проверка публикации, регистрации webhook и живого ответа требует доступа к Telegram и Vercel. Функция не хранит сообщения и не пишет в реестр. Для одного входящего запроса она возвращает не более одного ответа. При повторной доставке одного обновления Telegram может показать повторный ответ.

## Живая проверка 18 декабря 2026 года

BotFather вернул лимит в 40 ботов. По согласованию подключён существующий [@bcgameslot_game](https://t.me/bcgameslot_game), который отображается под именем BC.Game. У бота не было webhook. После подключения Telegram подтвердил регистрацию адреса Vercel.

В личном чате `/start` показал обе кнопки. «УХОД» открыл памятку `/care.html` с `utm_content=bot_care`. «ОФИС» открыл раздел `/delivery.html#office` с `utm_content=bot_office`. На обеих страницах проверены все пять UTM-параметров. Новая заявка через эти кнопки не отправлялась.

![Ответы Telegram на обе команды](screenshots/telegram-live.jpg)
