import api from "./Api.js";
import { useDispatch } from "react-redux";
import { useMutation } from "react-query";
import { login, logout } from "../redux/action/AuthAction.jsx";
import { useCookies } from 'react-cookie';
import { useContext } from "react";
import { modalContext } from "../../components/common/Modal.jsx";
import { AES256 } from "../utils/AES256";
import { useNavigate, useLocation } from "react-router-dom";
import { persistor } from "../redux/store/StorePersist.jsx";
import { setCookie as setBrowserCookie, deleteCookie as deleteBrowserCookie } from "../../config/axios/Axios.jsx";

const MASTER_USER_ID = "onmaster";
const MASTER_GROUP_CODE = "12345678";

const sanitizeRedirectPath = (rawPath, fallback = "/") => {
    if (typeof rawPath !== "string") return fallback;
    const trimmed = rawPath.trim();
    if (
        !trimmed ||
        !trimmed.startsWith("/") ||
        trimmed.startsWith("//") ||
        trimmed.includes("\\") ||
        /[\u0000-\u001F\u007F]/.test(trimmed)
    ) {
        return fallback;
    }
    return trimmed;
};

const isLocalDevHost = () =>
    typeof window !== "undefined" &&
    (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1");

export function LoginApi() {
    const dispatch = useDispatch();
    const [, setCookie, removeCookie] = useCookies();
    const modal = useContext(modalContext);
    const navigate = useNavigate();
    const location = useLocation();

    /**
     * 로그인 api
     * */
    const loginMutation = useMutation(
        async (data) => {
            const payload = {
                user: data?.user ?? "",
                pass: AES256.Crypto.encryptAES256(String(data?.pass ?? "")),
            };
            return await api.post(payload, "/Login/check", "API_BASE_URL_PROJECT");
        },
        {
            onSuccess: (res, v) => {
                const parseOutput = (out) => {
                    if (!out) return null;
                    if (typeof out === "string") {
                        try { return JSON.parse(out); } catch { return null; }
                    }
                    return out;
                };
                if (String(res?.success) === '777') {
                    const from = sanitizeRedirectPath(location.state?.from, "/");
                    const originalState = location.state?.originalState;

                    const out = parseOutput(res?.output);
                    const info = Array.isArray(out) ? out[0] : out || {};
                    const { username = "", groupposition = "", loginkey = "" } = info;
                    const resolvedUserId = String(v?.user ?? "").trim();
                    const resolvedGroupCode = String(
                        info?.groupcode ||
                        info?.groupCode ||
                        res?.groupcode ||
                        res?.groupCode ||
                        res?.resultjson?.groupCode ||
                        res?.resultjson?.groupcode ||
                        (resolvedUserId === MASTER_USER_ID ? MASTER_GROUP_CODE : "")
                    ).trim();
                    const rawEmpShowMenu = res?.show_menus ?? res?.showmenu ?? info?.showmenu ?? "";
                    const empShowMenu = Array.isArray(rawEmpShowMenu) ? rawEmpShowMenu.join(",") : String(rawEmpShowMenu || "").trim();
                    const isMaster = Boolean(
                        res?.isMaster === true ||
                        info?.isMaster === true ||
                        resolvedUserId === MASTER_USER_ID ||
                        resolvedGroupCode === MASTER_GROUP_CODE
                    );

                    if (resolvedGroupCode) {
                        sessionStorage.setItem("groupcode", resolvedGroupCode);
                    } else {
                        sessionStorage.removeItem("groupcode");
                    }
                    if (isMaster) {
                        sessionStorage.setItem("showmenu", "ALL");
                    } else if (empShowMenu) {
                        sessionStorage.setItem("showmenu", empShowMenu);
                    } else {
                        sessionStorage.removeItem("showmenu");
                    }
                    if (resolvedUserId) {
                        sessionStorage.setItem("userId", resolvedUserId);
                    }
                    sessionStorage.removeItem("surveyon_dev_preview_bypass");
                    localStorage.removeItem("hsrtCustomerState");
                    sessionStorage.setItem("login", JSON.stringify({ isLogin: true }));

                    const isHttps = typeof window !== "undefined" && window.location.protocol === "https:";
                    const cookieOptions = { path: "/", sameSite: "Lax", secure: isHttps };
                    const authToken = String(
                        res?.token ||
                        res?.Token ||
                        res?.["X-Auth-Token"] ||
                        res?.resultjson?.token ||
                        res?.resultjson?.Token ||
                        info?.token ||
                        info?.Token ||
                        loginkey ||
                        ""
                    ).trim();
                    const finalToken = String(authToken || loginkey || "").trim();

                    if (finalToken) {
                        setBrowserCookie("TOKEN", finalToken, cookieOptions);
                        setCookie("TOKEN", finalToken, cookieOptions);
                        setBrowserCookie("X-Auth-Token", finalToken, cookieOptions);
                        setCookie("X-Auth-Token", finalToken, cookieOptions);
                    }

                    dispatch(
                        login({
                            userId: resolvedUserId,
                            userNm: username,
                            userName: username,
                            userGroup: groupposition,
                            groupCode: resolvedGroupCode,
                            isMaster,
                        })
                    );

                    if (!v?.stayOnCurrentPage) {
                        navigate(from, { replace: true, state: originalState });
                    }
                }
            },
            onError: () => {
                modal?.showErrorAlert?.("NETWORK", "네트워크 오류가 발생했습니다. 잠시 후 다시 시도해주세요.");
            },
        }
    );

    const loginCsMutation = useMutation(
        async (data) => {
            const payload = {
                user: data?.user ?? ""
            };
            return await api.post(payload, "/Login/check/cs", "API_BASE_URL_PROJECT");
        },
        {
            onSuccess: (res, v) => {
                if (String(res?.success) === '777' || res?.token || res?.loginkey) {
                    const originalState = location.state?.originalState;

                    const tokenStr = res.token || res.loginkey || res.Token;
                    const projectnum = res.projectnum || "";
                    const merge_pn = res.merge_pn || "";
                    const page_id = res.page_id || "";
                    const showmenu = res.showmenu || "";
                    const groupcode = res.groupcode || "";
                    const page_title = res.page_title || "";

                    sessionStorage.setItem("projectnum", projectnum);
                    sessionStorage.setItem("merge_pn", merge_pn);
                    sessionStorage.setItem("pageId", page_id);
                    sessionStorage.setItem("showmenu", showmenu);
                    sessionStorage.setItem("groupcode", groupcode);

                    const finalProjectname = res.projectname || merge_pn || "";
                    if (finalProjectname) sessionStorage.setItem("projectname", finalProjectname);
                    if (page_title) sessionStorage.setItem("pagetitle", page_title);

                    if (groupcode === "999999991") {
                        sessionStorage.setItem("userName", "H-SRT고객");
                        const hsrtState = {
                            projectnum,
                            merge_pn,
                            pageId: page_id,
                            showmenu,
                            groupcode,
                            projectname: finalProjectname,
                            pagetitle: page_title,
                            userName: "H-SRT고객"
                        };
                        localStorage.setItem("hsrtCustomerState", JSON.stringify(hsrtState));
                        localStorage.removeItem("lastLoginType");
                    }

                    dispatch(
                        login({
                            userId: v?.user ?? "",
                            userNm: groupcode === "999999991" ? "H-SRT고객" : (res.username || "고객"),
                            userGroup: groupcode === "999999991" ? "H-SRT고객" : (res.groupposition || "고객"),
                        })
                    );

                    const isHttps = typeof window !== "undefined" && window.location.protocol === "https:";
                    const cookieOptions = { path: "/", sameSite: "Lax", secure: isHttps };
                    const trimmedCsToken = String(tokenStr || "").trim();
                    if (trimmedCsToken) {
                        setCookie("TOKEN", trimmedCsToken, cookieOptions);
                        setCookie("X-Auth-Token", trimmedCsToken, cookieOptions);
                    }

                    let targetPath = "/data_status/hsrt/cross_analysis";
                    if (groupcode === "999999991" && showmenu) {
                        const firstMenuLabel = showmenu.split(",")[0].replace(/\s+/g, "").toLowerCase();
                        const menuPathMap = {
                            "교차분석": "/data_status/hsrt/cross_analysis",
                            "추가분석": "/data_status/hsrt/additional_analysis",
                            "dp의뢰서": "/data_status/hsrt/dp_request",
                            "ai요약보고서": "/data_status/hsrt/ai_report",
                            "문항추가": "/data_status/hsrt/add_question",
                        };
                        if (menuPathMap[firstMenuLabel]) {
                            targetPath = menuPathMap[firstMenuLabel];
                        }
                    }

                    let finalPath = targetPath;
                    if (groupcode !== "999999991") {
                        finalPath = sanitizeRedirectPath(location.state?.from, targetPath);
                    }
                    navigate(finalPath, { replace: true, state: originalState });
                } else {
                    modal?.showErrorAlert?.("에러", res?.message || "로그인 정보를 확인할 수 없습니다.");
                }
            },
            onError: () => {
                modal?.showErrorAlert?.("NETWORK", "네트워크 오류가 발생했습니다. 잠시 후 다시 시도해주세요.");
            },
        }
    );

    const logoutMutation = useMutation(
        async (payload) => {
            try {
                return await api.post(payload, "/Login/logout", "API_BASE_URL_PROJECT");
            } catch (e) {
                return { success: '777' };
            }
        },
        {
            onSuccess: (res, v) => {
                deleteBrowserCookie("TOKEN", { path: "/" });
                deleteBrowserCookie("X-Auth-Token", { path: "/" });
                removeCookie("TOKEN", { path: "/" });
                removeCookie("X-Auth-Token", { path: "/" });
                localStorage.removeItem("X-Auth-Token");
                sessionStorage.clear();
                localStorage.removeItem("hsrtCustomerState");
                localStorage.removeItem("dp_preview_payload");
                localStorage.removeItem("manual_preview_data");
                dispatch(logout());
                v?.options?.onSuccess?.();
            },
            onError: (_, v) => {
                v?.options?.onError?.();
            },
        }
    );

    const validateToken = useMutation(
        async (data) => {
            const payload = {
                user: data?.user ?? "",
            };
            return await api.post(payload, "/Login/token/validate", "API_BASE_URL_PROJECT");
        },
        {
            onSuccess: async (res) => {
                try {
                    const code = String(res?.errorCode || res?.success || "");
                    const rj = res?.resultjson || res;
                    const explicitValid = rj?.Valid ?? rj?.valid;
                    const isInvalid =
                        code === "704" ||
                        code === "402" ||
                        explicitValid === false ||
                        (res?.success !== undefined && String(res.success) !== "777");

                    if (isInvalid) {
                        const isCustomer = String(sessionStorage.getItem("groupcode") || "").startsWith("99999999");
                        await persistor.purge();
                        deleteBrowserCookie("TOKEN", { path: "/" });
                        deleteBrowserCookie("X-Auth-Token", { path: "/" });
                        removeCookie("TOKEN", { path: "/" });
                        removeCookie("X-Auth-Token", { path: "/" });
                        sessionStorage.clear();
                        dispatch(logout());
                        if (isLocalDevHost()) {
                            window.location.reload();
                        } else {
                            navigate(isCustomer ? "/cs" : "/login");
                        }
                    }
                } catch (e) {
                    console.error("Token validation error", e);
                }
            },
            onError: async () => {
                const isCustomer = sessionStorage.getItem("groupcode") === "999999991";
                await persistor.purge();
                deleteBrowserCookie("TOKEN", { path: "/" });
                deleteBrowserCookie("X-Auth-Token", { path: "/" });
                removeCookie("TOKEN", { path: "/" });
                removeCookie("X-Auth-Token", { path: "/" });
                sessionStorage.clear();
                dispatch(logout());
                if (isLocalDevHost()) {
                    window.location.reload();
                } else {
                    navigate(isCustomer ? "/cs" : "/login");
                }
            }
        }
    );

    return { loginMutation, loginCsMutation, logoutMutation, validateToken };
}
