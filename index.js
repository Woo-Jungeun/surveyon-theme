/**
 * ==============================================================================
 * 설문온(SulmunOn) 공통 코어 컴포넌트 & 디자인 시스템 (surveyon-common)
 * ==============================================================================
 */

// 1. 공통 레이아웃 컴포넌트
export { default as AppLayout } from './components/common/layout/AppLayout.jsx';
export { default as PageContainer } from './components/common/layout/PageContainer.jsx';
export { default as PageHeader } from './components/common/layout/PageHeader.jsx';
export { default as PageFooter } from './components/common/layout/PageFooter.jsx';

// 2. 통합 사이드바
export { default as AppSidebar } from './components/common/sidebar/AppSidebar.jsx';
export { default as Sidebar } from './components/common/sidebar/Sidebar.jsx';

// 3. 전역 모달 & 로딩 스피너 (Context & Provider)
export { default as ModalProvider, modalContext } from './components/common/Modal.jsx';
export { default as LoadingProvider, loadingSpinnerContext } from './components/common/LoadingSpinner.jsx';

// 4. Redux Store & Auth
export { default as store } from './common/redux/store/Store.jsx';
export { persistor } from './common/redux/store/StorePersist.jsx';
export * as authActions from './common/redux/action/AuthAction.jsx';

// 5. 공통 API 클라이언트 & 인증 통신
export { default as api } from './common/queries/Api.js';
export { apiAxios, setCookie, getCookie, deleteCookie } from './config/axios/Axios.jsx';
export { MenuBarApi } from './common/queries/MenuBarApi.js';
export { LoginApi } from './common/queries/LoginApi.js';

// 6. 공통 유틸리티
export { AES256 } from './common/utils/AES256.js';
export * as Validation from './common/utils/Validation.jsx';
export * as SortComparers from './common/utils/SortComparers.js';

// 7. Kendo Grid 공통 컴포넌트 & 헬퍼
export { default as KendoGrid } from './components/kendo/KendoGrid.jsx';
export { default as KendoGridV2 } from './components/kendo/KendoGridV2.jsx';
export { default as KendoGridV3 } from './components/kendo/KendoGridV3.jsx';
export { default as GridData } from './components/common/grid/GridData.jsx';
export { default as ExcelColumnMenu } from './components/common/grid/ExcelColumnMenu.jsx';
export { default as GridDataCount } from './components/common/grid/GridDataCount.jsx';
