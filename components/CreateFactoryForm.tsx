// src/components/CreateFactoryForm.tsx
'use client';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { fetchEmployeesByCompany } from '@/lib/admin-api/api/employee';
import { FactoryRequest, FactoryResponse } from '@/lib/admin-api/api/factory';
import { useQuery } from '@tanstack/react-query';
import React, { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from './ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from './ui/select';

interface Props {
  companyId: number;
}

export default function FactoryForm({
  companyId,
  factor = {
    name: '',
    description: '',
  },
  isPending = false,
  state = 'CREATE',
  FormButton = <Button>Tạo nhà máy mới</Button>,
  open,
  setOpen = () => {},
  onSubmit = () => {},
}: {
  companyId: number;
  factor?: FactoryResponse | FactoryRequest;
  isPending: boolean;
  state: 'CREATE' | 'UPDATE';
  FormButton: ReturnType<typeof Button>;
  open: boolean;
  setOpen: (e: boolean) => void;
  onSubmit: (e: FactoryRequest) => void;
}) {
  const [formData, setFormData] = useState<FactoryRequest>(factor);

  const {
    data: employees,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ['employees', companyId],
    queryFn: () => fetchEmployeesByCompany(companyId),
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]:
        name === 'locationId' || name === 'factoryManager'
          ? Number(value)
          : value,
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{FormButton}</DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Nhà máy mới</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-2">
            <Label htmlFor="name">Tên Nhà máy</Label>
            <Input
              id="name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="description">Mô tả</Label>
            <Input
              id="description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              required
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="description">Lựa chọn người quản lí nhà máy</Label>
            <Select
              defaultValue={
                formData.factoryManager
                  ? formData.factoryManager.toString()
                  : undefined
              }
              onValueChange={(e) => {
                setFormData({ ...formData, factoryManager: Number(e) });
              }}>
              <SelectTrigger className=" w-full">
                <SelectValue className=" w-full" />
              </SelectTrigger>
              <SelectContent>
                {employees?.map((item) => (
                  <SelectItem value={item.id.toString()}>
                    <p>{item.email}</p>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <DialogFooter>
            <Button type="submit" disabled={isPending}>
              {isPending ? 'Đang tạo...' : 'Tạo mới'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
