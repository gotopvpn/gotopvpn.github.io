# TopVPN — статическая версия для Freenet

Это отдельная статическая информационная копия сайта. Она не содержит кабинета, регистрации, оплаты или административных страниц: основные действия ведут на `https://topvpn.site/`, а Telegram-приложение открывается по `https://t.me/GetTopVPN_bot/app`.

## Публикация

Имя ключа Freenet: `topvpn`. Это метка локального ключевого файла, а не публичный адрес сайта.

Ключ уже создан. Публичный contract key: `8cougM3kwBLofoGUviWkLeDBYBtPY6jhbCrR9DfoUnxM`.

Сайт опубликован в Freenet. Версия контракта: `1798538714`.

Локальный адрес на Mac (доступен, когда Freenet запущен):

```text
http://127.0.0.1:7509/v1/contract/web/8cougM3kwBLofoGUviWkLeDBYBtPY6jhbCrR9DfoUnxM/
```

Из корня репозитория, когда локальный Freenet запущен:

```sh
fdev website publish ./freenet-site/ --key topvpn
```

Для обновлений используйте `fdev website update ./freenet-site/ --key topvpn`.

Приватный ключ хранится на Mac в `~/Library/Application Support/freenet/website-keys/topvpn.toml`. Его нужно сохранить в надёжном месте: без него публикацию нельзя будет обновлять. Не добавляйте этот файл в Git.

Для внешнего доступа создай share link на `https://freenet.org/open/`, вставив туда локальный URL и выбрав вариант «Для всех». Для обновления публикации используй `fdev website update ./freenet-site/ --key topvpn`.

Перед публикацией проверьте архив: держим страницу компактной, не подключаем CDN и не размещаем пользовательские данные или секреты.
