'use client';

import { fetchEmployeeSkillList } from '@/lib/admin-api/api/employee';
import { useGetFactories } from '@/lib/admin-api/api/factory';
import {
  TaskForEmployee,
  WEEKDAY_MAP_VI,
} from '@/lib/company-task-api/jobForEmployee';
import {
  Button,
  ButtonProps,
  Input,
  Modal,
  ModalBody,
  ModalContent,
  ModalFooter,
  ModalHeader,
  NumberInput,
  Select,
  SelectItem,
  Textarea,
  useDisclosure,
} from '@heroui/react';
import { parseDate } from '@internationalized/date';
import { useQuery } from '@tanstack/react-query';
import { useParams } from 'next/navigation';
import { ReactNode, useEffect, useState } from 'react';

export interface InitValueType
  extends Pick<
    TaskForEmployee,
    | 'duration'
    | 'name'
    | 'skillNeeded'
    | 'description'
    | 'expected_weekday'
    // | 'expected_date'
    // | 'shipment_date'
    | 'factoryId'
  > {}

export interface CompanyJobFormProps {
  initialValues?: InitValueType;

  /** Callback khi submit form */
  onSubmit?: (data: InitValueType) => void;

  /** Trạng thái pending của mutation */
  isPending?: boolean;
  children?: ReactNode;
}

const CompanyJobForm = ({
  initialValues,
  onSubmit,
  isPending = false,
  children,
  buttonProps,
}: CompanyJobFormProps & { buttonProps: ButtonProps }) => {
  const { companyId } = useParams();

  const [form, setForm] = useState<Partial<InitValueType>>({
    name: '',
    duration: 0,
    skillNeeded: undefined,
    description: undefined,
    expected_weekday: undefined,
    factoryId: undefined,
  });

  useEffect(() => {
    if (initialValues) {
      setForm((prev) => ({ ...prev, ...initialValues }));
    }
  }, [initialValues]);

  const update = (key: string, value: any) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const convertDateToValue = (date: Date | null) =>
    date ? parseDate(date.toISOString().split('T')[0]) : null;

  const { isOpen, onOpen, onClose } = useDisclosure();
  const { data: factories, isLoading } = useGetFactories(Number(companyId));
  const { data: skillset } = useQuery({
    queryKey: ['skillset'],
    queryFn: fetchEmployeeSkillList,
  });

  console.log(form);

  return (
    <div>
      <Button
        {...buttonProps}
        onPress={(e) => {
          onOpen();
        }}>
        {children}
      </Button>
      <Modal size="2xl" isOpen={isOpen} onClose={onClose}>
        <ModalContent>
          {(onClose) => (
            <>
              <ModalHeader className=" block">
                <h1>Công việc trong nhà máy</h1>
                <p className="text-sm font-medium">
                  Các công việc trong nhà máy sẽ được thực hiện bởi nhân viên
                </p>
              </ModalHeader>

              <ModalBody>
                <Input
                  variant="underlined"
                  required
                  label="Tên công việc"
                  value={form.name ?? ''}
                  isDisabled={isPending}
                  onValueChange={(v) => update('name', v)}
                />

                <NumberInput
                  formatOptions={{ maximumFractionDigits: 0 }}
                  variant="underlined"
                  label="Thời gian ước tính"
                  endContent="Giờ"
                  value={form.duration}
                  isDisabled={isPending}
                  onValueChange={(v) => update('duration', Number(v))}
                />

                <Select
                  label="Kỹ năng yêu cầu"
                  variant="underlined"
                  selectedKeys={[String(form.skillNeeded)]}
                  defaultSelectedKeys={skillset?.[0].key}
                  isDisabled={isPending}
                  onSelectionChange={(keys) => {
                    const id = Array.from(keys)[0];
                    update('skillNeeded', id);
                  }}>
                  {(skillset ?? []).map((skill) => (
                    <SelectItem key={skill.key}>{skill.label}</SelectItem>
                  ))}
                </Select>

                <Select
                  label="Nhà máy"
                  variant="underlined"
                  selectedKeys={[String(form.factoryId)]}
                  isDisabled={isPending}
                  onSelectionChange={(keys) => {
                    const id = Array.from(keys)[0];
                    update('factoryId', Number(id));
                  }}>
                  {(factories ?? []).map((factory) => (
                    <SelectItem key={factory.id}>{factory.name}</SelectItem>
                  ))}
                </Select>

                <Select
                  label="Hạn deadline"
                  variant="underlined"
                  selectedKeys={[String(form.expected_weekday)]}
                  isDisabled={isPending}
                  onSelectionChange={(keys) => {
                    const id = Array.from(keys)[0];
                    update('expected_weekday', Number(id));
                  }}>
                  {(WEEKDAY_MAP_VI ?? []).map((day) => (
                    <SelectItem key={day.key}>{day.label}</SelectItem>
                  ))}
                </Select>
                {/* 
                <DatePicker
                  label="Cần hoàn thành trước"
                  variant="underlined"
                  value={convertDateToValue(form.expected_date)}
                  isDisabled={isPending}
                  onChange={(v) =>
                    update('expected_date', v ? new Date(v.toString()) : null)
                  }
                /> */}

                {/* <DatePicker
                  label="Ngày ship sản phẩm"
                  variant="underlined"
                  value={convertDateToValue(form.shipment_date)}
                  isDisabled={isPending}
                  onChange={(v) =>
                    update('shipment_date', v ? new Date(v.toString()) : null)
                  }
                /> */}

                <Textarea
                  label="Mô tả công việc"
                  variant="underlined"
                  value={form?.description ?? ''}
                  isDisabled={isPending}
                  onValueChange={(v) => update('description', v)}
                />
              </ModalBody>

              <ModalFooter>
                <Button
                  color="danger"
                  variant="flat"
                  onClick={onClose}
                  disabled={isPending}>
                  Hủy
                </Button>

                <Button
                  color="primary"
                  variant="bordered"
                  isLoading={isPending}
                  onClick={() => onSubmit?.(form)}>
                  Lưu
                </Button>
              </ModalFooter>
            </>
          )}
        </ModalContent>
      </Modal>
    </div>
  );
};

export default CompanyJobForm;
