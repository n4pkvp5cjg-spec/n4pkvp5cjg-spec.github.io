# 통사타임

2028 수능 통합사회를 타임라인 형식으로 공부하는 웹앱입니다. Next.js로 만들었고, 서버나 DB 없이 전부 정적 페이지로 빌드됩니다.

## 실행

```
npm install
npm run dev
```

## GitHub Pages 배포 (현재 운영)

소스는 `tongsa-time-src/`에 있고, 빌드 결과물(out)을 저장소 루트의 `tongsa-time/` 폴더에 커밋해
`https://n4pkvp5cjg-spec.github.io/tongsa-time/` 로 서빙한다. 저장소 루트의 `.nojekyll`이 `_next/`를 지켜 준다.

```
NEXT_PUBLIC_BASE_PATH=/tongsa-time NEXT_PUBLIC_SITE_URL=https://n4pkvp5cjg-spec.github.io/tongsa-time npm run build
rm -rf ../tongsa-time && cp -a out ../tongsa-time
```

환경 변수 없이 빌드하면 루트(/) 배포용으로 나온다.

## Vercel 배포

1. 이 폴더를 GitHub 저장소에 올립니다.
2. vercel.com → Add New → Project에서 저장소를 Import합니다.
3. Framework가 Next.js로 잡히면 설정을 바꾸지 말고 Deploy를 누릅니다. 환경 변수는 필요 없습니다.

이후 main에 push할 때마다 자동으로 다시 배포됩니다.

## 내용 추가

- `content/posts.ts`: 게시물, 답글, 퀴즈. 항목 하나를 추가하면 타임라인, 검색, 단원, 진도에 모두 반영됩니다. `**핵심어**`는 형광펜으로 표시되고 빈칸 모드에서 가려집니다.
- `content/authors.ts`: 계정
- `content/units.ts`: 단원 (2022 개정 교육과정 통합사회1·2)

퀴즈의 `answer`는 0부터 셉니다. 풀이 기록은 사용자의 브라우저(localStorage)에만 저장됩니다.
