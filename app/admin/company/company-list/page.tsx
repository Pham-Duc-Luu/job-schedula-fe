'use client';
import CompanyCard from '@/components/CompanyCard';
import CreateCompanyDialog from '@/components/CreateCompanyDialog';
import { Label } from '@/components/ui/label';
import { fetchCompaniesByOwner } from '@/lib/admin-api/api/company';
import { useAdminStore } from '@/lib/store/adminStore';
import { useQuery } from '@tanstack/react-query';

const page = () => {
  // const { companies } = useCompanyStore();

  const { lastCreatedAdmin } = useAdminStore();
  const {
    data: companies,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ['companies', lastCreatedAdmin?.id],
    queryFn: () => fetchCompaniesByOwner(lastCreatedAdmin?.id),
    staleTime: 1000 * 60, // 1 minute cache
  });

  return (
    <div>
      <div className=" m-4 flex flex-row justify-between">
        <Label className="">Danh sánh công ty của bạn </Label>
        <CreateCompanyDialog
          ownerId={lastCreatedAdmin?.id}></CreateCompanyDialog>
      </div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-6 gap-6 m-4">
        {companies?.map((c, i) => (
          <CompanyCard key={i} {...c} />
        ))}
      </div>
    </div>
  );
};

export default page;
