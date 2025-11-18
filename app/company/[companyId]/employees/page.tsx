'use client';

import { CopyButton } from '@/components/CopyButton';
import { EmployeeForm } from '@/components/EmployeeForm';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  createEmployee,
  EmployeeRequest,
  fetchEmployeesByCompany,
  fetchEmployeeSkillList,
  getSkillLabels,
} from '@/lib/api/employee';
import { useCompanyStore } from '@/lib/store/useCompanyStore';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useParams } from 'next/navigation';
import { useState } from 'react';
import { toast } from 'react-toastify';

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

  const mutation = useMutation({
    mutationFn: (data: EmployeeRequest) => createEmployee(companyId, data),
    onSuccess: () => {
      toast.success('Employee created successfully!');

      queryClient.invalidateQueries({ queryKey: ['employees', companyId] });
      setOpen(false);
      refetch();
    },
    onError: (err: any) => {
      toast.error(`Failed to create employee: ${err.message}`);
    },
  });

  const skillsetQuery = useQuery({
    queryKey: ['skillset'],
    queryFn: fetchEmployeeSkillList,
  });

  return (
    <div className="p-6 w-full">
      <div>
        <h1 className="text-2xl font-bold mb-4">Quản lý nhân viên</h1>
        <EmployeeForm
          refetch={refetch}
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
              <TableCell className="flex gap-2">
                {/* <Button
                  size="sm"
                  onClick={() => {
                    setIsEditing(true);
                  }}>
                  Chỉnh sửa
                </Button> */}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
