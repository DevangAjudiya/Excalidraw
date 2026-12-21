import { HTTP_BACKEND } from "@/config";
import axios from "axios";

export type Shape =
  | {
      id?: string;
      type: "rect";
      x: number;
      y: number;
      width: number;
      height: number;
      color?: string;
      strokeWidth?: number;
    }
  | {
      id?: string;
      type: "circle";
      centerX: number;
      centerY: number;
      radiusX: number;
      radiusY: number;
      radius?: number;
      color?: string;
      strokeWidth?: number;
    }
  | {
      id?: string;
      type: "pencil";
      points: { x: number; y: number }[];
      color?: string;
      strokeWidth?: number;
    }
  | {
      id?: string;
      type: "line";
      startX: number;
      startY: number;
      endX: number;
      endY: number;
      color?: string;
      strokeWidth?: number;
    }
  | {
      id?: string;
      type: "arrow";
      startX: number;
      startY: number;
      endX: number;
      endY: number;
      color?: string;
      strokeWidth?: number;
    };

export async function getExistingShapes(roomId: string): Promise<Shape[]> {
  try {
    const res = await axios.get(`${HTTP_BACKEND}/chats/${roomId}`);
    const messages: { id: number; message: string }[] = res.data?.messages ?? [];

    // Backend returns newest first (id desc); replay oldest -> newest
    const ordered = [...messages].reverse();
    const shapes: Shape[] = [];

    for (const item of ordered) {
      try {
        const parsed = JSON.parse(item.message);
        if (parsed?.action === "erase" && parsed?.targetId) {
          const idx = shapes.findIndex((s) => s.id === parsed.targetId);
          if (idx !== -1) shapes.splice(idx, 1);
        } else if (parsed?.shape) {
          shapes.push(parsed.shape as Shape);
        }
      } catch {
        // Ignore non-JSON or malformed messages
      }
    }

    return shapes;
  } catch (err) {
    console.error("Failed to fetch existing shapes:", err);
    return [];
  }
}
