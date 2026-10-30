# ============================================================
# Grad_Project_FE — 빌드 후 nginx로 정적 파일 제공
#   1단계(build): Node로 vite build → dist/ 생성 (.env.production 값 사용)
#   2단계(run)  : 가벼운 nginx 이미지에 dist/만 복사
# ============================================================
FROM node:22-alpine AS build
WORKDIR /app

# 의존성 설치 (package-lock.json 기준으로 정확히 같은 버전 설치)
COPY package.json package-lock.json ./
RUN npm ci

# 소스 복사 후 빌드
COPY . .
RUN npm run build

FROM nginx:stable-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80