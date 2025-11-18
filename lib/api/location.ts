import { api } from '../axios';

export interface LocationResponse {
  id: number;
  name: string;
  address: string;
  type: string;
}

export interface LocationType {
  key: string;
  label: string;
}

export const getLocations = async (
  companyId: number
): Promise<LocationResponse[]> => {
  const { data } = await api.get(`/companies/${companyId}/locations/`);
  return data;
};

export const getLocationType = async (): Promise<LocationType[]> => {
  const { data } = await api.get(`/catalog/location_type`);
  return data;
};
