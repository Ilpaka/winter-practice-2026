# Зимняя академия · 4 курс · День 01 · Пара 02

**Ссылка Telegram**  
https://example.com/?utm_source=telegram&utm_medium=social&utm_campaign=winter_post

**Ссылка VK**  
https://example.com/?utm_source=vk&utm_medium=social&utm_campaign=winter_post

**Что сохранилось при переходе и как вы устранили потерю источника?**  
Проверены все шесть строк fixed.csv. A: Telegram → telegram. B: utm_sorce → utm_source. C: метки перенесены из фрагмента в строку запроса после ?. D: добавлен & перед utm_medium. E: winter__post → winter_post. F: удалён повторный utm_source=telegram, оставлен vk.

В Comet у реального запроса документа pair-02.html в Network → Headers в Request URL были три UTM-параметра, а #evidence в запрос не попал. В Payload подтверждены utm_source=vk, utm_medium=social и utm_campaign=winter_post.

На стенде после входа по A и перехода к /programma.html в Elements обнаружено скрытое поле input[name="utm_source"] со значением telegram. В заявке сохранилась строка test-01 / telegram / social / winter_post (source.png). Внутренний адрес без UTM сам по себе не означает потери: стенд читает метки при входе и восстанавливает скрытые поля из памяти вкладки, используя sessionStorage, когда оно доступно.

Для контроля в ссылке B на стенде временно заменил utm_source на utm_sorce. Источник пропал при разборе входной ссылки, ещё до внутреннего перехода. После сохранения получилась строка test-01 / (not set) / social / winter_post (missing.png). После возврата utm_source повторил вход, переход и сохранение. В скрытом поле появился vk, а в заявке — test-01 / vk / social / winter_post. В fixed.csv оставлен исправленный адрес. Метка описывает публикацию, для которой создана ссылка, даже если ссылку переслали в другое приложение.
