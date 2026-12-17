# Зимняя академия · День 01 · Пара 03

**Название веб-потока**

GA4 Lab

**Ресурс**

Winter Post

**Тип потока**

Web

**URL**

https://example.com (временный адрес в настройках)

**Measurement ID**

G-0R3YHHTF71

**Идентификатор из команды config**

G-0R3YHHTF71 (в учебном варианте `gtag.js` ниже)

**Какие данные удалось проверить и чего не хватает для подтверждения просмотра?**

В Comet в ресурсе Winter Post открыт список «Администратор → Потоки данных» и проверена карточка сохранённого веб-потока GA4 Lab. В ней указан временный URL `https://example.com`, улучшенная статистика включена. Числовой Stream ID `16556811216` служит номером потока; в тег подставляется Measurement ID с префиксом `G-`.

Обе ссылки из [отчёта второй пары](../../pair-02/report-02.md) ведут на один сайт. Источники различаются по `utm_source`, поэтому для Home, About и Contacts достаточно одного веб-потока.

В «Установке вручную» выбрал идентификатор назначения `G-0R3YHHTF71` в варианте «Только теги Google». В выданном Google фрагменте этот ID совпал с `id` загрузчика `gtm.js`. Отдельной команды `config` в этом фрагменте нет. Чтобы выполнить сверку в формате задания, подготовил учебный вариант по [документации Google для gtag.js](https://developers.google.com/tag-platform/gtagjs/configure). В нём ID карточки совпадает с параметром `id` загрузчика и вторым аргументом `gtag('config', …)`. Google помечает `config` устаревшим и рекомендует управлять назначениями через интерфейс тега.

Чтобы подтвердить сбор данных, после публикации нужно заменить временный URL на адрес сайта, установить один вариант тега на каждой из трёх страниц, выполнить контрольные переходы и увидеть `page_view` в отчёте реального времени. Стоит проверить отдельно Home, About и Contacts, а для переходов из Telegram и VK сверить `page_location` с адресом и UTM. Сайт ещё не опубликован и приём событий не проверен. Просмотр страницы сам по себе не подтверждает принятие заявки.

## Код для следующей пары

Ручная установка из GA4, вариант «Только теги Google»:

```html
<script async src="https://www.googletagmanager.com/gtm.js?id=G-0R3YHHTF71"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
</script>
```

Учебный вариант с явной командой `config`:

```html
<!-- Google tag (gtag.js) -->
<script async src="https://www.googletagmanager.com/gtag/js?id=G-0R3YHHTF71"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', 'G-0R3YHHTF71');
</script>
```
