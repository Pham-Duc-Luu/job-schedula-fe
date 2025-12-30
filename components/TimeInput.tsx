'use client';
import { Task } from '@/app/admin/company/[companyId]/factories/[factoryId]/cycle/[cycleId]/TaskInJob';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Plus } from 'lucide-react';
import { useEffect, useState } from 'react';

interface TimeInputProps {
  onTimeChange?: (time: { hour: number; minute: number }) => void;
}

export default function TimeInput({ onTimeChange }: TimeInputProps) {
  const [hour, setHour] = useState(1);
  const [minute, setMinute] = useState(0);

  const handleHourChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = parseInt(e.target.value);
    if (isNaN(value)) value = 1;
    if (value < 1) value = 1;
    setHour(value);
  };
  const handleMinuteChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = parseInt(e.target.value);
    if (isNaN(value)) value = 0;
    if (value < 0) value = 0;
    if (value > 59) value = 59;
    setMinute(value);
  };

  useEffect(() => {
    if (onTimeChange) {
      onTimeChange({ hour, minute });
    }
  }, [hour, minute, onTimeChange]);

  return (
    <div className={'grid grid-cols-2 gap-1 mt-2 mb-3 '}>
      <div>
        <Label htmlFor={'hour-pick'} className={'m-2'}>
          Giờ
        </Label>
        <Input
          id="hour-pick"
          type="number"
          value={hour}
          onChange={handleHourChange}
          min={1}
        />
      </div>

      <div>
        <Label htmlFor={'minute-pick'} className={'m-2'}>
          Phút
        </Label>
        <Input
          id="minute-pick"
          type="number"
          value={minute}
          onChange={handleMinuteChange}
          min={0}
          max={59}
        />
      </div>
    </div>
  );
}

export const TaskFormDialog = ({
  machinnesList = [],
  onSubmit,
  initData,
  children = (
    <Button variant="outline" size="sm">
      <Plus />
      Tạo task
    </Button>
  ),
}: {
  machinnesList?: Task['machine'][];
  onSubmit?: (e: Task) => void;
  initData?: Task;
  children?: React.ReactNode;
}) => {
  const [selectedMachine, setSelectedMachine] = useState<
    (typeof machinnesList)[0] | undefined
  >(initData?.machine);

  const [hour, setHour] = useState<number>(initData?.hour ? initData.hour : 1);
  const [minute, setMinute] = useState<number>(
    initData?.minute ? initData.minute : 0
  );

  const handleHourChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = parseInt(e.target.value);
    if (isNaN(value)) value = 1;
    if (value < 1) value = 1;
    setHour(value);
  };
  const handleMinuteChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = parseInt(e.target.value);
    if (isNaN(value)) value = 0;
    if (value < 0) value = 0;
    if (value > 59) value = 59;
    setMinute(value);
  };

  const handleSubmit = () => {
    if (onSubmit && selectedMachine?.code) {
      onSubmit?.({
        machine: selectedMachine,
        hour,
        minute,
      });
    }
  };

  return (
    <Dialog>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="">
        <div className="grid gap-4">
          {machinnesList && machinnesList.length > 0 && (
            <div className="grid gap-3">
              <Label>Máy</Label>
              <Select
                value={selectedMachine?.code}
                onValueChange={(val) => {
                  const machine = machinnesList.find((m) => m.code === val);
                  if (machine) setSelectedMachine(machine);
                }}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {machinnesList.map((item, index) => (
                      <SelectItem key={index} value={item.code}>
                        {item.code} - {item.name}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>
          )}

          {/* TimeInput now properly updates parent state */}
          <div className="grid gap-3">
            <div className={'grid grid-cols-2 gap-1 mt-2 mb-3 '}>
              <div>
                <Label htmlFor={'hour-pick'} className={'m-2'}>
                  Giờ
                </Label>
                <Input
                  id="hour-pick"
                  type="number"
                  value={hour}
                  onChange={handleHourChange}
                  min={1}
                />
              </div>

              <div>
                <Label htmlFor={'minute-pick'} className={'m-2'}>
                  Phút
                </Label>
                <Input
                  id="minute-pick"
                  type="number"
                  value={minute}
                  onChange={handleMinuteChange}
                  min={0}
                  step={30}
                  max={59}
                />
              </div>
            </div>
          </div>
        </div>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline">Hủy</Button>
          </DialogClose>
          <DialogClose asChild>
            <Button onClick={() => handleSubmit()}>Lưu</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
