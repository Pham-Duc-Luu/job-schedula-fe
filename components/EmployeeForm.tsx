import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  EmployeeRequest,
  EmployeeResponse,
  EmployeeSkill,
} from '@/lib/api/employee';
import { JSX, useState } from 'react';
import { Button } from './ui/button';
import { MultiSelect } from './ui/multi-select';

export const EmployeeForm = ({
  companyId,
  employee,
  skillset,
  isPending = false,
  state = 'CREATE',
  FormButton = <Button className="mb-4">Thêm nhân viên</Button>,
  open,
  setOpen = () => {},
  onSubmit = () => {},
}: {
  companyId: number;
  employee?: EmployeeRequest | EmployeeResponse;
  isPending?: boolean;
  state?: 'CREATE' | 'UPDATE';
  FormButton?: JSX.Element;
  open: boolean;
  setOpen: (e: boolean) => void;
  onSubmit: (e: EmployeeRequest) => void;
  skillset: EmployeeSkill[];
}) => {
  const [formData, setFormData] = useState<EmployeeRequest>(
    employee ?? {
      phoneNumber: '',
      employeeSkillList: [],
      password: '',
      fullName: '',
    }
  );

  // ✅ Add missing handleChange
  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({ ...formData, companyId });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{FormButton}</DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>
            {state === 'CREATE'
              ? 'Thêm nhân viên mới'
              : 'Cập nhật thông tin nhân viên'}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-2">
            <Label htmlFor="fullName">Họ và tên</Label>
            <Input
              id="fullName"
              name="fullName"
              value={formData.fullName}
              onChange={handleChange}
              required
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="phoneNumber">Số điện thoại</Label>
            <Input
              id="phoneNumber"
              name="phoneNumber"
              value={formData.phoneNumber}
              onChange={handleChange}
              required
            />
          </div>

          {skillset?.length > 0 && (
            <div className="grid gap-2">
              <Label>Kỹ năng</Label>
              <MultiSelect
                onValueChange={(values) =>
                  setFormData((prev) => ({
                    ...prev,
                    employeeSkillList: values,
                  }))
                }
                options={skillset.map((item) => ({
                  value: item.key!,
                  label: item.label!,
                }))}
                defaultValue={formData.employeeSkillList}
              />
            </div>
          )}

          <div className="grid gap-2">
            <Label htmlFor="password">Mật khẩu</Label>
            <Input
              id="password"
              name="password"
              type="password"
              value={formData.password}
              onChange={handleChange}
              required={state === 'CREATE'}
            />
          </div>

          <DialogFooter>
            <Button type="submit" disabled={isPending}>
              {isPending
                ? state === 'CREATE'
                  ? 'Đang tạo...'
                  : 'Đang cập nhật...'
                : state === 'CREATE'
                ? 'Tạo mới'
                : 'Cập nhật'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
