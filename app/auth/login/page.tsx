'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { loginAdmin } from '@/lib/admin-api/api/admin';
import { useAdminStore } from '@/lib/store/adminStore';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import * as z from 'zod';
const formSchema = z.object({
  email: z.string().email('Invalid email'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });
  const [loading, setLoading] = useState(false);
  const route = useRouter();
  const setLastCreatedAdmin = useAdminStore((s) => s.setLastCreatedAdmin);

  const mutation = useMutation({
    mutationFn: loginAdmin,
    onSuccess: (data) => {
      setLastCreatedAdmin(data); // store the result globally
      form.reset();
      route.push('/admin/company/company-list');
    },
    onError: (err: any) => {
      if (err instanceof AxiosError) toast.error(err.response?.data?.detail);
      else toast.error('Đã có lỗi xảy ra');
    },
  });

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    mutation.mutate(values);
  };

  return (
    <div className="flex h-screen items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200">
      <Card className="w-[360px] shadow-lg">
        <CardHeader>
          <CardTitle className="text-center text-2xl font-bold">
            Đăng nhập vào tài khoản Admin
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="you@example.com"
                        type="email"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Mật khẩu</FormLabel>
                    <FormControl>
                      <Input placeholder="******" type="password" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? 'Creating...' : 'Đăng nhập'}
              </Button>
            </form>
          </Form>
          <p className="text-center text-sm text-gray-500">
            Nếu chưa có tài khoản admin thì có thể tạo ở đây
            <a href="/auth/sign-up" className="text-blue-600 hover:underline">
              Đăng kí
            </a>
          </p>

          <Button className=" w-full">Đăng nhập vào tài khoản nhân viên</Button>
        </CardContent>
      </Card>
    </div>
  );
}
