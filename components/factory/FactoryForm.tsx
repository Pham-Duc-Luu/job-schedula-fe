'use client';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { MultiSelect } from '@/components/ui/multi-select';
import { Select, SelectItem } from '@/components/ui/select';
import { Factory, useFactoryStore } from '@/lib/store/factoryStore';
import { useMachineStore } from '@/lib/store/machineStore';
import { useEmployeeStore } from '@/lib/store/useEmployeeStore';
import { useEffect, useState } from 'react';
import { Button } from '../ui/button';
const FactoryForm = () => {
  const {
    factories,
    addFactory,
    updateFactory,
    deleteFactory,
    generateMockFactories,
  } = useFactoryStore();
  const { employees } = useEmployeeStore();
  const { machines } = useMachineStore();

  const [selectedFactory, setSelectedFactory] = useState<Factory | null>(null);
  const [formData, setFormData] = useState<Partial<Factory>>({
    name: '',
    location: '',
    managerId: '',
    machines: [],
  });

  useEffect(() => {
    if (factories.length === 0)
      generateMockFactories(
        5,
        employees.map((e) => e.id),
        machines
      );
  }, [factories.length, generateMockFactories, employees, machines]);

  const handleChange = (field: keyof Factory, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSave = () => {
    if (!formData.name || !formData.location || !formData.managerId) return;

    if (selectedFactory) {
      updateFactory(selectedFactory.id, formData);
    } else {
      addFactory({
        ...formData,
        jobIds: [], // Job có thể generate tự động bên store
      } as Factory);
    }
    setSelectedFactory(null);
    setFormData({ name: '', location: '', managerId: '', machines: [] });
  };

  const handleEdit = (factory: Factory) => {
    setSelectedFactory(factory);
    setFormData({
      name: factory.name,
      location: factory.location,
      managerId: factory.managerId,
      machines: factory.machines,
    });
  };
  return (
    <>
      {/* Dialog Thêm / Chỉnh sửa */}
      <Dialog>
        <DialogTrigger asChild>
          <Button className="mb-4">
            {selectedFactory ? 'Chỉnh sửa nhà máy' : 'Thêm nhà máy'}
          </Button>
        </DialogTrigger>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {selectedFactory ? 'Chỉnh sửa nhà máy' : 'Thêm nhà máy'}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-3">
            <div>
              <Label>Tên nhà máy</Label>
              <Input
                value={formData.name || ''}
                onChange={(e) => handleChange('name', e.target.value)}
              />
            </div>

            <div>
              <Label>Địa điểm</Label>
              <Input
                value={formData.location || ''}
                onChange={(e) => handleChange('location', e.target.value)}
              />
            </div>

            <div>
              <Label>Manager</Label>
              <Select
                value={formData.managerId || ''}
                onValueChange={(val) => handleChange('managerId', val)}>
                {employees.map((emp) => (
                  <SelectItem key={emp.id} value={emp.id}>
                    {emp.fullName}
                  </SelectItem>
                ))}
              </Select>
            </div>

            <div>
              <Label>Machines</Label>
              <MultiSelect
                options={machines.map((item) => ({
                  value: item.code!,
                  label: item.name!,
                }))}></MultiSelect>
            </div>
          </div>

          <DialogFooter>
            <Button onClick={handleSave}>Lưu</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default FactoryForm;
