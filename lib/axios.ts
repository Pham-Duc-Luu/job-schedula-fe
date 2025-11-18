import axios from 'axios';

export const api = axios.create({
  baseURL: process.env.BACKEND_URL, // your Next.js API base
  withCredentials: true, // 👈 very important
  headers: {
    'Content-Type': 'application/json',
  },
});
