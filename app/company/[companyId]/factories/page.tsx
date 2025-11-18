'use client';

import FactoryForm from '@/components/CreateFactoryForm';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { fetchEmployeesByCompany } from '@/lib/api/employee';
import {
  createFactory,
  FactoryRequest,
  genMockFactory,
  getFactories,
  updateFactory,
} from '@/lib/api/factory';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';

export default function FactoryManagementPage() {
  const { companyId } = useParams();
  if (!companyId) return <></>;

  const factoryQuery = useQuery({
    queryKey: ['factories', companyId],
    queryFn: () => getFactories(companyId),
  });

  const queryClient = useQueryClient();

  const [open, setOpen] = useState(false);

  const mutationCreateFactory = useMutation({
    mutationFn: (data: FactoryRequest) => createFactory(companyId, data),
    onSuccess: () => {
      toast.success('Factory created successfully!');
      queryClient.invalidateQueries(['factories', companyId]); // optional if you fetch factory list elsewhere
      setOpen(false);
    },
    onError: (err: AxiosError) => {
      if (err?.response?.data?.detail) {
        toast.error(`Có lỗi: ${err?.response?.data?.detail}`);
      } else {
        toast.error('Đã có lỗi xảy ra!!');
      }
    },
  });

  const mutationUpdateFactory = useMutation({
    mutationFn: (data: FactoryRequest) => updateFactory(companyId, data),
    onSuccess: () => {
      toast.success('Thông tin về nhà máy đã được cập nhập!');
      queryClient.invalidateQueries(['factories', companyId, 'employee']); // optional if you fetch factory list elsewhere
      setOpen(false);
    },
    onError: (err: AxiosError) => {
      if (err?.response?.data?.detail) {
        toast.error(`Có lỗi: ${err?.response?.data?.detail}`);
      } else {
        toast.error('Đã có lỗi xảy ra!!');
      }
    },
  });

  const employeesQuery = useQuery({
    queryKey: ['employees', companyId],
    queryFn: () => fetchEmployeesByCompany(Number(companyId)),
  });

  const [examFactory, setexamFactory] = useState(genMockFactory());

  useEffect(() => {
    setexamFactory(genMockFactory());
  }, [open]);

  const route = useRouter();

  return (
    <div className="p-6 w-full">
      <div className=" flex  justify-between">
        <h1 className="text-2xl font-bold mb-4">Quản lý nhà máy</h1>

        <FactoryForm
          state="CREATE"
          open={open}
          setOpen={setOpen}
          isPending={mutationCreateFactory.isPending}
          onSubmit={(e) => {
            mutationCreateFactory.mutate(e);
          }}
          factor={examFactory}
          companyId={Number(companyId)}></FactoryForm>
      </div>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Tên nhà máy</TableHead>
            <TableHead>Mô tả</TableHead>
            <TableHead>Người quản lí</TableHead>
            {/* <TableHead>Số máy</TableHead>
            <TableHead>Số job</TableHead> */}
            <TableHead></TableHead>
          </TableRow>
        </TableHeader>

        <TableBody>
          {factoryQuery.data?.map((f) => (
            <TableRow key={f.id}>
              <TableCell>{f.name}</TableCell>
              <TableCell>{f.description}</TableCell>
              <TableCell>
                {f.factoryManager ? f.manager?.fullName : '-'}
              </TableCell>
              <TableCell></TableCell>
              <TableCell></TableCell>
              <TableCell className="flex gap-2 flex-row">
                <FactoryForm
                  state="CREATE"
                  isPending={mutationUpdateFactory.isPending}
                  onSubmit={(e) => {
                    mutationUpdateFactory.mutate(e);
                  }}
                  factor={f}
                  FormButton={<Button size="sm">Chỉnh sửa</Button>}
                  companyId={Number(companyId)}></FactoryForm>
                <Button
                  variant="outline"
                  onClick={() => route.push(`factories/${f.id}`)}>
                  Xem chi tiết
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
