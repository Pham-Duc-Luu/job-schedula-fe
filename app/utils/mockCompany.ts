// src/utils/mockCompany.ts
import { CompanyRequest } from '@/lib/admin-api/api/company';
import { faker } from '@faker-js/faker';

/**
 * Generate a random CompanyRequest object
 */
export const generateMockCompany = (ownerId: number): CompanyRequest => {
  return {
    name: faker.company.name(),
    description: faker.company.catchPhrase(),
    email: faker.internet.email(),
    phoneNumber: faker.phone.number(),
    fax: faker.phone.number(),
    owner: ownerId,
    domain: faker.internet.domainName(),
  };
};

/**
 * Generate an array of mock CompanyRequest objects
 */
export const generateMockCompanies = (
  ownerId: number,
  count: number = 5
): CompanyRequest[] => {
  return Array.from({ length: count }, () => generateMockCompany(ownerId));
};
