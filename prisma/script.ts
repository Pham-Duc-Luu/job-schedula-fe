import { prisma } from '../lib/prisma';

async function main() {
  const projectId = 6;

  // 🧹 Optional: clear old data for this project (to avoid duplicates)
  await prisma.operation.deleteMany({
    where: { job: { projectId } },
  });
  await prisma.job.deleteMany({ where: { projectId } });
  await prisma.machine.deleteMany({ where: { projectId } });

  // ✅ Create Machines
  const machines = await prisma.$transaction([
    prisma.machine.create({
      data: {
        code: 'M001',
        description: 'CNC Milling Machine',
        name: 'CNC Mill',
        type: 'CNC',
        color: '#ff6b6b',
        projectId,
      },
    }),
    prisma.machine.create({
      data: {
        code: 'M002',
        description: '3D Printer',
        name: 'Printer A',
        type: 'Printer',
        color: '#6bcfff',
        projectId,
      },
    }),
    prisma.machine.create({
      data: {
        code: 'M003',
        description: 'Laser Cutter',
        name: 'Laser X',
        type: 'Cutter',
        color: '#ffd93b',
        projectId,
      },
    }),
    prisma.machine.create({
      data: {
        code: 'M004',
        description: 'Assembly Robot',
        name: 'RoboArm',
        type: 'Robot',
        color: '#9bff6b',
        projectId,
      },
    }),
  ]);

  // ✅ Create Jobs
  const jobs = await prisma.$transaction([
    prisma.job.create({
      data: {
        projectId,
        color: '#ff9f43',
        description: 'Prototype gear part production',
        name: 'Job A',
        jobIndex: 0,
      },
    }),
    prisma.job.create({
      data: {
        projectId,
        color: '#54a0ff',
        description: 'Plastic casing manufacturing',
        name: 'Job B',
        jobIndex: 1,
      },
    }),
    prisma.job.create({
      data: {
        projectId,
        color: '#5f27cd',
        description: 'Final assembly and QA',
        name: 'Job C',
        jobIndex: 2,
      },
    }),
  ]);

  // ✅ Use the actual IDs
  await prisma.operation.createMany({
    data: [
      {
        jobId: jobs[0].id,
        opIndex: 0,
        machineId: machines[0].id,
        processingTime: 120,
      },
      {
        jobId: jobs[0].id,
        opIndex: 1,
        machineId: machines[2].id,
        processingTime: 60,
      },
      {
        jobId: jobs[1].id,
        opIndex: 0,
        machineId: machines[1].id,
        processingTime: 180,
      },
      {
        jobId: jobs[1].id,
        opIndex: 1,
        machineId: machines[2].id,
        processingTime: 45,
      },
      {
        jobId: jobs[2].id,
        opIndex: 0,
        machineId: machines[3].id,
        processingTime: 90,
      },
      {
        jobId: jobs[2].id,
        opIndex: 1,
        machineId: machines[3].id,
        processingTime: 30,
      },
    ],
  });

  console.log(
    '✅ Example data created for projectId = 6 with correct foreign keys'
  );
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
