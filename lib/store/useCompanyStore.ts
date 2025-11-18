import { faker } from '@faker-js/faker';
import { create } from 'zustand';

export type Company = {
  id: number;
  name: string;
  logoUrl?: string;
  location?: string;
  website?: string;
  domain?: string;
  description?: string;
  machines: string[];
  factories: string[];
  workers: string[];
};

// Helper function to create mock companies
const createMockCompanies = (count = 5): Company[] =>
  Array.from({ length: count }).map((i, j) => ({
    id: j,
    name: faker.company.name(),
    logoUrl: faker.image.urlPicsumPhotos({ width: 80, height: 80 }),
    location: `${faker.location.city()}, ${faker.location.country()}`,
    website: faker.internet.url(),
    description: faker.company.catchPhrase(),
    domain: faker.internet.domainName(),
    machines: Array.from({ length: faker.number.int({ min: 2, max: 6 }) }).map(
      () => faker.commerce.productName()
    ),
    factories: Array.from({ length: faker.number.int({ min: 1, max: 3 }) }).map(
      () => faker.company.name() + ' Factory'
    ),
    workers: Array.from({ length: faker.number.int({ min: 5, max: 15 }) }).map(
      () => faker.person.fullName()
    ),
  }));

type CompanyStore = {
  companies: Company[];
  selectedCompany: Company | null;
  selectCompany: (id: number) => void;
  addCompany: (data: Omit<Company, 'id'>) => void;
  generateMockData: (count?: number) => void;
};

export const useCompanyStore = create<CompanyStore>((set, get) => {
  const initCompanies = createMockCompanies(5);

  return {
    companies: initCompanies,
    selectedCompany: initCompanies[0],
    selectCompany: (id) => {
      const company = get().companies.find((c) => c.id === id) || null;
      set({ selectedCompany: company });
    },

    addCompany: (data) => {
      const newCompany: Company = {
        id: faker.number.int(),
        ...data,
        machines: data.machines || [],
        factories: data.factories || [],
        workers: data.workers || [],
      };
      set((state) => ({ companies: [...state.companies, newCompany] }));
    },

    generateMockData: (count = 5) => {
      const mockCompanies = Array.from({ length: count }).map(() => ({
        id: faker.number.int(),
        name: faker.company.name(),
        logoUrl: faker.image.urlPicsumPhotos({ width: 80, height: 80 }),
        location: `${faker.location.city()}, ${faker.location.country()}`,
        website: faker.internet.url(),
        description: faker.company.catchPhrase(),
        machines: Array.from({
          length: faker.number.int({ min: 2, max: 6 }),
        }).map(() => faker.commerce.productName()),
        factories: Array.from({
          length: faker.number.int({ min: 1, max: 3 }),
        }).map(() => faker.company.name() + ' Factory'),
        workers: Array.from({
          length: faker.number.int({ min: 5, max: 15 }),
        }).map(() => faker.person.fullName()),
      }));
      set({ companies: mockCompanies });
    },
  };
});
