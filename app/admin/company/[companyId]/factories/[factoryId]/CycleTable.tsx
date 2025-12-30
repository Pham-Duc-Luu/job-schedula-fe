'use client';

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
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
  FactoryStatus,
  getFactoryCycle,
  useCreateFactoryCycle,
  useDeleteFactoryCycleMutation,
  useUpdateFactoryCycleMutation,
} from '@/lib/admin-api/api/factoryCycle';
import { Chip } from '@heroui/react';
import { useQuery } from '@tanstack/react-query';
import { ChevronRight, FilePen, Plus, Trash2Icon } from 'lucide-react';
import { useParams, usePathname, useRouter } from 'next/navigation';
import CycleForm from './CycleForm';

const CycleTable = () => {
  const { companyId, factoryId } = useParams();
  const factoryCycleQuery = useQuery({
    queryKey: ['factoryCycle', factoryId],
    queryFn: () =>
      getFactoryCycle({
        companyId: Number(companyId),
        factoryId: Number(factoryId),
      }),
  });
  const pathname = usePathname();
  const route = useRouter();

  const updateCycleMutation = useUpdateFactoryCycleMutation();
  const createCycle = useCreateFactoryCycle();
  const deleteCycle = useDeleteFactoryCycleMutation();
  return (
    <div className=" mt-16">
      <div className=" flex justify-between">
        <h2 className=" font-bold">Danh sách các chu trình có trong nhà máy</h2>
        <CycleForm
          isPending={updateCycleMutation.isPending}
          onSubmit={(e) => {
            createCycle.mutate({
              companyId: Number(companyId),
              factoryId: Number(factoryId),
              data: e,
            });
          }}>
          <Button variant={'ghost'}>
            Thêm các chu kỳ hoạt đông trong nhà máy
            <Plus />
          </Button>
        </CycleForm>
      </div>
      <div>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="">Tên</TableHead>
              <TableHead>Mô tả</TableHead>
              <TableHead>Trạng thái</TableHead>
              <TableHead></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {factoryCycleQuery.data?.map((i) => {
              const statuslabel = FactoryStatus.find((o) => o.key === i.status);

              return (
                <TableRow>
                  <TableCell className="font-medium">{i.name}</TableCell>
                  <TableCell>{i.description}</TableCell>
                  <TableCell>
                    {statuslabel && (
                      <Chip color={statuslabel.color}>{statuslabel.label}</Chip>
                    )}
                  </TableCell>
                  <TableCell>
                    <div className=" space-x-6">
                      <CycleForm
                        isPending={updateCycleMutation.isPending}
                        onSubmit={(e) => {
                          updateCycleMutation.mutate({
                            params: {
                              companyId: Number(companyId),
                              factoryId: Number(factoryId),
                              cycleId: i.id,
                            },
                            data: {
                              ...e,
                            },
                          });
                        }}
                        initData={{
                          name: i.name,
                          description: i.description,
                          status: i.status,
                        }}>
                        <Button>
                          <FilePen />
                        </Button>
                      </CycleForm>

                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button
                            variant="outline"
                            className="hover:bg-destructive/10! text-destructive! border-destructive! focus-visible:ring-destructive/20 dark:focus-visible:ring-destructive/40">
                            <Trash2Icon />
                          </Button>
                        </AlertDialogTrigger>

                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>
                              Xác nhận xóa quy trình
                            </AlertDialogTitle>

                            <AlertDialogDescription>
                              Bạn có chắc chắn muốn xóa quy trình
                              <span className="font-semibold text-destructive">
                                {i.name}
                              </span>
                              ?
                              <br />
                              <br />
                              <span className="text-sm text-muted-foreground">
                                Tất cả dữ liệu liên quan như:
                                <ul className="list-disc ml-5 mt-2">
                                  <li>Các công đoạn trong quy trình</li>
                                  <li>Phân công máy móc / nhân sự</li>
                                  <li>Lịch sử vận hành</li>
                                </ul>
                                sẽ bị <b>xóa vĩnh viễn</b> và không thể khôi
                                phục.
                              </span>
                            </AlertDialogDescription>
                          </AlertDialogHeader>

                          <AlertDialogFooter>
                            <AlertDialogCancel>Hủy</AlertDialogCancel>

                            <AlertDialogAction
                              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                              onClick={() => {
                                deleteCycle.mutate({
                                  params: {
                                    companyId: Number(companyId),
                                    factoryId: Number(factoryId),
                                    cycleId: Number(i.id),
                                  },
                                });
                              }}>
                              Xóa
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>

                      <Button
                        variant={'outline'}
                        onClick={(e) => {
                          route.push(`${pathname}/cycle/${i.id}`);
                        }}>
                        <ChevronRight />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
    </div>
  );
};

export default CycleTable;
