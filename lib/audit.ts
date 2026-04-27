import { prisma } from './prisma';

export async function log(
  event: string,
  prospectId?: string,
  metadata?: Record<string, unknown>,
  actor = 'system'
) {
  await prisma.auditLog.create({
    data: { event, prospectId, metadata, actor },
  });
}
