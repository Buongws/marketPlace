import axios from 'axios';

import { getApiBaseUrl } from './environment';

export const axiosClient = axios.create({
  baseURL: getApiBaseUrl(),
  headers: {
    Accept: 'application/json',
  },
  timeout: 10_000,
});
