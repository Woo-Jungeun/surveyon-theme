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
                height: '40px',
                padding: '0 20px',
                flexShrink: 0,
                boxSizing: 'border-box',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                borderTop: '1px solid var(--ds-border, #e2e8f0)',
                background: 'var(--ds-surface, #ffffff)',
                fontSize: '12px',
                color: 'var(--ds-text-sub, #64748b)',
                ...style
            }}
        >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <img src={LOGO_RED} alt="설문온" style={{ height: '24px', verticalAlign: 'middle' }} />
                <span>© 2026 설문온 SulmunOn. All rights reserved.</span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span style={{
                    width: '6px',
                    height: '6px',
                    borderRadius: '50%',
                    backgroundColor: '#10b981',
                    display: 'inline-block'
                }} />
                <span>시스템 정상 운영중</span>
            </div>
        </footer>
    );
};

export default PageFooter;
