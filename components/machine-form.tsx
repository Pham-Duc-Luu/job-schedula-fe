'use client';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { MachineRequest, MachineResponse } from '@/lib/admin-api/api/machine';
import { useState } from 'react';
import { Label } from './ui/label';
import { Spinner } from './ui/spinner';

export function MachineForm({
  companyId,
  machine,
  isPending = false,
  state = 'CREATE',
  FormButton = <Button>Tạo máy mới</Button>,
  open,
  setOpen,
  onSubmit = () => {},
}: {
  companyId: number;
  machine?: MachineResponse;
  isPending: boolean;
  state: 'CREATE' | 'UPDATE';
  FormButton: ReturnType<typeof Button>;
  open: boolean;
  setOpen: (e: boolean) => void;
  onSubmit: (e: MachineRequest) => void;
}) {
  const [formData, setFormData] = useState<MachineResponse | MachineRequest>(
    machine || {
      name: '',
      description: '',
      type: '',
      manual_url: '',
      vendor: '',
      note: '',
    }
  );

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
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
          <DialogTitle>Máy mới</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-2">
            <Label htmlFor="name">Tên máy</Label>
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
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="type">Loại</Label>
            <Input
              id="type"
              name="type"
              value={formData.type}
              onChange={handleChange}
            />
          </div>
          {formData?.code && (
            <div className="grid gap-2 cursor-not-allowed">
              <Label htmlFor="code">Mã máy</Label>
              <Input
                disabled
                id="code"
                name="code"
                value={formData.code}
                onChange={handleChange}
              />
            </div>
          )}

          <div className="grid gap-2">
            <Label htmlFor="manual_url">Trang web hướng dẫn</Label>
            <Input
              id="manual_url"
              name="manual_url"
              value={formData.manual_url}
              onChange={handleChange}
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="vendor">Nhà cung cấp</Label>
            <Input
              id="vendor"
              name="vendor"
              value={formData.vendor}
              onChange={handleChange}
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="note">Ghi chú</Label>
            <Input
              id="note"
              name="note"
              value={formData.note}
              onChange={handleChange}
            />
          </div>

          <DialogFooter>
            <Button type="submit" disabled={isPending}>
              {isPending && <Spinner></Spinner>}
              {state == 'CREATE' && 'tạo mới'}
              {state == 'UPDATE' && 'cập nhập'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
