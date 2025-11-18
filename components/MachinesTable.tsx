'use client';
import {MachineFormNew,} from '@/components/machine-form';
import {Button} from '@/components/ui/button';
import {Card, CardContent, CardHeader, CardTitle} from '@/components/ui/card';
import {Table, TableBody, TableCell, TableHead, TableHeader, TableRow,} from '@/components/ui/table';
import {useJobStore} from '@/lib/store/jobStore';
import {Machine, useMachineStore} from '@/lib/store/machineStore';
import {useParams} from 'next/navigation';
import {useEffect, useState} from 'react';
import {toast} from 'react-toastify';
import {Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger,} from './ui/dialog';
import {Input} from './ui/input';
import {Spinner} from './ui/spinner';

export function DeleteMachineDialog({machine}: { machine: Machine }) {
    const [isDeleteable, setisDeleteable] = useState(false);
    const {deleteMachine, loading} = useMachineStore();
    const {fetchJobs} = useJobStore();

    return (
        <Dialog>
            <DialogTrigger asChild>
                <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => {
                        // deleteMachine(N  umber(params.projectId), m.id);
                    }}>
                    Xóa
                </Button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle className=" mb-6">
                        Bạn có chắc là muốn xóa máy này chứ?
                    </DialogTitle>
                    <DialogDescription className=" gap-2 flex flex-col">
                        <p>
                            Việc xóa sẽ xóa luôn tất cả các công việc liên quan đến máy này
                        </p>
                        <span>
              Gõ code{' '}
                            <span className="font-mono text-blue-600">{machine.code}</span> để
              xóa máy này
            </span>
                        <Input
                            placeholder={machine.code}
                            onChange={(e) => {
                                if (e.target.value === machine.code) setisDeleteable(true);
                            }}></Input>
                        <Button
                            disabled={!isDeleteable}
                            variant={'destructive'}
                            onClick={async (e) => {
                                await deleteMachine(machine.projectId, machine.id);
                                await fetchJobs(machine.projectId);
                            }}>
                            {loading && <Spinner/>}
                            Xóa
                        </Button>
                    </DialogDescription>
                </DialogHeader>
            </DialogContent>
        </Dialog>
    );
}

export default function MachineManageTable() {
    const {machines, deleteMachine, loading, error} = useMachineStore();

    const params = useParams<{ projectId: string }>();
    useEffect(() => {
        error && toast.error(error);
    }, [error]);
    return (
        <div className="">
            <Card>
                <CardHeader className="flex flex-row justify-between items-center">
                    <CardTitle>Quản lí máy móc</CardTitle>
                    <MachineFormNew projectId={Number(params.projectId)}/>
                </CardHeader>
                <CardContent>
                    {machines.length === 0 ? (
                        <p>Không tìm thấy máy nào</p>
                    ) : (
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Mã</TableHead>
                                    <TableHead>Tên</TableHead>
                                    <TableHead>Loại</TableHead>
                                    <TableHead>Mô tả</TableHead>
                                    <TableHead>Màu sắc</TableHead>
                                    <TableHead>Hành động</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {machines.map((m) => (
                                    <TableRow key={m.id}>
                                        <TableCell>{m.code}</TableCell>
                                        <TableCell>{m.name ?? '-'}</TableCell>
                                        <TableCell>{m.type ?? '-'}</TableCell>
                                        <TableCell>{m.description ?? '-'}</TableCell>
                                        <TableCell>
                                            <Button
                                                className=" w-14 h-8 "
                                                style={{backgroundColor: m.color}}></Button>
                                        </TableCell>
                                        <TableCell className={'flex gap-4'}>
                                            <DeleteMachineDialog machine={m}></DeleteMachineDialog>

                                            <MachineFormUpdate
                                                defaultvalue={{
                                                    id: m.id,
                                                    code: m.code,
                                                    name: m.name ?? '',
                                                    type: m.type ?? '',
                                                    description: m.description ?? '',
                                                    color: m.color ?? '',
                                                }}></MachineFormUpdate>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
