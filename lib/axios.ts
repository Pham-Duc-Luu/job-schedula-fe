import axios from 'axios';

export const api = axios.create({
  baseURL: 'http://localhost:8000', // your Next.js API base
  withCredentials: true, // 👈 very important
  headers: {
    'Content-Type': 'application/json',
  },
});
