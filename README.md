# 🚀 설문온(SulmunOn) 공통 스타터 킷 (`surveyon-common`)

> **설문온 4대 대메뉴 서비스의 테마, 공통 레이아웃 프레임, 사이드바, 전역 모달/로딩바, Redux Auth 스토어 및 Kendo UI 표준 규격을 완벽하게 제공하는 공통 라이브러리 패키지입니다.**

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

### 방법 A: 사내 Git을 통한 라이브러리 설치
새 프로젝트의 `package.json`에 등록하거나 터미널에서 설치:
```bash
npm install git+https://github.com/woojungeun97/surveyon-theme.git
```

### 방법 B: 로컬 폴더 직접 참조 (`package.json`)
```json
"dependencies": {
  "surveyon-common": "file:../surveyon-common"
}
```

---

## 2. Kendo UI 라이선스 활성화
1. 본 패키지의 `telerik-license.txt` 파일을 프로젝트 최상위 루트로 복사합니다.
2. 터미널에서 라이선스 활성화 명령 실행:
   ```bash
   npx kendo-ui-license activate
   ```

---

## 3. Vite 환경 설정 (`vite.config.js`)
로컬 개발 시 백엔드 API와의 CORS 문제 방지 및 `@/` 경로 별칭을 적용합니다:

```javascript
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    }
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
      }
    }
  }
});
```

---

## 4. 엔트리포인트 세팅 (`main.jsx` & `App.jsx`)

### 1) `main.jsx`
```jsx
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
      {/* 4대 서비스 키: 'hsrt' | 'dataManagement' | 'aiOpen' | 'fieldManagement' */}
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

## 6. 상세 종합 가이드 문서
더 자세한 4대 테마 색상 변수, 레이아웃 ID 규격, Kendo 세부 설정은 본 패키지에 포함된 **`THEME_DEVELOPMENT_GUIDE.md`** 문서를 참고하세요!
