# Project Foundation Handover

Tài liệu này tổng hợp trạng thái feature `001-project-foundation`, kiến trúc hiện tại và
cách vận hành project sau khi feature `002-remove-automated-tests` hoàn tất.

## 1. Trạng thái feature 001

`specs/001-project-foundation/tasks.md` hiện có:

| Trạng thái checkbox | Số lượng |
|--------------------|---------:|
| Tổng task | 77 |
| Đã tick `[X]` | 54 |
| Chưa tick `[ ]` | 23 |

Không nên triển khai nguyên văn 23 task cũ. Feature 001 được tạo dưới chính sách bắt buộc
automated tests, còn Constitution 2.0.0 và feature 002 đã chuyển project sang manual
verification và xóa toàn bộ test infrastructure.

### 1.1 Đã có code nhưng checkbox 001 chưa cập nhật

| Task | Trạng thái thực tế |
|------|--------------------|
| T053 | API đã có Joi multi-error reporting, mô tả expected shape và che giá trị secret trong `apps/api/src/platform/config/environment.schema.ts` |
| T054 | Web đã validate `NEXT_PUBLIC_API_BASE_URL` khi startup/build qua `apps/web/src/platform/http/environment.ts` và `apps/web/next.config.ts` |
| T066 | Product UI đã có initial error, retained-data error và Retry trong `apps/web/src/features/products/components/product-list.tsx` |

Không sửa checkbox lịch sử chỉ để phản ánh code hiện tại; file 001 được giữ làm lịch sử
theo quyết định của feature 002.

### 1.2 Task cũ không còn được phép thực hiện

Các task sau yêu cầu tạo lại unit, integration, e2e, smoke, mock hoặc test CI:

- T051, T052, T055
- T060
- T065, T067
- T068, T069
- T072, T073

Chúng xung đột trực tiếp với Constitution 2.0.0. Nếu muốn đưa automated testing trở lại,
phải sửa Constitution, specification, plan và tasks trước; không được khôi phục riêng lẻ
các file test.

### 1.3 Implementation thực sự còn thiếu

| Task | Phần còn thiếu |
|------|----------------|
| T061 | Chưa có `apps/web/src/components/layout/sidebar.tsx` và `top-header.tsx` |
| T062 | Chưa có responsive `dashboard-shell.tsx` |
| T063 | Chưa có dashboard layout/page composition, breadcrumb và route shell hoàn chỉnh |
| T074 | Chưa có ADR `docs/adr/0001-modular-monolith-pnpm-workspace.md` |

Đây là nhóm có thể tạo feature mới để tiếp tục triển khai mà không vi phạm chính sách
manual verification.

### 1.4 Task đã làm một phần hoặc cần viết lại

| Task | Đánh giá hiện tại |
|------|-------------------|
| T064 | Viewport verification vẫn hữu ích, nhưng phải đổi từ integration test sang manual checks tại 360/768/1024/1440px sau khi hoàn thành dashboard shell |
| T070 | ESLint đã chặn `any`, non-null assertion, unsafe assignment/cast; chưa có đầy đủ rule kiến trúc cho direct Axios import, persistence import, SCSS/CSS Modules và contracts boundary |
| T071 | Frozen install, migration status, lint, typecheck và build vẫn hợp lệ; phần chạy test suite phải bị loại |
| T075 | Root `README.md` đã có setup/run/manual guidance; tiêu chí cũ yêu cầu test command không còn hợp lệ và setup-duration evidence chưa nằm trong README |
| T076 | Plan/spec/contracts 001 là lịch sử và vẫn mô tả chính sách test cũ; feature 002 chủ động không rewrite chúng |
| T077 | Dependency cleanup và phần lớn runtime verification đã làm ở feature 002; clean-clone 15-minute acceptance cần được định nghĩa lại nếu vẫn muốn đo |

### 1.5 Đề xuất phần việc tiếp theo

Nếu tiếp tục foundation, nên tạo một feature mới thay vì sửa trực tiếp lịch sử 001:

1. Dashboard shell: thay thế T061–T064 bằng implementation và manual responsive checks.
2. Architecture guardrails: hoàn tất phần còn lại của T070 bằng lint rules, không thêm test.
3. ADR: thực hiện T074.
4. Clean-start verification: viết lại T071/T075/T077 theo lint, typecheck, build và manual
   verification.

