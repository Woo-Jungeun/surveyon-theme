import React, { useState, useCallback } from 'react';
import { LogIn, User, Lock, Eye, EyeOff, MonitorPlay, ShieldCheck, AlertCircle } from 'lucide-react';
import { LoginApi } from '../../../common/queries/LoginApi.js';

const SERVICE_LABEL_MAP = {
    hsrt: 'H-SRT',
    dataManagement: '데이터관리',
    aiOpen: 'AI 오픈분석',
    aiOpenAnalysis: 'AI 오픈분석',
    fieldManagement: '실사관리',
    surveyManagement: '설문관리',
    surveyCreation: '설문관리',
};

/**
 * 로컬 단독 개발 환경(localhost / 127.0.0.1) 전용 내장 로그인 게이트
 * - 담당자별 분리 프로젝트에는 별도 /login 페이지가 없으므로, 미로그인 상태에서 <AppLayout>이 자동으로 표시합니다.
 * - vite.config.js 프록시(^/APIs -> https://stest.hrc.kr)를 통해 실제 설문온 계정 인증 토큰(TOKEN / X-Auth-Token)과
 *   조사 선택 팝업(ProjectSelectionModal) 연동을 즉시 활성화합니다.
 */
const StandaloneLoginGate = ({
    service = 'hsrt',
    resolvedTheme = 'hsrt',
    onPreviewBypass,
}) => {
    const initialSavedId = typeof window !== 'undefined' ? (localStorage.getItem('savedId') || '') : '';
    const [userId, setUserId] = useState(initialSavedId);
    const [password, setPassword] = useState('');
    const [saveId, setSaveId] = useState(Boolean(initialSavedId));
    const [showPassword, setShowPassword] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');

    const { loginMutation } = LoginApi();
    const isLoading = Boolean(loginMutation?.isLoading);
    const serviceLabel = SERVICE_LABEL_MAP[service] || '설문온 서비스';

    const handleToggleSaveId = useCallback((e) => {
        const checked = e.target.checked;
        setSaveId(checked);
        if (!checked && typeof window !== 'undefined') {
            localStorage.removeItem('savedId');
        }
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setErrorMessage('');

        const trimmedUser = String(userId || '').trim();
        if (!trimmedUser) {
            setErrorMessage('설문온 아이디를 입력해 주세요.');
            return;
        }
        if (!password) {
            setErrorMessage('비밀번호를 입력해 주세요.');
            return;
        }

        try {
            const res = await loginMutation.mutateAsync({
                user: trimmedUser,
                pass: password,
                stayOnCurrentPage: true,
            });

            const isSuccess = String(res?.success) === '777' || Boolean(res?.token || res?.Token || res?.loginkey);
            if (isSuccess) {
                if (typeof window !== 'undefined') {
                    if (saveId) {
                        localStorage.setItem('savedId', trimmedUser);
                    } else {
                        localStorage.removeItem('savedId');
                    }
                }
            } else {
                setErrorMessage(
                    res?.resultjson?.errorcontent ||
                    res?.message ||
                    '아이디 또는 비밀번호를 다시 확인해 주세요.'
                );
            }
        } catch (err) {
            const status = err?.response?.status;
            if (status === 404 || status === 502 || status === 504) {
                setErrorMessage(
                    `로그인 서버 연결에 실패했습니다 (HTTP ${status}). vite.config.js의 '^/APIs' 프록시(https://stest.hrc.kr) 설정을 확인해 주세요.`
                );
            } else {
                setErrorMessage('네트워크 오류가 발생했습니다. 사내망 연결 및 vite.config.js 프록시 설정을 확인해 주세요.');
            }
        }
    };

    return (
        <div
            id="standalone-login-gate"
            className="standalone-login-gate"
            data-theme={resolvedTheme}
        >
            <div className="standalone-login-card">
                <div className="standalone-login-badge-row">
                    <span className="standalone-login-service-badge">
                        <ShieldCheck size={14} />
                        {serviceLabel} · 로컬 개발 인증
                    </span>
                    <span className="standalone-login-host-tag">localhost</span>
                </div>

                <div className="standalone-login-header">
                    <div className="standalone-login-brand">
                        <span className="standalone-login-brand-mark">ON</span>
                        <div className="standalone-login-brand-texts">
                            <h1 className="standalone-login-title">설문온 개발 환경 로그인</h1>
                            <p className="standalone-login-subtitle">
                                단독 프로젝트 개발 시 설문온 계정으로 로그인하면 실제 인증 토큰과 조사(프로젝트) 선택 연동이 바로 적용됩니다.
                            </p>
                        </div>
                    </div>
                </div>

                {errorMessage && (
                    <div className="standalone-login-error" role="alert">
                        <AlertCircle size={16} className="standalone-login-error-icon" />
                        <span>{errorMessage}</span>
                    </div>
                )}

                <form className="standalone-login-form" onSubmit={handleSubmit}>
                    <div className="standalone-login-field">
                        <label htmlFor="standalone-login-user" className="standalone-login-label">
                            아이디
                        </label>
                        <div className="standalone-login-input-wrap">
                            <User size={16} className="standalone-login-input-icon" />
                            <input
                                id="standalone-login-user"
                                type="text"
                                className="standalone-login-input"
                                placeholder="설문온 아이디 입력"
                                autoComplete="username"
                                value={userId}
                                onChange={(e) => setUserId(e.target.value)}
                                disabled={isLoading}
                            />
                        </div>
                    </div>

                    <div className="standalone-login-field">
                        <label htmlFor="standalone-login-pass" className="standalone-login-label">
                            비밀번호
                        </label>
                        <div className="standalone-login-input-wrap">
                            <Lock size={16} className="standalone-login-input-icon" />
                            <input
                                id="standalone-login-pass"
                                type={showPassword ? 'text' : 'password'}
                                className="standalone-login-input has-toggle"
                                placeholder="비밀번호 입력"
                                autoComplete="current-password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                disabled={isLoading}
                            />
                            <button
                                type="button"
                                className="standalone-login-pw-toggle"
                                onClick={() => setShowPassword((prev) => !prev)}
                                tabIndex={-1}
                                aria-label={showPassword ? '비밀번호 숨기기' : '비밀번호 보기'}
                            >
                                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                            </button>
                        </div>
                    </div>

                    <div className="standalone-login-options">
                        <label className="standalone-login-remember">
                            <input
                                id="standalone-login-save-id"
                                type="checkbox"
                                checked={saveId}
                                onChange={handleToggleSaveId}
                            />
                            <span>아이디 저장</span>
                        </label>
                        <span className="standalone-login-hint">운영 배포 시에는 메인 로그인 세션이 자동 공유됩니다</span>
                    </div>

                    <button
                        id="btn-standalone-login-submit"
                        type="submit"
                        className="cmn-btn cmn-btn-primary standalone-login-submit"
                        disabled={isLoading}
                    >
                        <LogIn size={16} />
                        <span>{isLoading ? '로그인 중...' : '설문온 계정으로 로그인'}</span>
                    </button>
                </form>

                {onPreviewBypass && (
                    <div className="standalone-login-bypass-area">
                        <div className="standalone-login-divider">
                            <span>또는 오프라인 UI 확인</span>
                        </div>
                        <button
                            id="btn-standalone-preview-bypass"
                            type="button"
                            className="standalone-login-bypass-btn"
                            onClick={onPreviewBypass}
                            disabled={isLoading}
                        >
                            <MonitorPlay size={15} />
                            <span>로그인 없이 UI 레이아웃만 미리보기</span>
                        </button>
                        <p className="standalone-login-bypass-note">
                            ※ 미리보기 모드에서는 조사 선택 팝업 및 인증이 필요한 백엔드 API 호출이 비활성화됩니다.
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default StandaloneLoginGate;
