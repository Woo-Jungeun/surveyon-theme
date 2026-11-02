import { useMutation } from "react-query";
import api from "./Api.js";

/**
 * 설문온 사이드바 및 공통 메뉴바 연동 API (MenuBarApi)
 */
export function MenuBarApi() {
    /** 페이지 메타데이터 조회 */
    const getPageMetadata = useMutation(
        async (data) => await api.post(data, "/pages/get", "API_BASE_URL_DATASTATUS")
    );

    /** 데이터 정보 조회 (최종 업데이트 시간 포함) */
    const getDataInfo = useMutation(
        async (data) => await api.post(data, "/data/info", "API_BASE_URL_DATAMANAGEMENT")
    );

    /** 데이터 맵 새로고침 */
    const syncMap = useMutation(
        async (data) => await api.post(data, "/data/sync", "API_BASE_URL_DATAMANAGEMENT")
    );

    /** 대시보드 목록 조회 */
    const pageList = useMutation(
        async (data) => {
            const groupcode = sessionStorage.getItem("groupcode");
            const role = groupcode === "999999991" ? "client" : "";
            const payload = {
                ...data,
                role: data?.role || role,
                groupcode: data?.groupcode || groupcode || ""
            };
            return await api.post(payload, "/pages/list", "API_BASE_URL_DATASTATUS");
        }
    );

    /** DP 요청 컨텍스트 조회 */
    const getDpContext = useMutation(
        async (data) => await api.post(data, "/dp/context", "API_BASE_URL_DATASTATUS")
    );

    /** OpenAI 잔액 조회 */
    const getTokenUsage = useMutation(
        async (data) => await api.post(data, "/TokenUse/list", "API_BASE_URL_OPENAI")
    );

    /** 충전 금액 조회 */
    const getChargeCost = useMutation(
        async (data) => await api.post(data, "/TokenUse/chargecostselect", "API_BASE_URL_OPENAI")
    );

    /** 충전 금액 업데이트 */
    const updateChargeCost = useMutation(
        async (data) => await api.post(data, "/TokenUse/chargecostup", "API_BASE_URL_OPENAI")
    );

    return {
        getPageMetadata,
        getDataInfo,
        syncMap,
        pageList,
        getDpContext,
        getTokenUsage,
        getChargeCost,
        updateChargeCost
    };
}
