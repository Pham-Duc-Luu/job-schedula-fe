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
  MachineUpdateRequest,
  updateFactoryMachines,
} from '@/lib/api/factory';
import { getMachine } from '@/lib/api/machine';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Save } from 'lucide-react';
import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import JobList from './jobList';

const page = () => {
  const { companyId, factoryId } = useParams();

  const getMachineQuery = useQuery({
    queryKey: ['machines', companyId],
    queryFn: () => getMachine(companyId),
  });
  const queryClient = useQueryClient();

  const getFactory = useQuery({
    queryKey: ['factory', companyId],
    queryFn: () => getFactoryDetail(Number(factoryId), Number(companyId)),
  });

  const updateMachineInFactoryMution = useMutation({
    mutationFn: ({
      factoryId,
      machines,
    }: {
      factoryId: number;
      machines: MachineUpdateRequest[];
    }) => updateFactoryMachines(factoryId, machines),
    onSuccess: () => {
      toast.success('Machine created successfully!');
      queryClient.invalidateQueries({ queryKey: ['factory', companyId] });
      setOpenAddMachine(false);
    },
    onError: (err: any) => {
      toast.error(`Failed to create machine: ${err.message}`);
    },
  });

  const [openAddMachine, setOpenAddMachine] = useState(false);

  const [selectedMachines, setSelectedMachines] = useState<string[]>();

  useEffect(() => {
    getFactory.data?.machines &&
      setSelectedMachines(getFactory.data?.machines.map((i) => i.code));
  }, [getFactory.data?.machines]);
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
                        updateMachineInFactoryMution.mutate({
                          factoryId: Number(factoryId),
                          machines: selectedMachines.map((item) => ({
                            machineId: getMachineQuery.data.find((machine) => {
                              return machine.code == item;
                            })?.id!,
                            isActive: true,
                          })),
                        });
                      }}>
                      Lưu <Save />
                    </Button>
                  </DropdownMenuLabel>
                  <MultiSelect
                    options={getMachineQuery.data.map((item) => ({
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

              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {getFactory.data?.machines?.map((m) => (
              <TableRow key={m.code}>
                <TableCell>{m.code}</TableCell>

                <TableCell>{m.name}</TableCell>
                <TableCell>{m.description}</TableCell>
                <TableCell>{m.type}</TableCell>
                <TableCell>
                  {m.isActive ? 'Đang hoạt động' : 'Chưa hoạt động'}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <>
        <JobList></JobList>
      </>
    </div>
  );
};

export default page;
