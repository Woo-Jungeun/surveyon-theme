import React, { useState, useContext } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ChevronsLeft, ChevronsRight, CheckCircle2, AlertCircle, Lock, Circle } from 'lucide-react';
import { modalContext } from '../Modal.jsx';
import './PageLayout.css';

function renderSubIcon(iconProp) {
    if (!iconProp) return null;
    if (React.isValidElement(iconProp)) {
        return React.cloneElement(iconProp, {
            size: iconProp.props?.size ?? 16,
            strokeWidth: iconProp.props?.strokeWidth ?? 1.9,
        });
    }
    const IconComp = iconProp;
    return <IconComp size={16} strokeWidth={1.9} />;
}

function renderStatusIndicator(status) {
    if (!status) return null;
    if (status === 'done' || status === 'completed') {
        return <CheckCircle2 size={15} strokeWidth={1.85} className="page-sub-sidebar__status-icon is-done" />;
    }
    if (status === 'warning' || status === 'error') {
        return <AlertCircle size={15} strokeWidth={1.9} className="page-sub-sidebar__status-icon is-warning" />;
    }
    if (status === 'locked') {
        return <Lock size={14} strokeWidth={1.9} className="page-sub-sidebar__status-icon is-locked" />;
    }
    if (status === 'pending' || status === 'progress') {
        return <Circle size={14} strokeWidth={1.85} className="page-sub-sidebar__status-icon is-pending" />;
    }
    return null;
}

/**
 * 설문온 공통 2차 세부메뉴 사이드바 (SubSidebar)
 * - 각 화면 개발자가 본인 담당 세부메뉴(items / groups)만 배열로 넘기면
 *   설문온 5대 대메뉴 테마 색상(설문관리 #A24D66, 데이터관리 #16A34A, 실사관리 #1E3A8A 등)과
 *   접기/펼치기(« / »), 완료 체크 아이콘, 배지, 멀티 IIS 서버 간 자동 이동이 공통 디자인으로 적용됩니다.
 *
 * @param {string} [id="page-sub-sidebar"] - 크롤링/테스트용 고유 ID
 * @param {string|React.ReactNode} [title] - 상단 소제목 (예: "② 셋팅")
 * @param {Array} [items=[]] - 단일 메뉴 배열 [{ key, label, icon, path, status, badge, rightSlot, disabled, disabledMessage, onClick }]
 * @param {Array} [groups] - 그룹형 메뉴 배열 [{ key, label, items: [...] }] (지정 시 items 대신 그룹 단위로 렌더링)
 * @param {string} [activeKey] - 상태(탭) 기반 전환 시 현재 활성 메뉴 key
 * @param {Function} [onSelect] - 메뉴 클릭 콜백 (key, item, event) => void
 * @param {boolean} [collapsible=true] - 우측 상단 접기/펼치기(«) 버튼 노출 여부
 * @param {boolean} [defaultCollapsed=false] - 초기 접힘 여부
 * @param {boolean} [collapsed] - 외부 제어용 접힘 상태
 * @param {Function} [onCollapseChange] - 접힘 상태 변경 콜백 (nextCollapsed) => void
 * @param {number|string} [width=216] - 펼침 상태 너비(px)
 * @param {React.ReactNode} [headerExtra] - 상단 타이틀 옆 추가 요소
 * @param {React.ReactNode} [footer] - 하단 고정 슬롯
 * @param {string} [className=""] - 추가 클래스
 * @param {React.CSSProperties} [style] - 인라인 스타일
 */