## 2. Backend hiện tại

Backend nằm trong `apps/api` và dùng:

- Node.js 24.18.0
- TypeScript 5.9.3 strict mode
- NestJS 11
- TypeORM với PostgreSQL
- Joi cho environment validation
- Pino cho structured logging
- Helmet, exact-origin CORS và in-memory throttling
- Swagger/OpenAPI 3.1

### 2.1 Cấu trúc

```text
apps/api/src/
├── app.module.ts
├── main.ts
├── modules/products/
│   ├── api/
│   ├── application/
│   ├── domain/
│   └── infrastructure/
└── platform/
    ├── config/
    ├── database/
    ├── health/
    ├── http/
    ├── logging/
    └── security/
```

### 2.2 Chức năng

- `GET /api/v1/products`
  - page/limit server-side;
  - search theo name hoặc SKU;
  - filter `ACTIVE|INACTIVE`;
  - sort theo field được allowlist;
  - response `{ data, meta }`.
- `GET /api/v1/health`
  - HTTP 200 khi application và PostgreSQL healthy;
  - HTTP 503 `DATABASE_UNAVAILABLE` khi database unavailable.
- `/docs` cung cấp Swagger UI.
- `/docs-json` cung cấp OpenAPI JSON.
- Mọi request có `X-Request-ID` và structured log tương ứng.
- API errors dùng envelope chung gồm status code, code, message, errors, path, request ID
  và timestamp.

### 2.3 Environment

API đọc `.env` ở root. Các biến chính:

- `NODE_ENV`
- `API_PORT`
- `CORS_ORIGINS`
- `DATABASE_HOST`, `DATABASE_PORT`, `DATABASE_NAME`
- `DATABASE_USER`, `DATABASE_PASSWORD`, `DATABASE_SSL`
- `POSTGRES_HOST_PORT`
- `LOG_LEVEL`
- `RATE_LIMIT_TTL_MS`, `RATE_LIMIT_LIMIT`

Giá trị thiếu hoặc sai làm startup dừng trước readiness và không log giá trị secret.

## 3. Frontend hiện tại

Frontend nằm trong `apps/web` và dùng:

- Next.js 16 App Router
- React 19
- Ant Design 6
- Tailwind CSS cho layout/spacing
- Axios cho HTTP transport
- TanStack Query cho server state, loading, caching và retry

### 3.1 Cấu trúc

```text
apps/web/src/
├── app/
│   ├── layout.tsx
│   ├── page.tsx
│   ├── providers.tsx
│   └── (dashboard)/products/page.tsx
├── features/products/
│   ├── api/
│   ├── components/
│   ├── hooks/
│   └── types/
└── platform/http/
```

### 3.2 Chức năng

- Route Products tại `/products`.
- Bảng Ant Design lấy dữ liệu thật từ API.
- Có pagination, page size, search, status filter và sorting.
- Page/page-size/search/filter tạo server request mới.
- Initial failure hiển thị `Products are unavailable` và Retry.
- Later-page failure giữ dữ liệu cũ, hiển thị `Could not update products` và Retry.
- `NEXT_PUBLIC_API_BASE_URL` phải là URL HTTP(S) tuyệt đối kết thúc bằng `/api/v1`.

### 3.3 Phần UI còn thiếu

Dashboard shell hoàn chỉnh chưa được làm:

- collapsible sidebar;
- top header;
- breadcrumb;
- route-aware navigation;
- dashboard layout dùng chung.

Trang Products hiện hoạt động độc lập với heading và responsive content container.

## 4. Database hiện tại

Database là PostgreSQL 18.4 chạy bằng Docker Compose.

### 4.1 Schema và migration

- TypeORM synchronization luôn tắt.
- Migration:
  `apps/api/src/platform/database/migrations/202607300001-create-products.ts`.
- Bảng `products` có UUID, unique SKU, name, decimal price, currency, status và timestamps.
- Có constraints và indexes phục vụ uniqueness, validation, pagination, filter và search.

### 4.2 Seed

```bash
pnpm db:seed
```

- Seed 25 sản phẩm canonical từ `TRAIN-001` đến `TRAIN-025`.
- 23 sản phẩm ACTIVE và 2 sản phẩm INACTIVE.
- Seed theo SKU và có thể chạy lại mà không tạo duplicate.
- Seed vẫn giữ các row không thuộc canonical set.

