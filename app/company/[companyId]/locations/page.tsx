'use client';

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { getLocations, getLocationType } from '@/lib/api/location';
import { useQuery } from '@tanstack/react-query';
import { useParams } from 'next/navigation';

const page = () => {
  const { companyId } = useParams();

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['locations'],
    queryFn: () => getLocations(companyId),
  });

  const getLocationTypeQuery = useQuery({
    queryKey: ['location-type'],
    queryFn: () => getLocationType(),
  });
  console.log(getLocationTypeQuery.data);

  return (
    <div className="p-6 w-full">
      <div className=" flex  justify-between">
        <h1 className="text-2xl font-bold mb-4">Quản lý nhà máy</h1>
      </div>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>ID</TableHead>
            <TableHead>Tên</TableHead>
            <TableHead>Địa chỉ</TableHead>
            <TableHead>Loại </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {data?.map((location) => (
            <TableRow key={location.id}>
              <TableCell>{location.id}</TableCell>
              <TableCell>{location.name}</TableCell>
              <TableCell>{location.address}</TableCell>
              <TableCell className="capitalize">
                {
                  getLocationTypeQuery.data?.find(
                    (o) => o.key === location.type
                  )?.label
                }
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
};

export default page;
