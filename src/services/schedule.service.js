import prisma from '../lib/prisma.js';

export const getActiveContent = async (teacherId, subject = null) => {
  const now = new Date();
  const currentTime = now.getTime();

  const whereClause = {
    uploadedById: teacherId,
    status: 'APPROVED',
    startTime: { not: null, lte: now },
    endTime: { not: null, gte: now },
  };

  if (subject) {
    whereClause.subject = subject;
  }

  const contents = await prisma.content.findMany({
    where: whereClause,
    orderBy: { createdAt: 'asc' },
  });

  if (contents.length === 0) {
    return { success: true, message: 'No content available' };
  }

  const subjectGroups = {};
  for (const item of contents) {
    if (!subjectGroups[item.subject]) {
      subjectGroups[item.subject] = [];
    }
    subjectGroups[item.subject].push(item);
  }

  const activeContent = [];

  for (const [subj, items] of Object.entries(subjectGroups)) {
    const formattedItems = items.map((item) => {
      const durationMinutes = item.rotationDuration || 5;
      return {
        subject: item.subject,
        title: item.title,
        fileUrl: item.fileUrl,
        rotationDuration: durationMinutes,
        durationMs: durationMinutes * 60 * 1000,
        createdAt: item.createdAt,
      };
    });

    if (formattedItems.length === 1) {
      const { durationMs, createdAt, ...outputItem } = formattedItems[0];
      activeContent.push(outputItem);
      continue;
    }

    const totalDurationMs = formattedItems.reduce((sum, item) => sum + item.durationMs, 0);

    if (totalDurationMs === 0) {
      const { durationMs, createdAt, ...outputItem } = formattedItems[0];
      activeContent.push(outputItem);
      continue;
    }

    const baseTime = formattedItems[0].createdAt.getTime();
    const elapsed = Math.max(0, currentTime - baseTime);
    const currentPosition = elapsed % totalDurationMs;

    let cumulative = 0;
    let selectedItem = null;

    for (const item of formattedItems) {
      cumulative += item.durationMs;
      if (currentPosition < cumulative) {
        const { durationMs, createdAt, ...outputItem } = item;
        selectedItem = outputItem;
        break;
      }
    }

    if (selectedItem) {
      activeContent.push(selectedItem);
    }
  }

  if (activeContent.length === 0) {
    return { success: true, message: 'No content available' };
  }

  return { success: true, data: activeContent };
};
