'use client';
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import {
  FactoryCycleSchema,
  FactoryStatus,
  TypeFactoryCycleSchema,
} from '@/lib/admin-api/api/factoryCycle';
import { ReactNode } from 'react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

const CycleForm = ({
  initData,
  isPending = false,
  onSubmit = () => {
    console.log('submit');
  },
  children,
}: {
  initData?: TypeFactoryCycleSchema;
  isPending: boolean;
  onSubmit: (values: TypeFactoryCycleSchema) => void;
  children: ReactNode;
}) => {
  const form = useForm<z.infer<typeof FactoryCycleSchema>>({
    resolver: zodResolver(FactoryCycleSchema),
    defaultValues: { ...initData, status: 'draft' },
  });

  return (
    <>
      <Dialog>
        <DialogTrigger asChild>{children}</DialogTrigger>
        <DialogContent>
          <DialogTitle></DialogTitle>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Tên chu trình</FormLabel>
                    <FormControl>
                      <Input placeholder="" {...field} />
                    </FormControl>

                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Tên chu trình</FormLabel>
                    <FormControl>
                      <Input placeholder="" {...field} />
                    </FormControl>

                    <FormMessage />
                  </FormItem>
                )}
              />
              <Select
                defaultValue={initData?.status}
                onValueChange={(e) => {
                  form.setValue('status', e);
                }}>
                <Label>Trạng thái xử lí</Label>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {FactoryStatus.map((i) => (
                      <SelectItem value={i.key}>{i.label}</SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
              <Button
                disabled={isPending}
                type="submit"
                className={isPending ? ' cursor-progress' : ''}>
                Lưu
              </Button>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default CycleForm;
