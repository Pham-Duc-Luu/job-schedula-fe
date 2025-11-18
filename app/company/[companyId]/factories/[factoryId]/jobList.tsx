import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Button } from '@/components/ui/button';
import {
  ButtonGroup,
  ButtonGroupSeparator,
} from '@/components/ui/button-group';
import { Dialog, DialogContent, DialogTrigger } from '@/components/ui/dialog';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { createJobInFactory, genMocJob, getJobInFactory } from '@/lib/api/job';

import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Reorder } from 'framer-motion';
import { useParams } from 'next/navigation';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import { z } from 'zod';

export const useCreateJobMutation = () => {
  return;
};
const JobList = () => {
  const { companyId, factoryId } = useParams();
  const [open, setOpen] = useState(false);
  const queryClient = useQueryClient();

  const createJobMutation = useMutation({
    mutationFn: createJobInFactory,
    onSuccess: () => {
      toast.success('Tạo công việc thành công');
      queryClient.invalidateQueries({ queryKey: ['jobs'] });
      setOpen(false);
    },
    onError: (err: any) => {
      toast.error(`Đã có lỗi: ${err.message}`);
    },
  });

  const getJob = useQuery({
    queryKey: ['jobs', companyId],
    queryFn: () => getJobInFactory(Number(factoryId)),
  });

  return (
    <div className=" mt-8">
      <div className=" flex justify-between">
        <h1 className=" font-bold">Danh sách công việc có trong nhà máy</h1>
        <Dialog onOpenChange={setOpen} open={open}>
          <DialogTrigger asChild>
            <Button> Tạo công việc</Button>
          </DialogTrigger>
          <DialogContent>
            <JobForm
              initData={genMocJob(Number(factoryId))}
              isPending={createJobMutation.isPending}
              onSubmit={(e) => {
                createJobMutation.mutate({
                  ...e,
                  factoryId: Number(factoryId),
                });
              }}></JobForm>
          </DialogContent>
        </Dialog>
      </div>

      <Accordion type="single" collapsible>
        {getJob.data?.map((item, index) => (
          <AccordionItem value={String(index)}>
            <AccordionTrigger>
              {index + 1} . {item.name}
            </AccordionTrigger>
            <AccordionContent>{item.description}</AccordionContent>

            <ButtonGroup className=" m-2">
              <Button variant="outline" size="sm">
                Tạo task
              </Button>
              <ButtonGroupSeparator />
              <Button variant="outline" size="sm">
                Lưu Job
              </Button>
            </ButtonGroup>

            <ReorderTask></ReorderTask>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  );
};

const ReorderTask = () => {
  const [items, setItems] = useState([0, 1, 2, 3]);

  return (
    <Reorder.Group
      axis="x"
      className=" flex justify-start gap-1"
      values={items}
      onReorder={setItems}>
      {items.map((item) => (
        <Reorder.Item key={item} value={item}>
          <div className=" h-8  border-1 border-primary rounded-sm w-[40px] flex justify-center items-center">
            {item}
          </div>
        </Reorder.Item>
      ))}
    </Reorder.Group>
  );
};
const formSchema = z.object({
  name: z.string().min(2, { message: '' }),
  description: z.string().min(2).optional(),
});

const JobForm = ({
  initData,
  isPending = false,
  onSubmit = () => {},
}: {
  initData?: z.infer<typeof formSchema>;
  isPending: boolean;
  onSubmit: (values: z.infer<typeof formSchema>) => void;
}) => {
  // 1. Define your form.
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: initData,
  });

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Tên công việc</FormLabel>
              <FormControl>
                <Input {...field} />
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
              <FormLabel>Mô tả công việc</FormLabel>
              <FormControl>
                <Input {...field} />
              </FormControl>

              <FormMessage />
            </FormItem>
          )}
        />
        <Button
          disabled={isPending}
          type="submit"
          className={isPending ? ' cursor-progress' : ''}>
          Lưu
        </Button>
      </form>
    </Form>
  );
};

export default JobList;
