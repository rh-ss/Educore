import { Router, Response, Request } from "express";
import { authenticate, requireRole, AuthRequest } from "../middleware/auth";
import crypto from "crypto";

const router = Router();

const BUNNY_API_KEY    = process.env.BUNNY_API_KEY    || "";
const BUNNY_LIBRARY_ID = process.env.BUNNY_LIBRARY_ID || "";
const BUNNY_CDN_URL    = process.env.BUNNY_CDN_URL    || "";

// Generate signed URL for secure video playback
const generateSignedUrl = (videoId: string, expiresInSeconds = 3600): string => {
  const expires    = Math.floor(Date.now() / 1000) + expiresInSeconds;
  const token      = crypto
    .createHash("sha256")
    .update(`${BUNNY_API_KEY}${videoId}${expires}`)
    .digest("hex");
  return `${BUNNY_CDN_URL}/${videoId}/play.m3u8?token=${token}&expires=${expires}`;
};

// POST /api/video/upload-url — Get upload URL from Bunny.net
router.post("/upload-url", authenticate,
  requireRole("institute_admin", "teacher", "super_admin"),
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const { title } = req.body;

      // Create video in Bunny library
      const response = await fetch(
        `https://video.bunnycdn.com/library/${BUNNY_LIBRARY_ID}/videos`,
        {
          method:  "POST",
          headers: {
            "AccessKey":    BUNNY_API_KEY,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ title }),
        }
      );

      if (!response.ok) {
        res.status(500).json({ error: "Failed to create video slot", code: "BUNNY_ERROR" });
        return;
      }

      const video = await response.json() as { guid: string };

      // Return the upload URL
      const uploadUrl = `https://video.bunnycdn.com/library/${BUNNY_LIBRARY_ID}/videos/${video.guid}`;

      res.json({
        videoId:   video.guid,
        uploadUrl,
        apiKey:    BUNNY_API_KEY,
        playUrl:   `${BUNNY_CDN_URL}/${video.guid}/play.m3u8`,
      });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Server error", code: "SERVER_ERROR" });
    }
  }
);

// GET /api/video/:videoId/play — Get signed playback URL
router.get("/:videoId/play", authenticate,
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const { videoId }  = req.params;
      const { demo }     = req.query;

      // Demo mode — 10 minutes only
      const expires   = demo === "true" ? 600 : 3600;
      const signedUrl = generateSignedUrl(String(req.params.videoId), expires);

      res.json({
        playUrl:   signedUrl,
        isDemo:    demo === "true",
        expiresIn: expires,
      });
    } catch (err) {
      res.status(500).json({ error: "Server error", code: "SERVER_ERROR" });
    }
  }
);

// GET /api/video/:videoId/status — Check processing status
router.get("/:videoId/status", authenticate,
  async (_req: AuthRequest, res: Response): Promise<void> => {
    try {
      const { videoId } = _req.params;

      const response = await fetch(
        `https://video.bunnycdn.com/library/${BUNNY_LIBRARY_ID}/videos/${videoId}`,
        { headers: { "AccessKey": BUNNY_API_KEY } }
      );

      const video = await response.json() as {
        status: number; encodeProgress: number;
      };

      res.json({
        status:   video.status === 4 ? "ready" : "processing",
        progress: video.encodeProgress,
      });
    } catch (err) {
      res.status(500).json({ error: "Server error", code: "SERVER_ERROR" });
    }
  }
);

export default router;