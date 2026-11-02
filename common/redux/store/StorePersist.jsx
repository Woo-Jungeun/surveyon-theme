import store from "./Store";
import { persistStore } from "redux-persist";

export const persistor = persistStore(store);
