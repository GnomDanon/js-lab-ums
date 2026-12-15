# UMS · Управление учётной записью

Локальный учебный сервис на React, NestJS и PostgreSQL. Регистрация, вход по паролю, Google и passkey, профиль, смена почты и пароля, восстановление доступа. Интерфейс и API работают с одного адреса.

## Запуск

Нужны Docker с BuildKit, Docker Compose v2 и актуальный браузер. На первом запуске нужен интернет для образов и npm. Освободите порты 3000, 8090, 55432. Из корня репозитория выполните

```sh
cp .env.example .env
docker compose config -q
docker compose up -d --build --wait
docker compose ps
```

В PowerShell первая команда — `Copy-Item .env.example .env`. Не перезаписывайте уже настроенный файл. Без .env локальные параметры берутся из compose.yaml. Google необязателен. Пустой JWT_SECRET создаёт случайный ключ при каждом старте API. Для постоянного ключа впишите в .env результат `openssl rand -hex 32`. Не добавляйте его в Git.

| Сервис | Адрес и параметры |
|---|---|
| Приложение | http://localhost:3000 |
| Swagger UI | http://localhost:3000/api/docs |
| OpenAPI | http://localhost:3000/api/docs-json |
| Проверка API и БД | http://localhost:3000/api/health |
| Adminer | http://localhost:8090 · система PostgreSQL, сервер **db**, пользователь **ums**, пароль **ums_demo**, база **ums**. Отдельной учётной записи Adminer нет |
| PostgreSQL на хосте | localhost:55432 · база **ums**, пользователь **ums**, пароль **ums_demo** |
| В сети Compose | db:5432, backend:3100. Backend напрямую на хост не опубликован |

Открывайте именно **localhost**. Имя 127.0.0.1 меняет Origin, WebAuthn RP ID и область cookie.

Остановить контейнеры с сохранением данных можно через `docker compose down`. Для повторного запуска без интернета при готовых локальных образах выполните `docker compose up -d --no-build --pull never --wait`. Для диагностики проверьте `docker compose ps` и `docker compose logs --tail=80 backend`. **Полный сброс** удалит также все данные PostgreSQL, в том числе тестовую базу в этом томе. Только для такого сброса выполните `docker compose down -v`, затем запустите проект заново. Удалите устаревшие ключи localhost из менеджера ключей устройства отдельно.

## Настройка Google OAuth

1. Откройте [Google Cloud Console](https://console.cloud.google.com/), создайте или выберите проект. В Google Auth Platform откройте Branding, укажите название, почту поддержки и контакт разработчика.
2. В Audience выберите External для личных аккаунтов и режим Testing. В Test users добавьте используемый тестовый адрес. Для внутреннего приложения Workspace учитывайте ограничения домена. В Data Access разрешите базовые области openid, email и profile.
3. В Clients → Create client выберите Web application. Задайте локальное имя. Если консоль запрашивает JavaScript origins, укажите `http://localhost:3000`. В Authorized redirect URIs добавьте в точности **`http://localhost:3000/api/auth/google/callback`** без завершающего слеша.
4. Создайте клиент и сохраните Client ID и Client Secret в .env в полях GOOGLE_CLIENT_ID и GOOGLE_CLIENT_SECRET. Не помещайте секрет во frontend. Выполните `docker compose up -d --force-recreate --wait backend frontend`. Убедитесь, что браузеру и backend доступен интернет.
5. Нажмите Google на странице входа и выберите аккаунт с ещё не использованной почтой. Выйдите и повторите вход. Попытка отвязать единственный метод должна завершиться ошибкой. Для первого пароля в «Безопасности» подтвердите тот же Google-аккаунт и задайте пароль. После этого проверьте отвязку.
6. Для локального аккаунта с совпадающей почтой прямой вход Google должен отказать в автоматической привязке. Войдите по паролю, выберите «Привязать», подтвердите выбор у провайдера и проверьте повторный вход. Если Google уже связан с другим владельцем, операция отклоняется. Для ошибки redirect_uri_mismatch сверьте схему, порт и путь, для access_denied проверьте список Test users.

## Разработка и проверка

Node.js 24 и npm. В корне выполните `docker compose up -d --wait db`. Для запуска процессов вне Docker передайте им параметры из .env в окружении. Не запускайте Vite одновременно с контейнером frontend на том же порту. Команды для двух терминалов из корня

```sh
cd backend
npm ci --ignore-scripts
npm run generate
export DATABASE_URL=postgresql://ums:ums_demo@localhost:55432/ums
npm run migrate
npm run lint && npm run typecheck && npm run build
npm start
```

```sh
cd frontend
npm ci
npm run lint && npm run typecheck && npm run build
npm run dev
```

Для API-тестов нужна отдельная база с суффиксом _test. Команда createdb нужна один раз. Из корня

```sh
docker compose exec db createdb -U ums ums_test
cd backend
export DATABASE_URL=postgresql://ums:ums_demo@localhost:55432/ums_test
npm run migrate
npm test
```