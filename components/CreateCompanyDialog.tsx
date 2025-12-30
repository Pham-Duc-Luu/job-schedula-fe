'use client';

import { generateMockCompany } from '@/app/utils/mockCompany';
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
import { Label } from '@/components/ui/label';
import { CompanyRequest, createCompany } from '@/lib/admin-api/api/company';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import React, { useEffect, useState } from 'react';
import { toast } from 'react-toastify';

interface Props {
  ownerId: number; // owner/admin id
}

export default function CreateCompanyDialog({ ownerId }: Props) {
  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState<CompanyRequest>({
    name: '',
    description: '',
    email: '',
    phoneNumber: '',
    fax: '',
    domain: '',
    owner: ownerId,
  });

  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: (data: CompanyRequest) => createCompany(data),
    onSuccess: () => {
      toast.success('Company created successfully!');
      queryClient.invalidateQueries({ queryKey: ['companies', ownerId] });
      setFormData({
        name: '',
        description: '',
        email: '',
        phoneNumber: '',
        fax: '',
        domain: '',
        owner: ownerId,
      });
      setOpen(false);
    },
    onError: (err: any) => {
      toast.error(`Failed to create company: ${err.message}`);
    },
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    mutation.mutate({ ...formData, owner: ownerId });
  };

  // ! for testing only
  useEffect(() => {
    setFormData(generateMockCompany(ownerId));
  }, [open]);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>Tạo công ty mới</Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Tạo công ty mới</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-2">
            <Label htmlFor="name">Tên công ty</Label>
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
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              name="email"
              value={formData.email}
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

          <div className="grid gap-2">
            <Label htmlFor="fax">Fax</Label>
            <Input
              id="fax"
              name="fax"
              value={formData.fax}
              onChange={handleChange}
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="domain">Tên miền</Label>
            <Input
              id="domain"
              name="domain"
              value={formData.domain}
              onChange={handleChange}
            />
          </div>

          <DialogFooter>
            <Button type="submit" disabled={mutation.isPending}>
              {mutation.isPending ? 'Đang tạo...' : 'Tạo mới'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
