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
export { default as SubSidebar, SURVEYON_SUB_SIDEBAR_PRESETS } from './components/common/layout/SubSidebar.jsx';
export { default as StandaloneLoginGate } from './components/common/layout/StandaloneLoginGate.jsx';

// 2. 통합 사이드바 & 프로젝트 선택/권한/대시보드 모달
export { default as AppSidebar } from './components/common/sidebar/AppSidebar.jsx';
export { default as Sidebar } from './components/common/sidebar/Sidebar.jsx';
export { default as ProjectSelectionModal } from './components/common/sidebar/modals/ProjectSelectionModal.jsx';
export { default as ProPermissionModal } from './components/common/sidebar/modals/ProPermissionModal.jsx';
export { default as NewDataModal } from './components/common/sidebar/modals/NewDataModal.jsx';
export { default as PageListPopup } from './components/common/sidebar/modals/PageListPopup.jsx';

// 2-1. 설문온 AI 챗봇 어시스턴트 (AppLayout에 기본 내장)
export { default as SurveyonAssistant, chatApi } from './components/assistant/index.js';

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
export { MainListApi, logProjectEnter, logMenuEnter, resolveMenuCodeFromPath } from './common/queries/MainListApi.js';
export { ProEnterApi } from './common/queries/ProEnterApi.js';
export { ProPermissionApi } from './common/queries/ProPermissionApi.js';
export { VariablePageApi } from './common/queries/VariablePageApi.js';

// 6. 공통 유틸리티
export { AES256 } from './common/utils/AES256.js';
export * as Validation from './common/utils/Validation.jsx';
export * as SortComparers from './common/utils/SortComparers.js';
export { sanitizeRichHtml, sanitizeCssText } from './common/utils/sanitizeHtml.js';

// 7. Kendo Grid 공통 컴포넌트 & 헬퍼
export { default as KendoGrid } from './components/kendo/KendoGrid.jsx';
export { default as KendoGridV2 } from './components/kendo/KendoGridV2.jsx';
export { default as KendoGridV3 } from './components/kendo/KendoGridV3.jsx';
export { default as GridData } from './components/common/grid/GridData.jsx';
export { default as ExcelColumnMenu } from './components/common/grid/ExcelColumnMenu.jsx';
export { default as GridDataCount } from './components/common/grid/GridDataCount.jsx';

// 8. Kendo Chart 공통 테마 래퍼 & 팔레트 훅
export {
    default as ThemedKendoChart,
    useSurveyonChartTheme,
    getSurveyonChartTheme,
    buildBrandChartPalette,
    SURVEYON_CHART_PALETTES,
    SURVEYON_CHART_FONT_FAMILY
} from './components/kendo/KendoChartTheme.jsx';
