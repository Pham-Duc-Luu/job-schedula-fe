import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';

import {
  Item,
  ItemContent,
  ItemDescription,
  ItemTitle,
} from '@/components/ui/item';
import { NumberInput } from '@/components/ui/number-input';
import { Spinner } from '@/components/ui/spinner';

import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { EmployeeResponse } from '@/lib/admin-api/api/employee';
import {
  useEmToFaDis,
  useUpsertEmToFaDis,
} from '@/lib/admin-api/api/employee-distance-fa';
import {
  FactoryResponse,
  useFactoriesQuery,
} from '@/lib/admin-api/api/factory';
import { ArrowRight, Pen } from 'lucide-react';
import { useParams } from 'next/navigation';
import { ReactNode, useEffect, useState } from 'react';
const DistanceToFactory = ({
  children,
  employee,
}: {
  children: ReactNode;
  employee: EmployeeResponse;
}) => {
  const { companyId } = useParams();
  const factories = useFactoriesQuery(Number(companyId));

  const emToFaQuery = useEmToFaDis({
    companyId: Number(companyId),
    employeeId: employee.id,
  });
  return (
    <>
      <Dialog>
        <DialogTrigger asChild>{children}</DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Khoảng cách đế các nhà máy</DialogTitle>

            <div className=" my-6 gap-4 flex flex-col max-h-[700px] overflow-scroll">
              {factories.data?.map((factory) => {
                const dis = emToFaQuery.data?.find(
                  (i) => i.factoryId === factory.id
                );

                return (
                  <FactoryDisplayItem
                    time_travler={dis?.travel_time_hours}
                    employeeId={employee.id}
                    factory={factory}></FactoryDisplayItem>
                );
              })}
            </div>
          </DialogHeader>
        </DialogContent>
      </Dialog>
    </>
  );
};

const FactoryDisplayItem = ({
  factory,
  employeeId,
  time_travler = 0,
}: {
  factory: FactoryResponse;
  employeeId: number;
  time_travler?: number;
  onSaveTimeTralve?: (e: number) => void;
}) => {
  const [isEditTime, setisEditTime] = useState(false);
  const [time, setTime] = useState<number>(time_travler);
  const { mutate, isPending, isSuccess } = useUpsertEmToFaDis();
  const { companyId } = useParams();

  useEffect(() => {
    if (isSuccess) setisEditTime(false);
  }, [isSuccess]);

  return (
    <Item variant={'outline'}>
      <ItemContent>
        <ItemTitle>{factory.name}</ItemTitle>
        <div className=" flex  items-center gap-2">
          <p>Thời gian di chuyển : {time} giờ</p>
          <Pen size={14} onClick={() => setisEditTime(!isEditTime)} />
        </div>
        <ItemDescription>
          {isEditTime && (
            <div className=" flex w-full items-center gap-4">
              <NumberInput
                min={0}
                value={time}
                onValueChange={(e) => {
                  setTime(e && e > 0 ? e : 0);
                }}></NumberInput>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    disabled={isPending}
                    variant={'outline'}
                    onClick={() => {
                      mutate({
                        companyId: Number(companyId),
                        factoryId: factory.id,
                        employeeId,
                        travel_time_hours: time,
                      });
                    }}>
                    {isPending ? <Spinner></Spinner> : <ArrowRight />}
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Lưu</p>
                </TooltipContent>
              </Tooltip>
            </div>
          )}
        </ItemDescription>
      </ItemContent>
      {/* <ItemActions>
        <Button variant="outline" size="sm">
          Action
        </Button>
      </ItemActions> */}
    </Item>
  );
};

export default DistanceToFactory;
