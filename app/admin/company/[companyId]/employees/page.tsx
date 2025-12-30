'use client';

import { CopyButton } from '@/components/CopyButton';
import { EmployeeForm } from '@/components/EmployeeForm';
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
  createEmployee,
  EmployeeRequest,
  fetchEmployeesByCompany,
  fetchEmployeeSkillList,
  getSkillLabels,
  updateEmployee,
} from '@/lib/admin-api/api/employee';
import { useCompanyStore } from '@/lib/store/useCompanyStore';
import { faker } from '@faker-js/faker';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Contact, LandPlot, SquarePen } from 'lucide-react';
import { useParams, usePathname, useRouter } from 'next/navigation';
import { useState } from 'react';
import { toast } from 'react-toastify';
import DistanceToFactory from './DistanceToFactory';

export default function EmployeeManagementPage() {
  const { selectedCompany } = useCompanyStore();
  const [isEditing, setIsEditing] = useState(false);

  const { companyId } = useParams();
  const {
    data: employees,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ['employees', companyId],
    queryFn: () => fetchEmployeesByCompany(Number(companyId)),
  });
  const [copied, setCopied] = useState(false);

  const handleCopy = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);

      setTimeout(() => setCopied(false), 2000);
    } catch (err) {}
  };
  const [showPasswordID, setshowPasswordID] = useState(-1);
  const { data: skillset } = useQuery({
    queryKey: ['skillset'],
    queryFn: fetchEmployeeSkillList,
  });
  const [open, setOpen] = useState(false);

  const queryClient = useQueryClient();

  const postEmployeeMutation = useMutation({
    mutationFn: (data: EmployeeRequest) =>
      createEmployee(Number(companyId), data),
    onSuccess: () => {
      toast.success('Thêm nhân viên thành công!');

      queryClient.invalidateQueries({ queryKey: ['employees', companyId] });
      setOpen(false);
      refetch();
    },
    onError: (err: any) => {
      toast.error(`Thêm nhân viên không thành công: ${err.message}`);
    },
  });

  const putEmployeeMutation = useMutation({
    mutationFn: (input: {
      employee_id: number;
      employee: Partial<EmployeeRequest>;
    }) => updateEmployee(input.employee_id, input.employee),

    onSuccess: () => {
      toast.success('Sửa nhân viên thành công!');

      queryClient.invalidateQueries({ queryKey: ['employees', companyId] });
      setOpen(false);
      refetch();
    },
    onError: (err: any) => {
      toast.error(`Sửa nhân viên không thành công: ${err.message}`);
    },
  });

  const skillsetQuery = useQuery({
    queryKey: ['skillset'],
    queryFn: fetchEmployeeSkillList,
  });

  const route = useRouter();
  const path = usePathname();
  return (
    <div className="p-6 w-full">
      <div className=" flex justify-between">
        <h1 className="text-2xl font-bold mb-4">Quản lý nhân viên</h1>
        <EmployeeForm
          employee={{
            phoneNumber: faker.phone.number(),
            employeeSkillList: faker.helpers.arrayElements(
              skillsetQuery.data?.map((i) => i.key) ?? []
            ),
            password: faker.internet.password(),
            fullName: faker.person.firstName(),
          }}
          onSubmit={(e) => {
            postEmployeeMutation.mutate(e);
          }}
          skillset={skillset}
          companyId={Number(companyId)}></EmployeeForm>
      </div>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Tên</TableHead>
            <TableHead>Email</TableHead>
            <TableHead>Só điện thoại</TableHead>
            <TableHead>Mật khẩu</TableHead>
            <TableHead>Kỹ năng</TableHead>
            <TableHead>Nơi ở</TableHead>
            <TableHead>Chức vụ hiện tại</TableHead>

            <TableHead></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {employees?.map((emp, index) => (
            <TableRow key={emp.id}>
              <TableCell>{emp.fullName}</TableCell>
              <TableCell>{emp.email}</TableCell>
              <TableCell>{emp.phoneNumber}</TableCell>
              <TableCell>
                *******
                <CopyButton text={emp.password}></CopyButton>
              </TableCell>
              <TableCell className="max-w-20 overflow-hidden text-ellipsis">
                {getSkillLabels(emp.employeeSkillList, skillset)}
              </TableCell>
              <TableCell>{'Nhà riêng'}</TableCell>
              <TableCell>Nhân viên</TableCell>

              <TableCell className="flex gap-2">
                <EmployeeForm
                  companyId={Number(companyId)}
                  skillset={skillset}
                  onSubmit={(e) => {
                    putEmployeeMutation.mutate({
                      employee_id: emp.id,
                      employee: {
                        fullName: e.fullName,
                        phoneNumber: e.phoneNumber,
                        employeeSkillList: e.employeeSkillList,
                        locationId: e.locationId,
                      },
                    });
                  }}
                  employee={{
                    phoneNumber: emp.phoneNumber,
                    employeeSkillList: emp.employeeSkillList,
                    fullName: emp.fullName,
                  }}>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button size="sm" onClick={() => {}}>
                        <SquarePen />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>Chỉnh sửa</p>
                    </TooltipContent>
                  </Tooltip>
                </EmployeeForm>

                <Button
                  variant={'outline'}
                  onClick={(e) => {
                    route.push(`${path}/${emp.id}`);
                  }}>
                  <Contact />
                </Button>

                <Tooltip>
                  <TooltipTrigger asChild>
                    <DistanceToFactory employee={emp}>
                      <Button size="sm" variant={'outline'} onClick={() => {}}>
                        <LandPlot />
                      </Button>
                    </DistanceToFactory>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Khoảng cách với nhà máy</p>
                  </TooltipContent>
                </Tooltip>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
