
import axios from "axios";
import { baseUrl } from './config.jsx';
import { attachApiErrorTracking } from './apiErrorHandler.jsx';

const ErpTeamRequest = axios.create({
    baseURL: baseUrl,
    // withCredentials: true,
    headers: {
        // Identifies the web client to the backend. Endpoints shared with the
        // legacy mobile app serve real data only when this header is present.
        "X-Client": "web",
    },
});

attachApiErrorTracking(ErpTeamRequest);

export default ErpTeamRequest;