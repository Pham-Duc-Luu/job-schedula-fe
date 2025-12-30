'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Spinner } from '@/components/ui/spinner';
import { Textarea } from '@/components/ui/textarea';
import {
  CompanyRequest,
  CompanyResponse,
  fetchCompanyById,
  updateCompany,
} from '@/lib/admin-api/api/company';
import { fetchEmployeesByCompany } from '@/lib/admin-api/api/employee';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Pencil, Save, X } from 'lucide-react';
import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';

export default function CompanyInfoPage() {
  const { companyId } = useParams();

  const {
    data: company,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ['company', companyId],
    queryFn: () => fetchCompanyById(Number(companyId)),
  });

  const getEmployeesInCompany = useQuery({
    queryKey: ['company-employees'],
    queryFn: () => fetchEmployeesByCompany(Number(companyId)),
  });

  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState<CompanyResponse>();
  const queryClient = useQueryClient();
  const handleSave = () => {
    if (formData) {
      // Bạn có thể cập nhật logic ở đây để gọi API hoặc update Zustand
      setIsEditing(false);
      mutation.mutate(formData);
    }
  };

  const mutation = useMutation({
    mutationFn: (data: CompanyRequest) => updateCompany(companyId, data),
    onSuccess: (data) => {
      toast.success('Cập nhập thông tin công ty thành công!');
      queryClient.invalidateQueries({ queryKey: ['company', companyId] });
    },
    onError: (err: any) => {
      toast.error(`Cập nhập thông tin công ty khôn thành công!!!`);
    },
  });

  useEffect(() => {
    setFormData(company);
  }, [company]);

  return (
    <div className="p-6 w-full">
      <Card className=" mx-auto ">
        <CardHeader className="flex justify-between items-center">
          <CardTitle className="text-2xl font-semibold  flex justify-center items-center">
            Thông tin công ty{' '}
            {(isLoading || mutation.isPending) && <Spinner></Spinner>}
          </CardTitle>
          {!isLoading &&
            !mutation.isPending &&
            !isError &&
            (!isEditing ? (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsEditing(true)}>
                <Pencil className="w-4 h-4 mr-2" /> Chỉnh sửa
              </Button>
            ) : (
              <div className="flex gap-2">
                <Button size="sm" onClick={handleSave}>
                  <Save className="w-4 h-4 mr-2" /> Lưu
                </Button>
                <Button
                  size="sm"
                  variant="destructive"
                  onClick={() => {
                    setIsEditing(false);

                    setFormData(company);
                  }}>
                  <X className="w-4 h-4 mr-2" /> Hủy
                </Button>
              </div>
            ))}
        </CardHeader>

        {!isLoading && !mutation.isPending && !isError && (
          <CardContent>
            <div className="space-y-12">
              <div>
                <Label>Tên công ty</Label>
                <Input
                  value={formData?.name}
                  disabled={!isEditing}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                />
              </div>

              <div>
                <Label>Mô tả</Label>
                <Textarea
                  value={formData?.description}
                  disabled={!isEditing}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                />
              </div>

              <div>
                <Label>Địa chỉ email</Label>
                <Input
                  value={formData?.email}
                  disabled={!isEditing}
                  onChange={(e) =>
                    setFormData({ ...formData, email: e.target.value })
                  }
                />
              </div>

              <div>
                <Label>Fax</Label>
                <Input
                  type="url"
                  value={formData?.fax}
                  disabled={!isEditing}
                  onChange={(e) =>
                    setFormData({ ...formData, fax: e.target.value })
                  }
                />
              </div>

              <div>
                <Label>domain</Label>
                <Input type="" value={formData?.domain} disabled={true} />
              </div>

              <div>
                <Label>Số điện thoại</Label>
                <Input
                  type=""
                  disabled={!isEditing}
                  value={company?.phoneNumber}
                  onChange={(e) =>
                    setFormData({ ...formData, phoneNumber: e.target.value })
                  }
                />
              </div>
              <Label>Người quản lí máy móc</Label>
              <Select
                disabled={!isEditing}
                defaultValue={formData?.equipementManagerId?.toString()}
                onValueChange={(e) => {
                  setFormData({ ...formData, equipementManagerId: Number(e) });
                }}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {getEmployeesInCompany?.data?.map((e) => (
                    <SelectItem value={e.id.toString()}>
                      {e.fullName} - {e.email}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <div></div>
            </div>
          </CardContent>
        )}
      </Card>
    </div>
  );
}
