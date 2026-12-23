import axios from "axios";
import { persistor } from "../../common/redux/store/StorePersist.jsx";
import store from "../../common/redux/store/Store";
import { logout } from "../../common/redux/action/AuthAction.jsx";
import { AES256 } from "../../common/utils/AES256";

const isLocalDevHost = () =>
    typeof window !== "undefined" &&
    (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1");

/** 모드별 baseURL 계산 (dev: 프록시 타도록 "", prod: 절대 URL) */
function joinURL(base, path) {
    if (!base && !path) return "";
    if (!base) return path || "";
    if (!path) return base || "";
    return base.replace(/\/+$/, "") + "/" + path.replace(/^\/+/, "");
}
const BASE_URL = import.meta.env.DEV
    ? ""                                  // 로컬은 프록시 타니까 baseURL 비움
    : (window.API_CONFIG?.API_BASE_URL || "https://son.hrc.kr"); // 운영 호스트만

/** axios 인스턴스 (글로벌 defaults 대신 인스턴스에만 설정) */
export const apiAxios = axios.create({
    baseURL: BASE_URL,
    withCredentials: true,             // 쿠키/세션 인증이면 true
    timeout: 1000000000,
    headers: { "Content-Type": "application/json;charset=utf-8" },
});

// --- Version Check Logic ---
let currentScriptUrl = null;
let lastVersionCheck = 0;

if (typeof window !== "undefined") {
    document.querySelectorAll('script').forEach(s => {
        if (s.src && s.src.includes('/assets/index-')) {
            currentScriptUrl = s.src;
        }
    });
}

async function checkFrontendVersion() {
    if (!currentScriptUrl || typeof window === "undefined") return;
    
    const now = Date.now();
    if (now - lastVersionCheck < 10000) return;
    lastVersionCheck = now;

    try {
        const basePath = currentScriptUrl.split('/assets/')[0] || '';
        const res = await fetch(`${basePath}/index.html?_t=${now}`, { 
            method: 'GET', 
            headers: { 'Cache-Control': 'no-cache', 'Pragma': 'no-cache' } 
        });
        if (!res.ok) return;
        const text = await res.text();
        const match = text.match(/<script[^>]+src="([^"]+index-[^"]+\.js)"/);
        
        if (match) {
            const newScriptUrl = match[1];
            const currentFilename = currentScriptUrl.split('/').pop();
            const newFilename = newScriptUrl.split('/').pop();
            
            if (currentFilename !== newFilename) {
                showUpdateToast();
            }
        }
    } catch (e) {
        // 무시
    }
}

function showUpdateToast() {
    if (document.getElementById('version-update-toast')) return;
    
    const toast = document.createElement('div');
    toast.id = 'version-update-toast';
    
    const sidebarFooter = document.querySelector('.sidebar-footer');
    const commonStyle = "background: linear-gradient(135deg, #6c5ef7 0%, #5A4BFF 100%); color: white; padding: 16px; border-radius: 14px; box-shadow: 0 10px 25px rgba(90, 75, 255, 0.3), 0 4px 10px rgba(0,0,0,0.1); z-index: 999999; display: flex; flex-direction: column; gap: 14px; font-family: 'Spoqa Han Sans Neo', sans-serif; border: 1px solid rgba(255,255,255,0.1); width: 230px;";

    if (sidebarFooter) {
        toast.style.cssText = `position: absolute; bottom: calc(100% + 12px); left: 16px; ${commonStyle}`;
        sidebarFooter.appendChild(toast);
    } else {
        toast.style.cssText = `position: fixed; bottom: 30px; left: 30px; ${commonStyle}`;
        document.body.appendChild(toast);
    }
    
    toast.innerHTML = `
        <div style="display: flex; align-items: flex-start; gap: 10px;">
            <div style="background: rgba(255,255,255,0.2); width: 30px; height: 30px; border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; flex-shrink: 0; box-shadow: 0 2px 5px rgba(0,0,0,0.1);">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path><path d="M13.73 21a2 2 0 0 1-3.46 0"></path></svg>
            </div>
            <div style="padding-top: 1px;">
                <div style="font-weight: 700; margin-bottom: 4px; font-size: 13.5px; letter-spacing: -0.5px; white-space: nowrap;">새로운 업데이트 안내!</div>
                <div style="font-size: 12px; color: rgba(255,255,255,0.9); line-height: 1.4; letter-spacing: -0.3px;">원활한 사용을 위해 화면을<br/>새로고침해 주세요.</div>
            </div>
        </div>
        <button 
            onclick="window.location.reload()" 
            onmouseover="this.style.background='#ffffff'; this.style.transform='translateY(-1px)'; this.style.boxShadow='0 4px 12px rgba(0,0,0,0.15)';" 
            onmouseout="this.style.background='rgba(255,255,255,0.95)'; this.style.transform='none'; this.style.boxShadow='0 2px 6px rgba(0,0,0,0.1)';" 
            style="background: rgba(255,255,255,0.95); color: #5A4BFF; border: none; padding: 10px; border-radius: 8px; font-weight: 700; cursor: pointer; font-size: 13px; transition: all 0.2s ease; width: 100%; box-shadow: 0 2px 6px rgba(0,0,0,0.1); display: flex; align-items: center; justify-content: center; gap: 6px;">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>
            지금 새로고침
        </button>
    `;
}

if (typeof window !== "undefined") {
    window.addEventListener('click', () => checkFrontendVersion(), true);
    document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') {
            checkFrontendVersion();
        }
    });
}

