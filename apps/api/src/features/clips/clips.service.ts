import { GetObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { and, desc, eq, inArray, isNotNull } from 'drizzle-orm';
import { db } from '../../db/index.ts';
import { activityEvents, cameras } from '../../db/schema.ts';

const s3 = process.env.AWS_ACCESS_KEY_ID
    ? new S3Client({ region: process.env.AWS_REGION ?? 'us-east-1' })
    : null;

const S3_BUCKET = process.env.S3_CLIPS_BUCKET ?? '';
const PRESIGN_EXPIRY = 3600; // 1 hour

export const clipsService = {
    async getClips(params: {
        userId: string;
        cameraId?: string;
        limit?: number;
    }): Promise<
        Array<{
            id: string;
            url: string;
            thumbnailUrl: string | null;
            duration: number | null;
            createdAt: number;
            cameraId: string;
        }>
    > {
        const { userId, cameraId, limit = 20 } = params;

        // Resolve camera IDs belonging to this user
        const userCameras = await db
            .select({ id: cameras.id })
            .from(cameras)
            .where(eq(cameras.userId, userId));

        const cameraIds = userCameras.map((c) => c.id);
        if (cameraIds.length === 0) return [];

        const conditions = cameraId
            ? and(
                inArray(activityEvents.cameraId, cameraIds),
                eq(activityEvents.cameraId, cameraId),
                isNotNull(activityEvents.videoClipUrl)
            )
            : and(
                inArray(activityEvents.cameraId, cameraIds),
                isNotNull(activityEvents.videoClipUrl)
            );

        const rows = await db
            .select({
                id: activityEvents.id,
                videoClipUrl: activityEvents.videoClipUrl,
                thumbnailUrl: activityEvents.thumbnailUrl,
                cameraId: activityEvents.cameraId,
                createdAt: activityEvents.createdAt,
                metadata: activityEvents.metadata,
            })
            .from(activityEvents)
            .where(conditions)
            .orderBy(desc(activityEvents.createdAt))
            .limit(limit);

        // Generate pre-signed S3 URLs if AWS is configured; otherwise use stored URLs directly
        const clips = await Promise.all(
            rows.map(async (row) => {
                const rawUrl = row.videoClipUrl!;
                const rawThumb = row.thumbnailUrl ?? null;

                let url = rawUrl;
                let thumbnailUrl = rawThumb;

                if (s3 && S3_BUCKET && rawUrl.startsWith('s3://')) {
                    const key = rawUrl.replace(`s3://${S3_BUCKET}/`, '');
                    url = await getSignedUrl(
                        s3,
                        new GetObjectCommand({ Bucket: S3_BUCKET, Key: key }),
                        { expiresIn: PRESIGN_EXPIRY }
                    );

                    if (rawThumb?.startsWith('s3://')) {
                        const thumbKey = rawThumb.replace(`s3://${S3_BUCKET}/`, '');
                        thumbnailUrl = await getSignedUrl(
                            s3,
                            new GetObjectCommand({ Bucket: S3_BUCKET, Key: thumbKey }),
                            { expiresIn: PRESIGN_EXPIRY }
                        );
                    }
                }

                const meta = row.metadata as Record<string, unknown> | null;
                return {
                    id: row.id,
                    url,
                    thumbnailUrl,
                    duration: typeof meta?.duration === 'number' ? meta.duration : null,
                    createdAt: row.createdAt.getTime(),
                    cameraId: row.cameraId,
                };
            })
        );

        return clips;
    },
};
