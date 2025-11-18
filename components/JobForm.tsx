'use client';

import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import ColorPickerPopper from './ColorPickerPopper';
import { Textarea } from './ui/textarea';
// ✅ Validation schema for creating a Job
const jobSchema = z.object({
  id: z.number().optional().nullable(),
  name: z.string().min(1, 'Job name is required'),
  color: z.string().default('#ffffff').optional().nullable(),
  description: z.string().nullable().optional(),
});

const OperateSchema = z.object({
  id: z.number().optional().nullable(),
  jobId: z.number().min(1, 'job id must be provided'),
  opIndex: z.number(),
  machineId: z.number().min(1, 'machine id must be provided'),
  processingTime: z.number().min(1, 'proccess time must be provided'),
});

export type JobFormValues = z.infer<typeof jobSchema>;
export type OperateFormValues = z.infer<typeof OperateSchema>;

type JobFormProps = {
  onSubmit?: (e: JobFormValues) => Promise<void>;
  defaulValue?: JobFormValues;
};

export function OperationForm({
  onSubmit: sumbitForm,
  defaulValue,
}: {
  onSubmit?: (e: OperateFormValues) => Promise<void>;
  defaulValue: OperateFormValues;
}) {}

export function JobForm({
  onSubmit: sumbitForm,
  defaulValue = {
    name: '',
    description: '',
  },
}: JobFormProps) {
  const [open, setOpen] = useState(false);

  const form = useForm<JobFormValues>({
    resolver: zodResolver(jobSchema),
    defaultValues: defaulValue,
  });
  const onSubmit = async (data: JobFormValues) => {
    await sumbitForm?.(data);
    form.reset();
    setOpen(false);
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 mt-2">
        {/* Id */}
        {}
        <FormField
          control={form.control}
          name="id"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Id</FormLabel>
              <FormControl>
                <Input disabled {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Name */}
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Name</FormLabel>
              <FormControl>
                <Input placeholder="Job Name" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Description */}
        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Description</FormLabel>
              <FormControl>
                <Textarea
                  placeholder="Description (optional)"
                  value={form.getValues('description')!}
                  onChange={(e) => {
                    form.setValue('description', e.target.value);
                  }}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="color"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Color</FormLabel>
              <FormControl>
                <ColorPickerPopper
                  hexColor={form.getValues('color')!}
                  onColorChange={(e) =>
                    form.setValue('color', e)
                  }></ColorPickerPopper>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" className="w-full mt-2">
          Save Job
        </Button>
      </form>
    </Form>
  );
}
