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
            style={{ boxSizing: 'border-box', ...style }}
        >
            <div className="hp-footer-inner">
                <p>
                    <img src={LOGO_RED} alt="설문온" style={{ height: '22px' }} />
                    <span>© 2026 설문온 SulmunOn. All rights reserved.</span>
                </p>

                <div className="hp-footer-status">
                    <span className="hp-status-dot"></span>
                    <span>시스템 정상 운영중</span>
                </div>
            </div>
        </footer>
    );
};

export default PageFooter;
