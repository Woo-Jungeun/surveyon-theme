import api from "./Api.js";
import { useDispatch } from "react-redux";
import { useMutation } from "react-query";
import { login } from "../redux/action/AuthAction";
import { useCookies } from 'react-cookie';
import { useContext } from "react";
import { modalContext } from "../../components/common/Modal.jsx";
import { AES256 } from "../utils/AES256";
import { useNavigate, useLocation } from "react-router-dom";
import { persistor } from "../redux/store/StorePersist.jsx";

export function LoginApi() {
    const dispatch = useDispatch();
    const [, setCookie, removeCookie] = useCookies();
    const modal = useContext(modalContext);
    const navigate = useNavigate();
    const location = useLocation();

    const loginMutation = useMutation(
        async (data) => {
            const payload = {
                user: data?.user ?? "",
                pass: AES256.Crypto.encryptAES256(String(data?.pass ?? "")),
            };
            return await api.post(payload, "/Login/check", "API_BASE_URL_OPENAI");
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
                    const from = location.state?.from || "/";
                    const out = parseOutput(res?.output);
                    const info = Array.isArray(out) ? out[0] : out || {};
                    const { username = "", groupposition = "", loginkey = "" } = info;

                    dispatch(
                        login({
                            userId: v?.user ?? "",
                            userNm: username,
                            userGroup: groupposition,
                        })
                    );
                    const cookieOptions = { path: "/", sameSite: "Lax" };
                    if (loginkey) {
                        setCookie("TOKEN", loginkey, cookieOptions);
                    }
                    if (res?.["X-Auth-Token"]) {
                        setCookie("X-Auth-Token", res["X-Auth-Token"], cookieOptions);
                    }
                    sessionStorage.setItem("login", JSON.stringify({ isLogin: true }));
                    navigate(from);
                }
            }
        }
    );

    const logoutMutation = useMutation(
        async (payload) => {
            try {
                return await api.post(payload, "/Login/logout", "API_BASE_URL_OPENAI");
            } catch (e) {
                return { success: '777' };
            }
        },
        {
            onSuccess: (res, v) => {
                removeCookie("TOKEN", { path: "/" });
                removeCookie("X-Auth-Token", { path: "/" });
                localStorage.removeItem("X-Auth-Token");
                sessionStorage.clear();
                localStorage.removeItem("hsrtCustomerState");
                v?.options?.onSuccess?.();
            },
            onError: (_, v) => {
                v?.options?.onError?.();
            },
        }
    );

    return { loginMutation, logoutMutation };
}