/** 요청 인터셉터 (쿠키의 TOKEN → Authorization 헤더) */
apiAxios.interceptors.request.use(
    (config) => {
        checkFrontendVersion();

        const token = getCookie("TOKEN");
        if (token) {
            config.headers = config.headers || {};
            config.headers.Authorization = `Bearer ${token}`;
        }

        const xAuthToken = (getCookie("X-Auth-Token") || getCookie("TOKEN") || "").trim();
        if (xAuthToken) {
            config.headers["X-Auth-Token"] = xAuthToken;
        }

        const state = store.getState();
        const reduxUserId = state?.auth?.isLogin ? state?.auth?.user?.userId : "";
        const fallbackSessionUserId = token ? sessionStorage.getItem("userId") : "";
        const userId = String(reduxUserId || fallbackSessionUserId || "").trim();
        if (userId) {
            config.headers["X-User-Id"] = userId;
            config.headers["hrc"] = AES256.Crypto.encryptAES256(String(userId));
        }

        if (config.data instanceof FormData) {
            const h = (config.headers ||= {});
            delete h["Content-Type"]; delete h["content-type"];
            if (h.common) delete h.common["Content-Type"];
            if (h.post) delete h.post["Content-Type"];
        }
        return config;
    },
    (error) => Promise.reject(error)
);

const isHTTPS = typeof window !== "undefined" && location.protocol === "https:";

export function setCookie(name, value, {
    maxAge,
    expires,
    path = "/",
    domain,
    sameSite = "Lax",
    secure = isHTTPS,
} = {}) {
    let cookie = `${encodeURIComponent(name)}=${encodeURIComponent(value)}`;
    if (Number.isFinite(maxAge)) cookie += `; Max-Age=${Math.floor(maxAge)}`;
    if (expires instanceof Date) cookie += `; Expires=${expires.toUTCString()}`;
    if (path) cookie += `; Path=${path}`;
    if (domain) cookie += `; Domain=${domain}`;
    if (sameSite) cookie += `; SameSite=${sameSite}`;
    if (secure) cookie += `; Secure`;
    document.cookie = cookie;
}

export function getCookie(name) {
    const safe = name.replace(/([.$?*|{}()[\]\\/+^])/g, "\\$1");
    const match = document.cookie.match(
        new RegExp(`(?:^|; )${safe}=([^;]*)`)
    );
    return match ? decodeURIComponent(match[1]) : null;
}

export function deleteCookie(name, { path = "/", domain } = {}) {
    document.cookie =
        `${encodeURIComponent(name)}=` +
        `; Expires=Thu, 01 Jan 1970 00:00:00 GMT` +
        `; Path=${path}` +
        (domain ? `; Domain=${domain}` : "");
}

function clearAuthClientStorage() {
    deleteCookie("TOKEN", { path: "/" });
    deleteCookie("X-Auth-Token", { path: "/" });
    localStorage.removeItem("X-Auth-Token");
    localStorage.removeItem("hsrtCustomerState");
    localStorage.removeItem("dp_preview_payload");
    localStorage.removeItem("manual_preview_data");
}

apiAxios.interceptors.response.use(function (response) {
    const { data, config } = response;
    if (data instanceof Blob || config?.responseType === 'blob') {
        return response;
    }
    const isLoginEndpoint = String(config?.url || "").includes("/Login/");
    if (String(data?.success) !== '777') {
        if (String(data?.success) === '710') {
            clearAuthClientStorage();
            persistor.purge();
        } else if (["401", "402", "701", "702", "703"].includes(String(data?.success))) {
            return { data: { status: "오류", message: data?.message } };
        }
    }
    if ((data?.errorCode === "704" || String(data?.success) === "704") && !isLoginEndpoint) {
        const isCustomer = (sessionStorage.getItem("groupcode") || "").startsWith("99999999");
        persistor.purge();
        clearAuthClientStorage();
        sessionStorage.clear();
        store.dispatch(logout());
        if (isLocalDevHost()) {
            window.location.reload();
        } else {
            window.location.href = isCustomer ? "/cs" : "/login";
        }
    }
    if (data?.errorCode === "404") {
        window.location.href = '/pageNotFound/PageNotFound';
    }
    return response;

}, async function (error) {
    if (axios.isCancel(error) || error?.name === 'CanceledError' || error?.name === 'AbortError' || error?.code === 'ERR_CANCELED') {
        return Promise.reject(error);
    }

    try {
        const { status, data, config } = error.response || {};
        const isLoginEndpoint = String(config?.url || "").includes("/Login/");

        if (status === 401 && !isLoginEndpoint) {
            const isCustomer = (sessionStorage.getItem("groupcode") || "").startsWith("99999999");
            await persistor.purge();
            clearAuthClientStorage();
            sessionStorage.clear();
            store.dispatch(logout());
            if (isLocalDevHost()) {
                window.location.reload();
            } else {
                window.location.href = isCustomer ? "/cs" : "/login";
            }
            return Promise.reject(error);
        }

        if (String(data?.success) !== '777') {
            if (String(data?.success) === '710') {
                clearAuthClientStorage();
                persistor.purge();
            } else if (["401", "402", "701", "702", "703"].includes(String(data?.success))) {
                return { data: { status: "오류", message: data?.message } };
            }
        }
        return Promise.reject(error);

    } catch (e) {
        return Promise.reject(error);
    }
});