const SubSidebar = ({
    id = 'page-sub-sidebar',
    title,
    items = [],
    groups,
    activeKey,
    onSelect,
    collapsible = true,
    defaultCollapsed = false,
    collapsed: controlledCollapsed,
    onCollapseChange,
    width = 216,
    headerExtra = null,
    footer = null,
    className = '',
    style = {},
}) => {
    const location = useLocation();
    const navigate = useNavigate();
    const modal = useContext(modalContext);

    const [internalCollapsed, setInternalCollapsed] = useState(defaultCollapsed);
    const isCollapsed = controlledCollapsed !== undefined ? controlledCollapsed : internalCollapsed;

    const handleToggleCollapse = () => {
        const next = !isCollapsed;
        if (controlledCollapsed === undefined) {
            setInternalCollapsed(next);
        }
        if (onCollapseChange) {
            onCollapseChange(next);
        }
    };

    const normalizedGroups = Array.isArray(groups) && groups.length > 0
        ? groups
        : [{ key: '__default__', label: '', items: Array.isArray(items) ? items : [] }];

    const checkItemActive = (item, idx) => {
        const itemKey = item.key ?? item.id ?? item.path ?? String(idx);
        if (typeof item.isActive === 'function') {
            return Boolean(item.isActive(location.pathname, location));
        }
        if (typeof item.active === 'boolean') {
            return item.active;
        }
        if (activeKey !== undefined && activeKey !== null) {
            return String(itemKey) === String(activeKey);
        }
        if (item.path) {
            const cleanTarget = item.path.split('?')[0];
            if (item.exact) {
                return location.pathname === cleanTarget;
            }
            return (
                location.pathname === cleanTarget ||
                (cleanTarget !== '/' && location.pathname.startsWith(cleanTarget + '/'))
            );
        }
        return false;
    };

    const handleItemClick = (item, idx, e) => {
        const itemKey = item.key ?? item.id ?? item.path ?? String(idx);

        if (item.disabled || item.status === 'locked') {
            e.preventDefault();
            if (item.disabledMessage) {
                modal?.showAlert?.('알림', item.disabledMessage);
            }
            return;
        }

        if (item.isPending) {
            e.preventDefault();
            modal?.showAlert?.('알림', item.disabledMessage || '서비스 준비 중입니다.');
            return;
        }

        if (typeof item.onClick === 'function') {
            item.onClick(item, e);
            if (e.defaultPrevented) return;
        }

        if (typeof onSelect === 'function') {
            onSelect(itemKey, item, e);
        }

        if (item.path && !e.defaultPrevented) {
            const appBase = (typeof import.meta !== 'undefined' && import.meta.env?.BASE_URL) || '/';
            const normalizedBase = appBase.endsWith('/') ? appBase.slice(0, -1) : appBase;
            const isExternalIisPath =
                normalizedBase &&
                normalizedBase !== '' &&
                !item.path.startsWith(normalizedBase + '/') &&
                item.path !== normalizedBase;

            if (isExternalIisPath || /^https?:\/\//i.test(item.path)) {
                window.location.href = item.path;
            } else {
                navigate(item.path);
            }
        }
    };

    const resolvedWidth = isCollapsed
        ? '52px'
        : typeof width === 'number'
            ? `${width}px`
            : width;

    return (
        <aside
            id={id}
            className={`page-sub-sidebar ${isCollapsed ? 'is-collapsed' : ''} ${className}`.trim()}
            style={{ width: resolvedWidth, ...style }}
            aria-label={typeof title === 'string' ? title : '세부 메뉴'}
        >
            {(title || collapsible || headerExtra) && (
                <div className="page-sub-sidebar__header">
                    {!isCollapsed && (
                        <div className="page-sub-sidebar__header-left">
                            {title && <span className="page-sub-sidebar__title">{title}</span>}
                            {headerExtra}
                        </div>
                    )}
                    {collapsible && (
                        <button
                            type="button"
                            id={`${id}-collapse-btn`}
                            className="page-sub-sidebar__collapse-btn"
                            onClick={handleToggleCollapse}
                            title={isCollapsed ? '세부 메뉴 펼치기' : '세부 메뉴 접기'}
                            aria-label={isCollapsed ? '세부 메뉴 펼치기' : '세부 메뉴 접기'}
                        >
                            {isCollapsed ? <ChevronsRight size={15} /> : <ChevronsLeft size={15} />}
                        </button>
                    )}
                </div>
            )}

            <nav className="page-sub-sidebar__nav">
                {normalizedGroups.map((group, gIdx) => (
                    <div key={group.key || gIdx} className="page-sub-sidebar__group">
                        {!isCollapsed && group.label && (
                            <div className="page-sub-sidebar__group-label">{group.label}</div>
                        )}
                        <ul className="page-sub-sidebar__list">
                            {(group.items || []).map((item, idx) => {
                                const itemKey = item.key ?? item.id ?? item.path ?? `${gIdx}-${idx}`;
                                const isActive = checkItemActive(item, idx);
                                const isDisabled = Boolean(item.disabled || item.status === 'locked');

                                return (
                                    <li key={itemKey} className="page-sub-sidebar__list-item">
                                        <button
                                            type="button"
                                            id={item.id || `${id}-item-${String(itemKey).replace(/[^a-zA-Z0-9_-]/g, '_')}`}
                                            className={`page-sub-sidebar__item ${isActive ? 'is-active' : ''} ${isDisabled ? 'is-disabled' : ''}`.trim()}
                                            onClick={(e) => handleItemClick(item, idx, e)}
                                            title={
                                                isCollapsed
                                                    ? item.label
                                                    : item.tooltip || (isDisabled ? item.disabledMessage : undefined)
                                            }
                                            aria-current={isActive ? 'page' : undefined}
                                        >
                                            <span className="page-sub-sidebar__item-left">
                                                {item.icon && (
                                                    <span className="page-sub-sidebar__item-icon">
                                                        {renderSubIcon(item.icon)}
                                                    </span>
                                                )}
                                                {!isCollapsed && (
                                                    <span className="page-sub-sidebar__item-label">{item.label}</span>
                                                )}
                                            </span>

                                            {!isCollapsed && (item.rightSlot || item.badge !== undefined || item.status) && (
                                                <span className="page-sub-sidebar__item-right">
                                                    {item.rightSlot}
                                                    {item.badge !== undefined && item.badge !== null && item.badge !== '' && (
                                                        <span className="page-sub-sidebar__badge">{item.badge}</span>
                                                    )}
                                                    {renderStatusIndicator(item.status)}
                                                </span>
                                            )}
                                        </button>
                                    </li>
                                );
                            })}
                        </ul>
                    </div>
                ))}
            </nav>

            {!isCollapsed && footer && (
                <div className="page-sub-sidebar__footer">{footer}</div>
            )}
        </aside>
    );
};

export default SubSidebar;
