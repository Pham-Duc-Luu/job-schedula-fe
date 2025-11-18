'use client';
import { Dialog, DialogContent, DialogTrigger } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useJobStore } from '@/lib/store/jobStore';
import { JobForm, JobFormValues } from './JobForm';
import { Button } from './ui/button';

const JobEditDialog = ({
  jobDefault,
  projectId,
}: {
  jobDefault: JobFormValues;
  projectId: number;
}) => {
  const { deleteJob } = useJobStore();
  return (
    <div>
      <Dialog>
        <DialogTrigger asChild>
          <Button> Edit Job</Button>
        </DialogTrigger>
        <DialogContent>
          <Tabs defaultValue="information">
            <TabsList className=" w-full">
              <TabsTrigger value="information">information</TabsTrigger>
              <TabsTrigger value="operators">operators</TabsTrigger>
            </TabsList>
            <TabsContent value="information">
              <JobForm defaulValue={jobDefault}></JobForm>
            </TabsContent>
          </Tabs>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default JobEditDialog;
