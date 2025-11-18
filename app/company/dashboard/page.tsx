'use client';

import { Button } from '@/components/ui/button';

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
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
import { Input } from '@/components/ui/input';
import { useProjectStore } from '@/lib/store/project';
import { zodResolver } from '@hookform/resolvers/zod';
import { Edit, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import { z } from 'zod';

const projectSchema = z.object({
  name: z.string().min(1, 'Project name is required'),
  description: z.string().optional().nullable(),
});

type ProjectForm = z.infer<typeof projectSchema>;

export function ProjectCreateForm({
  apiUrl = '/api/project',
  refreshProject,
}: {
  apiUrl?: string;
  refreshProject?: () => {};
}) {
  const form = useForm<ProjectForm>({
    resolver: zodResolver(projectSchema),
    defaultValues: { name: '', description: '' },
  });
  const { projects, loading, error, createProject } = useProjectStore();

  const onSubmit = async (values: ProjectForm) => {
    createProject({ name: values.name, description: values.description! });
  };

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline">Create new project</Button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>New Project</DialogTitle>
          <DialogDescription>
            Fill in details to create a new project.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Name</FormLabel>
                  <FormControl>
                    <Input
                      type="text"
                      placeholder="My awesome project"
                      disabled={loading}
                      {...field}
                    />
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
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Optional short description"
                      disabled={loading}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter>
              <DialogClose asChild>
                <Button variant="outline" disabled={loading}>
                  Cancel
                </Button>
              </DialogClose>
              <Button type="submit" disabled={loading}>
                {loading ? 'Saving...' : 'Save'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

export function ProjectUpdateForm({
  apiUrl = '/api/project',
  refreshProject,
  initvalue,
}: {
  apiUrl?: string;
  refreshProject?: () => {};
  initvalue: {
    id: number;
  } & ProjectForm;
}) {
  const form = useForm<ProjectForm>({
    resolver: zodResolver(projectSchema),
    defaultValues: { name: initvalue.name, description: initvalue.description },
  });
  const [open, setOpen] = useState(false);
  const { projects, loading, error, updateProject } = useProjectStore();

  const onSubmit = async (values: ProjectForm) => {
    updateProject({
      id: initvalue.id,
      description: values.description!,
      name: values.name,
    }).then(() => {
      setOpen(false);
    });
  };

  useEffect(() => {
    error && toast.error(error);
  }, [error]);

  return (
    <Dialog onOpenChange={setOpen} open={open}>
      <DialogTrigger asChild>
        <Button variant={'secondary'}>
          <Edit></Edit>
        </Button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-[425px]">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Name</FormLabel>
                  <FormControl>
                    <Input
                      type="text"
                      placeholder="My awesome project"
                      disabled={loading}
                      {...field}
                    />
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
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Optional short description"
                      disabled={loading}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter>
              <DialogClose asChild>
                <Button variant="outline" disabled={loading}>
                  Cancel
                </Button>
              </DialogClose>
              <Button type="submit" disabled={loading}>
                {loading ? 'Saving...' : 'Save'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

export default function Page() {
  const { projects, loading, deleteProject } = useProjectStore();

  return (
    <>
      <div className=" w-40 p-4">
        <ProjectCreateForm />
      </div>

      <div className="flex flex-1 flex-col gap-4 p-4">
        {loading ? (
          <p>Loading projects...</p>
        ) : projects.length > 0 ? (
          <>
            {projects.map((p) => (
              <Card className="p-4 cursor-pointer flex flex-row justify-between">
                <CardHeader>
                  <CardTitle>{p.name}</CardTitle>
                  <CardDescription>{p.description}</CardDescription>
                </CardHeader>
                <CardContent className=" gap-4">
                  <ProjectUpdateForm
                    initvalue={{
                      id: p.id,
                      name: p.name,
                      description: p.description,
                    }}></ProjectUpdateForm>

                  <Button
                    variant={'destructive'}
                    onClick={() => {
                      deleteProject(p.id);
                    }}>
                    <Trash2 />
                  </Button>
                </CardContent>
              </Card>
            ))}
          </>
        ) : (
          <p>No projects found.</p>
        )}
      </div>
    </>
  );
}
