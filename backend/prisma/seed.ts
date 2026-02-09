import { PrismaClient } from '@prisma/client';
import process from 'process';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seed...');

  // Create Signity Solutions company
  const existingCompany = await prisma.company.findFirst({
    where: { name: 'Signity Solutions Pvt Ltd' }
  });

  let company;
  if (existingCompany) {
    console.log('✅ Company already exists:', existingCompany);
    company = existingCompany;
  } else {
    company = await prisma.company.create({
      data: {
        name: 'Signity Solutions Pvt Ltd',
      },
    });
    console.log('Created company:', company);
  }

  // Create departments
  const departments = ['Engineering', 'HR', 'Sales', 'Marketing', 'Operations'];
  for (const deptName of departments) {
    const existingDept = await prisma.department.findFirst({
      where: { name: deptName, companyId: company.id }
    });

    if (!existingDept) {
      const dept = await prisma.department.create({
        data: {
          name: deptName,
          companyId: company.id
        }
      });
      console.log(`Created department: ${dept.name}`);
    }
  }

  // Create leave types
  const leaveTypes = [
    { name: 'Casual Leave', description: 'For personal matters', defaultDays: 12 },
    { name: 'Sick Leave', description: 'For medical reasons', defaultDays: 10 },
    { name: 'Earned Leave', description: 'Annual vacation leave', defaultDays: 15 },
    { name: 'Maternity Leave', description: 'For maternity purposes', defaultDays: 180 },
    { name: 'Paternity Leave', description: 'For paternity purposes', defaultDays: 15 }
  ];

  for (const lt of leaveTypes) {
    const existingLeaveType = await prisma.leaveType.findFirst({
      where: { name: lt.name, companyId: company.id }
    });

    if (!existingLeaveType) {
      const leaveType = await prisma.leaveType.create({
        data: {
          name: lt.name,
          description: lt.description,
          defaultDays: lt.defaultDays,
          companyId: company.id,
          isActive: true
        }
      });
      console.log(`Created leave type: ${leaveType.name} (${leaveType.defaultDays} days)`);
    }
  }

  console.log('Database seed completed successfully!');
}

main()
  .catch((e) => {
    console.error('Database seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });