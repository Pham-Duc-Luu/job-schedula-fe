'use client';

import MachineRequestDialog from '@/app/admin/company/[companyId]/machines/MachineRequestDialog';
import { MachineForm } from '@/components/machine-form';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import {
  createMachine,
  generateMockMachine,
  getMachines,
  MachineRequest,
} from '@/lib/admin-api/api/machine';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Edit, Factory } from 'lucide-react';
import { useParams, usePathname, useRouter } from 'next/navigation';
import { useState } from 'react';
import { toast } from 'react-toastify';

export default function MachineTablePage() {
  const { companyId } = useParams();
  if (!companyId) return <></>;
  const {
    data: machines,
    isLoading,
    isError,
    refetch,
    error,
  } = useQuery({
    queryKey: ['machines-in-compnay', companyId],
    queryFn: () => getMachines(companyId),
  });

  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: (data: MachineRequest) => createMachine(companyId, data),
    onSuccess: () => {
      toast.success('Tạo máy mới thành công!');

      refetch();

      queryClient.invalidateQueries({ queryKey: ['machines', companyId] });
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
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const route = useRouter();
  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">Quản lí máy móc </h1>
        <MachineForm
          machine={generateMockMachine()}
          isPending={mutation.isPending}
          open={open}
          setOpen={setOpen}
          onSubmit={(e) => mutation.mutate(e)}
          companyId={Number(companyId)}></MachineForm>
      </div>
      <div className="w-[1500px]">
        <Table className="border rounded-lg  ">
          <TableHeader>
            <TableRow className=" ">
              <TableHead>Mã</TableHead>
              <TableHead>tên</TableHead>
              <TableHead>Mô tả</TableHead>
              <TableHead>Loại</TableHead>
              <TableHead>Trang web hướng dẫn</TableHead>
              <TableHead>Nhà cung cấp</TableHead>
              <TableHead>Ghi chú</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {machines?.map((m) => (
              <TableRow className=" gap-3" key={m.id}>
                <TableCell>{m.code}</TableCell>
                <TableCell>{m.name || '-'}</TableCell>
                <TableCell className=" max-w-20 overflow-hidden text-ellipsis">
                  {m.description}
                </TableCell>
                <TableCell>{m.type || '-'}</TableCell>
                <TableCell>{m.manual_url || '-'}</TableCell>
                <TableCell>{m.vendor || '-'}</TableCell>
                <TableCell className=" max-w-20 overflow-hidden text-ellipsis">
                  {m.note || '-'}
                </TableCell>

                <TableCell className="flex justify-end gap-2">
                  <MachineForm
                    FormButton={
                      <Button variant="outline" size="sm">
                        <Edit className="w-4 h-4" />
                      </Button>
                    }
                    machine={m}
                    companyId={Number(companyId)}></MachineForm>
                  {/*
                  <Button variant="destructive" size="sm">
                    <Trash2 className="w-4 h-4" />
                  </Button> */}
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <MachineRequestDialog machineId={m.id}>
                        <Button variant={'outline'}>
                          <Factory />
                        </Button>
                      </MachineRequestDialog>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>Xem các nhà máy đang dùng</p>
                    </TooltipContent>
                  </Tooltip>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
