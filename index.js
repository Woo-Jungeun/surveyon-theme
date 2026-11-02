/**
 * ==============================================================================
 * 설문온(SulmunOn) 공통 코어 컴포넌트 & 디자인 시스템 (surveyon-common)
 * ==============================================================================
 */

// 1. 공통 레이아웃 컴포넌트
export { default as AppLayout } from './components/common/layout/AppLayout';
export { default as PageContainer } from './components/common/layout/PageContainer';
export { default as PageHeader } from './components/common/layout/PageHeader';
export { default as PageFooter } from './components/common/layout/PageFooter';

// 2. 통합 사이드바
export { default as AppSidebar } from './components/common/sidebar/AppSidebar';
export { default as Sidebar } from './components/common/sidebar/Sidebar';

// 3. 전역 모달 & 로딩 스피너 (Context & Provider)
export { default as ModalProvider, modalContext } from './components/common/Modal';
export { default as LoadingProvider, loadingSpinnerContext } from './components/common/LoadingSpinner';

// 4. Redux Store & Auth
export { default as store } from './common/redux/store/Store';
export { persistor } from './common/redux/store/StorePersist';
export * as authActions from './common/redux/action/AuthAction';

// 5. 공통 API 클라이언트 & 인증 통신
export { default as api } from './common/queries/Api';
export { apiAxios, setCookie, getCookie, deleteCookie } from './config/axios/Axios';
export { MenuBarApi } from './common/queries/MenuBarApi';
export { LoginApi } from './common/queries/LoginApi';

// 6. 공통 유틸리티
export { AES256 } from './common/utils/AES256';
export { default as Validation } from './common/utils/Validation';
export { SortComparers } from './common/utils/SortComparers';
