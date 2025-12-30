'use client';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { MultiSelect } from '@/components/ui/multi-select';
import { Spinner } from '@/components/ui/spinner';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  getFactoryDetail,
  RequestMachines,
  STATUS_OPTIONS,
} from '@/lib/admin-api/api/factory';
import { getMachines } from '@/lib/admin-api/api/machine';
import { Chip, Divider } from '@heroui/react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import { Plus, Save } from 'lucide-react';
import { useParams } from 'next/navigation';
import { useState } from 'react';
import { toast } from 'react-toastify';
import CycleTable from './CycleTable';

const page = () => {
  const { companyId, factoryId } = useParams();

  const getMachineQuery = useQuery({
    queryKey: ['machines', companyId],
    queryFn: () => getMachines(companyId),
  });
  const queryClient = useQueryClient();

  const getFactory = useQuery({
    queryKey: ['factory', companyId],
    queryFn: () => getFactoryDetail(Number(factoryId), Number(companyId)),
  });

  const requesteMachineInFactoryMution = useMutation({
    mutationFn: (machines: number[]) =>
      RequestMachines(machines, { companyId, factoryId }),
    onSuccess: () => {
      toast.warn('Yêu cầu đang chờ phê duyệt!');
      queryClient.invalidateQueries({ queryKey: ['factory', factoryId] });
      setOpenAddMachine(false);
    },
    onError: (err: AxiosError) => {
      if (err?.response?.data?.detail) {
        toast.error(`Có lỗi: ${err?.response?.data?.detail}`);
      } else {
        toast.error('Đã có lỗi xảy ra!!');
      }
    },
  });

  const [openAddMachine, setOpenAddMachine] = useState(false);

  const [selectedMachines, setSelectedMachines] = useState<string[]>();

  // useEffect(() => {
  //   getFactory.data?.machines &&
  //     setSelectedMachines(getFactory.data?.machines.map((i) => i.code));
  // }, [getFactory.data?.machines]);
  return (
    <div className="p-6 w-full">
      <div className=" flex  justify-between">
        <h1 className="text-2xl font-bold mb-4">
          Thông tin chi tiết về nhà máy
        </h1>
      </div>
      <div className=" my-4 gap-4 ">
        <div className="flex justify-between">
          <h2 className=" font-bold my-4">Các máy móc có trong nhà máy</h2>
          <DropdownMenu onOpenChange={setOpenAddMachine} open={openAddMachine}>
            <DropdownMenuTrigger asChild>
              <Button variant={'ghost'}>
                Thêm các máy móc
                <Plus />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className=" max-w-[800px]">
              {getMachineQuery.isLoading && <Spinner></Spinner>}
              {getMachineQuery.data && getMachineQuery.data.length > 0 && (
                <>
                  <DropdownMenuLabel className=" flex items-center gap-4">
                    <div>Máy móc có trong nhà máy</div>
                    <Button
                      variant={'outline'}
                      onClick={() => {
                        const machines = selectedMachines?.map((item) => {
                          return getMachineQuery.data.find((machine) => {
                            return machine.code == item;
                          })?.id!;
                        });
                        machines &&
                          requesteMachineInFactoryMution.mutate(machines);
                      }}>
                      Lưu <Save />
                    </Button>
                  </DropdownMenuLabel>
                  <MultiSelect
                    options={getMachineQuery.data
                      ?.filter((i) => {
                        const existedMachine = getFactory.data?.machines.find(
                          (mif) => mif.id === i.id
                        );
                        return !existedMachine;
                      })
                      .map((item) => ({
                        value: item.code,
                        label: `[${item.code}] - ${item.name}`,
                      }))}
                    onValueChange={setSelectedMachines}
                    defaultValue={selectedMachines}
                    responsive={true}
                  />
                </>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        <Table className="border rounded-lg  ">
          <TableHeader>
            <TableRow className=" ">
              <TableHead>Mã</TableHead>
              <TableHead>tên</TableHead>
              <TableHead>Mô tả</TableHead>
              <TableHead>Loại</TableHead>
              <TableHead>Trạng thái hiện tại</TableHead>

              <TableHead className="text-right"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {getFactory.data?.machines?.map((m) => {
              const status = STATUS_OPTIONS.find((i) => i.key === m.status);

              return (
                <TableRow key={m.code}>
                  <TableCell>{m.code}</TableCell>

                  <TableCell>{m.name}</TableCell>
                  <TableCell>{m.description}</TableCell>
                  <TableCell>{m.type}</TableCell>
                  <TableCell>
                    <Chip color={status?.color}>{status?.label}</Chip>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>

      <>{/* <JobList></JobList> */}</>
      <Divider className=" my-3"></Divider>
      <CycleTable></CycleTable>
      {/* <Schedula></Schedula> */}
    </div>
  );
};

export default page;
