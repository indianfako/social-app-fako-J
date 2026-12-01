const isNode = typeof window === 'undefined';
const windowObj = isNode ? { localStorage: new Map() } : window;
const storage = windowObj.localStorage;

const toSnakeCase = (str) => {
	return str.replace(/([A-Z])/g, '_$1').toLowerCase();
}

const INVALID_PARAM_VALUES = new Set(['null', 'undefined', 'YOUR_PERSONAL_ACCESS_TOKEN']);

const normalizeParamValue = (val) => {
	if (typeof val !== 'string') return null;
	const trimmed = val.trim();
	if (!trimmed || INVALID_PARAM_VALUES.has(trimmed)) return null;
	return trimmed;
};

const getAppParamValue = (paramName, { defaultValue = undefined, removeFromUrl = false } = {}) => {
	if (isNode) {
		return normalizeParamValue(defaultValue);
	}
	const storageKey = `base44_${toSnakeCase(paramName)}`;
	const urlParams = new URLSearchParams(window.location.search);
	const searchParam = normalizeParamValue(urlParams.get(paramName));
	if (removeFromUrl) {
		urlParams.delete(paramName);
		const newUrl = `${window.location.pathname}${urlParams.toString() ? `?${urlParams.toString()}` : ""
			}${window.location.hash}`;
		window.history.replaceState({}, document.title, newUrl);
	}
	if (searchParam) {
		storage.setItem(storageKey, searchParam);
		return searchParam;
	}
	const normalizedDefault = normalizeParamValue(defaultValue);
	if (normalizedDefault) {
		storage.setItem(storageKey, normalizedDefault);
		return normalizedDefault;
	}
	const storedValue = normalizeParamValue(storage.getItem(storageKey));
	if (storedValue) {
		return storedValue;
	}
	storage.removeItem(storageKey);
	return null;
}

const getAppParams = () => {
	if (getAppParamValue("clear_access_token") === 'true') {
		storage.removeItem('base44_access_token');
		storage.removeItem('token');
	}
	return {
		appId: getAppParamValue("app_id", { defaultValue: import.meta.env.VITE_BASE44_APP_ID || '6997acf9fc8089b4ff4454e4' }),
		token: getAppParamValue("access_token", { defaultValue: import.meta.env.VITE_BASE44_ACCESS_TOKEN, removeFromUrl: true }),
		fromUrl: getAppParamValue("from_url", { defaultValue: window.location.href }),
		functionsVersion: getAppParamValue("functions_version", { defaultValue: import.meta.env.VITE_BASE44_FUNCTIONS_VERSION }),
		appBaseUrl: getAppParamValue("app_base_url", { defaultValue: import.meta.env.VITE_BASE44_APP_BASE_URL }),
	}
}


export const appParams = {
	...getAppParams()
}
