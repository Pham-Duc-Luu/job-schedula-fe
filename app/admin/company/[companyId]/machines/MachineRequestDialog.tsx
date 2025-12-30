import { Dialog, DialogContent, DialogTrigger } from '@/components/ui/dialog';
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemTitle,
} from '@/components/ui/item';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { STATUS_OPTIONS } from '@/lib/admin-api/api/factory';
import {
  managerGetMachineDetail,
  useResolveMachineRequest,
} from '@/lib/admin-api/api/machine';
import { Badge, Button } from '@heroui/react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { format, parseISO } from 'date-fns';
import { Check, X } from 'lucide-react';
import { useParams } from 'next/navigation';
import { ReactNode } from 'react';

export default function MachineRequestDialog({
  children,
  machineId,
}: {
  children: ReactNode;
  machineId: number;
}) {
  const { companyId } = useParams();
  const queryClient = useQueryClient();

  const getMachineDetail = useQuery({
    queryKey: ['machine-detail', companyId, machineId],
    queryFn: () =>
      managerGetMachineDetail(Number(companyId), Number(machineId)),
    enabled: !!companyId && !!machineId,
  });

  const resloveRequest = useResolveMachineRequest();

  const numberOfPendingRequest =
    getMachineDetail.data?.machine_in_factories?.filter(
      (i) => i.status === 'pending'
    ).length;
  return (
    <Dialog>
      <DialogTrigger>
        {numberOfPendingRequest ? (
          <Badge color="warning" content={numberOfPendingRequest}>
            {children}
          </Badge>
        ) : (
          children
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[800px]">
        <Tabs defaultValue={STATUS_OPTIONS[0].key} className=" min-h-60">
          <TabsList color="red">
            {STATUS_OPTIONS.map((i) => (
              <TabsTrigger value={i.key}>{i.label}</TabsTrigger>
            ))}
          </TabsList>
          <TabsContent value={STATUS_OPTIONS[0].key}>
            {getMachineDetail.data?.machine_in_factories
              ?.filter((i) => i.status === 'pending')
              .map((i) => {
                return (
                  <Item variant="outline" className=" w-full my-4">
                    <ItemContent>
                      <ItemTitle>Nhà máy {i.factory.name}</ItemTitle>
                      <ItemDescription>
                        Thời gian yêu cầu :
                        {i.createdAt &&
                          format(parseISO(i.createdAt), 'yyyy-MM-dd HH:mm:ss')}
                      </ItemDescription>
                    </ItemContent>
                    <ItemActions>
                      <Button
                        color="success"
                        size="sm"
                        isIconOnly
                        variant="flat"
                        onPress={(e) => {
                          console.log(i.factory);

                          i.factory.id &&
                            resloveRequest.mutate([
                              Number(machineId),
                              i.factory.id,
                              'approved',
                            ]);
                        }}>
                        <Check />
                      </Button>
                      <Button
                        color="danger"
                        size="sm"
                        isIconOnly
                        variant="flat"
                        onPress={(e) => {
                          i.factory.id &&
                            resloveRequest.mutate([
                              Number(machineId),
                              i.factory.id,
                              'rejected',
                            ]);
                        }}>
                        <X />
                      </Button>
                    </ItemActions>
                  </Item>
                );
              })}
          </TabsContent>
          <TabsContent value={STATUS_OPTIONS[1].key}>
            {getMachineDetail.data?.machine_in_factories
              ?.filter((i) => i.status === 'approved')
              .map((i) => {
                return (
                  <Item variant="outline" className=" w-full my-4">
                    <ItemContent>
                      <ItemTitle>Nhà máy {i.factory.name}</ItemTitle>
                      <ItemDescription>
                        Thời gian yêu cầu :
                        {i.createdAt &&
                          format(parseISO(i.createdAt), 'yyyy-MM-dd HH:mm:ss')}
                      </ItemDescription>
                    </ItemContent>
                    {/* <ItemActions>
                      <Button
                        color="success"
                        size="sm"
                        isIconOnly
                        variant="flat"
                        onPress={(e) => {
                          i.factory.id &&
                            resloveRequest.mutate([
                              Number(machineId),
                              i.factory.id,
                              'approved',
                            ]);
                        }}>
                        <Check />
                      </Button>
                      <Button
                        color="danger"
                        size="sm"
                        isIconOnly
                        variant="flat"
                        onPress={(e) => {
                          i.factory.id &&
                            resloveRequest.mutate([
                              Number(machineId),
                              i.factory.id,
                              'rejected',
                            ]);
                        }}>
                        <X />
                      </Button>
                    </ItemActions> */}
                  </Item>
                );
              })}
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
