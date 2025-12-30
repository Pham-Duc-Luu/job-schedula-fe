// import { Factory } from '@/lib/store/factoryStore';
// import { useQuery } from '@tanstack/react-query';
// import { z } from 'zod';
// import { adminApi as api } from '../../axios';

// export interface LocationResponse extends LocationRequest {
//   id: number;
//   factory?: Partial<Factory>;
// }

// export interface LocationType {
//   key: string;
//   label: string;
// }

// export const LocationType = [
//   { key: 'factory', label: 'Nhà máy' },
//   { key: 'residence', label: 'Khu dân cư' },
//   { key: 'private_house', label: 'Nhà riêng' },
// ] as const;

// export const LocationRequestSchema = z.object({
//   id: z.number().optional(),
//   name: z.string().trim().min(1),
//   address: z.string().trim().optional(),
//   type: z.enum(LocationType.map((i) => i.key)).optional(),
// });

// // If you want the TS type inferred from the schema:
// export type LocationRequest = z.infer<typeof LocationRequestSchema>;

// export const getLocations = async (
//   companyId: number
// ): Promise<LocationResponse[]> => {
//   const { data } = await api.get(`/companies/${companyId}/locations/`);
//   return data;
// };

// export const createLocations = async (
//   companyId: number,
//   input: Omit<LocationRequest, 'id'>
// ): Promise<LocationResponse> => {
//   const { data } = await api.post(`/companies/${companyId}/locations/`, input);
//   return data;
// };

// export const getLocationType = async (): Promise<LocationType[]> => {
//   const { data } = await api.get(`/catalog/location_type`);
//   return data;
// };

// export const useGetLocations = (companyId: number) => {
//   return useQuery({
//     queryKey: ['locations', companyId],
//     queryFn: () => getLocations(companyId),
//     enabled: !!companyId,
//   });
// };
