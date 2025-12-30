import { Card, CardContent, CardHeader } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { fetchEmployeeSkillList } from '@/lib/admin-api/api/employee';
import {
  generateMockTask,
  TaskForEmployee,
  useCreateTaskForEmployee,
  useDeleteTaskForEmployee,
  useGetAllTaskForEmployee,
  useUpdateTaskForEmployee,
  WEEKDAY_MAP_VI,
} from '@/lib/company-task-api/jobForEmployee';
import { Button } from '@heroui/react';
import { useQuery } from '@tanstack/react-query';
import { Pencil, Trash } from 'lucide-react';
import CompanyJobForm from './CompanyJobForm';

type TaskWithId = TaskForEmployee & { id: number };

interface TaskTableProps {
  companyId: number;
}

export default function JobTable({ companyId }: TaskTableProps) {
  const { data, isLoading, isError, refetch } =
    useGetAllTaskForEmployee(companyId);

  const { data: skillset } = useQuery({
    queryKey: ['skillset'],
    queryFn: fetchEmployeeSkillList,
  });

  const updateTaskMutation = useUpdateTaskForEmployee({
    companyId,
  });
  const tasks: TaskWithId[] = Array.isArray(data) ? data : data ? [data] : [];

  const mutation = useCreateTaskForEmployee(Number(companyId));
  const deleteMutaion = useDeleteTaskForEmployee(Number(companyId));

  return (
    <Card>
      <CardContent>
        <CardHeader className="">
          <div className=" m-4">
            <CompanyJobForm
              isPending={mutation.isPending}
              onSubmit={(data) => mutation.mutate(data)}
              initialValues={generateMockTask()}>
              <>Tạo công việc</>
            </CompanyJobForm>
          </div>
        </CardHeader>
        {isLoading ? (
          <div className="p-6">Loading...</div>
        ) : isError ? (
          <div className="p-6"></div>
        ) : (
          <div className="overflow-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="cursor-pointer">Tên</TableHead>
                  <TableHead className="cursor-pointer">
                    Tổng thời gian dự kiến ( giờ )
                  </TableHead>
                  <TableHead>Kỹ năng yêu cầu</TableHead>
                  <TableHead>Mô tả</TableHead>
                  <TableHead className="cursor-pointer">
                    Ngày dự kiến hoàn thành
                  </TableHead>
                  {/* <TableHead className="cursor-pointer">
                    Ngày ship sản phẩm
                  </TableHead> */}
                  <TableHead className="cursor-pointer">Địa điểm</TableHead>
                  <TableHead></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data?.map((t) => (
                  <TableRow key={t.id}>
                    <TableCell>{t.name}</TableCell>
                    <TableCell>{t.duration}</TableCell>
                    <TableCell>
                      {skillset?.find((sk) => t.skillNeeded === sk.key)?.label}
                    </TableCell>
                    <TableCell className="max-w-xs truncate">
                      {t.description}
                    </TableCell>
                    <TableCell>
                      {
                        WEEKDAY_MAP_VI.find((i) => i.key === t.expected_weekday)
                          ?.label
                      }
                    </TableCell>
                    {/* <TableCell>
                      {t.shipment_date
                        ? format(new Date(t.shipment_date), 'yyyy-MM-dd')
                        : '-'}
                    </TableCell> */}
                    <TableCell>{t?.factory?.name}</TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        <CompanyJobForm
                          initialValues={{
                            ...t,
                            // expected_date: (t.expected_date),
                            // shipment_date: new Date(t.shipment_date),
                          }}
                          onSubmit={(e) => {
                            updateTaskMutation.mutate({ jobId: t.id, data: e });
                          }}
                          buttonProps={{
                            variant: 'flat',
                            size: 'sm',
                            isIconOnly: true,
                          }}>
                          <Pencil size={16}></Pencil>
                        </CompanyJobForm>

                        <Button
                          size="sm"
                          onClick={() => {
                            deleteMutaion.mutate({ taskId: t.id });
                          }}
                          isIconOnly
                          isLoading={deleteMutaion.isPending}
                          variant="flat"
                          color="danger">
                          <Trash size={16} />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
