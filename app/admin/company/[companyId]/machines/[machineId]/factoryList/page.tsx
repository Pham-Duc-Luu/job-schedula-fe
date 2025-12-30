'use client'

import {useQuery} from "@tanstack/react-query";
import {managerGetMachineDetail} from "@/lib/admin-api/api/machine";
import {useParams} from "next/navigation";

const page = () => {
    const {companyId, machineId} = useParams();

    const getMachineDetail = useQuery({

        queryKey: ["machine-detail", companyId, machineId],
        queryFn: () => managerGetMachineDetail(Number(companyId), Number(machineId)),
        enabled: !!companyId && !!machineId,

    });


    return (
        <div className="p-6">
            <div className="flex justify-between items-center mb-4">
                <h1 className="text-2xl font-bold">Quản lí máy móc </h1>
            </div>
        </div>
    );
};

export default page;
