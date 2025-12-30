import { adminApi } from '@/lib/axios';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import { toast } from 'react-toastify';

export interface IFactoryDistance {
  id: number;
  factory_from_id: number;
  factory_to_id: number;
  distance_km?: number;
  travel_time_hours?: number;
  factory_from: {
    name: string;
    description: string;
    factoryManager: number;
  };
  factory_to: {
    name: string;
    description: string;
    factoryManager: number;
  };
}
// Create a factory for a company
export const createFactorydistance = async (
  companyId: number,
  factoryDistance: Pick<
    IFactoryDistance,
    'factory_from_id' | 'factory_to_id' | 'distance_km' | 'travel_time_hours'
  >
): Promise<IFactoryDistance> => {
  const { data } = await adminApi.post(
    `/company/${companyId}/factory-distance`,
    factoryDistance
  );
  return data;
};

export const getFactorieDistances = async (
  companyId: number
): Promise<IFactoryDistance[]> => {
  const { data } = await adminApi.get(`/company/${companyId}/factory-distance`);
  return data;
};

export const useFactoryDistancesQuery = (companyId: number) => {
  return useQuery({
    queryKey: ['factory-distances', companyId],
    queryFn: () => getFactorieDistances(companyId),
    enabled: !!companyId, // chỉ chạy khi companyId tồn tại
  });
};

export const useCreateFactoryDistanceMutation = (companyId: number) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: {
      factory_from_id: number;
      factory_to_id: number;
      distance_km?: number;
      travel_time_hours?: number;
    }) => createFactorydistance(companyId, payload),
    onError: (err: AxiosError) => {
      if (err?.response?.data?.detail) {
        toast.error(`Có lỗi: ${err?.response?.data?.detail}`);
      } else {
        toast.error('Đã có lỗi xảy ra!!');
      }
    },
    onSuccess: () => {
      toast.success('Cập nhập thành công!');

      // Tự động refetch list
      queryClient.invalidateQueries({
        queryKey: ['factory-distances', companyId],
      });
    },
  });
};
