// src/services/companyService.ts
import { adminApi as api } from '../../axios';

export interface CompanyResponse {
  id: number;
  name: string;
  description: string;
  email: string;
  phoneNumber: string;
  fax: string;
  owner: number;
  domain: string;
  equipementManagerId: number;
}

export interface CompanyRequest {
  name: string;
  description: string;
  email: string;
  phoneNumber: string;
  fax: string;
  owner: number;
  equipementManagerId?: number;
  domain: string;
}

export const fetchCompaniesByOwner = async (
  ownerId: number,
  skip = 0,
  limit = 100
): Promise<CompanyResponse[]> => {
  const { data } = await api.get(`/companies`, {
    params: { skip, limit },
  });
  return data;
};

// Create a new company for an owner
export const createCompany = async (
  company: CompanyRequest
): Promise<CompanyResponse> => {
  const { data } = await api.post(`/companies`, company);
  return data;
};

// Fetch a single company by ID
export const fetchCompanyById = async (
  companyId: number
): Promise<CompanyResponse> => {
  const { data } = await api.get(`/companies/${companyId}`);
  return data;
};

/**
 * Update a company by ID
 */
export const updateCompany = async (
  companyId: number,
  company: CompanyRequest
): Promise<CompanyResponse> => {
  const { data } = await api.put(`/companies/${companyId}`, company);
  return data;
};
