# Sportnovation

Англоязычная энциклопедия спортивной науки на Astro и TypeScript. Первая версия подготовлена для локального просмотра. 29 материалов в восьми разделах, включая семь тестов и два калькулятора. Сборка содержит 48 HTML-страниц. Из них 46 предназначены для включения в поисковые индексы.

## Открыть на компьютере

Адрес работающего предпросмотра — [127.0.0.1:4321](http://127.0.0.1:4321/). Прямые ссылки на [каталог тестов](http://127.0.0.1:4321/testing/), [пример протокола](http://127.0.0.1:4321/testing/knee-to-wall-test/), [калькуляторы](http://127.0.0.1:4321/tools/), [robots.txt](http://127.0.0.1:4321/robots.txt) и [sitemap.xml](http://127.0.0.1:4321/sitemap.xml).

Для повторного запуска из папки проекта нужны Node.js 22.19+ и npm. Команды приведены для терминала macOS.

```sh
cd /Users/konstantin.piskunov/Documents/Athorix/sportnovation.com
npm ci
npm run build
npm run preview
```

Если зависимости и dist уже на месте, достаточно последней команды. Чтобы изменить порт, используйте PORT=4325 npm run preview. Сервер привязан к 127.0.0.1 и добавляет X-Robots-Tag с noindex только к локальным HTTP-ответам. Остановка в текущем терминале — Ctrl+C. Для редактирования с автоматическим обновлением запустите npm run dev на свободном порту.

## Проверки

```sh
npm run check
npm run lint
npm run build
npm run verify
```

Для браузерной проверки запустить npm run preview и выполнить npm run test:browser в другом терминале. Нужен установленный Google Chrome. PREVIEW_URL позволяет выбрать другой локальный адрес. Статический аудит использует Python 3 из стандартной поставки среды и читает файлы dist. Итоги первого прогона находятся в [отчёте о проверке](docs/quality.md).

## Контент и исходники

| Где | Что менять |
| --- | --- |
| content/en/library.json | Статьи, протоколы и упражнения |
| content/en/tools.json | Описания, примеры и ограничения калькуляторов |
| content/en/sources.json, entities.json | Проверяемые источники и таксономия |
| src/lib/catalog.ts | Хабы, категории, связи и сборка набора публичных маршрутов |
| site.config.json | Публичный origin и язык |
| src/pages, src/components | Шаблоны и интерфейс |
| src/styles/site.css, public/media | Визуальный стиль и изображения |
| dist | Готовые к размещению файлы |

## Выкладка после одобрения владельцем

1. Выбрать статический хостинг с HTTPS, поддержкой directory index, постоянных перенаправлений и собственной страницы ошибки. Для CI задать установку npm ci, сборку npm run build и выходной каталог dist. Для самостоятельного сервера собрать и разместить **содержимое dist** в новом каталоге релиза. Корень раздачи должен содержать index.html, robots.txt и sitemap.xml. Node.js в процессе раздачи не требуется.
2. На выбранном хостинге указать основной адрес https://sportnovation.com. После согласования привязать домен и TLS. Запросы к HTTP, www и адресам с index.html перенаправлять кодом 301 на соответствующую каноническую страницу. Настроить HTML-страницу 404.html с кодом HTTP 404 для неизвестных маршрутов. Отключить SPA fallback на главную.
3. Отдавать _astro по именам с хешем и длительным кешем. Для HTML, robots.txt, sitemap.xml и изображений с постоянным именем предусмотреть перепроверку кеша при обновлении. Публиковать атомарно и хранить предыдущий релиз для отката. Локальный scripts/serve.mjs предназначен для просмотра владельцем.
4. На публичном домене проверить /, /testing/, /testing/knee-to-wall-test/, /tools/asymmetry-calculator/, /robots.txt, /sitemap.xml, вымышленный адрес и HTTP-заголовки. Публичная индексируемая страница должна возвращать 200, свой canonical и не содержать общего заголовка noindex. Сравнить фактические canonical с sitemap и проверить, что поисковые роботы могут загрузить CSS, шрифты и изображения. Хостинг и применимые условия обработки логов внести в Privacy.

## Google Search Console и Bing Webmaster Tools

После публикации владелец может подтвердить весь домен методом DNS в Google Search Console либо подтвердить URL-prefix с помощью HTML-тега. Для варианта с метатегом записать выданное значение в PUBLIC_GOOGLE_SITE_VERIFICATION в .env.local или переменные сборки и пересобрать сайт. В Bing доступен импорт подтверждённого ресурса Google либо собственное подтверждение. Для HTML-тега Bing предусмотрен PUBLIC_BING_SITE_VERIFICATION. Передаются значения атрибута content, без HTML. До получения реального токена соответствующий тег отсутствует.

Отправить **https://sportnovation.com/sitemap.xml** в раздел Sitemaps каждого подтверждённого ресурса. Через URL Inspection проверить главную, протокол и калькулятор. После начала обхода смотреть причины исключений, выбранные поисковиком canonical и ошибки получения карты. Добавление карты сообщает об адресах, а решение об индексации принимает поисковик. [Google Search Console](https://search.google.com/search-console/) · [Google о картах сайта](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap) · [Bing Webmaster Tools](https://www.bing.com/webmasters/) · [Bing о подтверждении сайта](https://www.bing.com/webmasters/help/add-and-verify-site-12184f8b)

## Проектные материалы

[Исследование конкурентов](docs/seo/competitor-research.md) · [Сравнение трафика](docs/seo/traffic-analysis.md) · [Семантическая карта](docs/seo/keyword-clusters.md) · [План 100 страниц](docs/seo/content-plan.md) · [Архитектура сайта](docs/seo/site-architecture.md) · [Модель данных](docs/product/content-model.md) · [Дизайн-система](docs/design/design-system.md) · [Техническая архитектура](docs/architecture/technical-architecture.md) · [План выпуска](docs/roadmap.md)
