import React from "react";
import { LOGO_RED } from "../../../assets/images/logoData.js";

/**
 * 설문온 공통 하단 푸터 컴포넌트 (3번 영역)
 *
 * @param {string} [id="app-footer"] - 테스트 자동화용 고유 ID
 * @param {string} [className=""] - 추가 커스텀 클래스
 * @param {React.CSSProperties} [style] - 인라인 스타일
 */
const PageFooter = ({ id = "app-footer", className = "", style = {} }) => {
    return (
        <footer
            id={id}
            className={`hp-footer ${className}`.trim()}
            style={{
                width: '100%',
                height: '40px',
                minHeight: '40px',
                maxHeight: '40px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '0 20px',
                boxSizing: 'border-box',
                backgroundColor: '#ffffff',
                borderTop: '1px solid var(--ds-border, #e2e8f0)',
                flexShrink: 0,
                ...style
            }}
        >
            <div
                className="hp-footer-inner"
                style={{
                    width: '100%',
                    height: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    boxSizing: 'border-box'
                }}
            >
                <p style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '8px',
                    margin: 0,
                    padding: 0,
                    lineHeight: 1,
                    fontSize: '13px',
                    color: '#64748b'
                }}>
                    <img src={LOGO_RED} alt="설문온" style={{ height: '26px', display: 'block' }} />
                    <span>© 2026 설문온 SulmunOn. All rights reserved.</span>
                </p>

                <div
                    className="hp-footer-status"
                    style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '8px',
                        margin: 0,
                        padding: 0,
                        lineHeight: 1,
                        fontSize: '13px',
                        color: '#64748b'
                    }}
                >
                    <span className="hp-status-dot" style={{ display: 'inline-block' }}></span>
                    <span>시스템 정상 운영중</span>
                </div>
            </div>
        </footer>
    );
};

export default PageFooter;
