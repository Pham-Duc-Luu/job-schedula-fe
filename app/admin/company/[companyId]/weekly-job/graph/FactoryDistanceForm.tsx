import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { NumberInput } from '@/components/ui/number-input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Spinner } from '@/components/ui/spinner';
import { FactoryResponse, getFactories } from '@/lib/admin-api/api/factory';
import {
  IFactoryDistance,
  useCreateFactoryDistanceMutation,
  useFactoryDistancesQuery,
} from '@/lib/admin-api/api/factory-distance';
import { useQuery } from '@tanstack/react-query';
import { Plus } from 'lucide-react';
import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
const FactoryDistanceForm = () => {
  const { companyId } = useParams();

  const factoryQuery = useQuery({
    queryKey: ['factories', companyId],
    queryFn: () => getFactories(Number(companyId)),
  });

  const factoryDistances = useFactoryDistancesQuery(Number(companyId));
  const [isLoading, setIsLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [factoryDisForm, setfactoryDisForm] =
    useState<
      Pick<
        IFactoryDistance,
        'factory_from_id' | 'factory_to_id' | 'travel_time_hours'
      >
    >();

  const [toFactoryAvaliabe, settoFactoryAvaliabe] =
    useState<FactoryResponse[]>();

  const mutationFactoryDistancePost = useCreateFactoryDistanceMutation(
    Number(companyId)
  );
  useEffect(() => {
    // trả về id của các nhà máy không thể ghép nối nữa
    const unableMatchCurrFac = new Set(
      factoryDistances.data

        // tìm các khoảng cách có chứa nhà máy hiện tại
        ?.filter(
          (e) =>
            e.factory_from_id === factoryDisForm?.factory_from_id ||
            e.factory_to_id === factoryDisForm?.factory_from_id
        )
        // trả về kết quả nhà máy đã ghép nối với nhà máy đó
        .map((e) => {
          if (e.factory_from_id === factoryDisForm?.factory_from_id)
            return e.factory_to_id;
          if (e.factory_to_id === factoryDisForm?.factory_from_id)
            return e.factory_from_id;
        })
    );

    unableMatchCurrFac.add(factoryDisForm?.factory_from_id);

    settoFactoryAvaliabe(
      factoryQuery.data?.filter((item) => !unableMatchCurrFac.has(item.id))
    );

    console.log([...unableMatchCurrFac]);
  }, [
    factoryQuery.data,
    factoryDistances.data,
    factoryDisForm?.factory_from_id,
  ]);

  useEffect(() => {
    setIsLoading(mutationFactoryDistancePost.isPending);
  }, [mutationFactoryDistancePost.isPending]);

  return (
    <div>
      <Dialog>
        <DialogTrigger>
          <Button variant={'ghost'}>
            <Plus /> Thêm khoảng cách giữa các nhà máy
          </Button>
        </DialogTrigger>
        <DialogContent>
          {/* <DialogHeader>
            <DialogTitle>Are you absolutely sure?</DialogTitle>
            <DialogDescription>
              This action cannot be undone. This will permanently delete your
              account and remove your data from our servers.
            </DialogDescription>
          </DialogHeader> */}

          <div className=" flex flex-col gap-6">
            <div>
              <Label>Từ nhà máy</Label>
              <Select
                disabled={isLoading}
                value={factoryDisForm?.factory_from_id?.toString()}
                onValueChange={(e) => {
                  setfactoryDisForm({
                    ...factoryDisForm,
                    factory_from_id: Number(e),
                  });
                }}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {factoryQuery.data?.map((e) => (
                    <SelectItem value={e.id.toString()}>{e.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Đến nhà máy</Label>
              <Select
                disabled={isLoading}
                value={factoryDisForm?.factory_to_id?.toString()}
                onValueChange={(e) => {
                  setfactoryDisForm({
                    ...factoryDisForm,
                    factory_to_id: Number(e),
                  });
                }}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {factoryDisForm?.factory_from_id &&
                    toFactoryAvaliabe?.map((e) => (
                      <SelectItem value={e.id.toString()}>{e.name}</SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Thời gian di chuyển (giờ)</Label>
              <NumberInput
                disabled={isLoading}
                value={factoryDisForm?.travel_time_hours}
                onValueChange={(e) => {
                  setfactoryDisForm({
                    ...factoryDisForm,
                    travel_time_hours: e,
                  });
                }}></NumberInput>
            </div>
          </div>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">Hủy</Button>
            </DialogClose>
            <Button
              type="submit"
              disabled={isLoading}
              onClick={() => {
                factoryDisForm &&
                  mutationFactoryDistancePost.mutate(factoryDisForm);
              }}>
              {isLoading ? <Spinner></Spinner> : 'Lưu'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default FactoryDistanceForm;
