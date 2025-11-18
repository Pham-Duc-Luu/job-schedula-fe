// src/services/adminService.ts

import { api } from '../axios';

export interface AdminRequest {
  email: string;
  phoneNumber: string;
  name: string;
  password: string;
}

export interface AdminResponse {
  id: number;
  email: string;
  phoneNumber: string;
  name: string;
}

export const createAdmin = async (
  admin: AdminRequest
): Promise<AdminResponse> => {
  const { data } = await api.post('/admins/login', admin);
  return data;
};

export const loginAdmin = async (
  admin: Pick<AdminRequest, 'email' | 'password'>
): Promise<AdminResponse> => {
  const { data } = await api.post('/admins/sign-in', admin);
  return data;
};