### 4.3 Các lệnh database

```bash
pnpm db:start
pnpm db:stop
pnpm db:migrate
pnpm db:migrate:show
pnpm db:seed
```

Lệnh phá dữ liệu:

```bash
pnpm db:reset
```

`db:reset` xóa named volume và toàn bộ local database data. Không dùng trong startup hằng
ngày.

## 5. Docker setup

File Compose: `infra/docker/compose.yaml`.

```text
Service: postgres
Image: postgres:18.4-bookworm
Container port: 5432
Host port: ${POSTGRES_HOST_PORT}
Volume: postgres_data -> /var/lib/postgresql
Health check: pg_isready
Restart policy: unless-stopped
```

`pnpm db:start` chạy Compose với root `.env`, tạo container/network nếu chưa có và chờ
PostgreSQL healthy.

`pnpm db:stop` xóa container và network nhưng giữ `postgres_data`, nên dữ liệu vẫn còn khi
khởi động lại.

Sau khi Docker Desktop khởi động, policy `unless-stopped` có thể tự chạy lại container.
Tuy nhiên vẫn nên chạy `pnpm db:start`; lệnh này idempotent và đảm bảo database đã healthy
trước khi chạy API.

## 6. Chạy project lần đầu

Từ repository root:

```bash
cd /Users/asim/Desktop/Shopping/marketplace-training
source /Users/asim/.nvm/nvm.sh
nvm use 24.18.0
corepack enable
```

Chỉ tạo environment files nếu chúng chưa tồn tại:

```bash
[ -f .env ] || cp .env.example .env
[ -f apps/web/.env.local ] || \
  cp apps/web/.env.local.example apps/web/.env.local
```

Đổi local database password trong `.env`, sau đó:

```bash
pnpm install --frozen-lockfile
pnpm db:start
pnpm db:migrate
pnpm db:seed
pnpm dev
```

`pnpm dev` chạy API và Web cùng lúc nhưng không tự start/migrate/seed database.

## 7. Chạy lại sau khi bật máy

1. Mở Docker Desktop và chờ Docker Engine sẵn sàng.
2. Mở terminal tại project.
3. Kích hoạt đúng Node.
4. Đảm bảo database healthy.
5. Chạy migration, seed idempotent và hai application.

```bash
cd /Users/asim/Desktop/Shopping/marketplace-training
source /Users/asim/.nvm/nvm.sh
nvm use 24.18.0
pnpm db:start
pnpm db:migrate
pnpm db:seed
pnpm dev
```

`pnpm db:seed` có thể bỏ qua hằng ngày nếu dữ liệu đã có, nhưng chạy lại vẫn an toàn.

Các địa chỉ:

| Thành phần | URL |
|------------|-----|
| Web Products | `http://localhost:3000/products` |
| API Products | `http://localhost:3001/api/v1/products` |
| API Health | `http://localhost:3001/api/v1/health` |
| Swagger UI | `http://localhost:3001/docs` |
| OpenAPI JSON | `http://localhost:3001/docs-json` |

## 8. Dừng project

Trong terminal đang chạy `pnpm dev`, nhấn Ctrl+C.

Có thể giữ PostgreSQL chạy cho lần sau. Nếu muốn dừng container nhưng giữ dữ liệu:

```bash
pnpm db:stop
```

Lần sau chạy lại `pnpm db:start`; named volume sẽ được mount lại.

## 9. Quality gates hiện tại

```bash
pnpm lint
pnpm typecheck
pnpm build
```

Manual verification chi tiết:

```text
specs/002-remove-automated-tests/quickstart.md
```

Project không còn automated test commands hoặc test-only infrastructure.

## 10. Known issue

`apps/api/package.json` hiện có:

```text
"start": "node dist/main.js"
```

Nest build thực tế sinh `apps/api/dist/src/main.js`, nên API production `start` script
đang trỏ sai path. Development flow `pnpm dev` không bị ảnh hưởng.

Nếu cần chạy built API trước khi task sửa path được duyệt:

```bash
node apps/api/dist/src/main.js
```

Không nên sửa lỗi này âm thầm trong feature cleanup; hãy tạo task riêng để thay đổi và
manual-verify production start behavior.
