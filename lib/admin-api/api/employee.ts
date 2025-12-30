// src/services/employeeService.ts
import { faker } from '@faker-js/faker';
import { useQuery } from '@tanstack/react-query';
import { adminApi as api } from '../../axios';

export interface EmployeeResponse {
  id: number;
  companyId: number;
  email: string;
  phoneNumber: string;
  employeeSkillList?: string[]; // could be JSON or comma-separated string
  roleList: string[]; // e.g., ["STAFF"]
  locationId?: number;
  fullName: string;
  password: string;
}

export interface EmployeeRequest {
  phoneNumber: string;
  employeeSkillList?: string[];
  roleList?: string[];
  locationId?: number;
  password?: string;
  fullName: string;
}

export interface EmployeeSkill {
  key: string;
  label: string;
}

/**
 * Create an employee for a company
 */
export const createEmployee = async (
  companyId: number,
  employee: EmployeeRequest
): Promise<EmployeeResponse> => {
  const { data } = await api.post(`/employees/company/${companyId}`, employee);
  return data;
};

export const updateEmployee = async (
  employee_id: number,
  employee: Partial<EmployeeRequest>
): Promise<EmployeeResponse> => {
  const { data } = await api.put(
    `/employees/employees/${employee_id}`,
    employee
  );
  return data;
};

/**
 * Fetch all employees for a given company
 */
export const fetchEmployeesByCompany = async (
  companyId: number
): Promise<EmployeeResponse[]> => {
  const { data } = await api.get(`/employees/company/${companyId}`);
  return data;
};

export const fetchEmployeeInCompany = async (
  companyId: number,
  employeeId: number
): Promise<EmployeeResponse> => {
  const { data } = await api.get(
    `/employees/company/${companyId}/${employeeId}`
  );
  return data;
};

export const fetchEmployeeSkillList = async (): Promise<EmployeeSkill[]> => {
  const { data } = await api.get(`/employees/employee/skillset`);
  return data;
};

export function generateMockEmployee(): EmployeeRequest {
  return {
    fullName: faker.person.fullName(),
    phoneNumber: faker.phone.number(),

    roleList: ['STAFF'],
    password: faker.internet.password({ length: 10 }),
  };
}

export const useEmployeesByCompany = (companyId: number) => {
  return useQuery({
    queryKey: ['employees', companyId],
    queryFn: () => fetchEmployeesByCompany(companyId),
    enabled: !!companyId,
    staleTime: 5 * 60 * 1000, // 5 phút
  });
};

export const getSkillLabels = (
  skillKeys: string[] = [],
  allSkills: EmployeeSkill[] = []
): string => {
  const labels = skillKeys
    .map((key) => allSkills.find((s) => s.key === key)?.label)
    .filter(Boolean); // remove undefined
  return labels.join(', ');
};
