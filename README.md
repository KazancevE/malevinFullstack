# Журнал работ

Внутренний инструмент для учёта выполненных работ на строительном объекте.

## Стек

| Слой | Технологии | Почему |
|---|---|---|
| Frontend | React 18, TypeScript, Vite, React Router, TanStack Query, CSS Modules | Требование задания + быстрый dev-сервер, изолированные стили без UI-kit |
| Backend | NestJS, TypeORM, class-validator | Структурированный REST API, валидация DTO, удобная работа с PostgreSQL |
| Database | PostgreSQL 16 | Надёжное хранение связанных данных (журнал ↔ справочник) |
| Infra | Docker Compose, nginx | Запуск одной командой, фронт проксирует `/api` на backend |

## Функциональность

- Журнал работ: список, добавление, редактирование, удаление
- Фильтрация: сегодня / неделя / месяц / диапазон дат
- Сортировка по дате (asc/desc)
- Справочник видов работ с CRUD
- Объём: число + единица измерения (м³, м², шт., п.м., т)
- Валидация обязательных полей на фронте и бэкенде

## Быстрый старт (Docker)

```bash
docker compose up --build
```

Приложение: [http://localhost:8080](http://localhost:8080)

API (через nginx): [http://localhost:8080/api/health](http://localhost:8080/api/health)

## Локальная разработка

### 1. PostgreSQL

```bash
docker compose up db -d
```

### 2. Backend

```bash
cd backend
cp .env.example .env
npm install
npm run start:dev
```

Backend: [http://localhost:3000/api](http://localhost:3000/api)

### 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend: [http://localhost:5173](http://localhost:5173) (прокси `/api` → backend)

## API

| Method | Endpoint | Описание |
|---|---|---|
| GET | `/api/work-logs` | Список записей (`sort`, `from`, `to`, `period`) |
| POST | `/api/work-logs` | Создание записи |
| PATCH | `/api/work-logs/:id` | Редактирование |
| DELETE | `/api/work-logs/:id` | Удаление |
| GET | `/api/work-types` | Список видов работ |
| POST | `/api/work-types` | Создание вида работ |
| PATCH | `/api/work-types/:id` | Редактирование |
| DELETE | `/api/work-types/:id` | Удаление (если не используется) |

При первом запуске backend автоматически заполняет справочник видами работ.

## Структура проекта

```
backend/     NestJS API + TypeORM
frontend/    React SPA
docker-compose.yml
```
