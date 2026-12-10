# 🚀 설문온(SulmunOn) 공통 스타터 킷 (`surveyon-common`)

> **설문온 5대 대메뉴 서비스의 테마, 공통 레이아웃 프레임, 사이드바, 전역 모달/로딩바, Redux Auth 스토어 및 Kendo UI 표준 규격을 완벽하게 제공하는 공통 라이브러리 패키지입니다.**

---

## 📌 목차
1. [설치 및 패키지 설정](#1-설치-및-패키지-설정)
2. [Kendo UI 라이선스 활성화](#2-kendo-ui-라이선스-활성화)
3. [Vite 환경 설정 (`vite.config.js`)](#3-vite-환경-설정-viteconfigjs)
4. [엔트리포인트 세팅 (`main.jsx` & `App.jsx`)](#4-엔트리포인트-세팅-mainjsx--appjsx)
5. [단위 화면 개발 템플릿 (`PageContainer` & 버튼)](#5-단위-화면-개발-템플릿-pagecontainer--버튼)
6. [상세 종합 가이드 문서](#6-상세-종합-가이드-문서)

---

## 1. 설치 및 패키지 설정

### 1) 신규 프로젝트 생성 시 React 18 고정 (필수)
최신 Vite는 React 19를 기본 설치하므로, 반드시 React 18 버전으로 맞춰 설치합니다:
```bash
npm install react@^18.2.0 react-dom@^18.2.0
```

### 2) 사내 공용 J드라이브(로컬 Git)를 통한 공통 라이브러리 설치 및 업데이트
```powershell
# [초기 설치] 사내 J방 surveyon-theme.git 자동 펼침(_browse) 경로에서 로컬 node_modules로 복사 설치 (--install-links 필수)
npm install --install-links "file:J:/01. 각 부서 내 자료/15. 솔루션본부/Z. AI솔루션팀/프로젝트-설문온/Git/_browse/surveyon-theme/main"

# [업데이트 공지 수신 시] 기존 캐시 폴더 삭제 후 최신 파일 덮어쓰기 재설치
Remove-Item -Recurse -Force node_modules/surveyon-common -ErrorAction SilentlyContinue; npm install --install-links "file:J:/01. 각 부서 내 자료/15. 솔루션본부/Z. AI솔루션팀/프로젝트-설문온/Git/_browse/surveyon-theme/main"
```

---

## 2. Kendo UI 라이선스 활성화
1. 사내 공용 드라이브(J방) `J:\01. 각 부서 내 자료\15. 솔루션본부\Z. AI솔루션팀\KendoReact` 폴더에 있는 **`telerik-license.txt`** 파일을 프로젝트 최상위 루트(`package.json` 위치)에 복사해 넣습니다.
2. 터미널에서 라이선스 활성화 명령 실행 후 개발 서버 재시작:
   ```bash
   npx kendo-ui-license activate
   ```

---

## 3. Vite 환경 설정 (`vite.config.js`)
ESM 경로 별칭(`@`), React 훅 중복 방지(`dedupe`), `surveyon-common` 사전 번들 제외 및 CJS 하위 패키지 포함(`optimizeDeps`), 백엔드 CORS 프록시를 설정합니다:

```javascript
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath, URL } from 'node:url';

export default defineConfig({
  base: '/field_management/', // 담당 서비스 표준 베이스 경로 ('/survey_management/', '/data_status/', '/data_management/', '/ai_open_analysis/', '/field_management/')
  plugins: [react()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
    dedupe: ['react', 'react-dom', 'react-router-dom', 'react-redux'],
  },
  optimizeDeps: {
    exclude: ['surveyon-common'],
    include: [
      'prop-types',
      'crypto-js',
      'moment',
      'html2canvas',
      'axios',
      'react-cookie',
      'redux',
      'redux-persist',
      '@reduxjs/toolkit',
    ],
  },
  server: {
    port: 5173,
    proxy: {
      '^/APIs': {
        target: 'https://stest.hrc.kr',
        changeOrigin: true,
        secure: false,
      },
      '^/o': {
        target: 'https://stest.hrc.kr',
        changeOrigin: true,
        secure: false,
      },
      '/api': {
        target: 'https://hpropublic.hrcglobal.com',
        changeOrigin: true,
        secure: true,
      }
    }
  }
});
```

---

## 4. 엔트리포인트 세팅 (`main.jsx` & `App.jsx`)

### 1) `main.jsx`
```jsx
import '@progress/kendo-licensing';
import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { Provider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';
import { IntlProvider, LocalizationProvider, loadMessages } from '@progress/kendo-react-intl';
import { QueryClient, QueryClientProvider } from 'react-query';

import { store, persistor, ModalProvider, LoadingProvider } from 'surveyon-common';
import kendoLanguage from 'surveyon-common/config/kendo/language.json';
import App from './App';

// Kendo 기본 스타일(all.css)을 먼저 로드한 뒤 surveyon-theme.css를 import합니다.
import '@progress/kendo-theme-default/dist/all.css';
import 'surveyon-common/assets/css/surveyon-theme.css';

loadMessages(kendoLanguage, 'ko');
const queryClient = new QueryClient();

ReactDOM.createRoot(document.getElementById('root')).render(
  <Provider store={store}>
    <PersistGate persistor={persistor}>
      <LocalizationProvider language="ko">
        <IntlProvider locale="ko-KR">
          <LoadingProvider>
            <QueryClientProvider client={queryClient}>
              <BrowserRouter>
                <ModalProvider>
                  <App />
                </ModalProvider>
              </BrowserRouter>
            </QueryClientProvider>
          </LoadingProvider>
        </IntlProvider>
      </LocalizationProvider>
    </PersistGate>
  </Provider>
);
```

### 2) `App.jsx`
```jsx
import React from 'react';
import { Routes, Route } from 'react-router-dom';
import { AppLayout } from 'surveyon-common';
import MyScreenPage from './MyScreenPage';

function App() {
  return (
    <Routes>
      {/* 5대 서비스 키: 'surveyManagement' | 'hsrt' | 'dataManagement' | 'aiOpen' | 'fieldManagement' */}
      <Route element={<AppLayout service="dataManagement" />}>
        <Route path="/" element={<MyScreenPage />} />
        <Route path="/my_screen" element={<MyScreenPage />} />
      </Route>
    </Routes>
  );
}

export default App;
```

---

## 5. 단위 화면 개발 템플릿 (`PageContainer` & 버튼)

```jsx
import React, { useContext } from 'react';
import { PageContainer, modalContext } from 'surveyon-common';
import { Grid, GridColumn } from '@progress/kendo-react-grid';

const MyScreenPage = () => {
  const modal = useContext(modalContext);

  const handleSave = () => {
    modal.showAlert("알림", "저장되었습니다.");
  };

  return (
    <PageContainer
      title="신규 업무 화면"
      infoTooltip="이곳에서 신규 데이터를 조회하고 수정할 수 있습니다."
      onSearch={(keyword) => console.log('검색:', keyword)}
      onSave={handleSave}
      headerActions={
        <button type="button" className="cmn-btn cmn-btn-outline">
          + 신규 등록
        </button>
      }
    >
      {/* Kendo Grid (테마 호버/선택 색상이 자동으로 입혀짐) */}
      <div style={{ height: '100%', width: '100%' }}>
        <Grid data={[]} style={{ height: '100%' }}>
          <GridColumn field="id" title="번호" width="80px" />
          <GridColumn field="title" title="제목" />
          <GridColumn field="createdAt" title="등록일시" width="160px" />
        </Grid>
      </div>
    </PageContainer>
  );
};

export default MyScreenPage;
```

---

## 6. 상세 종합 가이드 문서 (읽는 순서)
0. **`SURVEYON_THEME_DESIGN_AND_GUIDE.md`**: 공통 테마·통합 사이드바 아키텍처 설계안, 새 프로젝트 생성부터 초기 설치까지 한 번에 끝내는 AI 프롬프트, 멀티 IIS 연동 및 협업 소통 가이드
1. **`DEVELOPER_QUICK_START.md`**: 5분 프로젝트 초기 세팅, 화면/버튼/API/모달 실전 템플릿 및 FAQ
2. **`AI_CODING_RULES.md`**: AI 코딩 에이전트(Cursor, Antigravity, Claude 등)용 필수 제약조건 지침서
3. **`THEME_DEVELOPMENT_GUIDE.md`**: 5대 대메뉴 테마 변수, 크롤링 표준 ID 전체 명세, Nginx 멀티서버 배포 아키텍처 레퍼런스
