import { createStore } from "redux";
import persistedReducer from "../reducer/RootReducers";

export default createStore(persistedReducer);
