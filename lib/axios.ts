import axios from 'axios';

export const adminApi = axios.create({
  baseURL: process.env.NEXT_PUBLIC_BACKEND_API_URL + '/admin', // your Next.js API base
  withCredentials: true, // 👈 very important
  headers: {
    'Content-Type': 'application/json',
  },
});

// Nếu muốn redirect ở bất cứ chỗ nào, dùng interceptor
adminApi.interceptors.response.use(
  (response) => response,
  (error) => {
    console.log(error);

    if (error.response?.status === 401) {
      // redirect sang login
      window.location.href = '/auth/login';
    }
    return Promise.reject(error);
  }
);

export const unAuthApi = axios.create({
  baseURL: process.env.NEXT_PUBLIC_BACKEND_API_URL, // your Next.js API base
  withCredentials: true, // 👈 very important
  headers: {
    'Content-Type': 'application/json',
  },
});

export const machineManagerApi = axios.create({
  baseURL: process.env.NEXT_PUBLIC_BACKEND_API_URL + '/manager/machine', // your Next.js API base
  withCredentials: true, // 👈 very important
  headers: {
    'Content-Type': 'application/json',
  },
});

export const factoryeManagerApi = axios.create({
  baseURL: process.env.NEXT_PUBLIC_BACKEND_API_URL + '/factory-manager', // your Next.js API base
  withCredentials: true, // 👈 very important
  headers: {
    'Content-Type': 'application/json',
  },
});

export const employeApi = axios.create({
  baseURL: process.env.NEXT_PUBLIC_BACKEND_API_URL + '/employee', // your Next.js API base
  withCredentials: true, // 👈 very important
  headers: {
    'Content-Type': 'application/json',
  },
});

export const companyTaskManagerApi = axios.create({
  baseURL: process.env.NEXT_PUBLIC_BACKEND_API_URL + '/company-task/manager', // your Next.js API base
  withCredentials: true, // 👈 very important
  headers: {
    'Content-Type': 'application/json',
  },
});
