# День 2 · Пара 3 · Instagram → материал → заявка

## Действия и данные

Подготовил [макет поста](post-mockup.html), [обложку](backend-guide.png), [тексты для ManyChat](messages.md) и [схему автоматизации](automation.md). Кнопка «Получить материал» ведёт на `guide.html` с четырьмя UTM. Ссылка с доменом сайта приведена в текстах сценария. В обеих строках тега на странице материала указан `G-0R3YHHTF71`.

[Страница материала и её скрипт](site/) опубликованы рядом с `contacts.html` сайта пары 2. В URL передаются все четыре метки. Форма, [приёмник](../pair-02/Code.gs) и лист `leads` из пары 2 принимают три поля UTM. `utm_content` остаётся параметром URL и отсутствует в скрытых полях формы и схеме реестра.

## Локальная проверка

| Участок | Полная ссылка | Ссылка без `utm_campaign` |
|---|---|---|
| Адрес материала | instagram / social / backend_guide / reel01 | instagram / social / отсутствует / reel01 |
| Адрес формы | Те же четыре значения | Параметр кампании отсутствует |
| Скрытые поля формы | instagram / social / backend_guide / поля `utm_content` нет | instagram / social / not_set / поля `utm_content` нет |
| Локальный реестр | instagram / social / backend_guide / столбца `utm_content` нет | instagram / social / not_set / столбца `utm_content` нет |

В браузере открыл локальный вариант ссылки, нажал кнопку материала, проверил скрытые поля и отправил учебный POST на локальный приёмник. Во втором проходе убрал только `utm_campaign`. `utm_source` и `utm_medium` сохранились в форме и реестре. `utm_content=reel01` остался виден в обоих URL.

## Проверка после публикации

Vercel развернул коммит `1ec1e32` со статусом Ready. Вручную открыл страницу материала по ссылке из сценария и нажал «Перейти к заявке». В URL формы сохранились `utm_source=instagram`, `utm_medium=social`, `utm_campaign=backend_guide` и `utm_content=reel01`. [Ссылка контрольного перехода](https://ga4-analytics-lab-black.vercel.app/guide.html?utm_source=instagram&utm_medium=social&utm_campaign=backend_guide&utm_content=reel01)

При этом ручном переходе в 19:33 МСК GA4 DebugView показал `cta_click` с `button_name=guide_to_form` и `page_section=backend_guide`.

Отправил учебную заявку `REQ-69DFA76B-50C3-40EF-91E4-E9B7391D73F9` по направлению `backend`. API Google Sheets подтвердил строку в `leads` с `instagram / social / backend_guide` и статусом `new`. В девяти столбцах реестра поля `utm_content` нет.

В варианте без `utm_campaign` параметр кампании отсутствовал и в URL формы после клика. Значение скрытого поля на опубликованной странице подтвердить не удалось. Подстановка `not_set` проверена локально.

## Приложения и ограничения

[Снимок макета](screens/01-post-mockup.png) и [локальная сверка меток](screens/02-utm-local.png) показывают материалы и результат двух контрольных маршрутов. Профиль ManyChat создан, Instagram пока не подключён. Публикация поста, Preview, Set Live, комментарий, ответ под постом и переход из Direct не проверены.
